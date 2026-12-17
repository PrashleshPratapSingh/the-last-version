const read=(key)=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
const prefs=read('tlv.settings')||{sound:true,music:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
prefs.voices ??= true
let saved=read('tlv.save'),g=null,menu=[],index=0,talk=null,route=null
let cursor=[17,6],selected=0,hover=null
let courtyardStart=0
const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
function save(){saved=JSON.parse(JSON.stringify(g));write('tlv.save',saved)}
function cut(){
 $('fade').classList.remove('cut')
 void $('fade').offsetWidth
 $('fade').classList.add('cut')
 tone(146,1.3)
}
function choose(i){
 index=(i+menu.length)%menu.length
 menu.forEach((b,k)=>b.classList.toggle('active',k===index))
}
function buttons(el,choices){
 el.replaceChildren()
 menu=choices.map(([label,fn],i)=>{
  const b=document.createElement('button')
  b.innerHTML=label
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&index!==i){choose(i);tone(440,.08,.025)}}
  b.onfocus=()=>choose(i)
  b.onclick=()=>{listen();tone(587);fn()}
  el.append(b)
  return b
 })
 choose(0)
}
function panel(title,info,choices){
 stopVoice()
 $('overlay').hidden=false
 $('heading').textContent=title
 $('info').textContent=info
 buttons($('options'),choices)
}
function sync(){
 document.body.classList.toggle('still',!prefs.motion)
 $('sound').innerHTML='<svg viewBox="0 0 20 20"><path d="M2 8H5L10 4V16L5 12H2Z"/><path d="'+(prefs.sound?'M13 7Q16 10 13 13 M16 4Q21 10 16 16':'M13 7L19 13M19 7L13 13')+'"/></svg>Sound '+(prefs.sound?'on':'off')
 if(master)master.gain.value=prefs.sound?1:0
 write('tlv.settings',prefs)
}
function toggle(key){
 prefs[key]=!prefs[key]
 sync()
 listen()
 if(g && $('overlay').hidden)voiceLine()
}
function settings(){
 panel('Settings','',Object.keys(prefs).map((key,i)=>[
  ({sound:'Sound',music:'Music',motion:'Motion',voices:'Character chatter'})[key]+' <span>'+(prefs[key]?'On':'Off')+'</span>',
  ()=>{toggle(key);settings();choose(i)}
 ]).concat([['Back',back]]))
}
function controls(){
 panel('How to play','Follow the gold arrow. Glints mark things to inspect.\n\nWASD / arrows   Walk or move cursor\nE / Space       Interact or advance\n1–5             Choose an object\nTab             Hand over the room\nEsc             Pause or return\n\nYou can also tap to move, inspect or place an object.',[['Back',back]])
}
function credits(){
 panel('Credits','THE LAST VERSION\nA game by Prashlesh Pratap Singh\n\nInspired by late nights at university and unfinished projects.\n\nMade with Codex and ImageGen\nType  /  Jersey 10 & IBM Plex Mono',[['Back',back]])
}
function home(){
 stopVoice()
 g=null;talk=null;route=null
 $('night').classList.remove('blackout')
 $('overlay').hidden=$('play').hidden=true
 $('night').hidden=$('home').hidden=$('foot').hidden=false
 const entries=[['New Game',()=>{
  if(saved&&!saved.finished)panel('Start over?','This replaces your current save.',[['Go back',home],['Start over',start]])
  else start()
 }],['How to Play',controls],['Settings',settings],['Credits',credits]]
 if(saved&&!saved.finished)entries.unshift(['Continue',()=>begin(structuredClone(saved))])
 buttons($('titleMenu'),entries)
}
function back(){
 if(!g)return home()
 if(g.finished&&!talk&&!route)return creditsEnd()
 panel('Paused',roomNames[g.room],[['Resume',resume],['How to Play',controls],['Settings',settings],['Title Screen',home]])
}
function resume(){
 $('overlay').hidden=true
 menu=[]
 render()
 voiceLine()
}
function start(){
 begin({room:0,p:[18,7],j:[20,7],intro:true,bits:[true,false,true],build:[]})
}
function begin(data){
 g=data
 selected=0
 cursor=[17,6]
 $('home').hidden=$('foot').hidden=true
 $('play').hidden=false
 resume()
 cut()
 if(g.intro)opening()
}
function enter(room,point=starts[room]){
 g.room=room
 courtyardStart=room===5&&prefs.motion?performance.now():0
 g.p=[...point]
 g.j=[point[0]-1,point[1]]
 if(room===4)g.j=[30,6]
 if(room===6){g.build=[];g.j=[27,6]}
 hover=null
 save()
 cut()
 render()
}
function creditsEnd(){
 panel(g.finished,'THE LAST VERSION   /   '+(['The other chair','The long way home','Same time tomorrow'].indexOf(g.finished)+1)+' of 3 endings\n\nSome rooms take two people.',[
  ['Rebuild the room',()=>{g.finished=null;enter(6);resume()}],['Title Screen',home]
 ])
}
function say(lines,done,choices){
 talk={lines,done,choices}
 tone(390,.1)
 render()
 voiceLine()
}
function next(option){
 if(!talk)return
 if(talk.choices&&talk.lines.length===1&&!option)return
 stopVoice()
 if(talk.lines.length>1){
  talk.lines.shift()
  tone(talk.lines[0][0]==='P'?264:494,.08,.026,'triangle')
  render()
  voiceLine()
 }else{
  const fn=option||talk.done
  talk=null;menu=[]
  render()
  if(fn)fn()
 }
}
function nearby(){
 const [x,y]=g.p
 return objects().filter(o=>labels[o.key]&&distance(o,x,y)<=5).sort((a,b)=>distance(a,x,y)-distance(b,x,y))[0]
}
function render(){
 const edit=g.room===6&&!g.finished
 $('night').classList.toggle('blackout',g.intro&&talk&&talk.lines.length<=6)
 $('night').hidden=!g.intro
 $('play').classList.toggle('intro',g.intro)
 $('location').textContent=roomNames[g.room]
 $('clock').textContent='02:'+ [14,16,18,21,22,24,28][g.room]+' AM'
 $('goal').textContent=g.intro||g.finished?'':g.room===1&&g.power?'Take the lab stairs':g.room===2&&!g.power?'Return to the corridor':g.room===4&&g.moved?'Walk through the gate':g.room===5&&g.sat?'Open the memory file':goals[g.room]
 $('dialogue').hidden=!talk
 $('inventory').hidden=!!talk||!edit
 $('walk').hidden=!!talk||edit||!!g.finished
 $('caption').textContent=''
 if(talk){
  const [who,...text]=talk.lines[0]
  $('name').textContent={P:'Prashlesh',J:'JARVIS',S:'System'}[who]
  $('name').style.color=who==='P'?amber:who==='J'?blue:'#a4add6'
  $('line').textContent=text.join('')
  $('face').hidden=who==='S'
  portrait(who)
  $('advance').hidden=!!talk.choices&&talk.lines.length===1
  $('answers').replaceChildren()
  if(talk.choices&&talk.lines.length===1)buttons($('answers'),talk.choices.map(([s,f])=>[s,()=>next(f)]))
 }else if(edit){
  $('inventory').replaceChildren()
  items.forEach((s,i)=>button($('inventory'),marks[i]+' '+s,()=>{selected=i;render()},i===selected))
  button($('inventory'),'Undo',()=>{g.build.pop();save();render()})
  button($('inventory'),'Hand over',ending)
  $('caption').textContent='1–5 choose  /  Tap or E to place or remove  /  Tab to finish'
 }else if(!g.finished){
  const o=nearby()
  $('walk').innerHTML='<span><kbd>WASD</kbd> Move</span><span>Click to walk or inspect</span>'
  if(o)button($('walk'),'E  ·  '+labels[o.key],()=>act(),true)
  else $('walk').insertAdjacentHTML('beforeend','<span><kbd>Esc</kbd> Pause</span>')
 }
}
function button(el,text,fn,active=false){
 const b=document.createElement('button')
 b.textContent=text
 b.classList.toggle('active',active)
 b.onclick=()=>{route=null;fn()}
 el.append(b)
}
function place(){
 const [x,y]=cursor
 if([g.p,g.j].some(a=>a[0]===x&&a[1]===y))return
 const i=g.build.findIndex(a=>a[0]===x&&a[1]===y)
 if(i>=0)g.build.splice(i,1)
 else g.build.push([x,y,selected])
 tone(295+selected*65,.19)
 save()
 render()
}
function act(){
 route=null
 if(g.room===6)return place()
 const o=nearby()
 if(o)interact(o.key)
 else $('caption').textContent='Move closer to an object or tap it.'
}
function step(x,y){
 stride=performance.now()
 if(x!==g.p[0])faceLeft=x<g.p[0]
 if(g.room!==4&&!(g.room===5&&g.sat))g.j=g.p
 g.p=[x,y]
 if(g.room===4&&g.moved&&x===g.j[0]&&y===g.j[1])g.j=[30,5]
 tone(95+Math.random()*20,.09,.032,'triangle')
 save()
 render()
}
function move(dx,dy){
 route=null
 const edit=g.room===6
 const [a,b]=edit?cursor:g.p
 const x=a+dx,y=b+dy
 if(!blocked(x,y)){
  if(edit)cursor=[x,y]
  else step(x,y)
 }else{
  const o=dy===-1&&b===1?nearby():objects().find(o=>!distance(o,x,y))
  if(o?.key==='stone')pushStone(dx,dy)
  else if(o&&labels[o.key])interact(o.key)
 }
}
// Walk to a clicked tile or the nearest accessible side of a prop.
function walkTo(x,y,done,jarvis=false){
 const prop=jarvis?null:objects().find(o=>!distance(o,x,y))
 const queue=[{point:jarvis?g.j:g.p,path:[]}]
 const visited=new Set()
 for(const {point:[a,b],path} of queue){
  if(prop?distance(prop,a,b)<=1:a===x&&b===y){
   route={path,done,jarvis}
   return
  }
  for(const [dx,dy] of dirs){
   const p=[a+dx,b+dy]
   if(visited.has(String(p))||blocked(...p))continue
   visited.add(String(p))
   queue.push({point:p,path:[...path,p]})
  }
 }
}
setInterval(()=>{
 if(!route||talk||!$('overlay').hidden)return
 if(!route.path.length){
  const fn=route.done
  route=null
  if(fn)fn()
 }else if(route.jarvis){
  g.j=route.path.shift()
  tone(245,.075,.022)
 }
 else step(...route.path.shift())
},82)
function pointer(e){
 const rect=map.getBoundingClientRect()
 return [(e.clientX-rect.left)*700/rect.width,(e.clientY-rect.top)*350/rect.height]
}
map.onpointermove=e=>{
 if(!g||talk||g.room===6)return
 hover=hit(...pointer(e))
 map.style.cursor=hover?'pointer':'default'
 $('caption').textContent=labels[hover?.key]||''
}
map.onpointerleave=()=>{hover=null;if(g&&g.room!==6)$('caption').textContent=''}
map.onclick=e=>{
 if(talk)return next()
 if(g.finished)return
 const [mx,my]=pointer(e)
 const x=clamp(Math.floor(mx/20),1,33)
 if(g.room===6){
  cursor=[x,clamp(Math.round((my-24)/26),1,11)]
  place()
  return
 }
 const prop=hit(mx,my)
 if(prop)return walkTo(prop.x,prop.y,()=>interact(prop.key))
 const y=clamp(Math.round((my-depths[g.room])*11/(336-depths[g.room])),1,11)
 walkTo(x,y)
}
$('dialogue').onclick=e=>{if(!e.target.closest('#answers'))next()}
$('pause').onclick=back
$('sound').onclick=()=>toggle('sound')
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.()
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=fullscreen
function escapeMenu(){
 if($('overlay').hidden){if(g)back()}
 else if($('heading').textContent==='Paused')resume()
 else if(g?.finished&&$('heading').textContent===g.finished)home()
 else back()
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.key.toLowerCase()
 const dir=['arrowright','arrowdown','arrowleft','arrowup','d','s','a','w'].indexOf(key)
 const confirm=['enter',' ','e'].includes(key)
 if(dir<0&&!confirm&&!['escape','tab','f','m','1','2','3','4','5'].includes(key))return
 if(key==='tab'&&(!g||g.room!==6||talk||menu.length))return
 e.preventDefault()
 if(e.repeat&&(!g||menu.length||talk||dir<0))return
 listen()
 if(key==='escape')return escapeMenu()
 if(key==='f')return fullscreen()
 if(key==='m')return toggle('sound')
 if(menu.length){
  if(dir>=0){choose(index+(dir%4<2?1:-1));tone(440)}
  else if(confirm)menu[index].click()
  else if(menu[+key-1])menu[+key-1].click()
  return
 }
 if(talk){if(confirm)next();return}
 if(!g||g.finished)return
 if(dir>=0)move(...dirs[dir%4])
 else if(confirm)act()
 else if(g.room===6){
  if(key==='tab')ending()
  else if(+key){selected=+key-1;render()}
 }
})
let lastFrame=0
function frame(t){
 if(t-lastFrame>40){
  lastFrame=t
  if(!g||g.intro)weather(prefs.motion?t:0)
  else {
   const focus=g.room===6&&!g.finished?cursor[0]:g.p[0]
   const overflow=Math.max(0,map.clientWidth-innerWidth)
   map.style.left=-clamp(cellX(focus)/700*map.clientWidth-innerWidth/2,0,overflow)+'px'
   draw(prefs.motion?t:0)
  }
 }
 requestAnimationFrame(frame)
}
sync()
home()
requestAnimationFrame(frame)
