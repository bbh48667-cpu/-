const $=s=>document.querySelector(s),el=id=>document.getElementById(id),on=(id,fn)=>el(id).onclick=fn
const icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons()
document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))
const modal=$('dialog'),desk=el('desk'),stage=el('stage'),chat=el('messages')
const img=Object.fromEntries(assets.map(a=>[a,a+'.png']))
let project,index=0,id='title',linked=true,hand=false,zoom=1,pan=[0,0],drag,busy,timer,pending,online=false
let past=[],future=[]
const board=()=>project.boards[index],selected=()=>board().layers.find(l=>l.id===id)
const images=p=>({...img,upload:p.upload})
const idxs=()=>project.boards.map((_,i)=>i)
const target=()=>linked?idxs():[index]
function toast(t){
 clearTimeout(timer);el('toast').textContent=t;el('toast').style.display='block'
 timer=setTimeout(()=>el('toast').style.display='none',3500)
}
function show(title,html,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML='<div class="row"><h2>'+esc(title)+'</h2><div class="grow"></div><button id="close">'+icon('x')+'</button></div>'+html
 on('close',()=>modal.close());icons();modal.showModal()
}
function note(t,user=false){
 chat.insertAdjacentHTML('beforeend',user?'<div class="brief">'+esc(t)+'</div>':'<div class="by"><img width="20" src="mark.svg">Forma 设计助手</div><div>'+esc(t)+'</div>')
 chat.scrollTop=chat.scrollHeight
}
function start(p,brief,summary){
 if(busy&&busy.signal.aborted)return
 project=p;index=0;id='title';past=[];future=[];linked=true;hand=false
 document.body.classList.remove('landing')
 chat.innerHTML=''
 note(brief||p.name,true)
 note(summary||'点击画布上的元素即可编辑。你也可以告诉我想修改哪个图层，我会先展示改稿预览。')
 chat.insertAdjacentHTML('beforeend','<div class="card"><b>'+esc(p.name)+'</b><p class="sub">'+p.boards.length+' 张画布 · '+p.boards.reduce((s,b)=>s+b.layers.length,0)+' 个可编辑图层</p><div class="swatches">'+[...new Set(p.boards.flatMap(b=>b.layers.map(l=>l.color)))].slice(0,6).map(c=>'<span style="background:'+c+'"></span>').join('')+'</div></div>')
 fit();update()
}
function checkpoint(){
 past.push(structuredClone(project));if(past.length>35)past.shift()
 future=[];el('undo').disabled=false;el('redo').disabled=true
}
function travel(a,b){
 if(!a.length)return
 b.push(project);project=a.pop();update()
}
on('undo',()=>travel(past,future));on('redo',()=>travel(future,past))
function layout(){
 if(!project||!stage.children.length||!desk.clientWidth)return
 const w=desk.clientWidth-60,h=desk.clientHeight-150
 let boxes,W,H
 if(project.boards.length===1){
  const [,a,b]=formats[board().f];W=Math.min(w,h*a/b);H=W*b/a;boxes=[[0,0,W,H]]
 }else{
  const a=Math.min((w-24)/1.5625,(h-55)/1.6511),b=a*.5625
  W=a+b+24;H=a+46+W/2.4;boxes=[[0,0,a,a],[a+24,0,b,a],[0,a+46,W,W/2.4]]
 }
 stage.style.cssText='width:'+W+'px;height:'+H+'px;left:'+((desk.clientWidth-W)/2+pan[0])+'px;top:'+((desk.clientHeight-H)/2+40+pan[1])+'px;transform:scale('+zoom+')'
 boxes.forEach(([x,y,w,h],i)=>{if(stage.children[i])stage.children[i].style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px'})
 el('zoom').textContent=Math.round(zoom*100)+'%'
}
new ResizeObserver(layout).observe(desk)
function paint(){
 scheduleSave()
 stage.innerHTML=project.boards.map((b,i)=>{
  const [n,w,h]=formats[b.f]
  return '<article data-board="'+i+'" class="'+(i===index?'current':'')+'"><div class="caption">'+n+'<span>'+w+' × '+h+'</span></div>'+svgBoard(b,images(project))+'</article>'
 }).join('')
 const l=selected()
 if(l&&id!=='bg'&&!hand&&!l.hidden){
  stage.children[index].insertAdjacentHTML('beforeend','<div class="box" style="left:'+l.x/10+'%;top:'+l.y/10+'%;width:'+l.w/10+'%;height:'+l.h/10+'%;transform:rotate('+l.angle+'deg)">'+(l.locked?'':'<u title="拖动缩放" style="left:100%;top:100%"></u>')+'</div>')
 }
 layout()
}
const names={bg:'背景',brand:'品牌',title:'主标题',tag:'副标题',price:'价格',product:'产品图片'}
const glyph={text:'type',image:'image',rect:'square',ellipse:'circle',path:'pen-tool',symbol:'shapes'}
function update(){
 if(!selected())id=board().layers.at(-1).id
 const l=selected()
 $('.project').textContent=project.name
 el('undo').disabled=!past.length;el('redo').disabled=!future.length
 el('scope').innerHTML=icon('layers')+(linked&&project.boards.length>1?'全部画布':'当前画布')+icon('chevron-down')
 el('hand').classList.toggle('active',hand);el('pointer').classList.toggle('active',!hand)
 el('layers').innerHTML='<select aria-label="画布">'+project.boards.map(({f},i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+formats[f].join(' · ')+'</option>').join('')+'</select>'+board().layers.slice().reverse().map(o=>'<div class="layer '+(o===l?'active':'')+'" data-layer="'+o.id+'">'+icon(glyph[o.type])+'<span>'+esc(Object.hasOwn(names,o.id)?names[o.id]:o.text||o.id)+'</span><button title="锁定或解锁" data-key="locked">'+icon(o.locked?'lock':'lock-open')+'</button><button title="显示或隐藏" data-key="hidden">'+icon(o.hidden?'eye-off':'eye')+'</button></div>').join('')
 $('#layers select').onchange=e=>{index=+e.target.value;update()}
 const number=(k,label)=>'<div class="field">'+label+'<input type="number" aria-label="'+label+'" data-k="'+k+'" value="'+Math.round(l[k]*100)/100+'"></div>'
 const color=k=>'<input type="color" data-k="'+k+'" value="'+l[k]+'"><span>'+l[k].toUpperCase()+'</span>'
 let html='<div class="row title">属性<div class="grow"></div><span class="sub">'+esc(l.id)+'</span></div>'
 if(l.locked)html+='<p>此图层已锁定，修改将跳过它。</p><button id="unlock">解锁图层</button>'
 else{
  if(l.type==='text')html+='<label>文字内容</label><textarea id="content" data-k="text" rows="2">'+esc(l.text)+'</textarea><label>字体与字号</label><div class="row"><select data-k="font" style="width:46%;margin:0">'+['sans','serif','display'].map((f,i)=>'<option value="'+f+'" '+(l.font===f?'selected':'')+'>'+['无衬线','衬线','Anton'][i]+'</option>').join('')+'</select>'+number('size','字号')+'</div>'
  if(l.type!=='image')html+='<label>填充颜色</label><div class="row">'+color('color')+[ink,lime,cream,'#724dff'].map(c=>'<button data-c="'+c+'" style="padding:9px;background:'+c+';border-radius:50%"></button>').join('')+'</div>'
  if(l.type==='symbol')html+='<label>图标描边</label>'+number('weight','粗细')
  if(l.type==='path')html+='<label>描边</label><div class="row">'+color('stroke')+number('weight','粗细')+'</div><label><input type="checkbox" data-k="outline" '+(l.outline?'checked':'')+'>仅轮廓</label>'
  if(id==='bg')html+='<label>日光纹理</label><input data-k="texture" type="range" min="0" max="1" step=".01" value="'+l.texture+'">'
  else html+='<label>位置和尺寸 · 画布千分比</label><div class="row">'+number('x','X')+number('y','Y')+'</div><div class="row" style="margin-top:6px">'+number('w','宽')+number('h','高')+'</div><label>旋转</label><input type="range" data-k="angle" min="-180" max="180" value="'+l.angle+'"><div class="row"><button data-op="up">上移</button><button data-op="down">下移</button><button data-op="del">删除</button></div>'
 }
 el('props').innerHTML=html+'<div class="sync"><div class="row title">'+icon('link-2')+'智能联动<div class="grow"></div><input id="linked" type="checkbox" '+(linked?'checked':'')+'></div><p class="sub">内容与样式跨画布同步，位置和尺寸独立。</p></div>'
 on('linked',toggle)
 if(l.locked)on('unlock',()=>{checkpoint();l.locked=false;update()})
 icons();paint()
}
function toggle(){linked=!linked;update()}
on('scope',toggle)
el('layers').onclick=e=>{
 const row=e.target.closest('[data-layer]');if(!row)return
 id=row.dataset.layer
 const k=e.target.closest('button')?.dataset.key
 if(k){checkpoint();selected()[k]=!selected()[k]}
 update()
}
function change(k,v){
 for(const i of ['x','y','w','h','angle'].includes(k)?[index]:target()){
  const l=project.boards[i].layers.find(l=>l.id===id)
  if(l&&!l.locked&&k in l)Object.assign(l,layer({...l,[k]:v}))
 }
 paint()
}
el('props').oninput=e=>{
 const t=e.target;if(!t.dataset.k)return
 if(!t.dataset.started){checkpoint();t.dataset.started=1}
 change(t.dataset.k,t.type==='checkbox'?t.checked:t.value)
}
el('props').onchange=e=>{if(e.target.dataset.k)update()}
el('props').onclick=e=>{
 const {op,c}=e.target.dataset
 if(!op&&!c)return
 checkpoint()
 if(c)change('color',c)
 else{
  const list=board().layers,n=list.indexOf(selected()),[l]=list.splice(n,1)
  if(op!=='del')list.splice(Math.max(1,n+(op==='up'?1:-1)),0,l)
 }
 update()
}
function fit(){pan=[0,0];zoom=1;layout()}
function scale(n){zoom=clamp(zoom*n,.4,3);layout()}
on('plus',()=>scale(1.15));on('minus',()=>scale(1/1.15));on('zoom',fit);on('fit',fit)
on('hand',()=>{hand=true;update()});on('pointer',()=>{hand=false;update()})
desk.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.92:1.08)}
desk.onpointerdown=e=>{
 if(e.target.closest('nav'))return
 const a=e.target.closest('article'),x=e.clientX,y=e.clientY
 if(!a||hand)drag={x,y,pan:[...pan]}
 else{
  const resize=!!e.target.closest('u')
  index=+a.dataset.board
  if(!resize)id=e.target.closest('[data-id]')?.dataset.id||'bg'
  const l=selected()
  if(l&&!l.locked&&id!=='bg')drag={x,y,resize,l,old:{...l},r:a.getBoundingClientRect()}
  if(e.detail===2&&l?.type==='text'){update();el('content')?.select();drag=null;return}
  update()
 }
 if(drag)desk.setPointerCapture(e.pointerId)
}
desk.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(drag.pan){pan=[drag.pan[0]+dx,drag.pan[1]+dy];layout();return}
 if(!drag.started){if(Math.abs(dx)+Math.abs(dy)<3)return;checkpoint();drag.started=true}
 const {old:o,r,l,resize}=drag
 const x=Math.round(1000*dx/r.width),y=Math.round(1000*dy/r.height)
 Object.assign(l,layer(resize?{...o,w:o.w+x,h:o.h+y}:{...o,x:o.x+x,y:o.y+y}));paint()
}
desk.onpointerup=desk.onpointercancel=()=>{if(drag?.started)update();drag=null}
function add(data){
 checkpoint();id='layer'+Date.now()
 board().layers.push(layer({id,x:300,y:280,w:400,h:400,...data}));hand=false;update()
}
on('type',()=>{add({type:'text',text:'新增文字',size:80,h:140});el('content').select()})
on('brand',()=>{
 show('插入图形 · GlyphKit','<input id="search" placeholder="搜索常用中文名或英文图标，例如茶叶、Cloud、Cat"><div id="symbols">'+Object.entries(art).map(([n,p])=>'<button data-art="'+n+'"><svg viewBox="0 0 48 48" fill="none" stroke="#383445" stroke-width="2">'+p.map((d,i)=>'<path d="'+d+'" fill="'+(i?'none':'#bfaaff')+'"/>').join('')+'</svg>'+n+'</button>').join('')+'</div><div class="row"><button id="rect">矩形</button><button id="ellipse">椭圆</button></div>')
 const defaults=el('symbols').innerHTML
 el('search').oninput=e=>{
  const t=e.target.value.trim().toLowerCase()
  const found=[...new Set([...Object.keys(basic).filter(k=>k.includes(t)).map(k=>basic[k]),...lib.filter(k=>k.toLowerCase().includes(t))])].slice(0,36)
  el('symbols').innerHTML=t?Object.keys(art).filter(n=>n.includes(t)).map(n=>'<button data-art="'+n+'">'+n+'</button>').join('')+found.map(n=>'<button data-lib="'+n+'"><svg viewBox="0 0 24 24">'+iconMarkup(n,ink,1.7)+'</svg>'+n+'</button>').join(''):defaults
 }
 el('symbols').onclick=e=>{
 const button=e.target.closest('button')
 const k=button?.dataset.art,symbol=button?.dataset.lib
 if(symbol){modal.close();add({type:'symbol',symbol,color:ink});return}
 if(k){modal.close();add({type:'path',paths:art[k].filter(Boolean),color:'#a18aff',stroke:'#252033',weight:2})}}
 for(const type of ['rect','ellipse'])on(type,()=>{modal.close();add({type,color:'#a18aff'})})
})
for(const side of ['Left','Right'])for(const a of ['show','hide'])on(a+side,()=>document.body.classList.toggle(side.toLowerCase()+'Off',a==='hide'))
if(innerWidth<=910)document.body.classList.add('leftOff','rightOff')

function gallery(p){
 return '<div class="gallery">'+p.boards.map(b=>'<div>'+svgBoard(b,images(p))+'<p>'+formats[b.f][0]+'</p></div>').join('')+'</div>'
}
function review(p,summary){
 const original=project
 show('确认修改','<p>'+esc(summary)+'</p><div id="compareArea">'+gallery(p)+'</div><div class="row"><button id="compare" class="outline">查看原稿</button><div class="grow"></div><button id="reject">取消</button><button class="primary" style="width:auto;margin:0" id="apply">应用修改</button></div>',true)
 let before=false
 on('compare',()=>{before=!before;el('compareArea').innerHTML=gallery(before?original:p);el('compare').textContent=before?'查看修改':'查看原稿'})
 on('reject',()=>modal.close())
 on('apply',()=>{checkpoint();project=p;modal.close();update();note('已应用修改。可使用 Ctrl Z 撤销。')})
}
function transform(data,base,editing,scope,brief){
 const next=structuredClone(base),changed=[],skipped=[]
 if(!editing)next.name=String(data.name||'新设计').slice(0,50)
 if(!Array.isArray(data.ops)||data.ops.length>90)throw Error('图层数量异常，请简化需求')
 for(const op of data.ops){
  // A library weather symbol already includes precipitation details.
  if(!editing&&/图标|icon/i.test(brief)&&!/原创|手绘/.test(brief)&&op.type==='path'){
   const parent=/^rainDrops$/i.test(op.id)?'CloudRain':/^snowflakes$/i.test(op.id)?'CloudSnow':null
   if(parent&&next.boards[op.board]?.layers.some(l=>l.symbol===parent))continue
  }
  if(!scope.includes(op.board))continue
  const list=next.boards[op.board].layers
  const pos=list.findIndex(l=>l.id===op.id),old=list[pos]
  if(old?.locked){skipped.push(op.id);continue}
  if(op.remove){if(pos<0||op.id==='bg')continue;list.splice(pos,1)}
  else{
   const common={rain:'CloudRain',snow:'Snowflake',sunny:'Sun',cloudy:'Cloud',rainy:'CloudRain',snowy:'Snowflake',overcast:'Cloud'}
   const name=String(op.id).replace(/^(icon|weather)[_-]?/i,'').toLowerCase()
   const symbol=knownIcon(Object.hasOwn(common,name)?common[name]:name)
   const useLibrary=!old&&op.type==='path'&&symbol&&/图标|icon/i.test(brief)&&!/原创|手绘/.test(brief)
   const l=layer(useLibrary?{...op,type:'symbol',symbol,color:op.stroke||op.color,weight:1.8}:{...old,...op,type:old?.type||op.type})
   if(l.type==='image'&&l.asset==='upload'&&!next.upload)throw Error('请先上传产品图')
   if(pos>=0)list[pos]=l
   else list.push(l)
  }
  changed.push(op.id)
 }
 if(!changed.length)throw Error(skipped.length?'目标已锁定，请先解锁':'未找到可执行的操作，请明确要修改的图层')
 if(next.boards.some(b=>b.layers[0]?.id!=='bg'||b.layers[0]?.type!=='rect'))throw Error('画布背景缺失，请重试')
 if(!editing&&next.boards.some((b,i)=>scope.includes(i)&&b.layers.length<2))throw Error('部分画布未完成，请重试或改为单尺寸')
 return [next,String(data.summary||'已完成排版')+' · '+changed.length+' 个操作'+(skipped.length?'，跳过 '+skipped.length+' 个锁定项':'')]
}
async function request(data,progress,signal){
 const r=await fetch('/design',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal})
 if(!r.ok)throw Error(r.status===401?'未配置 DeepSeek 密钥':'服务请求失败 '+r.status)
 const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
 let buffer='',chars=0
 while(true){
  const {value,done}=await reader.read()
  if(done)break
  const parts=(buffer+value).split('\n');buffer=parts.pop()
  for(const row of parts){
   if(!row)continue
   const event=JSON.parse(row)
   if(event.error)throw Error(event.error)
   if(event.result)return event.result
   chars+=event.chars;progress('DeepSeek 正在编写图层 · 已接收 '+chars+' 字符')
  }
 }
 throw Error('生成中断，请重试')
}
function newProject(){
 const f=el('format').selectedIndex
 const boards=(f===3?[0,1,2]:[f]).map(f=>({f,layers:[layer({id:'bg',type:'rect',color:'#ffffff'})]}))
 return {name:'未命名设计',boards,upload:pending}
}
async function generate(editing){
 if(busy){busy.abort();return}
 const input=editing?$('#agent textarea'):el('brief'),t=input.value.trim()
 if(!t){input.focus();toast('请先输入设计需求');return}
 const btn=editing?el('send'):el('create'),old=btn.innerHTML
 const base=editing?structuredClone(project):newProject()
 const empty=editing&&base.boards.every(b=>b.layers.length===1)
 const creating=!editing||empty
 const scope=editing?target():base.boards.map((_,i)=>i)
 const data={mode:creating?'创建':'编辑',brief:t,scope,selected:editing?id:null,hasUpload:!!base.upload,
 boards:base.boards.map((b,i)=>({board:i,format:formats[b.f],layers:creating?[]:b.layers}))}
 if(editing)note(t,true)
 const progress=editing?document.createElement('p'):el('progress')
 if(editing)chat.append(progress)
 function log(s){progress.textContent=s;chat.scrollTop=chat.scrollHeight}
 busy=new AbortController();btn.innerHTML=icon('square')+'停止';icons()
 try{
  log('正在发送画布上下文…')
  let dataOut
  if(online)dataOut=await request(data,log,busy.signal)
  else{
   if(!editing)throw Error('生成需要本地 DeepSeek 服务，可先打开示例或空白画布')
   const price=t.match(/(?:价格|改价|售价)\D*(\d+(?:\.\d+)?)/)
   const title=t.match(/标题改为(.+)/)
   dataOut={summary:'本地修改',ops:scope.flatMap(board=>base.boards[board].layers.flatMap(l=>{
    if(price&&l.id==='price')return [{board,id:l.id,text:'¥'+price[1]}]
    if(title&&l.id==='title')return [{board,id:l.id,text:title[1]}]
    return []
   }))}
  }
  log('校验图层与锁定规则…')
  const [next,summary]=transform(dataOut,base,!creating,scope,t)
  if(editing&&JSON.stringify(base)!==JSON.stringify(project))throw Error('画布已变化，未覆盖原稿。请重新发送。')
  if(modal.open)throw Error('请关闭弹窗再生成')
  log('');input.value=''
  if(editing){note(summary);review(next,summary)}
  else{start(next,t,summary);clearUpload()}
 }catch(e){log(e.name==='AbortError'?'已停止生成':e.message)}
 finally{busy=null;btn.innerHTML=old}
}
on('create',()=>generate(false))
$('#agent form').onsubmit=e=>{e.preventDefault();generate(true)}
for(const input of [el('brief'),$('#agent textarea')])input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();generate(input.id!=='brief')}}
function choices(container,items,cb){
 container.innerHTML=items.map(([name],i)=>'<button data-n="'+i+'">'+esc(name)+'</button>').join('')
 container.onclick=e=>{if(e.target.dataset.n)cb(items[+e.target.dataset.n][1])}
}
choices(el('quick'),[['春茶海报','为山隐西湖龙井设计一张春季新品海报，东方美学、墨绿留白，售价299元，使用茶叶产品图。'],['矢量插画','画一幅日落下帆船和海浪的极简矢量插画。靛蓝色海水、橘红色太阳、海鸥和米白色帆船。'],['品牌 Logo','用圆月与云朵创作一个极简矢量品牌 Logo，搭配中文名称「云眠」。'],['成套图标','生成四枚统一描边的天气图标：晴天、阴天、雨天和雪天，2×2排列，均为独立路径图层。']],t=>{el('brief').value=t;el('brief').focus()})
choices(el('chips'),[['改价','价格改为 16.9'],['换背景','将背景改为奶油白，文字改为深绿'],['放大选中图层','将选中元素放大 10%，保持中心位置']],t=>{$('#agent textarea').value=t;$('#agent textarea').focus()})
let saveTimer
function scheduleSave(){
 clearTimeout(saveTimer)
 saveTimer=setTimeout(async()=>{
  try{await persist(project)}catch{toast('自动保存不可用，请手动保存 JSON')}
 },350)
}
function persist(data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('formaflow2',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('projects')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('projects',data?'readwrite':'readonly')
   const store=tx.objectStore('projects')
   const op=data?store.put(data,'latest'):store.get('latest')
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
persist().then(p=>{
 if(!p||project)return
 el('resume').hidden=false
 el('resume').textContent='继续上次编辑'
 el('resume').onclick=()=>{if(busy)return;if(project){document.body.classList.remove('landing');update()}else start(p)}
}).catch(()=>{})
function home(){
 if(busy)return toast('请先停止生成')
 document.body.classList.add('landing')
 el('resume').hidden=!project
 $('.project').textContent='生成式设计工作台'
}
on('home',home);on('resume',()=>{if(busy)return;document.body.classList.remove('landing');update()})
on('blank',()=>{if(busy)return;const p=newProject();if(p.upload)p.boards.forEach(b=>b.layers.push(layer({id:'product',type:'image',asset:'upload',x:200,y:200,w:600,h:600})));start(p);clearUpload()})
function examples(){
 el('samples').innerHTML=[0,1,2,3].map(n=>{
  const p=template(n)
  return '<button data-sample="'+n+'"><div>'+svgBoard(p.boards[0],img)+'</div><b>'+p.name+'</b><span>'+(n===3?'GlyphKit · 6 枚矢量图标':'商业海报 · 3 种尺寸')+'</span></button>'
 }).join('')
}
el('samples').onclick=e=>{const b=e.target.closest('button');if(b&&!busy)start(template(+b.dataset.sample))}
on('preview',()=>show('设计预览',gallery(project),true))
on('help',()=>show('使用指南','<p>点击左上角 FormaFlow 回到首页。输入简报创建新稿，或点击示例直接编辑。创建新稿前请先通过文件夹保存当前项目。</p><p>双击文字编辑。拖动右下角控制点调整尺寸。工具栏可添加文字、图片与 GlyphKit 图形。锁定后模型不能修改该图层。</p><p>DeepSeek 接收文字需求与图层数据，不上传照片。图像来自用户上传或示例素材。生成的是布局、文字和矢量路径。</p><p>Ctrl Z 撤销 · Ctrl Shift Z 重做 · 0 适应窗口</p>'))
on('model',()=>show('DeepSeek · 连接设置','<p>'+(online?'本地服务已配置 deepseek-flash。每次提交生成或助手指令都会调用 DeepSeek，可能消耗 API 额度。':'未连接。请设置 DEEPSEEK_API_KEY，运行 start.cmd，使用本机服务地址。离线支持示例、手动编辑与简单标题、价格修改。')+'</p><p>密钥仅由本机 Python 服务读取。停止生成不会撤销已消耗的用量。</p>'))
async function status(){
 try{online=(await (await fetch('/status')).json()).ready===true}catch{}
 el('model').textContent=online?'●  DeepSeek Flash':'离线编辑'
}
function dataURL(blob){
 return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)})
}
function clearUpload(){pending=null;el('asset').innerHTML=icon('paperclip')+'上传产品图';icons()}
on('asset',()=>pending?clearUpload():el('photo').click())
for(const name of ['upload','attach'])on(name,()=>el('photo').click())
el('photo').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>8000000)return toast('请选择 8 MB 以内的 PNG、JPEG 或 WebP')
 const src=await dataURL(f)
 if(document.body.classList.contains('landing')){
  pending=src;el('asset').textContent='已附产品图 ×'
 }else{
  if(project.upload&&project.upload!==src)return toast('每个项目支持一张自定义产品图，可在首页新建项目')
  add({type:'image',asset:'upload',x:200,y:200,w:600,h:600})
  project.upload=src;paint()
 }
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
on('save',()=>{
 show('本地项目','<p>下载 JSON 保留可编辑图层与上传素材。新建项目或刷新前请先保存。</p><button id="load" class="outline">打开项目</button><button class="primary" id="saveFile" '+(!project?'disabled':'')+'>保存项目</button>')
 on('load',()=>el('projectFile').click())
 on('saveFile',()=>{download(new Blob([JSON.stringify(project)]),'FormaFlow2.forma.json');modal.close()})
})
el('projectFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 try{
  const p=JSON.parse(await file.text())
  if(typeof p.name!=='string'||![1,3].includes(p.boards.length)||p.upload!=null&&(typeof p.upload!=='string'||!/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(p.upload)))throw Error()
  const boards=p.boards.map(({f,layers},i)=>{
   if(![0,1,2].includes(f)||p.boards.length===3&&f!==i||layers[0].id!=='bg'||layers[0].type!=='rect'||new Set(layers.map(l=>l.id)).size!==layers.length)throw Error()
   return {f,layers:layers.map(layer)}
  })
  modal.close();start({name:p.name,boards,upload:p.upload})
 }catch{toast('无法读取项目，请使用 FormaFlow 2.0 格式')}
}
async function output(b,ext){
 const urls=images(project)
 const used=new Set(b.layers.filter(l=>l.type==='image').map(l=>l.asset))
 if(b.layers.some(l=>l.texture))used.add('light')
 for(const a of used)if(a!=='upload')urls[a]=await dataURL(await (await fetch(urls[a])).blob())
 let css=''
 for(const [font,file] of [['Inter','inter'],['Anton','anton']]){
  const data=await dataURL(await (await fetch('vendor/'+file+'.woff2')).blob())
  css+='@font-face{font-family:'+font+';src:url('+data+')}'
 }
 const blob=new Blob([svgBoard(b,urls,'<style>'+css+'</style>')],{type:'image/svg+xml;charset=utf-8'})
 if(ext==='svg')return blob
 const image=new Image();image.src=URL.createObjectURL(blob)
 try{
  await image.decode()
  const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight
  c.getContext('2d').drawImage(image,0,0)
  return await new Promise(resolve=>c.toBlob(resolve))
 }finally{URL.revokeObjectURL(image.src)}
}
on('export',()=>{
 show('导出设计','<p>SVG 保留文字和矢量，图片以内嵌位图保存。多选打包 ZIP。</p><select id="ext"><option>PNG</option><option>SVG</option></select>'+project.boards.map(({f},i)=>'<label><input type="checkbox" checked value="'+i+'">'+formats[f].join(' · ')+'</label>').join('')+'<button class="primary" id="download">下载</button>')
 on('download',async()=>{
  const ids=[...modal.querySelectorAll('input:checked')].map(n=>+n.value)
  if(!ids.length)return
  const ext=el('ext').value.toLowerCase(),files={}
  el('download').disabled=true;el('download').textContent='正在合成…'
  try{
   for(const i of ids){
    const b=project.boards[i],blob=await output(b,ext),name=formats[b.f][0]+'.'+ext
    if(ids.length===1)download(blob,name)
    else files[name]=new Uint8Array(await blob.arrayBuffer())
   }
   if(ids.length>1)download(new Blob([fflate.zipSync(files,{level:0})]),'FormaFlow2.zip')
   modal.close()
  }catch{el('download').textContent='导出失败，请从 start.cmd 启动';el('download').disabled=false}
 })
})
document.onkeydown=e=>{
 if(modal.open||document.body.classList.contains('landing')||e.target.matches('input,textarea,select'))return
 if(e.ctrlKey&&e.key==='z'){e.preventDefault();el(e.shiftKey?'redo':'undo').click()}
 if(e.key==='0')fit()
 if(e.key==='v')el('pointer').click()
 if(e.key==='h')el('hand').click()
}
status();icons();examples()
Promise.all([document.fonts.load('100px Anton'),document.fonts.load('14px Inter')]).then(()=>{examples();if(project)paint()})

