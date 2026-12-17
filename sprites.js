// Palette and frames for the student, the companion and the room editor.
const palette={
 k:'#040718',n:'#0b112e',i:'#182452',b:'#253e7d',c:'#3881ce',l:'#81ceff',
 h:'#713836',s:'#be6350',a:'#f79b62',p:'#ffcc84',w:'#eeffff',t:'#24ddff'
}
function pixels(rows,x,y,scale=1,flip=false){
 ctx.save()
 ctx.translate(Math.round(x),Math.round(y))
 ctx.scale(flip?-scale:scale,scale)
 rows.forEach((row,v)=>{
  for(let u=0;u<row.length;u++){
   const color=palette[row[u]]
   if(color){
    ctx.fillStyle=color
    ctx.fillRect(u-Math.floor(row.length/2),v-rows.length,1,1)
   }
  }
 })
 ctx.restore()
}
const student=[
 '     l   c      ',
 '   lclcccbba    ',
 '  lbbibbbnbbaa  ',
 ' lcibnbinnnnnna ',
 '  cninnknnknkka ',
 ' lnnknkkkknkknk ',
 '  inkkkakhkahk  ',
 '  nkkskhhaaaak  ',
 '   khshhakapkk  ',
 '   kkhhhaaaapk  ',
 '  lcikhhssaak   ',
 ' lccbbkkhhkka   ',
 ' lcbbiikkkkna   ',
 '  lccbbibikkak  ',
 '  lbcbbbnakpk   ',
 '  cbibinnnksk   ',
 '  cbibinnnika   ',
 '  cibibknnnna   ',
 '  cibinkinnna   ',
 '  bnnikkknnia   ',
 '   khasknnnnk   ',
 '   kkkkikkiik   '
]
const legs=[
 ['   kiinkknnnk   ','   kinikknnnk   ','   cinnkknnik   ','   kinnkknnnk   ','   knnnkknnkk   ','  kibbbkknhhak  ','  kllllkkppppk  ','  kkkkkkkkkkkk  '],
 ['   kiik  knnk   ','  cinnk  knnik  ','  kinnk   knnk  ',' kinnk    knnik ',' knnik    knnnk ','kibbbk    knhak ','kllllk    kppppk','kkkkkk    kkkkkk'],
 ['    kiikknnk    ','    cinnknnk    ','     kinnnik    ','     kinnnnk    ','     knnnnnk    ','    kibbbhhak   ','    kllllpppk   ','    kkkkkkkkk   ']
]
const bot=[
 '       t       ',
 '       c       ',
 '   lwwwwwwwl   ',
 '  ltttttttttc  ',
 ' lcnnnnnnnnnbc ',
 ' tbnnwnnnwnnit ',
 ' tbnnwnnnwnnit ',
 '  bnnnnnnnnni  ',
 '   cbbbbbbbc   ',
 '     iccci     ',
 '       l       '
]
function halo(x,y,r,color){
 const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,color)
 gradient.addColorStop(1,'transparent')
 ctx.fillStyle=gradient
 ctx.fillRect(x-r,y-r,r*2,r*2)
}
let stride=0,faceLeft=false
function actors(t){
 const small=g.room===6
 const x=cellX(g.p[0]),y=cellY(g.p[1])
 const moving=t&&t-stride<150
 const frame=moving?1+Math.floor(t/98)%2:0
 const size=small?1:3
 const lift=moving?frame-1:Math.sin(t/400)>.45?1:0
 ctx.fillStyle='#010210ab'
 ctx.beginPath()
 ctx.ellipse(x,y,size*10,size*2,0,0,Math.PI*2)
 ctx.fill()
 pixels(legs[frame],x,y,size,faceLeft)
 pixels(student,x,y-(8+lift)*size,size,faceLeft)
 // The hood catches cool window light. Two warm stitches mark the cuff.
 ctx.save()
 ctx.translate(x,y-(8+lift)*size)
 ctx.scale(faceLeft?-size:size,size)
 ctx.fillStyle='#59a3bd'
 ctx.fillRect(-5,-11,2,1)
 ctx.fillRect(-4,-10,2,1)
 ctx.fillRect(-3,-9,3,1)
 ctx.fillStyle='#edb07a'
 ctx.fillRect(2,-10,1,3)
 ctx.fillRect(-4,-4,2,1)
 ctx.restore()
 const jx=cellX(g.j[0]),jy=cellY(g.j[1])
 const offset=small?0:Math.abs(jx-x)<45?(jx===x?(x>350?-48:48):Math.sign(jx-x)*48)-(jx-x):0
 const top=jy-(small?14:74)+Math.sin(t/390)*4
 halo(jx+offset,top-9,small?21:48,'#00cdff88')
 pixels(bot,jx+offset,top,small?1:2)
 halo(jx+offset,top-2,small?5:13,'#92fff066')
}
const propsArt=[
 ['appppa ','ahhhha ','ahhhha ','a    a ','ppppppp','hhhhhhh','h    h ','h    h '],
 ['  pp  ',' appa ','appppa','  a   ','  a   ','  a   ',' aaaa '],
 ['ppppppp','ahhhhha','ahhhhha','ahhhhha','ahhhpha','ahhhhha','ahhhhha','ahhhhha','ahhhhha'],
 ['  lttll  ',' lcccccl ','lcbbltbbc','cclccbbbc',' ibbbbbc '],
 ['  lll  ',' lccbb ','cbbbiib','iiiiink',' kkkkk '],
 ['wwwwwwwww','lwwwwwwwl','ilwwwwwli','iillwllii','ibbiibbbi','bbbbbbbbb']
]
function item(i,x,y,size=2){
 if(i===1)halo(x,y-9,49,'#ff8a3499')
 pixels(propsArt[i],x,y,size)
}
