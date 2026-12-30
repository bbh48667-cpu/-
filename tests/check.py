"""End-to-end checks. Run from the repository root with Python and Playwright."""
import argparse
import json
import math
import sys
import tempfile
import wave
from array import array
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--channel", help="Example: msedge or chrome")
parser.add_argument("--url", default=(root/"index.html").as_uri())
parser.add_argument("--timer", action="store_true", help="Run a full one-minute timer")
parser.add_argument("--out", type=Path, help="Keep downloaded WAV, screenshots and JSON")
args = parser.parse_args()
temp = tempfile.TemporaryDirectory()
out = args.out if args.out else Path(temp.name)
out.mkdir(exist_ok=True, parents=True)
results, errors = {}, []

def log(name, data=True):
    results[name] = data
    print(name, data, flush=True)

def listen(pg):
    return pg.evaluate("""async () => {
      let sum = 0;
      for (let n=0;n<14;n++) {
        sum += audioEngine.meter()**2;
        await new Promise(resolve=>setTimeout(resolve,35));
      }
      return Math.sqrt(sum/14);
    }""")

def check_wav(path):
    with wave.open(str(path)) as wav:
        assert (wav.getnchannels(),wav.getframerate(),wav.getsampwidth(),wav.getnframes()) == (2,44100,2,1323000)
        data = array("h", wav.readframes(wav.getnframes()))
        if sys.byteorder != "little": data.byteswap()
        peak = max(map(abs,data))
        rms = round(math.sqrt(sum(v*v for v in data)/len(data))/32768,5)
        assert .001 < rms and peak < 32767
        return {"frames":len(data)//2, "rms":rms,"peak":peak}

def watch(pg):
    if args.url.startswith("file:"):
        pg.context.set_offline(True)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console",lambda msg: errors.append(msg.text[:180]) if msg.type=="error" else None)
    pg.set_default_timeout(6500)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel)
    log("browser",browser.version)
    pg = browser.new_page(viewport={"width":1440,"height":900})
    watch(pg)
    pg.goto(args.url)
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(600)
    click,ev,key=pg.click,pg.evaluate,pg.keyboard.press
    assert ev("!playing && !busy && audioEngine.meter()===0")
    assert ev("document.fonts.check('510 50px Tingyu') && [...document.images].every(i=>i.naturalWidth>0)")
    log("silent_start")
    pg.screenshot(path=out/"desktop.png")
    click("#play")
    pg.wait_for_function("playing && !busy && audioEngine.meter()>.002")
    pg.wait_for_timeout(700)
    log("start_rms",round(listen(pg),5))
    click(".pin[data-key=lake]")
    pg.locator("#vol-lake").focus()
    key("Home"); key("ArrowRight")
    assert ev("mix.lake===1")
    click("#more")
    assert pg.input_value("#vol-lake")=="1"
    pg.locator("#vol-lake").focus(); key("End")
    assert ev("mix.lake===100")
    click("[data-row=lake] .mute")
    assert ev("mix.lake===0")
    click("[data-row=lake] .mute")
    assert ev("mix.lake===100")
    click("[data-row=master] .mute")
    pg.wait_for_timeout(350)
    assert listen(pg)<.00001
    click("#export")
    assert pg.locator(".hint").inner_text()
    click("[data-row=master] .mute")
    click("#reset")
    assert ev("master===74 && mix.lake===68")
    pg.mouse.move(5,5)
    pg.wait_for_timeout(500)
    pg.screenshot(path=out/"mixer.png")
    log("pin_volume_mute_restore_reset")
    for k in ev("keys"):
        ev("""k=>{ const el=document.querySelector('#vol-'+k); el.value=0; el.dispatchEvent(new Event('input')); }""",k)
    levels={}
    for k in ev("keys"):
        click("[data-row="+k+"] .mute")
        pg.wait_for_function("audioEngine.meter()>.00015")
        pg.wait_for_timeout(330)
        levels[k]=round(listen(pg),6)
        assert levels[k]>.00015
        click("[data-row="+k+"] .mute")
        pg.wait_for_timeout(185)
    assert listen(pg) < .00001
    log("solo_rms",levels)
    click("#reset")
    pg.locator("#vol-wind").focus()
    key("ArrowLeft")
    assert ev("mix.wind===43")
    with pg.expect_download(timeout=15000) as download:
        click("#export")
    download.value.save_as(out/"mix.wav")
    log("wav",check_wav(out/"mix.wav"))
    assert ev("playing && audioEngine.meter()>0")
    click("#collect")
    pg.fill("#nickname","<雨声> & 风")
    click("#saveForm button[type=submit]")
    assert ev("!!matched()")
    key("ArrowRight")
    assert pg.inner_text("#title")=="竹林听雨"
    for i in (2,3,4,5,0,2,0):
        pg.locator(".card").nth(i).click()
        assert ev("index") == i
    pg.wait_for_timeout(1400)
    assert ev("playing && mix.wind===43 && document.querySelector('#art img:last-child').getAttribute('src')===picture('lake')")
    click("#shuffle")
    assert ev("index!==0")
    pg.wait_for_timeout(1200)
    assert listen(pg)>.0001
    click("#play")
    assert ev("!playing")
    log("scene_switch_rapid_shuffle_drafts")
    pg.reload()
    click("#library")
    assert pg.inner_text(".recipe b")=="<雨声> & 风"
    click(".recipe button")
    pg.wait_for_function("playing && !busy")
    assert ev("index===0 && master===74 && keys.every(k=>volumeOf(k)===(k==='wind'?43:scenes[0].mix[k]||0))")
    click("#library")
    click(".recipe .round")
    click(".recipe .text-action")
    assert pg.locator(".empty").is_visible()
    key("Escape")
    pg.reload()
    assert ev("recipes.length===0 && !playing")
    ev("localStorage.setItem(shelfKey,'broken')")
    pg.reload()
    assert ev("recipes.length===0")
    log("safe_storage_save_restore_delete_invalid_json")
    click("#immersive")
    pg.wait_for_function("zen")
    pg.wait_for_timeout(400)
    click("#leave")
    pg.wait_for_function("!zen")
    pg.locator("#immersive").blur()
    key("Space");pg.wait_for_function("playing && !busy")
    key("Space");assert ev("!playing")
    log("immersive_keyboard")
    click("#clock")
    for invalid in ("0","181","1.5"):
        pg.fill("#minutes",invalid)
        click("#timerForm button[type=submit]")
        assert ev("endTime===0 && panel.open")
    click(".choice[data-min='15']")
    click("#timerForm button[type=submit]")
    pg.wait_for_function("endTime>Date.now() && playing && !panel.open")
    click("#clock");click("#noTimer")
    assert ev("playing && !endTime")
    log("invalid_timer_preset_cancel")
    if args.timer:
        click("#clock")
        pg.fill("#minutes","1")
        click("#timerForm button[type=submit]")
        pg.wait_for_function("endTime>Date.now() && !panel.open")
        ev("""() => {
          window.midpoints=[];
          const poll=setInterval(()=>{
            if(!endTime || endTime-Date.now()<10000) return clearInterval(poll);
            midpoints.push(audioEngine.meter());
          },150);
        }""")
        measurements={}
        for second in (11,49,54,58,59,61):
            pg.wait_for_function("sec=>Date.now()>=window.testStart+sec*1000" if second!=11 else
              "sec=>{window.testStart=endTime-60000;return Date.now()>=window.testStart+sec*1000}",arg=second,timeout=68000)
            measurements[second]=round(listen(pg),6)
        log("one_minute_rms",measurements)
        log("min_rms_before_fade",round(ev("Math.min(...midpoints)"),6))
        assert ev("midpoints.length>250 && Math.min(...midpoints)>0")
        assert measurements[11]>.001 and measurements[49]>.001
        assert measurements[59]<measurements[49]*.4 and measurements[61]==0 and ev("!playing && !endTime")
    if ev("playing"): click("#play")
    pg.reload()
    viewports=[(320,568),(375,667),(390,844),(430,932),(768,1024),(844,390),(1024,768),(1280,720),(1366,768),(1440,900),(1920,1080)]
    for w,h in viewports:
        pg.set_viewport_size({"width":w,"height":h})
        pg.wait_for_timeout(190)
        assert ev("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#mix').getBoundingClientRect().right<=innerWidth"),(w,h)
        assert ev("document.querySelector('.card').getBoundingClientRect().bottom<=innerHeight+1"),(w,h)
        if w==390:
            assert ev("document.querySelectorAll('.pin:not([hidden])').length>=1")
            pg.screenshot(path=out/"portrait.png")
    log("viewports",len(viewports))
    touch = browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    watch(touch); touch.goto(args.url)
    touch.tap("#play")
    touch.wait_for_function("playing && !busy")
    touch.tap(".pin:not([hidden])")
    touch.tap("#more")
    touch.tap("[data-row=rain] .mute")
    assert touch.evaluate("mix.rain>0")
    touch.tap("#close")
    touch.tap("#next")
    assert touch.evaluate("index===1 && playing")
    touch.wait_for_timeout(900)
    assert listen(touch)>.001
    touch.locator(".card").last.scroll_into_view_if_needed()
    touch.locator(".card").last.tap()
    assert touch.evaluate("index===5 && motion.reduced.matches")
    log("touch_reduced_motion")
    browser.close()
    log("errors",errors)
    (out/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf8")
    assert not errors
print("PASS",flush=True)
