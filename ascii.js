// The game paints into its usual logical coordinates. Each cell in the
// visible canvas is a tinted monospace glyph selected from that painting.
function createAsciiRenderer(display) {
  const scene = document.createElement('canvas')
  scene.width = 700
  scene.height = 350
  const output = display.getContext('2d', {alpha:false})
  const samples = document.createElement('canvas').getContext('2d', {willReadFrequently:true})
  const glow = document.createElement('canvas').getContext('2d')
  const cellWidth = 8, cellHeight = 12
  const chars = " .,:;-+oxO8#%@/\\|=~*"
  const atlas = document.createElement('canvas').getContext('2d')
  atlas.canvas.width = chars.length * cellWidth
  atlas.canvas.height = cellHeight
  atlas.font = 'bold 12px monospace'
  atlas.textAlign = 'center'
  atlas.textBaseline = 'middle'
  atlas.fillStyle = '#fff'
  for (let i=0; i<chars.length; i++) {
    atlas.fillText(chars[i], (i+.5)*cellWidth, cellHeight/2)
  }
  const glyphs = Array.from(chars, (_,i)=>{
    const mask = atlas.getImageData(i*cellWidth,0,cellWidth,cellHeight).data
    return Float32Array.from({length:cellWidth*cellHeight}, (_,n)=>mask[4*n+3]/255)
  })
  let frame, lights, luma, columns, rows, localMask
  let canRead = true

  function resize() {
    const count = Math.min(400,Math.max(150,Math.round(display.clientWidth/3.45)))
    if (count===columns) return
    columns = count
    rows = Math.round(columns/3)
    display.width = columns*cellWidth
    display.height = rows*cellHeight
    samples.canvas.width = glow.canvas.width = columns
    samples.canvas.height = glow.canvas.height = rows
    frame = output.createImageData(display.width,display.height)
    lights = glow.createImageData(columns,rows)
    luma = new Float32Array(columns*rows)
    localMask = null
  }

  function character(i, x, y, level) {
    // Carry edges across neighboring cells using slashes, bars and dashes.
    const left = x ? luma[i-1] : level
    const right = x+1<columns ? luma[i+1] : level
    const up = y ? luma[i-columns] : level
    const down = y+1<rows ? luma[i+columns] : level
    const dx = right-left, dy = down-up
    if (Math.abs(dx)+Math.abs(dy)>29 && level<166) {
      if (Math.abs(dx)>Math.abs(dy)*2) return 16
      if (Math.abs(dy)>Math.abs(dx)*2) return level>75 ? 17 : 5
      return dx*dy>0 ? 14 : 15
    }
    const grain = ((x*331 ^ y*109 ^ x*y*31)&15)-7
    return Math.min(13,Math.max(1,Math.floor(Math.sqrt(Math.max(0,level+grain))*.98)))
  }

  function paint(rgb) {
    const dst = frame.data
    for(let i=0; i<luma.length; i++){
      const k=i*4
      luma[i]=rgb[k]*.26+rgb[k+1]*.58+rgb[k+2]*.16
    }
    for(let i=0; i<luma.length; i++){
      const x=i%columns, y=Math.floor(i/columns), k=i*4
      const level=luma[i]
      const mask=glyphs[character(i,x,y,level)]
      const cool=Math.max(0,rgb[k+2]-rgb[k])
      const red=rgb[k]*1.04
      const green=rgb[k+1]+cool*.16
      const blue=rgb[k+2]-cool*.13
      const power=Math.max(0,(level-72)/95)
      lights.data[k]=red*power
      lights.data[k+1]=green*power
      lights.data[k+2]=blue*power
      lights.data[k+3]=255
      let offset=(y*cellHeight*display.width+x*cellWidth)*4
      const base=.37+level*.00135
      for(let v=0, n=0; v<cellHeight; v++){
        for(let u=0; u<cellWidth; u++,n++){
          const ink=base+mask[n]*1.42
          dst[offset++]=red*ink+2
          dst[offset++]=green*ink+5
          dst[offset++]=blue*ink+9
          dst[offset++]=255
        }
        offset+=(display.width-cellWidth)*4
      }
    }
    output.putImageData(frame,0,0)
    glow.putImageData(lights,0,0)
    output.save()
    output.globalCompositeOperation='screen'
    output.globalAlpha=.87
    // Blur at cell resolution before enlarging the pools of light.
    samples.save()
    samples.clearRect(0,0,columns,rows)
    samples.filter='blur(3px)'
    samples.drawImage(glow.canvas,0,0)
    samples.restore()
    output.drawImage(samples.canvas,0,0,display.width,display.height)
    output.globalAlpha=.56
    output.drawImage(glow.canvas,0,0,display.width,display.height)
    output.restore()
  }

  // Browsers may restrict reading image pixels when opening index.html
  // from disk. Composite the scene through a character mask in that case.
  function masked() {
    if(!localMask){
      localMask=document.createElement('canvas')
      localMask.width=display.width
      localMask.height=display.height
      const m=localMask.getContext('2d')
      m.fillStyle='#525252'
      m.fillRect(0,0,display.width,display.height)
      for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
        const i=2+((x*37 ^ y*71 ^ x*y*13) % 17)
        m.drawImage(atlas.canvas,i*8,0,8,12,x*8,y*12,8,12)
      }
    }
    output.save()
    output.filter='brightness(155%)'
    output.imageSmoothingEnabled=false
    output.drawImage(samples.canvas,0,0,display.width,display.height)
    output.filter='none'
    output.globalCompositeOperation='multiply'
    output.drawImage(localMask,0,0)
    output.globalCompositeOperation='screen'
    output.globalAlpha=.3
    output.filter='blur(12px)'
    output.drawImage(scene,0,0,display.width,display.height)
    output.restore()
  }
  function present(){
    resize()
    samples.drawImage(scene,0,0,columns,rows)
    if(canRead){
      try {
        paint(samples.getImageData(0,0,columns,rows).data)
        return
      }catch(error){
        if(error.name!=='SecurityError')throw error
        canRead=false
      }
    }
    masked()
  }
  return {context:scene.getContext('2d'),present}
}
