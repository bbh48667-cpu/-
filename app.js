"use strict";
const $ = sel => document.querySelector(sel);
const all = sel => [...document.querySelectorAll(sel)];
const panel = $("#panel"), content = $("#panelBody");
const shelfKey = "tingyu.recipes.v1";
const keys = Object.keys(layers);
const label = key => key==="master" ? "总音量" : layers[key];
const volumeOf = key => key==="master" ? master : mix[key] || 0;
const limit = n => Math.max(0, Math.min(100, Math.round(+n || 0)));
const pad = n => String(n).padStart(2,"0");
const picture = id => window.TINGYU_IMAGES?.[id] || "assets/art/"+id+".webp";
const draft = scenes.map(scene=>({...scene.mix}));
let index=0, mix=draft[0], master=74, memory={}, playing=false, busy=false, playId=0;
let endTime=0, notification, activePoint, full=false, zen=false, hideExit;
let recipes=loadShelf();
const current = () => scenes[index];
const audible = () => master>0 && keys.some(key=>mix[key]>0);

all("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
function tell(message){
  if(panel.open && $(".hint")){ $(".hint").textContent=message; return; }
  const box=$("#notice");
  clearTimeout(notification);
  box.textContent=message;
  box.classList.add("active");
  notification=setTimeout(()=>box.classList.remove("active"),2900);
}

function show(kind,title,html){
  $("#heading").textContent=title;
  content.innerHTML=html+'<p class="hint" role="status"></p>';
  panel.dataset.kind=kind;
  panel.removeAttribute("style");
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
}
function closePanel(){ if(panel.open) panel.close(); }
$("#close").onclick=closePanel;
panel.addEventListener("click",e=>{
  if(e.target!==panel) return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closePanel();
});
panel.addEventListener("close",()=>{
  activePoint?.classList.remove("chosen");
  activePoint=null;
});

function playerState(){
  const btn=$("#play");
  const name=playing ? "暂停" : "播放";
  const graphic=icon(playing?"pause":"play");
  btn.setAttribute("aria-label",name);
  btn.title=name+" (空格)";
  btn.classList.toggle("waiting",busy);
  btn.innerHTML="<i>"+graphic+"</i>";
  document.body.classList.toggle("playing",playing && !busy);
  motion.setPlaying(playing&&!busy);
  all("[data-listen]").forEach(el=>{ el.innerHTML=graphic+(playing?"暂停":"试听"); });
}
function stop(){
  playing=false; busy=false; playId++;
  audioEngine.pause(); playerState();
}
function failed(){
  stop();
  tell("声音未能载入，请检查音频文件后重试。");
}
async function start(){
  if(!audible()){
    if(!panel.open) openMixer();
    tell("请调高总音量，并至少开启一种声音。");
    return false;
  }
  if(playing) return true;
  const id=++playId;
  playing=true; busy=true; playerState();
  try {
    await audioEngine.start(mix,master);
    if(id!==playId) return false;
    busy=false; playerState();
    return true;
  } catch {
    if(id===playId) failed();
    return false;
  }
}
function toggle(){ if(playing) stop(); else start(); }
$("#play").onclick=toggle;

function drawBackdrop(){
  const target=picture(current().id);
  const art=$("#art");
  if(art.lastElementChild.getAttribute("src")===target) return;
  const img=new Image();
  img.src=target; img.alt="";
  img.style.setProperty("--focus",current().focus+"%");
  img.decode().then(()=>{
    if(target!==picture(current().id) || art.lastElementChild.getAttribute("src")===target) return;
    const old=[...art.children];
    art.appendChild(img);
    img.getBoundingClientRect();
    img.classList.add("visible");
    setTimeout(()=>old.forEach(child=>child.remove()),1100);
  }).catch(()=>tell("背景载入失败，请检查图片文件。"));
}
function changeScene(to,restore){
  const last=index;
  index=(to+scenes.length)%scenes.length;
  if(restore) {
    draft[index]={...restore.mix};
    master=restore.master;
  }
  mix=draft[index]; memory={};
  const scene=current();
  document.body.dataset.scene=scene.id;
  document.documentElement.style.setProperty("--tone",scene.tone);
  document.documentElement.style.setProperty("--tint",scene.tint);
  $("#edition").textContent="SCENE "+pad(index+1);
  $("#altTitle").textContent=scene.en;
  $("#title").textContent=scene.title;
  $("#verse").textContent=scene.verse;
  document.title=scene.title+" · 听屿 Tingyu";
  if(!motion.reduced.matches && last!==index){
    $("#copy").animate([{opacity:.15,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration:490,easing:"ease-out"});
  }
  drawBackdrop();
  all(".card").forEach((btn,i)=>btn.setAttribute("aria-pressed",i===index));
  const card=$(".card[aria-pressed=true]"), rail=$("#rail");
  if(rail.scrollWidth>rail.clientWidth+5) {
    rail.scrollTo({left:card.offsetLeft-(rail.clientWidth-card.offsetWidth)/2,behavior:motion.reduced.matches?"instant":"smooth"});
  }
  $("#spots").innerHTML=scene.spots.map(([key],i)=>
    '<button class="pin" data-key="'+key+'" style="--lag:-'+i*1.55+'s" aria-haspopup="dialog">'+icon(key)+'</button>').join("");
  all(".pin").forEach(btn=>btn.onclick=()=>quick(btn));
  layout(); motion.setScene(scene.id);
  sync(.95);
}
function layout(){
  const width=innerWidth, height=$(".stage").clientHeight;
  const scale=Math.max(width/1672,height/941);
  const w=1672*scale,h=941*scale;
  const phone=width<=680 && height>=width;
  const focus=phone && index===0 ? 77 : current().focus;
  const x=(width-w)*focus/100, y=(height-h)/2;
  const top=$(".top").getBoundingClientRect().bottom+24;
  const bottom=$("#gallery").offsetTop-20;
  const hero=$(".hero").getBoundingClientRect();
  all(".pin").forEach((btn,i)=>{
    const [,px,py]=current().spots[i];
    let left=x+w*px/100, down=y+h*py/100;
    // On a phone, relocate the two upper controls into the space above the copy.
    if(phone && i<2 && height>=650){
      left=width*(i===0 ? .18 : .84);
      down=Math.min(height*(i===0 ? .38 : .416),$("#copy").getBoundingClientRect().top-37);
    }
    const overHero=left<hero.right+38 && down>hero.top+10 && down<hero.bottom;
    btn.hidden=left<33 || left>width-33 || down<top || down>bottom || overHero;
    btn.style.setProperty("--px",left+"px"); btn.style.setProperty("--py",down+"px");
  });
  motion.resize({x,y,w,h});
  if(panel.open && panel.dataset.kind==="quick") placeQuick();
}

scenes.forEach((scene,i)=>{
  const button=document.createElement("button");
  button.type="button"; button.className="card";
  button.innerHTML='<span class="crop"><img src="'+picture(scene.id+'-sm')+'" alt=""></span>'+
    '<span class="card-title">'+scene.title+'</span><span class="eq" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';
  button.onclick=()=>changeScene(i);
  $("#rail").appendChild(button);
});
$("#prev").onclick=()=>changeScene(index-1);
$("#next").onclick=()=>changeScene(index+1);
$("#shuffle").onclick=()=>changeScene(index+1+Math.floor(Math.random()*(scenes.length-1)));
window.addEventListener("resize",layout);
document.fonts.ready.then(layout);

function sync(duration=.07) {
  if(playing) audioEngine.mix(mix,master,duration).catch(failed);
  all(".pin").forEach(btn=>{
    const key=btn.dataset.key;
    const desc=label(key)+" "+volumeOf(key)+"%";
    btn.dataset.tip=desc; btn.setAttribute("aria-label","调节"+desc);
    btn.classList.toggle("muted",!volumeOf(key));
  });
  all(".slider-row").forEach(row=>{
    const key=row.dataset.row, v=volumeOf(key);
    const slider=row.querySelector("input");
    slider.value=v; slider.style.setProperty("--level",v+"%");
    slider.setAttribute("aria-valuetext",v+"%");
    row.querySelector("output").value=v+"%";
    const mute=row.querySelector(".mute");
    if(mute){
      const tip=(v?"静音":"开启")+label(key);
      mute.setAttribute("aria-label",tip);
      mute.title=tip; mute.setAttribute("aria-pressed",!v);
      if(key==="master") mute.innerHTML=icon(v?key:"muted")+label(key);
    }
  });
  const active=matched();
  $("#heart").classList.toggle("liked",!!active);
  const desc=active?"已收藏，查看配方":"收藏当前配方";
  $("#heart").setAttribute("aria-label",desc);
  $("#heart").title=desc;
  if($("#collect")) $("#collect").innerHTML=icon("heart")+(active?"已收藏":"收藏配方");
  if($("#count")) $("#count").textContent=keys.filter(k=>mix[k]>0).length+" 种声音已开启";
}

function row(key,compact=false){
  const button=compact?"":'<button class="mute" type="button">'+icon(key)+label(key)+'</button>';
  return '<div class="slider-row '+(key==="master"?"master":"")+'" data-row="'+key+'">'+button+
    '<input class="volume" id="vol-'+key+'" type="range" aria-label="'+label(key)+'" min="0" max="100">'+
    '<output for="vol-'+key+'"></output></div>';
}
function setLevel(key,num){
  const value=limit(num);
  if(!value && volumeOf(key)) memory[key]=volumeOf(key);
  if(key==="master") master=value;
  else mix[key]=value;
  sync();
}
function controls(){
  all(".slider-row").forEach(line=>{
    const key=line.dataset.row;
    line.querySelector("input").oninput=e=>setLevel(key,e.target.value);
    const mute=line.querySelector(".mute");
    if(mute) mute.onclick=()=>setLevel(key,volumeOf(key)?0:memory[key]||current().mix[key]||50);
  });
  all("[data-listen]").forEach(el=>el.onclick=toggle);
  sync(); playerState();
}
function placeQuick(){
  if(!activePoint) return;
  const pos=activePoint.getBoundingClientRect();
  const pad=16;
  const x=Math.max(pad,Math.min(innerWidth-panel.offsetWidth-pad,pos.left+(pos.width-panel.offsetWidth)/2));
  const y=pos.top>panel.offsetHeight+40 ? pos.top-panel.offsetHeight-18 : Math.min(innerHeight-panel.offsetHeight-pad,pos.bottom+18);
  panel.style.left=x+"px"; panel.style.top=Math.max(pad,y)+"px";
}
function quick(btn){
  activePoint=btn; btn.classList.add("chosen");
  const key=btn.dataset.key;
  show("quick",label(key),row(key,true)+
    '<div class="panel-foot"><button class="soft" id="more">混音台</button><button class="primary" data-listen></button></div>');
  controls(); placeQuick();
  $("#more").onclick=openMixer;
}
function openMixer(){
  show("mixer","混音台",
    '<div class="line"><button data-listen class="text-action"></button><span class="small-note" id="count"></span>'+
    '<button class="text-action" id="reset">'+icon("reset")+'还原</button></div>'+
    row("master")+keys.map(key=>row(key)).join("")+
    '<div class="panel-foot"><button id="collect" class="soft"></button><button id="export" class="primary" title="下载 30 秒立体声 WAV">'+icon("download")+'导出 30 秒</button></div>');
  $("#reset").onclick=()=>{
    mix=draft[index]={...current().mix}; master=74; memory={}; sync(.45);
    tell("已还原「"+current().title+"」的默认配方。");
  };
  $("#collect").onclick=saveOrView;
  $("#export").onclick=exportWav;
  controls();
}
$("#mix").onclick=openMixer;

async function exportWav(e){
  if(!audible()) return tell("请先开启至少一种声音，并调高总音量。");
  const btn=e.currentTarget, original=btn.innerHTML, name=current().title;
  btn.disabled=true; btn.textContent="正在渲染…";
  try {
    const wav=await audioEngine.render({...mix},master);
    const url=URL.createObjectURL(wav);
    const a=document.createElement("a");
    a.href=url; a.download="听屿-"+name+"-30s.wav";
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    tell("已生成 30 秒立体声 WAV。");
  } catch { tell("导出失败，请确认音轨文件完整。"); }
  finally { btn.disabled=false; btn.innerHTML=original; }
}

function loadShelf(){
  try {
    const data=JSON.parse(localStorage.getItem(shelfKey)||"[]");
    if(!Array.isArray(data)) return [];
    return data.filter(item=>item && scenes[item.index] && Number.isInteger(item.index) &&
      typeof item.name==="string" && item.mix && item.master>0).map(item=>({
      name:item.name.slice(0,24), index:item.index, master:limit(item.master),
      mix:Object.fromEntries(keys.map(k=>[k,limit(item.mix[k])]))
    }));
  }catch{return [];}
}
function writeShelf(){
  try { localStorage.setItem(shelfKey,JSON.stringify(recipes));return true; }
  catch{return false;}
}
function matched(){
  return recipes.find(r=>r.index===index && r.master===master && keys.every(k=>(r.mix[k]||0)===volumeOf(k)));
}
function saveOrView(){
  if(matched()) return library();
  if(!audible()) return tell("请先开启至少一种声音，并调高总音量。");
  const list=keys.filter(k=>mix[k]).map(k=>label(k)).join(" · ");
  show("save","收藏配方",
    '<p class="small-note">'+list+'</p><form id="saveForm"><label class="field" for="nickname">配方名称</label>'+
    '<input id="nickname" class="entry" required maxlength="24" autocomplete="off">'+
    '<div class="panel-foot"><button type="button" class="soft" id="cancel">取消</button><button type="submit" class="primary">保存到收藏</button></div></form>');
  $("#nickname").value=current().title;
  $("#nickname").select();
  $("#cancel").onclick=closePanel;
  $("#saveForm").onsubmit=e=>{
    e.preventDefault();
    const name=$("#nickname").value.trim();
    if(!name) return tell("请输入配方名称。");
    recipes.unshift({index,name,mix:{...mix},master});
    const saved=writeShelf();
    closePanel(); sync();
    tell(saved?"已收藏「"+name+"」":"浏览器限制本地存储，配方仅本次打开有效。");
  };
}
function library(){
  show("library","我的收藏",recipes.length ?
    '<p class="small-note">点击配方即可收听，收藏保存在当前浏览器。</p><div id="recipes"></div>' :
    '<div class="empty">'+icon("heart")+'<p>还没有收藏的声音</p><div class="small-note">调好喜欢的声音比例，点爱心保存。</div></div>'+
    '<div class="panel-foot"><button class="primary" id="make">打开混音台</button></div>');
  if(!recipes.length){ $("#make").onclick=openMixer; return; }
  recipes.forEach((recipe,i)=>{
    const line=document.createElement("div");
    line.className="recipe";
    const scene=scenes[recipe.index];
    line.innerHTML='<button><img alt="" src="'+picture(scene.id+'-sm')+'"><span><b></b><small></small></span></button>'+
      '<button class="round" aria-label="删除配方">'+icon("trash")+'</button>';
    line.querySelector("b").textContent=recipe.name;
    line.querySelector("small").textContent=scene.title+" · "+keys.filter(k=>recipe.mix[k]).length+" 种声音";
    line.firstElementChild.onclick=()=>{
      closePanel(); changeScene(recipe.index,recipe);
      if(!playing) start();
      tell("正在收听「"+recipe.name+"」");
    };
    const erase=line.lastElementChild;
    erase.setAttribute("aria-label","删除「"+recipe.name+"」");
    erase.onclick=()=>{
      if(!erase.dataset.confirm){
        erase.textContent="确认"; erase.className="text-action"; erase.dataset.confirm=1;
        setTimeout(()=>{erase.innerHTML=icon("trash"); erase.className="round"; delete erase.dataset.confirm;},3500);
        return;
      }
      recipes.splice(i,1);
      const ok=writeShelf(); sync(); library();
      if(!ok) tell("无法永久删除，请检查浏览器的存储权限。");
    };
    $("#recipes").appendChild(line);
  });
}
$("#heart").onclick=saveOrView;
$("#library").onclick=library;

function remaining(){
  const s=Math.ceil(Math.max(0,endTime-Date.now())/1000);
  return (s>=3600?pad(Math.floor(s/3600))+":":"")+pad(Math.floor(s/60)%60)+":"+pad(s%60);
}
function armTimer(deadline){
  endTime=deadline;
  audioEngine.timer(deadline);
  $("#clock").classList.toggle("active",!!deadline);
  $("#clockLabel").textContent=deadline ? remaining() : "定时关闭";
}
function tickTimer(){
  if(!endTime) return;
  if(endTime<=Date.now()){
    stop(); armTimer(0);
    if(panel.open && panel.dataset.kind==="timer") closePanel();
    tell("定时结束，声音已淡出。");
    return;
  }
  $("#clockLabel").textContent=remaining();
  if($("#remaining")) $("#remaining").textContent=remaining();
}
function timerPanel(){
  show("timer","定时关闭",
    (endTime?'<p class="countdown" id="remaining">'+remaining()+'</p>':"")+
    '<p class="small-note">确认后开始收听，最后 10 秒渐弱。暂停期间继续计时。</p>'+
    '<form id="timerForm"><div class="durations">'+[10,15,25,30,45,60].map(n=>
      '<button type="button" class="choice" data-min="'+n+'" aria-pressed="'+(n===25)+'">'+n+' 分钟</button>').join("")+
    '</div><div class="pair"><label for="minutes">自定义</label><input class="entry" type="number" inputmode="numeric" required min="1" max="180" step="1" value="25" id="minutes"><span>分钟</span></div>'+
    '<div class="panel-foot"><button class="soft" type="button" id="noTimer">'+(endTime?"取消定时":"取消")+'</button>'+
    '<button class="primary" type="submit">'+(endTime?"重新计时":"开始计时")+'</button></div></form>');
  const field=$("#minutes");
  field.oninput=()=>all(".choice").forEach(b=>b.setAttribute("aria-pressed",b.dataset.min===field.value));
  all(".choice").forEach(b=>b.onclick=()=>{ field.value=b.dataset.min; field.oninput(); });
  $("#noTimer").onclick=()=>{
    closePanel();
    if(endTime){armTimer(0);tell("定时已取消");}
  };
  $("#timerForm").onsubmit=async e=>{
    e.preventDefault();
    const minutes=+field.value;
    if(!audible()) return tell("请在混音台开启声音后再定时。");
    const button=e.target.querySelector("[type=submit]");
    button.disabled=true;
    const ok=await start();
    button.disabled=false;
    if(!ok || !panel.open || !field.isConnected) return;
    armTimer(Date.now()+minutes*60000);
    closePanel(); tell(minutes+" 分钟后自动关闭");
  };
}
$("#clock").onclick=timerPanel;
setInterval(tickTimer,400);
document.addEventListener("visibilitychange",tickTimer);

function revealExit(){
  if(!zen) return;
  $("#leave").classList.remove("faint");
  clearTimeout(hideExit);
  hideExit=setTimeout(()=>$("#leave").classList.add("faint"),3000);
}
function setZen(next){
  zen=next;
  $("#app").inert=zen;
  document.body.classList.toggle("zen",zen);
  $("#leave").hidden=!zen;
  if(zen){
    revealExit();
    if(document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(()=>{});
  }else{
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    $("#immersive").focus({preventScroll:true});
  }
}
document.addEventListener("fullscreenchange",()=>{
  if(full && !document.fullscreenElement && zen) setZen(false);
  full=!!document.fullscreenElement;
});
$("#immersive").onclick=()=>setZen(true);
$("#leave").onclick=()=>setZen(false);
document.addEventListener("pointermove",revealExit,{passive:true});
document.addEventListener("pointerdown",revealExit,{passive:true});
document.addEventListener("keydown",e=>{
  if(panel.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  if(e.code==="KeyF" || (e.key==="Escape" && zen)) setZen(!zen);
  if(e.code==="Space" && !e.target.closest("button")){ e.preventDefault(); toggle(); }
  if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
    e.preventDefault(); changeScene(index+(e.key==="ArrowRight"?1:-1));
  }
});
changeScene(0);
playerState();
