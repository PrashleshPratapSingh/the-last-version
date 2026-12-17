const roomNames=['Room 217','East corridor','Common room','Old computer lab','Player two','The courtyard','Your turn']
// Click rectangles on a 700 x 350 stage. The walking strip is in front of the scenery.
const rooms=[
 [
  ['bed',0,165,187,135],['window',258,20,258,124],['desk',295,148,218,101],
  ['chair',215,165,79,113],['door',633,37,67,236],['books',520,190,60,84]
 ],
 [
  ['home',9,88,78,166],['soda',100,95,90,165],['window',458,88,128,95],
  ['switch',378,100,69,80],['stairs',606,47,94,207],['lounge',232,85,127,173]
 ],
 [
  ['back',0,65,85,200],['sofa',95,160,164,99],['chess',260,190,140,68],
  ['rock',196,272,42,35],['window',350,42,255,131],['lab',635,75,65,180]
 ],
 [
  ['back',0,65,80,202],['server',85,65,76,190],['pc',543,135,142,116],
  ...[185,275,364,450].map(x=>['dead',x-8,142,62,70])
 ],
 [['gate',593,44,106,185],['stone',315,266,30,30]],
 [
  ['tree',0,32,139,205],['pond',453,179,245,70],['pair',279,164,116,70],
  ['memory',509,225,47,36]
 ],[]
]
const labels={bed:'Unmade bed',desk:'Laptop',chair:'Spare chair',door:'Hallway',books:'Books',home:'Room 217',soda:'Vending machine',switch:'Breaker panel',stairs:'Lab stairs',lounge:'Common room',back:'Corridor',sofa:'Sofa',chess:'Chessboard',rock:'Doorstop',lab:'Old lab',server:'Server',pc:'Terminal',dead:'Sleeping PC',gate:'Next room',stone:'Loose stone',pond:'Pond',pair:'Sit together',memory:'Memory file',tree:'Tree'}
const starts=[[18,7],[6,7],[6,7],[6,6],[5,6],[9,8],[6,6]]
const items=['Chair','Lamp','Door','Pond','Rock']
const marks=['h','*','>','~','o']
const map=$('map')
const ascii=createAsciiRenderer(map)
const ctx=ascii.context
const amber='#ffb35f',blue='#78d6ff'

const scenes=['hostel','lab','garden'].map(name=>{
 const image=new Image()
 image.src='assets/'+name+'.png'
 return image
})
const depths=[277,258,265,278,224,247]
const cellX=x=>x*20+10
const cellY=y=>g.room===6?y*26+24:depths[g.room]+y*(336-depths[g.room])/11
const clamp=(value,low,high)=>Math.min(high,Math.max(low,value))
function objects(){
 return rooms[g.room].filter(([key])=>!(key==='rock'&&g.rock)&&!(key==='memory'&&!g.sat))
 .map(([key,left,top,width,height])=>{
  const [x,y]=key==='stone'?g.stone||[16,8]:[clamp(Math.floor((left+width/2)/20),1,33),key==='rock'?7:1]
  if(key==='stone'){
   left=cellX(x)-15
   top=cellY(y)-26
  }
  return {key,x,y,left,top,width,height}
 })
}
function distance(o,x,y){
 return Math.abs(o.x-x)+Math.abs(o.y-y)
}
function blocked(x,y){
 return x<1||y<1||x>33||y>11||(g.room===4&&distance(objects()[1],x,y)===0)
}
function hit(x,y){
 return objects().reverse().find(o=>x>=o.left&&x<=o.left+o.width&&y>=o.top&&y<=o.top+o.height)
}
function scene(t){
 const image=scenes[Math.floor(g.room/2)]
 ctx.fillStyle='#030918'
 ctx.fillRect(0,0,700,350)
 if(!image.naturalWidth)return
 const half=image.naturalHeight/2
 const reveal=g.room===5&&prefs.motion&&courtyardStart?Math.min(1,(performance.now()-courtyardStart)/1650):1
 ctx.save()
 ctx.beginPath()
 ctx.rect(0,0,Math.floor(reveal*700),350)
 ctx.clip()
 ctx.drawImage(image,0,g.room%2*half+1,image.naturalWidth,half-2,0,0,700,350)
 const pools=[
  [[432,145,90],[408,295,53]],[[48,73,52],[278,71,60],[581,67,65]],
  [[324,98,78],[327,215,40]],[[607,143,58]],[[44,124,53],[647,159,100]],
  [[48,73,45],[163,88,52]]
 ]
 ctx.save()
 ctx.globalCompositeOperation='screen'
 ctx.globalAlpha=.72+.08*Math.sin(t/820)
 for(const [x,y,r] of pools[g.room])halo(x,y,r,'#fd9c3a60')
 ctx.restore()
 ctx.fillStyle='#02072730'
 ctx.fillRect(0,0,700,350)
 const props=objects()
 const pane=props.find(o=>o.key==='window')||(g.room===3?{left:170,top:54,width:358,height:92}:null)
 if(pane){
  ctx.fillStyle='#7dd5ff77'
  for(let i=0;i<90;i++){
   const x=pane.left+(i*83.3)%pane.width
   const y=pane.top+((i*67+t*(.07+.02*(i%4)))%(pane.height-8))
   ctx.fillRect(Math.floor(x),Math.floor(y),1,3+i%5)
  }
 }
 if(g.room===0){
  halo(432,144,72,'#ff922a44')
  if(t%1300<810){ctx.fillStyle='#fff';ctx.fillRect(389,174,6,2)}
 }
 if(g.room===1){
  g.bits.forEach((bit,i)=>{
   const x=399+15*i
   ctx.fillStyle=bit?'#86ffac':'#ff5632'
   ctx.fillRect(x-3,135,6,3)
   halo(x,136,11,bit?'#64ff8199':'#ff401188')
  })
 }
 if(g.room>=4){
  for(let i=0;i<30;i++){
   ctx.fillStyle='rgba(255,202,91,'+(.45+.42*Math.sin(i+t/640))+')'
   ctx.fillRect((i*103)%691+7*Math.sin(i+t/900),95+i*63%156+6*Math.cos(i+t/870),2,2)
  }
 }
 for(const o of props){
  const x=Math.round(o.left+o.width/2)
  if(o.key==='rock'||o.key==='stone')item(4,x,o.top+o.height,4)
  if(o.key==='memory')item(5,x,o.top+23,3)
  if(talk||g.finished)continue
  const active=o.key===target()
  const y=Math.round(o.top+(active?o.height*.27:o.height*.4)+2*Math.sin(t/300+o.x))
  if(active){
   halo(x,y,25,'#ff9435bb')
   pixels(['kkkkkkkkkkk','kpppppppppk',' kpppppppk ','  kpppppk  ','   kpppk   ','    kpk    ','     k     '],x,y,2)
  }else{
   halo(x,y,10,'#00081bee')
   ctx.fillStyle=hover?.key===o.key?amber:'#fff4d5de'
   ctx.fillRect(x-1,y-5,2,10)
   ctx.fillRect(x-4,y-1,8,2)
   ctx.fillRect(x-2,y-2,4,4)
  }
 }
 ctx.restore()
 if(reveal<1){ctx.fillStyle=blue;ctx.fillRect(reveal*700,0,2,350)}
}
function atelier(){
 ctx.fillStyle='#060e22'
 ctx.fillRect(0,0,700,350)
 halo(346,155,380,'#184b85bd')
 for(let y=1;y<12;y++)for(let x=1;x<34;x++){
  ctx.fillStyle='#abcfff44'
  ctx.fillRect(cellX(x),cellY(y),2,2)
 }
 if(!g.finished){
  const x=cellX(cursor[0]),y=cellY(cursor[1])
  ctx.strokeStyle=amber
  ctx.lineWidth=2
  ctx.strokeRect(x-10,y-21,20,25)
  ctx.globalAlpha=.55
  item(selected,x,y)
  ctx.globalAlpha=1
 }
}
function draw(t){
 if(g.room===6)atelier()
 else scene(t)
 for(const [x,y,i] of g.build)item(i,cellX(x),cellY(y))
 actors(t)
 ascii.present()
}
