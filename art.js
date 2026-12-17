const $ = id => document.getElementById(id)
const logo = $('logo').getContext('2d')
const font = {
 T:[63,63,12,12,12,12,12,12,12],
 H:[51,51,51,63,63,51,51,51,51],
 E:[63,63,48,62,62,48,48,63,63],
 L:[48,48,48,48,48,48,48,63,63],
 A:[30,63,51,51,63,63,51,51,51],
 S:[31,63,48,62,31,3,3,63,62],
 V:[51,51,51,51,51,51,51,30,12],
 R:[62,63,51,51,62,60,54,51,51],
 I:[3,3,3,3,3,3,3,3,3],
 O:[30,63,51,51,51,51,51,63,30],
 N:[51,51,59,59,63,55,55,51,51]
}
function titleArt(){
 for(const [row,title] of ['THE LAST','VERSION'].entries()){
  let left=0
  for(const c of title){
   if(c===' '){left+=22;continue}
   const width=c==='I'?2:6
   font[c].forEach((v,y)=>{
    for(let x=0;x<width;x++) if(v & (1<<(width-1-x))){
     const a=left+x*9,b=row*105+y*10
     logo.fillStyle='#344973'
     logo.fillRect(a,b+5,9,10)
     logo.fillStyle=y===8?'#ebddc5':'#fff3d9'
     logo.fillRect(a,b,9,10)
     for(let i=0;i<3;i++){
      logo.fillStyle='rgba(28,32,53,'+Math.random()*.22+')'
      logo.fillRect(a+Math.floor(Math.random()*8),b+Math.floor(Math.random()*9),2,2)
     }
    }
   })
   left+=(width+1)*9
  }
 }
 logo.fillStyle='#ff9e46'
 logo.fillRect(409,175,54,20)
}
titleArt()
const rain=$('weather').getContext('2d')
const drops=Array.from({length:190},()=>[Math.random(),Math.random(),Math.random()])
function weather(t){
 rain.clearRect(0,0,836,470)
 rain.fillStyle='#66cfff'
 if(t%1400<840)rain.fillRect(551,309,9,3)
 for(const [a,b,s] of drops){
  const y=(b*286+t*(.12+s*.12))%286
  const x=438+((a*400+400-y*.19)%400)
  if((y>29&&y<46)||(x>642&&x<660)||(y>203&&x>615)||(y>229&&x<496))continue
  rain.fillStyle='rgba(160,210,255,'+(.1+s*.38)+')'
  rain.fillRect(Math.floor(x),Math.floor(y),1,3+5*s)
 }
}
function portrait(who){
 const ctx=$('face').getContext('2d')
 ctx.clearRect(0,0,24,24)
 const sprite=who==='J'?[
 '      b    ','      b    ',' bbbbbbbbb ','bwwwwwwwwwb','bw.......wb','bw.b...b.wb','bw.b...b.wb','bw.......wb',' bwwwwwwwb ','   bbbbb   ']:[
 '   oo  o   ','  ohhhhho  ',' ohhhhhhhh ','ohhhhhhhhhh',' hhhahahha ',' hhaaaaaaa ','  oaaahaah ','   oaaaaaa ','   hhhaao  ',' bbhhhhhhbb','bbhhbhhbhhb']
 const colors={o:'#e28444',h:'#17203d',a:'#ffbd78',b:'#579fe0',w:'#adf1ff','.':'#0a1024'}
 sprite.forEach((row,y)=>[...row].forEach((p,x)=>{
  if(colors[p]){ctx.fillStyle=colors[p];ctx.fillRect(1+x*2,1+y*2,2,2)}
 }))
}
