const goals=['Step into the hallway','Restore power to the lab','Find the old lab','Open the live terminal','Push the stone to distract JARVIS','Sit beside JARVIS','Make a room for JARVIS']
function target(){
 return ['door',g.power?'stairs':'switch',g.power?'lab':'back','pc',g.moved?'gate':'stone',g.sat?'memory':'pair',''][g.room]
}
function opening(){
 say([
 'JYou typed “Fancy a game?” in the search box.',
 'PI know. I was trying to remember who I used to send that to.',
 'JMe. You always forgot the question mark.',
 'PYou always said yes anyway.',
 'S02:14 AM   /   CAMPUS POWER LOST',
 'JThere’s an invitation from the old computer lab. It says, “Fancy a game”.',
 'PNo question mark?',
 'JNo. There’s something else. It says you already said yes.',
 'PI didn’t.',
 'JI checked the date. You said yes three years ago.'
 ],()=>{g.intro=false;save();render();cut()})
}
const banter={
 bed:['JYou set five alarms for tomorrow.','POne of us is going to the gym.','JI look forward to watching you negotiate with all five.'],
 desk:['Smain.cpp    /    1 line','PAt least it compiles.','JIt’s a comment.'],
 chair:['JYou cleared the other chair.','PYeah. Someone might come over.','JI’ll remind you to keep the laundry off it.'],
 books:['PCompiler Design. Automata Theory.','JAnd a packet of biscuits doing most of the structural work.'],
 sofa:['PFound a coin.','JYour startup has secured funding.'],
 chess:['PYou remember teaching me chess?','JYou taught me. Then you accused me of cheating.','PYou considered every possible move.','JYou considered two. One was illegal.'],
 server:['SLOCAL QUEUE   /   1 scheduled invitation delivered at 02:14','PSo that’s how the message got out.'],
 dead:['PDead.','JIt’s a university computer. Give it a semester.'],
 tree:['PThe tree’s leaning.','JIt’s listening.'],
 pond:['PThe pond is square.','JIt’s an ASCII pond.','PPlease tell me you haven’t named the fish.','J…Which one?'],
 gate:['PYou’re in the way.','JYeah.','PPathfinding broken again?','JLast time I walked into a pond for six hours. I know how a door works.']
}
function breaker(){
 const state=g.power?'ON':'OFF'
 if(g.power)return say(['SLab power  /  '+state])
 const switches=g.bits.map(bit=>bit?'ON':'--')
 say(['SEach switch flips itself and its neighbors. Light all three.'],null,
 switches.map((v,i)=>[(i+1)+'  '+v,()=>{
  g.bits=g.bits.map((b,k)=>Math.abs(k-i)<=1?!b:b)
  tone(180+i*95)
  if(g.bits.every(Boolean)){
   g.power=true
   save()
   say(['SOLD LAB   /   POWER RESTORED','JThe lab kept your old reply. “Yes. After exams.”','PThat sounds like me.','JThere’s a new timestamp next to it. Someone reopened the save tonight.'])
  }else breaker()
 }]).concat([['Leave',()=>render()]]))
}
function interact(key){
 if(banter[key]&&!(key==='gate'&&g.moved))return say(banter[key])
 switch(key){
 case 'window':
  say(['PIt’s raining inside the map.','JYou asked for accurate weather.'])
  break
 case 'door':enter(1);break
 case 'home':enter(0);break
 case 'back':enter(1,[16,8]);break
 case 'soda':
  say(['PThe vending machine gets backup power?','JIt contains food.','PSo do I.','JIt also returns change. You still owe me twenty rupees.'])
  break
 case 'switch':breaker();break
 case 'lounge':enter(2);break
 case 'rock':
  say(['JA rock.','PA useful rock.'],null,[['Pocket it',()=>{
   g.rock=true
   save()
   say(['JAdding “geologist” to your résumé.'])
  }],['Leave it',render]])
  break
 case 'lab':case 'stairs':
  if(!g.power)return say(['JMagnetic lock. Try the breaker in the corridor.'])
  enter(3)
  break
 case 'pc':
  say(['STWO_PLAYERS.EXE   /   Last played 3 years ago','POh. Our game. I thought I lost it when I wiped the laptop.','PThere’s a new room. Created at two fourteen. Author: Player Two.','JThat was my slot.','PYou had an editor?','JI had a lot of time.'],()=>enter(4))
  break
 case 'stone':
  pushStone(1,0)
  break
 case 'gate':
  say(['JCan I make the next room?','PSure. Start with a chair.','JI don’t sit.','PYou can still have a chair. I have a gym membership.'],()=>{
   enter(5)
   say(['JWait. I’m still drawing.','PYou built this whole thing?','JTry the chairs.'])
  })
  break
 case 'pair':
  g.sat=true
  g.p=[15,1]
  g.j=[18,1]
  if(g.rock)g.build=[[16,8,4]]
  save()
  say([...(g.rock?['PIs that my rock?','JAdmission is free. Please respect the collection.']:[]),
   'JThis is where I’d sit.','PYou could’ve picked anywhere in the world.','JThis is the view from your window.','PThere’s no pond outside my window.','JI know. I wanted a pond.','PAnd the other chair?','JI was hoping you’d want one.','SA file surfaces in the water.'])
  break
 case 'memory':
  if(!g.sat)return say(['SWaiting for both players to sit down.'])
  say(['SOLD SAVE   /   A note to JARVIS','P“If I ever stop asking you to play, ask me first. I’ll probably say after exams. Ask again.”','PI remember writing that. Did the lab send it automatically?','JIt reminded me tonight. Sending it was my decision.','PYou could’ve just asked me in my room.','JLast time I asked you something, you said, “What do you need?” I wanted to see if you’d come when I didn’t need anything.','PI would’ve come.','JYou did.','PYour turn, then. What do you want to play?','JA room you made for me. You can leave it unfinished.'],()=>enter(6))
  break
 }
}
function pushStone(dx,dy){
 const [x,y]=g.stone||[16,8]
 if(!blocked(x+dx,y+dy))g.stone=[x+dx,y+dy]
 g.j=[x,y]
 if(!g.stone)g.j=[x,y-1]
 if(!g.moved){
  g.moved=true
  say(['JOh, come on. You left that in?','PYou wrote the part that chases the rock.','JI like the rock.'])
 }
 save()
}
function ending(){
 const count=i=>g.build.filter(o=>o[2]===i).length
 if(!count(0)&&!count(2))return say(['JGive me a chair or a door. Somewhere to sit or somewhere to go.'])
 const door=count(2)>0
 const together=count(0)>1
 const intro=count(4)?['JYou remembered the rock.']:count(3)?['JI’m calling the fish Prashlesh.','PAbsolutely not.','JPrashlesh Junior, then.']:[]
 const lines=door?['JYou left the door open.','PWant to see what’s outside?','JOnly if you let me pick the way.','PYou once walked into a pond for six hours.','JI know a shortcut.']:
 together?['JWhich chair is mine?','PThe one with the good view. I moved the laundry.','JYou remembered.','PFancy a game?','JYes. Even without the question mark.']:
 ['JOne chair.','PI think I’d like a little time to myself.','JOkay.','PSame time tomorrow?','JI’ll bring the rock.']
 const finish=()=>{
  const goal=g.build.find(o=>o[2]===(door?2:0))
  g.finished=door?'The long way home':together?'The other chair':'Same time tomorrow'
  if(together&&!door)g.p=g.build.filter(o=>o[2]===0)[1].slice(0,2)
  render()
  walkTo(goal[0],goal[1],()=>{
   save()
   const last=door?['PTomorrow you send the invite.','JI’ve already picked the game.']:
    together?[]:['PWait. Let me send the invite this time.','JI’ll say yes.']
   say([...intro,...lines,...last],creditsEnd)
  },true)
 }
 if(!door&&!together)say(['PJust one chair?'],null,[['Keep it',finish],['Add another',render]])
 else finish()
}
