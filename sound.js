let audio,master,beat=0
let chatterTimers=[]
function stopVoice(){
 for(const timer of chatterTimers)clearTimeout(timer)
 chatterTimers=[]
}
function voiceLine(){
 stopVoice()
 if(!talk||!prefs.voices||!prefs.sound||document.hidden)return
 const [speaker,...letters]=talk.lines[0]
 if(speaker==='S')return
 const words=letters.join('').match(/[\p{L}]+/gu)||[]
 const root=speaker==='J'?625:315
 words.slice(0,8).forEach((word,i)=>{
  const pitch=root*[1,1.12,1.06,.94][(word.length+i)%4]
  chatterTimers.push(setTimeout(()=>tone(pitch,.085,speaker==='J'?.024:.03,speaker==='J'?'sine':'triangle'),i*110))
 })
}
// A slow felt-key impression: soft attack, a quiet overtone, and a long tail.
function felt(midi,volume){
 const hz=440*2**((midi-69)/12)
 tone(hz,4.2,volume)
 tone(hz*2.003,1.65,volume*.18)
}
function tone(hz,length=.09,level=.045,type='sine'){
 if(!audio||!prefs.sound||document.hidden)return
 const osc=audio.createOscillator(), gain=audio.createGain(),t=audio.currentTime
 osc.type=type
 osc.frequency.value=hz
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.exponentialRampToValueAtTime(level,t+.012)
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 osc.connect(gain).connect(master)
 osc.start()
 osc.stop(t+length+.02)
}
function listen(){
 if(!prefs.sound||!window.AudioContext)return
 if(audio){if(audio.state==='suspended')audio.resume();return}
 audio=new AudioContext()
 master=audio.createGain()
 master.connect(audio.destination)
 const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.035
 const rain=audio.createBufferSource(), filter=audio.createBiquadFilter()
 rain.buffer=buffer
 rain.loop=true
 filter.frequency.value=770
 rain.connect(filter).connect(master)
 rain.start()
 const chords=[[45,57,60,64,71],[41,57,60,64],[48,55,62,64,67],[43,55,59,62,69]]
 setInterval(()=>{
  if(!prefs.music||document.hidden)return
  const [bass,...notes]=chords[beat++%chords.length]
 felt(bass,.017)
 notes.forEach((note,i)=>setTimeout(()=>{if(prefs.music)felt(note,.013)},340+i*480))
 },4800)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)stopVoice()
 else if(g&&$('overlay').hidden)voiceLine()
 if(audio) master.gain.value=document.hidden||!prefs.sound?0:1
})
