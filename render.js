const art={
 '帐篷':['M5 40 22 10 39 40Z','M22 10H30L46 40H39M2 40H46M19 5L22 10 25 5M15 40 22 26 29 40Z','M34 6V12M31 9H37'],
 '篝火':['M24 5C26 16 41 17 38 29C37 36 30 39 23 39C14 39 8 33 10 24Q11 19 16 15L18 22Q25 16 24 5Z','M18 37Q14 31 24 23Q34 31 29 37M6 43H42','M7 9 10 12M36 10 39 7M7 34 5 36'],
 '雪山':['M3 39 20 9 37 39Z','M11 25 17 22 21 26 25 22 29 25M28 23 33 16 46 39H37M6 43H42','M35 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
 '背包':['M8 40V21Q8 9 21 9H27Q40 9 40 21V40Q40 43 37 43H11Q8 43 8 40Z','M18 9Q18 3 24 3Q30 3 30 9M8 27H4V37Q4 40 8 40M40 27H44V37Q44 40 40 40M15 38V31Q15 27 19 27H29Q33 27 33 31V38ZM15 32H33','M20 17 24 13 28 17 24 21ZM28 32V35'],
 '指南针':['M33 14 27 27 14 34 21 20Z','M5 24a19 19 0 1 0 38 0a19 19 0 1 0-38 0M24 5V9M24 39V43M5 24H9M39 24H43','M21 20 27 27'],
 '松林':['M18 5 7 20H12L3 33H33L24 20H29Z','M27 15 33 8 42 21H38L46 33H34M18 23V42M34 33V42M6 42H43','M14 25 18 29 22 25'],
 '茶壶':['M10 19H36Q42 40 23 40Q4 40 10 19Z','M9 22 3 20 9 32M37 21Q47 17 44 27Q43 32 37 32M12 15H34M19 15Q23 4 27 15','M17 24V30'],
 '茶叶':['M7 39Q-1 10 40 6Q45 43 12 39Z','M3 44 32 15M16 31V22M22 25H30',''],
 '茶杯':['M6 19H35V26Q35 38 21 38Q6 38 6 26Z','M35 21Q46 17 43 26Q41 31 35 31M4 42H41','M14 13Q10 10 14 6M21 13Q17 10 21 6M28 13Q24 10 28 6'],
 '茶罐':['M9 13H39V39Q39 43 35 43H13Q9 43 9 39Z','M9 9V5H39V9ZM9 19H39M9 37H39','M20 32Q17 23 29 23Q30 33 20 32Z']
}

const basic={'太阳':'Sun','月亮':'Moon','云朵':'Cloud','雪花':'Snowflake','雨伞':'Umbrella','闪电':'Zap','茶包':'Tag','水滴':'Droplet','茶园':'Sprout','睡眠':'MoonStar','饮食':'Salad','运动':'Bike','心率':'HeartPulse','喝水':'GlassWater','体重':'Scale','心形':'Heart','星星':'Star','咖啡':'Coffee','猫咪':'Cat','狗狗':'Dog','房子':'House','购物车':'ShoppingCart','搜索':'Search','设置':'Settings','用户':'User','消息':'MessageCircle','收藏':'Bookmark','相机':'Camera','地图':'Map','定位':'MapPin','飞机':'Plane','火车':'TrainFront','音乐':'Music','耳机':'Headphones','播放':'Play','暂停':'Pause','音量':'Volume2','电台':'Radio','礼物':'Gift','花朵':'Flower2','树木':'TreePine','鱼':'Fish','苹果':'Apple','书本':'BookOpen','邮箱':'Mail','日历':'Calendar','时钟':'Clock'}
const lib=Object.keys(lucide.icons).filter(k=>/^[A-Z][A-Za-z0-9]+$/.test(k))
function knownIcon(label){
 const key=Object.hasOwn(basic,label)?basic[label]:label
 return lib.find(n=>n.toLowerCase()===String(key).toLowerCase())
}
function iconMarkup(name,color,weight){
 const root=lucide.createElement(lucide.icons[name])
 return '<g stroke="'+color+'" stroke-width="'+weight+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+root.innerHTML+'</g>'
}
const formats=[['方形海报',1080,1080],['竖屏故事',1080,1920],['官网横幅',1920,800]]
const types=['text','path','image','rect','ellipse','symbol']
const fonts={display:'Anton, Impact, sans-serif',serif:'Georgia, SimSun, serif',sans:'Inter, Microsoft YaHei, sans-serif'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const ink='#143626',lime='#daff61',cream='#fffbea'
const assets=['tea','coffee','perfume','light','upload']
const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
function layer(raw){
 const {id,type}=raw
 if(!types.includes(type)||typeof id!=='string'||!/^[a-zA-Z][\w-]{0,48}$/.test(id))throw Error('图层类型或标识无效')
 const color=(c,d)=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)?c:d
 const l={id,type,x:clamp(num(raw.x),-1500,1500),y:clamp(num(raw.y),-1500,1500),w:clamp(num(raw.w,300),5,3000),h:clamp(num(raw.h,300),5,3000),color:color(raw.color,ink),angle:num(raw.angle)%360,locked:!!raw.locked,hidden:!!raw.hidden}
 if(type==='text')Object.assign(l,{text:String(raw.text??'').slice(0,500),size:clamp(num(raw.size,60),4,800),font:Object.keys(fonts).includes(raw.font)?raw.font:'sans',align:raw.align==='center'?'center':'left'})
 if(type==='image'){
  if(!assets.includes(raw.asset))throw Error('未知图片，请指定已有产品图')
  l.asset=raw.asset
 }
 if(type==='symbol'){
  l.symbol=knownIcon(raw.symbol)
  if(!l.symbol)throw Error('不支持的图标')
  l.weight=clamp(num(raw.weight,1.8),.25,5)
 }
 if(type==='path'){
  if(!Array.isArray(raw.paths)||!raw.paths.length||raw.paths.length>16||raw.paths.some(d=>typeof d!=='string'||d.length>3000||!/^\s*[Mm][0-9.,MmLlHhVvCcSsQqTtAaZz +\s-]+$/.test(d)))throw Error('无效矢量路径，请重试')
  Object.assign(l,{stroke:color(raw.stroke,l.color),weight:clamp(num(raw.weight,1.5),0,8),outline:!!raw.outline,paths:raw.paths})
 }
 if(type==='rect')l.radius=clamp(num(raw.radius),0,500)
 if(id==='bg')Object.assign(l,{x:0,y:0,w:1000,h:1000,texture:clamp(num(raw.texture),0,1)})
 return l
}
function template(k){
 const base=[
 ['NOMA 夏日冷萃','coffee','NOMA   COFFEE','LIME\nCOLD\nBREW','夏日限定  /  青柠冷萃','¥19.9',lime,ink,'display'],
 ['山隐 · 春茶上市','tea','山 隐   /   SHANYIN','春山\n有信','西湖龙井    ·    明前春茶','¥299','#e5ead4','#254636','serif'],
 ['ÉCLAT 花香系列','perfume','É C L A T    /    PARIS','Fleur\nd’été','夏日花园    /    香氛系列','50 ML','#f9d4ca','#722335','serif']
 ][k]
 if(!base)return glyphProject()
 const [name,asset,brand,title,tag,price,bg,fg,font]=base
 return {name,boards:formats.map((_,f)=>{
  const story=f===1,wide=f===2,txt=wide?bg:fg
  const text=(id,text,x,y,w,h,size,font='sans')=>layer({id,type:'text',text,x,y,w,h,size,font,color:txt,align:story?'center':'left'})
  const product=story?[65,315,870,553]:wide?[528,-48,465,1100]:[440,88,570,820]
  const [x,y,w,h]=product
  const headline=story?title.replace('LIME\n','LIME '):wide?title.replaceAll('\n',' '):title
  return {f,layers:[
   layer({id:'bg',type:'rect',color:wide?fg:bg,texture:k===0?.8:.3}),
   text('brand',brand,53,story?31:48,story?894:600,60,wide?22:34),
   text('title',headline,story?55:48,story?97:wide?235:173,story?890:wide?462:422,story?216:wide?418:586,story?165:wide?100:k===0?194:185,font),
   layer({id:'product',type:'image',asset,x,y,w,h,angle:k===0&&!story?20:0,locked:true}),
   text('tag',tag,story?60:52,story?907:wide?785:881,story?880:430,60,wide?19:31),
   {...text('price',price,story?55:52,story?853:wide?657:762,story?890:300,80,wide?33:56,'serif'),align:story?'center':'left'}
  ]}
 })}
}
function glyphProject(){
 const layers=[layer({id:'bg',type:'rect',color:'#fff4e4'}),layer({id:'title',type:'text',text:'CAMP CLUB',x:95,y:47,w:810,h:185,size:148,font:'display',align:'center'})]
 Object.keys(art).slice(0,6).forEach((name,i)=>layers.push(layer({type:'path',id:'icon'+i,x:77+i%3*310,y:292+Math.floor(i/3)*342,w:222,h:222,paths:art[name].filter(Boolean),color:'#ff6637',stroke:'#28251e',weight:2.2})))
 return {name:'户外露营图标',boards:[{f:0,layers}]}
}
const measure=document.createElement('canvas').getContext('2d')
function svgBoard(b,images,embed=''){
 const [,W,H]=formats[b.f],sy=H/W,R=1000*sy
 const content=b.layers.filter(l=>!l.hidden).map(l=>{
  const {id,type,x,w,color}=l,y=l.y*sy,h=l.h*sy
  let body=''
  if(type==='rect')body='<rect width="'+w+'" height="'+h+'" rx="'+l.radius+'"/>'+(l.texture?'<image href="'+images.light+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" opacity="'+l.texture+'" style="mix-blend-mode:multiply"/>':'')
  if(type==='ellipse')body='<ellipse cx="'+w/2+'" cy="'+h/2+'" rx="'+w/2+'" ry="'+h/2+'"/>'
  if(type==='image')body='<image href="'+images[l.asset]+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>'
  if(type==='symbol')body='<svg width="'+w+'" height="'+h+'" viewBox="0 0 24 24">'+iconMarkup(l.symbol,l.color,l.weight)+'</svg>'
  if(type==='path')body='<svg width="'+w+'" height="'+h+'" viewBox="0 0 48 48" stroke="'+l.stroke+'" stroke-width="'+l.weight+'" stroke-linejoin="round" stroke-linecap="round">'+l.paths.map((d,i)=>'<path fill="'+(i||l.outline?'none':color)+'" d="'+d+'"/>').join('')+'</svg>'
  if(type==='text'){
   const font=fonts[l.font],weight=l.font==='sans'?700:400
   const lines=l.text.split('\n')
   measure.font=weight+' 100px '+font
   const size=Math.min(l.size,h/(1.13*lines.length),w*100/Math.max(1,...lines.map(t=>measure.measureText(t).width)))
   body=lines.map((t,j)=>'<text x="'+(l.align==='center'?w/2:0)+'" text-anchor="'+(l.align==='center'?'middle':'start')+'" y="'+(h/2+size*((j-(lines.length-1)/2)*1.13+.36))+'" font-family="'+font+'" font-size="'+size+'" font-weight="'+weight+'">'+esc(t)+'</text>').join('')
  }
  return '<g data-id="'+id+'" fill="'+color+'" transform="translate('+x+' '+y+') rotate('+l.angle+' '+w/2+' '+h/2+')">'+body+'</g>'
 }).join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 1000 '+R+'">'+embed+content+'</svg>'
}
