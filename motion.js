const motion = (() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const wave = document.querySelector("#wave"), sky = document.querySelector("#air");
  const bars = wave.getContext("2d"), air = sky.getContext("2d");
  let w, h, width, height, last = -100, playing = false, scene = "lake", envelope = 0;
  let geometry = {x:0,y:0,w:1,h:1};
  let seed = 412;
  function rand() { seed = seed*16807 % 2147483647; return seed / 2147483647; }
  const noise = Array.from({length:100},rand);
  const dust = Array.from({length:180},()=>({x:rand(),y:rand(),speed:rand(),alpha:rand(),size:rand()}));

  function resize(g) {
    geometry = g;
    width = sky.clientWidth; height = sky.clientHeight;
    w = wave.clientWidth; h = wave.clientHeight;
    for(const c of [wave,sky]) {
      const scale = Math.min(2,devicePixelRatio || 1);
      c.width = Math.round(c.clientWidth * scale);
      c.height = Math.round(c.clientHeight * scale);
      c.getContext("2d").setTransform(scale,0,0,scale,0,0);
    }
    waveform(0);
    atmosphere(0);
  }

  function waveform(t) {
    bars.clearRect(0,0,w,h);
    const count = Math.max(24,Math.floor(w / 4.25)), gap=w/count;
    const moving = playing && !reduced.matches;
    envelope = moving ? .66*envelope + .34*Math.min(1,audioEngine.meter()*17) : 0;
    bars.lineWidth = Math.min(2.25,gap*.54);
    bars.lineCap = "round";
    for(let i=0; i<count; i++) {
      const u = i/(count-1);
      const profile = (c,spread)=>Math.exp(-Math.pow((u-c)/spread,2));
      const pattern = .07+.87*profile(.18,.082)+.48*profile(.37,.076)+.81*profile(.57,.116)+.45*profile(.81,.058);
      const pulse = moving ? .34+envelope*1.2+.27*Math.cos((i*.65)+t*4.6) : 1;
      const length = Math.min(h-3,Math.max(1.5,h*pattern*(.25+.77*noise[i])*pulse));
      const x = (i+.5)*gap;
      bars.strokeStyle = "rgba(255,251,236,"+(0.43+Math.min(.54,pattern*.9))+")";
      bars.beginPath(); bars.moveTo(x,(h-length)/2); bars.lineTo(x,(h+length)/2); bars.stroke();
    }
  }

  function atmosphere(time) {
    air.clearRect(0,0,width,height);
    if(reduced.matches || scene==="coast") return;
    const t=time*.001;
    const rain=scene==="grove", snow=scene==="hearth";
    const count=rain ? 175 : snow ? 86 : scene==="lake" ? 36 : 27;
    for(let i=0;i<count;i++) {
      const p=dust[i], k=p.speed+.35;
      const pulse=.3+.7*Math.pow(Math.sin(t*k+p.alpha*92),2);
      const x=p.x*width+Math.cos(t*k*.42+i)*15;
      if(rain){
        const y=((p.y+t*.59*k)%1)*height;
        air.strokeStyle="rgba(215,239,244,"+(p.alpha*.26)+")";
        air.beginPath(); air.moveTo(x,y); air.lineTo(x-4*k,y+20*k); air.stroke();
      }else if(snow){
        const g=geometry;
        const y=(p.y+t*.065*k)%1;
        const sx=.29+p.x*.335;
        if(y>.55 || y<.13) continue;
        air.fillStyle="rgba(255,255,255,"+(p.alpha*.5)+")";
        air.beginPath(); air.arc(g.x+sx*g.w+Math.sin(t*k+i)*6,g.y+y*g.h,1.4*p.size+.5,0,7); air.fill();
      }else {
        const y=(.35+.62*p.y)*height+Math.sin(t*k*.5+p.x*200)*13;
        const r=(.5+1.3*p.size)*pulse;
        air.fillStyle="rgba(255,225,140,"+(.75*pulse)+")";
        air.shadowBlur=8; air.shadowColor="#ffbf41";
        air.beginPath(); air.arc(x,y,r,0,7); air.fill();
      }
    }
    air.shadowBlur=0;
  }

  function tick(t){
    if(t-last>38){
      if(playing) waveform(t/1000);
      if(!reduced.matches && scene!=="coast") atmosphere(t);
      last=t;
    }
    requestAnimationFrame(tick);
  }
  reduced.addEventListener("change",()=>{atmosphere(0); waveform(0);});
  requestAnimationFrame(tick);
  return { resize, setScene(id){ scene=id;atmosphere(0); }, setPlaying(value){ playing=value;waveform(0); }, reduced };
})();
