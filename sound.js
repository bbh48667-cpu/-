// Local MP3 modules allow decoding under file:// as well as on a static host.
const audioEngine = (() => {
  const buffers = new Map();
  const voices = new Map();
  let ctx, volume, gate, sleepGain, analyser, suspendAt;
  let running = false, blend = {}, master = 74, deadline = 0, generation = 0;

  function init() {
    if (ctx) return;
    ctx = new AudioContext({latencyHint:"playback"});
    volume = ctx.createGain();
    gate = ctx.createGain();
    gate.gain.value = 0;
    sleepGain = ctx.createGain();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    volume.connect(gate).connect(sleepGain).connect(limiter(ctx)).connect(analyser).connect(ctx.destination);
  }

  function limiter(context) {
    const effect = context.createDynamicsCompressor();
    effect.threshold.value = -8;
    effect.knee.value = 7;
    effect.ratio.value = 8;
    effect.attack.value = .006;
    effect.release.value = .28;
    return effect;
  }

  async function decode(key) {
    if (!window.TINGYU_AUDIO?.[key]) {
      await new Promise((resolve,reject) => {
        const tag = document.createElement("script");
        tag.onload = resolve;
        tag.onerror = () => { tag.remove(); reject(new Error(key)); };
        tag.src = "assets/audio/" + key + ".js";
        document.head.append(tag);
      });
    }
    const data = atob(window.TINGYU_AUDIO[key]);
    const bytes = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
    return ctx.decodeAudioData(bytes.buffer);
  }

  function load(key) {
    if (!buffers.has(key)) {
      buffers.set(key, decode(key).catch(err => { buffers.delete(key); throw err; }));
    }
    return buffers.get(key);
  }

  function glide(param, target, duration) {
    const t = ctx.currentTime;
    const value = param.value;
    param.cancelScheduledValues(t);
    param.setValueAtTime(value, t);
    param.linearRampToValueAtTime(target, t + duration);
  }

  function adjust() {
    volume.gain.value = master / 100;
    const now = ctx.currentTime;
    const left = (deadline - Date.now()) / 1000;
    const gain = sleepGain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(deadline ? Math.max(0, Math.min(1, left / 10)) : 1, now);
    if (left > 0) {
      if (left > 10) gain.setValueAtTime(1, now + left - 10);
      gain.linearRampToValueAtTime(0, now + left);
    }
  }

  function connect(key, buffer) {
    if (voices.has(key)) return;
    const source = ctx.createBufferSource(), knob = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    knob.gain.value = 0;
    source.connect(knob).connect(volume);
    source.start();
    voices.set(key, knob);
  }

  async function mix(next, level, duration = .07) {
    blend = {...next};
    master = level;
    if (!running) return;
    const request = ++generation;
    const incoming = Object.keys(layers).filter(k => blend[k] && !voices.has(k));
    if (incoming.length) {
      const ready = await Promise.all(incoming.map(load));
      if (request !== generation || !running) return;
      incoming.forEach((key,i) => connect(key,ready[i]));
    }
    glide(volume.gain, master/100, .06);
    voices.forEach((knob,key) => glide(knob.gain, (blend[key] || 0)/100, duration));
  }

  async function start(next, level) {
    init();
    clearTimeout(suspendAt);
    running = true;
    master = level;
    // Resume during the actual click, before any network or decoding awaits.
    const resumed = ctx.resume();
    await Promise.all([resumed, mix(next, level, .25)]);
    if (!running) return;
    adjust();
    glide(gate.gain, 1, .34);
  }

  function pause() {
    running = false;
    generation++;
    if (!ctx) return;
    glide(gate.gain, 0, .16);
    clearTimeout(suspendAt);
    suspendAt = setTimeout(() => { if (!running) ctx.suspend(); }, 230);
  }

  function timer(end) {
    deadline = end;
    if (ctx && running) adjust();
  }

  // Render a snapshot independently of live playback, device volume and sleep timer.
  async function render(next, level) {
    init();
    const keys = Object.keys(layers).filter(k => next[k] > 0);
    const decoded = await Promise.all(keys.map(load));
    const rate = 44100, seconds = 30;
    const offline = new OfflineAudioContext(2, rate*seconds, rate);
    const output = offline.createGain();
    output.gain.setValueAtTime(0,0);
    output.gain.linearRampToValueAtTime(level/100,.35);
    output.gain.setValueAtTime(level/100,seconds-1.2);
    output.gain.linearRampToValueAtTime(0,seconds-.025);
    output.connect(limiter(offline)).connect(offline.destination);
    decoded.forEach((buffer,i) => {
      const src = offline.createBufferSource(), gain = offline.createGain();
      gain.gain.value = next[keys[i]]/100;
      src.buffer = buffer;
      src.loop = true;
      src.connect(gain).connect(output);
      src.start();
    });
    return pcmWav(await offline.startRendering());
  }

  function pcmWav(buffer) {
    const size = buffer.length*4, wav = new ArrayBuffer(44+size), view = new DataView(wav);
    const u16 = (at,v) => view.setUint16(at,v,true);
    const u32 = (at,v) => view.setUint32(at,v,true);
    const tag = (at,s) => [...s].forEach((c,i) => view.setUint8(at+i,c.charCodeAt(0)));
    tag(0,"RIFF"); u32(4,36+size); tag(8,"WAVEfmt "); u32(16,16);
    u16(20,1); u16(22,2); u32(24,buffer.sampleRate); u32(28,buffer.sampleRate*4);
    u16(32,4); u16(34,16); tag(36,"data"); u32(40,size);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const sample = v => Math.round(Math.max(-1,Math.min(1,v))*32767);
    for(let i=0; i<buffer.length; i++){
      view.setInt16(44+4*i, sample(left[i]), true);
      view.setInt16(46+4*i, sample(right[i]), true);
    }
    return new Blob([wav],{type:"audio/wav"});
  }

  const timeData = new Float32Array(1024);
  function meter() {
    if (!running || !analyser) return 0;
    analyser.getFloatTimeDomainData(timeData);
    let sum = 0;
    for (let i=0;i<timeData.length;i++) sum += timeData[i]*timeData[i];
    return Math.sqrt(sum/timeData.length);
  }
  return {start,pause,mix,timer,meter,render};
})();
