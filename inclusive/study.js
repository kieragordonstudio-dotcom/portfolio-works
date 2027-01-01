const assets={"current.jpg": "inclusive/current.jpg", "flats.png": "inclusive/flats.png", "lineup.png": "inclusive/lineup.png", "prototype.jpg": "inclusive/prototype.jpg", "v4.jpg": "inclusive/v4.jpg"};const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const stage=$('#folio'),c=$('#dress'),cover=$('#cover'),reduce=location.search==='?still'?Object.assign(new EventTarget(),{matches:true}):matchMedia('(prefers-reduced-motion:reduce)')
const clamp=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t
let chapter=0,part=0,model,pts=[],state=[-.27,0,0,1,0],book=1,photoIndex=0
let ticket=0,raf=0,automatic=false,shown=false,drag=null,ready=false,job=0
const el=id=>document.getElementById(id)
let audio=null,enabled=location.hash!=='#silent',cc=false,clock=null,lastLine='',pose=null
let hold=null
let surprise=-1,reaction=-1,place=null,lastBoxTime=0
function react(r){reaction=r;surprise=performance.now()}
function layout(){
 const w=stage.clientWidth,h=stage.clientHeight,m=innerWidth<=780,now=performance.now()
 const aside=chapter===7||stage.dataset.reveal==='true',reading=chapter>0
 let width=aside?Math.min(w*.265,h*.28):reading?(m?Math.min(.39*w,.275*h):Math.min(.304*w,.43*h)):m?Math.min(.513*w,.36*h):Math.min(.346*w,.53*h)
 let x=(m?.849:.876)*w,y=(m?.92:.86)*h
 if(reading)y=(m?.96:.927)*h
 if(aside){x=(m?.91:.911)*w;y=.982*h}
 if(chapter===9){y=.87*h;x=.89*w}
 if(chapter===3||chapter===4)y=.963*h
 if(!reduce.matches){
  const u=Math.min(1,(now-surprise)/750)
  if(!aside){
   if(pose){x-=w*(m?.016:.035)*pose.weight;y-=h*(m?.04:.055)*pose.weight}
   if(drag){x-=w*.02;y-=h*.041}
   if(chapter===0&&shown)y-=h*(part===0?.105:part===1?0:.023)
   if(chapter===9)y-=h*(trailStep===1?.088:0)
   if(m&&reading)y=Math.max(y,.887*h)
   y-=Math.sin(Math.PI*u)*h*(reaction===0?.055:.018)
  }
  const beat=judgement(now)
  y-=h*beat
  if(chapter===0&&shown&&drag?.mode==='turn')x+=w*.019*Math.sin(state[0])
  if(automatic&&clock&&clock.last>=12.1&&clock.last<=15.7)x-=w*(m?.009:.019)
  const k=1-Math.exp(-Math.max(1,now-lastBoxTime)/89)
  if(place&&w===place.screen){
   x=Math.abs(x-place.x)<.16?x:lerp(place.x,x,k)
   y=Math.abs(y-place.y)<.16?y:lerp(place.y,y,k)
   width=Math.abs(width-place.width)<.16?width:lerp(place.width,width,k)
  }
 }
 if(place&&x!==place.x&&y===place.y)actor.uncache()
 place={x,y,width,screen:w};lastBoxTime=now
 return {x:x-.55*width,y:y-.942*width*.92,w:width,h:width*.92}
}
const actor=createTilt({el,motion:reduce,box:layout,chapter:()=>'fashion',audio:()=>audio,enabled:()=>enabled,
 noise:()=>{},clack:()=>{},motor:()=>{},isFilm:()=>true,frame:animate},tiltSprites)
const A=actor.actions
const ease=x=>(x=clamp(x),x*x*(3-2*x)),step=(t,a,b)=>ease((t-a)/(b-a))
function line(s=''){
 if(lastLine===s)return
 lastLine=s;$('#line').textContent=s
}
function captions(){
 $('#cc').setAttribute('aria-pressed',cc||!enabled)
 $('#subtitle').style.visibility=cc||!enabled?'visible':'hidden';$('#cc').disabled=!enabled
 $('#audio').textContent=enabled?'Sound on':'Sound off'
 $('#audio').setAttribute('aria-pressed',enabled)
}
function stop(){
 haltSweep()
 stage.dataset.reveal='false';ticket++;cancelAnimationFrame(raf);hold=null;clock=null;track.pause();automatic=false;pose=null
 $('#play').textContent=shown?'Replay with Tilt':(model?'Explore in 3D ↗':'Explore drawings ↗');line()
}
const track=new Audio('data:audio/mpeg;base64,'+tiltSprites.drVoice)
track.preload='auto'
function startTrack(t){
 const owner=clock
 track.currentTime=t
 track.play().catch(err=>{if(clock===owner&&err.name!=='AbortError'){enabled=false;captions()}})
}
function run(from,to,update,complete){
 clock={from,to,at:performance.now(),update,complete,last:from,lastAt:performance.now()}
 if(enabled)startTrack(from)
}
function timeNow(now){
 if(!clock)return 0
 if(enabled&&!document.hidden){
  let t=Math.max(clock.from,track.currentTime)
  if(t>clock.last+.002){clock.last=t;clock.lastAt=now}
  if(now-clock.lastAt<1850)return t
  track.pause();enabled=false;captions();$('#audio').textContent='Retry sound';clock.at=now;clock.from=t
 }
 return clock.from+Math.max(0,now-clock.at)/1000
}
$('#audio').onclick=()=>{
 const t=timeNow(performance.now())
 enabled=!enabled;captions()
 if(clock){clock.from=t;clock.at=clock.lastAt=performance.now();clock.last=t}
 if(!enabled){track.pause();return}
 if(clock)startTrack(t)
 else if(chapter)tell()
 else if(!shown)story()
 else choose(part)
}
$('#cc').onclick=()=>{if(!enabled)return;cc=!cc;captions()}
function animate(now){
 let t=timeNow(now),level=0,f=0,target=null
 if(clock){
  const cur=clock
  if(t>=cur.to-.018){
   cur.update(cur.to);clock=null;track.pause();line();cur.complete?.()
  }else{
   cur.update(t)
   line(script.find(([a,b])=>t>=a&&t<=b)?.[2]||'')
   level=enabled&&!reduce.matches?tiltSprites.speechLevel[Math.floor(t*50)]||0:0
  }
 }
 if(hold){
  const elapsed=now-hold.at
  if(elapsed>=hold.until){hold=null;pose=null}
  else pose={point:()=>point(hold.which),weight:lerp(hold.from,1,step(elapsed,0,310))*(Number.isFinite(hold.until)?1-step(elapsed,hold.until-395,hold.until):1)}
 }
 const box=layout()
 if(pose){
  target=pose.point()
  f=reduce.matches?0:pose.weight
 }
 if(target){target.x=Math.max(2,Math.min(stage.clientWidth-2,target.x));target.y=Math.max(4,Math.min(stage.clientHeight-4,target.y))}
 let p=target||{x:box.x,y:box.y}
 const aim=actor.cue(A.point(p,{weight:f,press:1,pivot:(p.y-box.y-.51*box.h)/(.38*box.h)}))
 return actor.present(now,box,{step:reduce.matches?0:t||now/1000,view:{portrait:false},aim,playing:!!clock,faceAt:drag?0:1-f,surprise,reaction,level,cuts:reduce.matches?[]:[1.1,6.7,12.3,17.55,21.5,25.8,35,42.7,51.6,58.4]})
}
function reach(fn,t,a,b,c,d){
 pose={point:fn,weight:step(t,a,b)-step(t,c,d)}
}
function showText(title,story,quote,link,where,page=0){
 $('#heading').textContent=title;$('#story').textContent=story
 $('#evidence').textContent=link+' →';book=where;photoIndex=page
}
function local(x,y,node=c){
 let b=node.getBoundingClientRect(),r=stage.getBoundingClientRect()
 return {x:b.left-r.left+x,y:b.top-r.top+y}
}
function point(i){if(!model)return finger($('#photo'),i===0?.76:i===1?.71:.55,i===0?.33:.52);return pts[i]?local(...pts[i]):local(c.clientWidth*.6,c.clientHeight*.32)}
function reveal(yes){
 shown=yes;cover.hidden=yes&&!!model
 cover.style.clipPath='';c.style.visibility=shown&&model?'visible':'hidden'
 if(!model)$('#photo').src=assets[shown?['flats.png','lineup.png','flats.png'][part]:'lineup.png']
 $('#tools').hidden=!shown||!model;$('#join').hidden=part===2
}
function paint(){
 const [angle,upper,lower,scale,focus]=state
 const key=state.join(',')+','+c.clientWidth+','+c.clientHeight;if(key!==paint.last){model?.paint(angle,upper,scale,lower,focus);paint.last=key}
 $('#join').textContent=state[part===0?1:2]>.48?'Close':'Pull apart'
 $('#plus').textContent=scale>1.15?'Fit':'Zoom'
}
try{model=makeStudy(c,p=>{pts=p})}catch(e){model=null;c.tabIndex=-1}
const studyName=model?'3D study':'Photo study'
$('[data-go="0"]').textContent=studyName
$('#back').textContent=model?'Back to 3D ↗':'Back to photos ↗'
function tween(next,d=820,done){
 cancelAnimationFrame(raf)
 const prev=state.slice(),at=performance.now()
 next[0]=prev[0]+Math.atan2(Math.sin(next[0]-prev[0]),Math.cos(next[0]-prev[0]))
 function frame(t){
  let k=reduce.matches?1:clamp((t-at)/d),f=k*k*(3-2*k)
  state=prev.map((a,i)=>lerp(a,next[i],f));paint()
  if(k<1)raf=requestAnimationFrame(frame);else done?.()
 }
 frame(at)
}
const categories=[
 ['The shoulder','I designed this outfit for a wheelchair user. The shoulder and side seams detach to give the wearer a choice of ways into the top.','One tug here opens the shoulder.','See the shoulder drawing',6,3],
 ['The skirt','I opened the skirt down one side so it could lie flat first, then fasten around the wearer while seated.','I can open this one without touching the top.','See the skirt drawing',6,0],
 ['Two strips','I wanted less friction during a transfer. I used two narrow silk strips down the back and kept the rest of the skirt in the main fabric.','Those two pale lines? Silk. Look at the drawing.','See the silk placement',6,2]
]
function select(i){
 $('#why').hidden=false;stage.dataset.reveal='false'
 $('#start').hidden=true;if(!automatic)$('#play').textContent='Replay with Tilt';part=i;stage.dataset.active='true';stage.dataset.piece=i
 $('#eyebrow').textContent='LOOK 02   /   0'+(i+1)
 all('[data-part]').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 showText(...categories[i])
 $('#join').hidden=i===2;const sample=$('#sample'),im=$('#sample img')
 sample.hidden=false;sample.dataset.i=i
 im.src=assets[['flats.png','lineup.png','flats.png'][i]]
 im.alt=i===1?'Original line-up':'Technical drawings'
}
const destination=i=>[[-.98,1,0,1,0],[-1.32,0,1,1,0],[Math.PI+.14,0,0,1,0]][i]
function choose(i){
 stop();switchPage(0);select(i);reveal(true);const known=discover(i);model?.resize()
 const segment=known?[[32.18,35.82],[27.68,32.18],[11.84,15.78]][i]:[[3.42,6.85],[6.85,11.8],[11.84,19.85]][i],prev=state.slice(),end=destination(i)
 end[0]=prev[0]+Math.atan2(Math.sin(end[0]-prev[0]),Math.cos(end[0]-prev[0]))
 const apply=t=>{
  let s=t-segment[0],k=reduce.matches?1:step(s,.05,i===2?1.25:.76),g=reduce.matches?1:step(s,.86,1.66)
  state=prev.map((v,j)=>lerp(v,end[j],j===i+1&&i<2?g:k))
  paint()
  reach(()=>{if(i!==2)return point(i)
   const a=point(2),b=point(3),f=step(s,1.48,2.23)
   return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f)}},s,.18,.83,segment[1]-segment[0]-.86,segment[1]-segment[0]-.16)
 }
 apply(segment[0]);run(...segment,apply,()=>{pose=null;react(i===2?2:0)})
}
function reset(){
 visited.clear();explained.clear();noticed=false;storyBeat=-1;ack=0;observation=0;saved=null;$('#why').hidden=true
 $('#sample').hidden=true;stage.dataset.active='false';$('#eyebrow').textContent='KIERA GORDON   /   2023–24'
 all('[data-part]').forEach(b=>b.removeAttribute('aria-pressed'))
 showText('Inclusive Threads','High street on the outside, adaptable on the inside.','', 'Design development',1)
 $('#photo').src=assets['lineup.png'];reveal(!!model)
 state=[-.24,0,0,1,0];paint()
 $('#start').hidden=false;$('#play').textContent=(model?'Explore in 3D ↗':'Explore drawings ↗')
}
function story(){
 stop();switchPage(0);reset();react(2);automatic=true
 $('#start').hidden=true;$('#play').textContent=model?'Skip to 3D →':'Skip to photos →'
 let phase=-1
 function frame(t){
  actStory(t)
  let i=t<2.25?-1:t<6.9?0:t<11.86?1:t<20?2:t<24.48?3:4
  if(i!==phase){
   phase=i
   if(i>=0&&i<3){select(i);reveal(true)}
   if(i===3){
    $('#why').hidden=true
    $('#heading').textContent='Look 02';$('#story').textContent='One outfit, cut and made by Kiera Gordon. Four proposals in the original line-up.'
    $('#eyebrow').textContent='ORIGINAL LINE-UP   /   2023–24'
    $('#sample').hidden=true;$('#evidence').textContent='See the line-up →';book=4;photoIndex=0
   }
   if(i===4){select(0);reveal(true);$('#story').textContent=model?'Drag sideways to rotate. Pull the top or skirt down to open it. Push up to close.':'Explore the illustrations and technical flats. The 3D view needs WebGL.';$('#evidence').textContent='Design development '+String.fromCharCode(8594);book=1;photoIndex=0}
  }
  const s=(a,b)=>reduce.matches?+(t>=b):step(t,a,b)
  if(i<0)return
  if(i===3&&t>=21.96){
   stage.dataset.reveal='true';if(shown){$('#photo').src=assets['lineup.png'];reveal(false)}
   pose=null;return
  }
  state=[-.24-.74*s(2.25,3.3)-.34*s(6.52,7.35)-1.68*s(11.85,13.6)+2.76*s(20.2,22.3),
   s(3.62,4.94)-s(6,7.21),s(8.2,9.68)-s(11.1,12.56),1,0]
  paint()
  if(i===0)reach(()=>point(0),t,2.72,3.59,5.66,6.48)
  else if(i===1)reach(()=>point(1),t,7.22,8.16,10.63,11.52)
  else if(i===2)reach(()=>{let a=point(2),b=point(3),k=step(t,15,15.7);return {x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)}},t,13.5,14.29,18.21,19.37)
  else pose=null
 }
 run(0,27.6,frame,()=>{automatic=false;$('#play').textContent='Replay with Tilt';pose=null})
}
function disturb(){
 stop();if(!shown){select(0);reveal(true)}else select(part)
}
$('#play').onclick=()=>{if(!model){go(4);return}if(automatic||!shown||!visited.size)choose(0);else story()}
$('#start').onclick=story
// Tilt remembers which details the visitor chose in this session. No network or storage.
const visited=new Set(),explained=new Set()
let observation=0,ack=0,noticed=false,storyBeat=-1
function discover(i){
 const known=visited.has(i);visited.add(i)
 react(known?0:i===2?2:3)
 if(!known)observation=performance.now()
 return known
}
function checkBack(){
 if(!model||chapter||part===2||state[2]>.07||state[1]>.07||Math.cos(state[0])>-.81)return
 select(2);react(2)
 if(noticed){if(!reduce.matches)hold={from:0,which:2,at:performance.now(),until:1360};return}
 noticed=true;discover(2)
 run(starts[3],starts[4],t=>reach(()=>point(t<14.3?2:3),t,12.15,12.73,14.96,15.61),()=>{pose=null;react(3)})
}
function acknowledge(p,opened){
 if(!opened){react(3);return}
 ack=performance.now()
 if(visited.has(p)){react(0);return}
 discover(p)
 const a=starts[p+1],b=starts[p+2]
 run(a,b,t=>{if(!hold)reach(()=>point(p),t,a+1.25,a+1.83,b-.67,b-.05)},()=>{pose=null;react(0)})
}
function judgement(now){
 if(reduce.matches||chapter||!shown)return 0
 const u=(now-ack)/1000
 if(ack&&u<1.08)return Math.sin(Math.PI*clamp(u/.43))*.063+Math.sin(Math.PI*clamp((u-.43)/.36))*.026
 if(observation){
  let t=(now-observation)/1000
  if(t<1.2)return -.043*Math.sin(Math.PI*clamp(t/.64))+.03*Math.sin(Math.PI*clamp((t-.72)/.47))
 }
 return 0
}
function actStory(t){
 const beats=[[.32,2],[1.24,3],[3.78,2],[5.82,0],[7.11,3],[10.64,0],[12.11,2],[13.64,3],[18.78,0],[20.3,3],[24.64,0]]
 const i=beats.findLastIndex(pair=>pair[0]<=t)
 if(i<0||i===storyBeat)return
 storyBeat=i;react(beats[i][1])
 if(i===2||i===5)ack=performance.now()
}
function ask(){
 if(chapter===9){if(rolling)stop();else proof(trailPart,trailStep===3?0:trailStep,true);return}
 if(chapter===3||chapter===4){proof(3,0,true);return}
 if(chapter){tell();return}
 if(!automatic&&!visited.size){story();return}
 if(automatic&&shown){proof(part,0,true);return}
 const next=[1,2,3].map(d=>(part+d)%3).find(i=>!visited.has(i))
 if(next!==undefined){choose(next);return}
 const detail=[part,2,1,0,3].find(i=>!explained.has(i))
 if(detail!==undefined)proof(detail,0,true)
 else go(4)
}
$('#guide').onclick=ask
$('#greet').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();ask()},true)
all('[data-part]').forEach((b,i)=>b.onclick=()=>choose(i))
$('#evidence').onclick=()=>book===6?proof(part,2,false):go(book,photoIndex)
function spin(v){disturb();tween([state[0]+v,...state.slice(1)],380,checkBack)}
$('#left').onclick=()=>spin(-.65);$('#right').onclick=()=>spin(.65)
$('#plus').onclick=()=>{disturb();let z=state[3]>1.15;tween([...state.slice(0,3),z?1:1.64,z?0:(part===0?.59:-.42)])}
function openPart(k){
 const from=pose?.weight||0
 disturb();if(part===2)select(1)
 if(!reduce.matches)hold={from,which:part,at:performance.now(),until:1160}
 let dest=destination(part);dest[part===0?2:1]=state[part===0?2:1]
 dest[part+1]=k
 tween(dest,740,()=>react(k?0:3))
}
$('#join').onclick=()=>openPart(state[part===0?1:2]>.48?0:1)
c.onkeydown=e=>{
 let n=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)
 if(n<0)return
 e.preventDefault();if(n<2)spin(n? .55:-.55);else openPart(n-2)
}
c.onpointerdown=e=>{
 if(!shown||!model)return
 stop();react(2);select(part);c.setPointerCapture(e.pointerId)
 let b=c.getBoundingClientRect(),piece=model.hit(e.clientX-b.left,e.clientY-b.top)
 drag={x:e.clientX,y:e.clientY,piece,prev:state.slice()}
}
c.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.mode&&Math.hypot(dx,dy)>5){
  drag.mode=Math.abs(dx)>Math.abs(dy)||drag.piece<0?'turn':'pull'
  if(drag.mode==='pull'){select(drag.piece===2?1:drag.piece);if(!reduce.matches)hold={from:0,which:part,at:performance.now(),until:Infinity};line('Keep pulling. Push back up to close.')}
 }
 if(drag.mode==='turn')state[0]=drag.prev[0]+dx*6.28/c.clientWidth
 if(drag.mode==='pull'){
  const f=clamp(drag.prev[part+1]+dy/(c.clientHeight*.3))
  state[part+1]=f
  const angle=destination(part)[0]-drag.prev[0];state[0]=drag.prev[0]+Math.atan2(Math.sin(angle),Math.cos(angle))*f*.83
 }
 paint()
}
c.onpointerup=()=>{
 const d=drag;drag=null
 if(!d)return
 if(d.mode==='turn'){react(3);checkBack()}
 if(!d.mode&&d.piece>=0)choose(d.piece)
 if(d.mode==='pull'){let v=state[part+1]>.5;openPart(v?1:0);acknowledge(part,v);if(!clock&&!enabled)line(v?'There. Now compare it with Kiera’s original.':'Back together. Shall we turn it round?')}
}
c.onlostpointercapture=()=>{if(drag){drag=null;hold=null;pose=null}}
// Original plates, captions and fingertip registration in image coordinates.
const front=['lineup.png','Four proposals  /  Front and back',.203,.255],seat=front,side=front,topView=front,
 backView=['flats.png','Back construction  /  Two silk strips',.66,.63],rear=backView,sleeve=backView,drawing=['flats.png','Technical drawings  /  Front and back',.39,.24],
illustration=['lineup.png','Four proposals  /  Front and back',.203,.255]
const sections=[null,
 ['The brief','How do you put on a skirt while seated? I designed a business-casual outfit for a wheelchair user. My starting point was “High street on the outside, adaptable on the inside.”',[front,drawing],7,'Read the design questions',2],
 ['Ways in','The brief asked how someone could dress while seated. I gave the top more than one opening. Both shoulders detach and the sides open too. The skirt opens along one side so it can lie flat, then close around the wearer.',[drawing,front],8,'Try the shoulder',-1],
 ['Colour above the waist','I looked at art and spring / summer 2024 trends. In the drawings, blue moves from the sleeves of the first look to the chest of the second. Black lines frame the colour and carry it round the body.',[['lineup.png','Fronts  /  Follow the blue across the four designs',.203,.26,'front'],illustration,backView],9,'Compare the proposals',4],
 ['Four looks','I drew each proposal from the front and the back. In the first and third, colour breaks up the skirt. The fourth carries the grid down to the hem. I made look 02.',[illustration,['lineup.png','Fronts  /  01 to 04',.203,.23,'front'],['lineup.png','Backs  /  Look 02 has two long pale lines',.682,.59,'back']],10,'Study look 02',5],
 ['Look 02','The second silhouette concentrates the colour at the shoulders and chest. The skirt falls in one dark sweep. Seen seated, the blue rectangle still reads clearly above the folds at the waist.',[['lineup.png','Look 02  /  Original front illustration',.205,.32,'second'],front,seat,topView],11,'See where it opens',6],
 ['Two strips','Why stop at two? I wanted silk where it might reduce friction during a transfer, while keeping the main fabric across most of the seat. The two pale lines in the back drawing mark that choice. This was a design intention. The archive contains no friction measurements.',[['flats.png','Back construction  /  The two silk strips',.66,.63],illustration],12,'Turn the skirt round',-3],
 ['On location','One outfit, photographed standing and seated. Follow the black binding from the sleeve to the waist, then turn to the back to see how the grid changes.',[front,seat,side,topView,sleeve,backView,rear,['view2.webp','Original drawingic spread  /  Three details',.79,.46]],13,'Explore the digital build',8],
 ['Reconstruction','Could a viewer take the outfit apart using only drawings and photographs? The first AI-assisted model opened both pieces together. The current study checks which surface you touch, then moves that piece. Tilt follows the same moving seam.',[['prototype.jpg','First digital prototype  /  Both garments open together',.54,.38 ],drawing,illustration,['current.jpg','Drag to compare   /   Shoulder release',.64,.3],['v4.jpg','Early independent release   /   V4',.68,.22]],14,'Try the independent pieces',-1]
]
let index=0
function picture(i){
 const arr=sections[chapter][2]
 index=(i+arr.length)%arr.length
 let [src,caption,x,y,crop]=arr[index]
 const im=$('#art')
 if(chapter===4&&look<0)reverse=index===2
 $('#zoom').className=crop||''
 im.classList.toggle('landscape',src==='p10.jpg'||src==='p21.jpg');im.src=assets[src];im.alt=caption
 $('figcaption').textContent=caption
 $('#change').textContent='Next image  '+(index+1)+' / '+arr.length+'  →'
 $('#copy').textContent=sections[chapter][1]
 if(chapter===6&&index===3)$('#copy').textContent='The red panel runs from the neckline to the edge of the sleeve. The opening is part of that line. '
 extra();compare();register($('#zoom'))
 if(chapter===2&&index===1)$('#copy').textContent='The original brief also raises a question about dressing with limited vision. How would a wearer find each opening by touch? The archive gives no evidence of testing that question.'
}
// Editorial paths. Each stop has a named original source, crop and, when applicable, a recorded line.
const paths=[
 [
 ["How do you get into it?","My brief was business casual for a wheelchair user. I wanted to keep the shape of a blouse and give the wearer more than one way in.",seat,"full",0,.64,.29],
 ["Follow the red.","On the second drawing, look at the small red wedge beside the neck. Follow its outer edge all the way to the blue sleeve.",illustration,"second",11,.74,.19],
 ["Open the shoulder.","The dotted line travels from the neckline to the sleeve hem. I designed the shoulder and side seams to detach, giving the wearer a choice of openings.",drawing,"flats shoulder",8,.63,.4],
 ["Where it lands.","Here’s the finished top. The black binding carries that edge past the red panel. You can see the seam here. The digital study estimates how the seam opens.",topView,"close",null,.72,.35]
 ],
 [
 ["A skirt you can put on seated?","I wanted the length of a full skirt. How could the wearer get into it without having to step through a closed waistband?",seat,"full",7,.62,.56],
 ["Keep the long line.","I drew the skirt as a single dark shape under a short, geometric top. There’s no obvious opening in the front illustration.",illustration,"second",11,.77,.61],
 ["Open the skirt.","I designed one side to open from waist to hem. Laid flat, the skirt could wrap around the wearer and fasten while seated. The line on the flat shows where the edge runs.",drawing,"flats skirt",2,.65,.57],
 ["The seated shape.","In the photograph, the skirt folds across the knees and falls towards the boots. This view records the silhouette. The wrapping sequence is reconstructed from the brief.",seat,"full",null,.62,.61]
 ],
 [
 ["Why two strips?","A transfer brought up a different question. Where could I use silk to help reduce friction while keeping most of the skirt in the main fabric?",rear,"close",3,.55,.43],
 ["Turn the drawing over.","The front looks almost entirely black. At the back, two fine lines start at the waist and spread apart as the skirt widens.",illustration,"reverse",null,.62,.56],
 ["Two silk strips.","The back flat marks the two strips separately. Follow them towards the hem. The space between them stays in the main fabric.",drawing,"flats silk",4,.58,.53],
 ["Two lines in silk.","Both strips are visible on the finished skirt. Reducing friction was my intention. I don’t have a measured result to show for it.",rear,"close",null,.55,.62]
 ]
]
let trailStep=0,trailPart=0,saved=null,look=-1,reverse=false
const labels=['Shoulder','Skirt','Silk']
// One physical coordinate per source, with a common focus through the cross-fade.
// Real images stay intact. The viewport moves between them without generating in-between photographs.
paths.push([
 ["Where does the blue go?","Look at the shoulder, then the chest. Changing the position of a block changes how much colour stays visible above the lap.",topView,"",9],
 ["Four ways to place colour.","I looked at art and spring / summer 2024 trends. Across my four proposals the blue moves from a full sleeve to the chest, then below the waist.",illustration,"",10],
 ["The grid in look 02.","Black lines divide the front into panels. In the drawing the colour stops at the waist and the skirt continues in one dark sweep.",illustration,"",11],
 ["Still in view.","Seated, the fabric gathers at the waist. The blue rectangle stays above those folds. This is the second look, the only one I made.",topView,"",null]
])
labels.push('Colour')
paths[0][1][4]=null;paths[1][1][4]=null
paths[0][3][0]='The finished seam.'
paths[2][3][1]='Both silk strips are visible here. I intended them to reduce friction during transfers. I have no measurements to confirm that effect.'
for(const path of paths){
 path[3]=['The original line-up.','Look 02 was the only outfit made. The second proposal shows the colour blocks above the waist and the long dark skirt.',illustration,'',null]
}
const bounds=[
 [[.161,.016,.254,.352],[.23,.19,.473,.453],[0,.145,.999,.85]],
 [[.161,.296,.254,.959],[.221,.462,.483,.913],[.381,.007,.995,.995]],
 [[.639,.286,.734,.946],[.518,.462,.775,.923],[.006,0,.999,.965]],
 [[.049,.028,.462,.966],[.161,.016,.254,.355],[.01,.232,.998,.927]]
]
for(const row of bounds)row[2]=[0,0,1,1]
const pins=[
 [[.222,.183,.245,.261],[.382,.216,.449,.313],[.81,.356,.922,.52]],
 [[.225,.364,.249,.83],[.383,.482,.462,.839],[.741,.468,.718,.74]],
 [[.69,.336,.709,.877],[.664,.491,.706,.887],[.618,.066,.67,.826]],
 [[.075,.271,.202,.212],[.185,.204,.205,.204],[.391,.467,.57,.482]]
]
let phaseValue=0,rolling=false,followFrame=0,advanceTimer=0,portal=null,plateFrames=[],scrubMove=false,proofAt=0
const panel=$('#proofZoom'),scrub=$('#sweep')
const layers=[1,2,3].map(k=>{
 const pic=new Image();pic.alt='';pic.draggable=false;pic.className='plate';pic.setAttribute('aria-hidden','true')
 pic.onload=()=>{if(chapter===9)alignPlates()}
 panel.append(pic);return pic
})
function haltSweep(){
 clearTimeout(advanceTimer);cancelAnimationFrame(followFrame);rolling=false
 $('#tour').textContent='Play with Tilt';$('#tour').setAttribute('aria-pressed','false')
}
function alignPlates(){
 if(chapter!==9)return
 stage.style.setProperty('--caption',(el('proofText').offsetHeight+8)+'px')
 const b=panel.getBoundingClientRect(),sb=stage.getBoundingClientRect()
 portal={x:b.left-sb.left,y:b.top-sb.top,w:b.width,h:b.height}
 const windowBox=el('scene')
 Object.assign(windowBox.style,{left:portal.x+'px',top:portal.y+'px',width:b.width+'px',height:b.height+'px'})
 model?.resize();paint.last=''
 plateFrames=layers.map((pic,j)=>{
  const [l,t,r,d]=bounds[trailPart][j]
  let [x,y,X,Y]=pins[trailPart][j]
  const k=Math.min(.994*b.width/((r-l)*(pic.naturalWidth||1)),.992*b.height/((d-t)*(pic.naturalHeight||1)))
  let w=(pic.naturalWidth||1)*k,h=(pic.naturalHeight||1)*k
  const left=(b.width-w*(r+l))/2,top=(b.height-h*(d+t))/2
  const pin={x:left+x*w,y:top+y*h,X:left+X*w,Y:top+Y*h}
  Object.assign(pic.style,{width:w+'px',height:h+'px',left:left+'px',top:top+'px',clipPath:'inset('+[t,1-r,1-d,l].map(a=>a*100+'%').join(' ')+')',transformOrigin:(x*100)+'% '+(y*100)+'%'})
  return pin
 })
 displaySweep(phaseValue)
}
function displaySweep(v){
 if(chapter!==9||!portal)return
 phaseValue=Math.min(3,Math.max(0,v));scrub.value=phaseValue
 const m=step(v,.1,.92)
 el('scene').style.opacity=1-m
 if(model&&v<1.01){
  let s=step(v,0,.9)
  const target=[[.03,0,0,1.84,.795],[.012,0,0,1.345,-.336],[Math.PI,0,0,1.38,-.315],[0,0,0,1.91,.824]][trailPart]
  let a=proofBase[0];target[0]=a+Math.atan2(Math.sin(target[0]-a),Math.cos(target[0]-a))
  state=proofBase.map((x,i)=>lerp(x,target[i],s));paint()
 }
 const q=model?point(trailPart===3?4:trailPart):{x:portal.x+portal.w*.56,y:portal.y+portal.h*.43}
 const pinsNow=[{x:q.x-portal.x,y:q.y-portal.y},...plateFrames]
 const a=Math.min(2,Math.floor(v)),k=a?ease(v-a):m
 const F=pinsNow[a],G=pinsNow[a+1]
 const x=lerp(F.x,G.x,k),y=lerp(F.y,G.y,k)
 layers.forEach((pic,j)=>{
  const b=plateFrames[j],n=j+1,z=n===a?1-k:n===a+1?k:0
  pic.style.opacity=z
  pic.style.transform='translate3d('+(x-b.x)+'px,'+(y-b.y)+'px,0) scale('+(1+.062*(1-z))+')'
 })
 if(!model)el('scene').style.opacity=1-m
}
function trace(t){
 if(!trailStep)return model?point(trailPart===3?4:trailPart):local(panel.clientWidth*.55,panel.clientHeight*.46,panel)
 const b=plateFrames[trailStep-1]
 return {x:portal.x+lerp(b.x,b.X,t),y:portal.y+lerp(b.y,b.Y,t)}
}
function setStop(k){
 trailStep=k;if(k===3)explained.add(trailPart)
 const [title,text,p]=paths[trailPart][k]
 $('#question').textContent=title;$('#reason').textContent=text
 $('#lens').textContent='SHOW ME WHY   /   '+labels[trailPart].toUpperCase()+'   /   0'+(k+1)
 const src=$('#proofImg');src.src=assets[p[0]];src.alt=title+' '+text
 const note=(!k?(model?'AI-assisted 3D study · Estimated drape':'Original drawing'):k===3?'Design 02   /   '+['Shoulder','Seated','Back','Chest'][trailPart]:k===1&&trailPart===3?'Four proposals   /   Front':k===1||trailPart===3?'Look 02   /   Original illustration':'Look 02   /   Technical drawing')
 el('folioNote').textContent=note
 panel.setAttribute('aria-label',k?'Open original. '+note:'Continue to the drawing')
 scrub.setAttribute('aria-valuetext',note)
 $('#advance').textContent=['Find the design',trailPart===3?'Isolate look 02':'Trace the cut','See the line-up',saved?'Back to my garment':trailPart===3?'Compare all four':model?'Try it in 3D':'View photos'][k]+' →'
 $('#another').textContent=labels[(trailPart+1)%4]+' →'
 el('resume').textContent=saved?'← My garment':'← '+studyName
 all('#trail button').forEach((b,r)=>{b.setAttribute('aria-current',r===k);if(r===2)b.textContent=trailPart===3?'03 Look 02':'03 Cut'})
 el('credit').textContent=k?'Original collection · Kiera Gordon · 2023–24':model?'AI-assisted 3D · Estimated cut and drape':'Original drawing'
 stage.dataset.result=k===3;stage.style.setProperty('--caption',(el('proofText').offsetHeight+8)+'px')
}
let proofBase
function proof(i,k=0,auto=false){
 const reenter=chapter===9&&i===trailPart
 if(!chapter&&shown)saved={part,state:state.slice()}
 stop();switchPage(9);trailPart=i;proofAt=performance.now()
 if(!reenter){
  phaseValue=0
  proofBase=saved&&saved.part===i?saved.state.slice():i===3?[-.16,0,0,1,0]:destination(i)
  el('scene').hidden=false;cover.hidden=!!model;c.style.visibility=model?'visible':'hidden'
  if(!model)el('photo').src=assets[paths[i][0][2][0]]
  layers.forEach((pic,j)=>pic.src=assets[paths[i][j+1][2][0]])
 }else el('scene').hidden=false
 const deferred=reenter&&!reduce.matches&&Math.abs(phaseValue-k)>.03
 if(!deferred)setStop(k)
 alignPlates()
 if(!reenter)$('#question').focus({preventScroll:true})
 rolling=auto&&!reduce.matches
 el('tour').textContent=rolling?'Pause':'Play with Tilt';el('tour').setAttribute('aria-pressed',rolling)
 const age=performance.now(),prev=phaseValue,duration=reduce.matches||prev===k?0:Math.min(1250,630+220*Math.abs(k-prev))
 function glide(now){
  let f=duration?clamp((now-age)/duration):1
  if(deferred&&f>=.5&&trailStep!==k){setStop(k);alignPlates()}
  displaySweep(lerp(prev,k,ease(f)))
  if(f<1)followFrame=requestAnimationFrame(glide)
  else speakProof()
 }
 glide(age)
}
function speakProof(){
 const j=paths[trailPart][trailStep][4],started=performance.now(),id=ticket
 const finish=()=>{
  pose=null
  if(!rolling)return
  if(trailStep===3){haltSweep();return}
  advanceTimer=setTimeout(()=>{if(id===ticket&&rolling)proof(trailPart,trailStep+1,true)},420)
 }
 if(trailStep===3){finish();return}
 react(trailStep===0?2:3)
 if(j!=null){
  const a=starts[j],b=starts[j+1]
  run(a,b,t=>reach(()=>trace(step(t,a+.72,b-.86)),t,a+.18,a+.7,b-.88,b-.14),finish)
 }else{
  function guide(t){if(ticket!==id)return;const v=(t-started)/1000
   if(v>3.17){finish();return}
   reach(()=>trace(step(v,.78,2.47)),v,.15,.75,2.44,3.1)
   followFrame=requestAnimationFrame(guide)
  }
  guide(started)
 }
}
function resume(){
 if(!saved){if(trailPart===3){go(4);return}choose(trailPart);return}
 stop();switchPage(0);select(saved.part);state=saved.state.slice();reveal(true);model?.resize();paint();react(0);$('#why').focus({preventScroll:true})
}
function scrubTo(n){
 stop();const k=Math.round(n)
 if(k!==trailStep){setStop(k);alignPlates();react(k===3?0:3)}
 displaySweep(n)
}
scrub.oninput=()=>scrubTo(+scrub.value)
scrub.onchange=()=>proof(trailPart,Math.round(phaseValue))
let downX=0,downValue=0,downWidth=1
panel.onpointerdown=e=>{downX=e.clientX;downWidth=panel.clientWidth;downValue=phaseValue;scrubMove=false;panel.setPointerCapture(e.pointerId)}
panel.onpointermove=e=>{
 if(!panel.hasPointerCapture(e.pointerId))return
 const dx=e.clientX-downX
 if(Math.abs(dx)>6)scrubMove=true
 if(scrubMove)scrubTo(Math.max(0,Math.min(3,downValue-dx*3/downWidth)))
}
panel.onpointerup=e=>{if(scrubMove){e.preventDefault();proof(trailPart,Math.round(phaseValue))}}
panel.onpointercancel=()=>{if(scrubMove){scrubMove=false;proof(trailPart,Math.round(phaseValue))}}
panel.onclick=e=>{
 if(scrubMove&&e.detail){scrubMove=false;return}
 if(!trailStep)proof(trailPart,1);else enlarge($('#proofImg'))
}
$('#why').onclick=()=>proof(part,0,true)
$('#resume').onclick=resume
$('#another').onclick=()=>proof((trailPart+1)%4,0,true)
$('#advance').onclick=()=>trailStep===3?resume():proof(trailPart,trailStep+1)
$('#tour').onclick=()=>{if(rolling)stop();else proof(trailPart,trailStep===3?0:trailStep,true)}
all('#trail button').forEach((b,k)=>b.onclick=()=>proof(trailPart,k))
new ResizeObserver(()=>{if(chapter===9)alignPlates()}).observe(panel)

function extra(){
 const el=$('#extras'),im=$('#art'),frame=$('#zoom')
 el.replaceChildren()
 im.style.cssText='';frame.style.cssText=''
 im.classList.toggle('portrait',!['p21.jpg','p10.jpg'].includes(sections[chapter][2][index][0]))
 function add(tag,text,click,cls=''){
  let node=document.createElement(tag);node.textContent=text;node.className=cls
  if(click)node.onclick=click
  el.append(node);return node
 }
 if([1,2,6].includes(chapter)){
  add('h2','Show me why')
  labels.slice(0,chapter===1?4:3).forEach((name,i)=>add('button',name+' ↗',()=>proof(i,0,true)))
 }
 if(chapter===3||chapter===4){
  function chooseLook(i,rev){
   stop();look=i;reverse=rev;picture(chapter===4?(rev?2:1):0);react(i===1?0:3);if(i===1&&chapter===3&&!rev)tell()
  }
  add('h2','Look closer')
  for(let i=0;i<4;i++)add('button','0'+(i+1),()=>chooseLook(look===i?-1:i,reverse),'look').setAttribute('aria-pressed',i===look)
  add('button',reverse?'Turn to front ↶':'Turn to back ↷',()=>chooseLook(look,!reverse),'link')
  if(look<0)add('button','Follow the blue',()=>proof(3,0,true))
  if(look>=0){
   frame.className='single'
   const centre=(reverse?[.587,.685,.783,.876]:[.109,.207,.306,.399])[look]
   im.style.left=(50-centre*1040)+'%'
   $('figcaption').textContent='0'+(look+1)+'  /  '+(reverse?'Back':'Front')+'  /  '+(look===1?'Made':'Proposal')
   im.alt=$('figcaption').textContent
   add('button',look===1?'See the outfit →':'All four →',()=>look===1?go(5):chooseLook(-1,reverse))
   $('#copy').textContent=[
    ['Blue runs down each sleeve. The red and blue blocks reappear at opposite corners of the short skirt.','A white panel spans the back between the two long blue sleeves.'],
    ['The sleeve shortens and blue moves across the chest. The eye follows the dark skirt down to the hem. This is the look I made.','The blue and white bands frame the back. Two pale strips run down the full length of the skirt.'],
    ['Red comes to the centre and a single strong blue block interrupts the skirt.','The upper back is one red panel. The white sleeves make its outline particularly clear.'],
    ['The grid continues below the waist. Fine bands of primary colour pick out the curved hem.','The grid frames a pale rectangle between the shoulders. A narrow line of red follows the skirt hem.']
   ][look][+reverse]
  }else if(reverse)frame.className='back'
 }
 if(chapter===5){
  frame.className=index===3?'single':'second';im.src=assets['lineup.png']
  if(index===3)im.style.left='-662%'
  im.alt='Look 02  /  '+(index===3?'Back':'Front');$('figcaption').textContent=im.alt
 }
 if(chapter===7){
  const plate=[topView,side,rear,front,backView,sleeve,seat,front][index]
  const companion=new Image();companion.src=assets[plate[0]];companion.alt=plate[1]
  add('button','',()=>enlarge(companion),'finished').append(companion)
 }
 if(chapter===8){
  add('h2','Process')
  ;['First build','Drawing','Reference','Compare','Checks'].forEach((s,i)=>add('button',s,()=>{stop();picture(i);react(3)}).setAttribute('aria-pressed',i===index))
  add('p','Kiera Gordon / Design and direction. Codex / AI-assisted build.')
 }
}
window.addEventListener('keydown',e=>{
 if(e.target===el('divider')||e.target===scrub||dialog.open||!chapter||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();let d=e.key==='ArrowLeft'?-1:1
 if(chapter===9)proof(trailPart,(trailStep+d+4)%4)
 else{stop();look=-1;reverse=false;picture(index+d)}
})
let swipe
$('#zoom').addEventListener('touchstart',e=>swipe=e.touches[0].clientX,{passive:true})
$('#zoom').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-swipe
 if(chapter===7&&Math.abs(dx)>40){e.preventDefault();stop();picture(index+(dx<0?1:-1))}
},{passive:false})

// Use non-destructive viewports. All original plates can be opened at full resolution.
const cases=[[.05,.168],[.161,.254],[.256,.361],[.344,.459],[.532,.645],[.639,.734],[.735,.836],[.821,.94]]
function windowFor(b){
 if(b===$('#proofZoom')){
  if(trailStep===2)return [[.23,.19,.473,.453],[.221,.462,.483,.913],[.518,.462,.775,.923]][trailPart]
  if(trailStep!==1)return
 }else if(chapter===8&&index===0)return [.325,.12,.67,.782]
 else if(!(chapter===5||look>=0))return
 let i=b===$('#proofZoom')?(trailPart===2?5:1):chapter===5?(index===3?5:1):look+(reverse?4:0)
 let [x,r]=cases[i]
 let crop=[x,.016,r,.98]
 if(i===2||i===6)crop[3]=.966
 return crop
}
function register(b){
 const im=b.querySelector('img'),clip=windowFor(b)
 if(!clip){im.removeAttribute('style');return}
 if(!im.complete||!im.naturalWidth||!b.clientHeight)return
 const [x,y,right,bottom]=clip,W=right-x,H=bottom-y
 const k=Math.min(b.clientWidth/(im.naturalWidth*W),b.clientHeight/(im.naturalHeight*H))
 const w=im.naturalWidth*k,h=im.naturalHeight*k
 Object.assign(im.style,{width:w+'px',height:h+'px',left:(b.clientWidth-w*(x+right))/2+'px',top:(b.clientHeight-h*(y+bottom))/2+'px',
 clipPath:'inset('+[y,1-right,1-bottom,x].map(n=>n*100+'%').join(' ')+')'})
 const idx=cases.findIndex(c=>c[0]===x)
 const poly=pts=>'polygon('+pts.map(a=>a.map(n=>n*100+'%').join(' ')).join()+')'
 if(idx===2||idx===6)im.style.clipPath=poly([[x,y],[right,y],[right,.573],[right-.021,.625],[right-.021,bottom],[x,bottom]])
 if(idx===3||idx===7)im.style.clipPath=poly([[x+.019,y],[right,y],[right,bottom],[x,bottom],[x,.68],[x+.019,.558]])
 if(idx===0||idx===4)im.style.clipPath=poly([[x,y],[right-.007,y],[right-.007,.418],[right-.003,.581],[right-.014,.64],[right-.014,bottom],[x,bottom]])
 if(idx===1||idx===5){
  im.style.clipPath='polygon('+[[x,y],[right,y],[right,bottom],[x,bottom],[x,.63],[x+.006,.567],[x+.004,.42],[x,.32]].map(a=>a.map(n=>n*100+'%').join(' ')).join()+')'
 }
}
for(let b of [$('#zoom')]){
 b.querySelector('img').onload=()=>register(b)
 new ResizeObserver(()=>register(b)).observe(b)
}
function finger(im,x,y){
 const b=im.getBoundingClientRect(),r=im.parentNode.getBoundingClientRect(),style=getComputedStyle(im)
 if(!im.naturalWidth)return local(r.width*.55,r.height*.38,im.parentNode)
 const scale=(style.objectFit==='cover'?Math.max:Math.min)(b.width/im.naturalWidth,b.height/im.naturalHeight)
 const [ox,oy]=style.objectPosition.split(' ').map(v=>parseFloat(v)/100)
 const px=(b.width-scale*im.naturalWidth)*ox+x*scale*im.naturalWidth
 const py=(b.height-scale*im.naturalHeight)*oy+y*scale*im.naturalHeight
 return local(Math.min(r.width-3,Math.max(3,px+b.left-r.left)),Math.min(r.height-3,Math.max(3,py+b.top-r.top)),im.parentNode)
}
function guidePoint(progress){
 if(chapter===9)return trace(progress)
 const im=$('#art')
 if(chapter===3&&!index&&look===-1&&!reverse)return finger(im,lerp(.072,.2,step(progress,.26,.68)),lerp(.33,.21,step(progress,.26,.68)))
 if(chapter===1&&!index)return finger(im,.701,.49)
 if(chapter===6&&!index)return finger(im,lerp(.663,.706,progress),lerp(.499,.88,progress))
 if(chapter===2&&!index)return finger(im,lerp(.39,.396,progress),lerp(.221,.424,progress))
 if(chapter===8&&!index)return finger(im,.605,.25)
 if(chapter===5)return finger(im,index===3?.688:.216,lerp(.2,.792,progress))
 if(chapter===4&&look<0)return finger(im,reverse?.693:.219,.24)
 if(look>=0)return finger(im,(reverse?[.587,.685,.783,.876]:[.109,.207,.306,.399])[look],.26)
 const item=sections[chapter][2][index]
 return finger(im,item[2],item[3])
}

// Both comparison captures use the same camera, canvas and starting action.
const revision=[
 ['One pull, two pieces','I had one made outfit, photographs and drawings. No CLO file. I wanted to let someone take the outfit apart in a browser. The first prototype moved the top and skirt together. I wanted each piece to answer separately.'],
 ['What the flat tells us','I used the front and back drawings to locate the openings and the two strips. The flat gives a silhouette. It can’t tell us how far fabric stands away from a body. That depth had to be estimated.'],
 ['Look at the waist','The diagonal binding and soft folds in the photograph were missing from the model. I asked for a closer likeness. The public model uses the original V5 panel colours and shaped hem without photographic textures.'],
 ['Give Tilt a job','I asked for Tilt’s own arm to replace the red line. Now the model identifies the surface you touch. Tilt follows a point on that piece as it opens. Drag the divider to compare the same action in V4 and V5.'],
 ['What I checked','I directed the interaction and challenged the early versions. Codex built the Three.js study and ran browser checks on dragging, returning to the same pose, captions and phone layouts. Tilt uses recorded lines. The garment motion remains an estimate.']
]
function compare(){
 el('comparison').hidden=!(chapter===8&&index===3)
 if(chapter!==8)return
 el('kicker').textContent='BEHIND THE RECONSTRUCTION   /   0'+(index+1)
 el('title').textContent=revision[index][0]
 el('copy').textContent=revision[index][1]
 if(index===3){
  el('earlier').src=assets['v4.jpg']
  el('divider').value=48;drawDivider()
 }
}
function drawDivider(){
 const n=Number(el('divider').value)
 el('comparison').style.setProperty('--divide',n+'%')
 el('divider').setAttribute('aria-valuetext',n+' percent V4, '+(100-n)+' percent V5')
}
el('divider').oninput=()=>{stop();drawDivider()}
function selectProposal(e){
 if(e.detail===0||look>=0||![3,4].includes(chapter)||chapter===3&&index!==0)return false
 const im=el('art'),b=im.getBoundingClientRect()
 const scale=Math.min(b.width/im.naturalWidth,b.height/im.naturalHeight)
 const nx=.5+(e.clientX-b.left-b.width/2)/(im.naturalWidth*scale)
 const ny=.5+(e.clientY-b.top-b.height/2)/(im.naturalHeight*scale)
 if(ny<0||ny>1)return false
 const n=cases.findIndex(([l,r])=>nx>=l&&nx<=r)
 if(n<0)return false
 reverse=n>=4;all('#extras .look')[n%4].click()
 return true
}

function switchPage(n){
 if(n!==9&&chapter===9){
  el('scene').removeAttribute('style')
  stage.dataset.result='false'
  if(saved){state=saved.state.slice();part=saved.part}
  c.style.visibility=shown&&model?'visible':'hidden';cover.hidden=shown&&!!model
 }

 chapter=n;stage.dataset.page=n
 for(let x of ['scene','intro','controls'])el(x).hidden=!!n
 for(let x of ['archive','reading'])el(x).hidden=!n||n===9
 for(let x of ['proof','steps'])el(x).hidden=n!==9
 all('[data-go]').forEach(b=>b.setAttribute('aria-current',+b.dataset.go===n||(n===2||n===3)&&+b.dataset.go===1||n===5&&+b.dataset.go===4))
 $('#credit').textContent=n===8?'AI-assisted reconstruction · Estimated cut and drape':n?'Original work · Kiera Gordon · 2023–24':model?'AI-assisted 3D · Estimated cut and drape':'Photo study · 3D unavailable'
 $('#guide').textContent=n===9?'Ask Tilt':n===3||n===4?'Follow the blue':n?'Hear Tilt again ↗':'Ask Tilt ↗'
 $('#greet').title=n===3||n===4?'Follow the blue':n?'Hear Tilt again':'Ask Tilt to show the next detail'
 $('#greet').setAttribute('aria-label',n===3||n===4?'Follow the blue':n?'Hear Tilt again':'Ask Tilt about the next detail')
 if(!n){model?.resize();paint.last=''}
 c.tabIndex=n||!model?-1:0
 scrollTo(0,0)
}
const starts=[0,3.42,6.85,11.84,15.78,19.87,24.12,27.68,32.18,35.82,39.66,43.43,47.58,51.78,55.94,61]
function tell(){
 if(chapter===9){proof(trailPart,trailStep===3?0:trailStep,true);return}
 stop()
 const ch=chapter,j=ch===6&&index>0?[12,8,4,1,8][index]:ch===3&&look===1?11:ch===9?(paths[trailPart][trailStep][4]??[1,2,4][trailPart]):sections[ch][3],a=starts[j],b=starts[j+1]
 react(ch===7?0:ch===9&&trailStep===0?2:3)
 run(a,b,t=>{if(ch!==7)reach(()=>guidePoint(step(t,a+.71,b-.97)),t,a+.04,a+.68,b-.91,b-.08)},()=>pose=null)
}
function go(n,i=0){
 if(n===7)n=chapter===8?6:8;
 if(n<=0){choose(n<0?-n-1:part);return}
 if(chapter===0&&shown)saved={part,state:state.slice()}
 stop();look=-1;reverse=n===4&&i===2;switchPage(n)
 const [title,copy,arr,j,action,link]=sections[n]
 $('#archive').dataset.page=n;$('#kicker').textContent=['','01   /   THE PROBLEM','02   /   DRESSING','03   /   COLOUR RESEARCH','04   /   PROPOSALS','05   /   DRAWN AND MADE','06   /   CONSTRUCTION','07   /   THE OUTCOME','08   /   DIGITAL PROCESS'][n]
 $('#title').textContent=title;$('#copy').textContent=copy;picture(i)
 $('#prev').textContent=n===1?'← Opening':'← '+sections[n===8?6:n-1][0]
 $('#next').textContent=n===8?'The brief →':sections[n===6?8:n+1][0]+' →'
 $('#action').textContent=action+' →';$('#action').onclick=()=>go(link)
 tell()
}
// A drag on a plate can suppress Chrome's next compatibility click on touch devices.
all('[data-go]').forEach(b=>{
 let touchAt=-Infinity,down=null
 b.onpointerdown=e=>{down=e.pointerType==='touch'?[e.clientX,e.clientY]:null}
 b.onpointercancel=()=>down=null
 b.onpointerup=e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return
  down=null;touchAt=performance.now();go(+b.dataset.go)
 }
 b.onclick=e=>{if(e.detail&&performance.now()-touchAt<650)return;go(+b.dataset.go)}
})
$('#change').onclick=()=>{stop();look=-1;reverse=chapter===4&&index===1;picture(index+1);react(3)}
$('#next').onclick=()=>go(chapter===8?1:chapter+1)
$('#prev').onclick=()=>{if(chapter===1){stop();switchPage(0);reset()}else go(chapter-1)}
$('#back').onclick=()=>saved?resume():go(0)
const dialog=$('#detail')
function enlarge(im){
 stop();$('#detail img').src=im.src;$('#detail img').alt=im.alt
 dialog.showModal();const source=$('#detail img')
 source.decode().then(()=>{
 const x=chapter===9&&trailPart===3?(trailStep===1?.22:trailStep===2?.207:.51):chapter===9?(trailStep===1?(trailPart===2?.685:.207):trailStep===2?(trailPart===2?.65:.35):paths[trailPart][trailStep][2][2]):chapter===5?(index===3?.685:.207):chapter===4||chapter===3?(look>=0?[.11,.207,.306,.399][look]+(reverse?.478:0):reverse?.77:.25):.5
 const y=chapter===9&&trailStep===2?(trailPart===0?.29:.69):.5
 dialog.scrollTo(dialog.scrollWidth*x-dialog.clientWidth/2,dialog.scrollHeight*y-dialog.clientHeight/2)
 })
}
$('#sample').onclick=()=>enlarge($('#sample img'))
$('#zoom').onclick=e=>{if(!selectProposal(e))enlarge($('#art'))}
dialog.onclick=()=>dialog.close()
function leave(){stop();if(parent!==window)parent.postMessage('inclusive:close','*');else location.href='./#fashion'}
$('#return').onclick=leave
if(parent===window)$('#return').hidden=true
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open){e.preventDefault();if(chapter===9)resume();else leave()}})
new ResizeObserver(()=>{if(!chapter){model?.resize();paint.last='';paint()}}).observe(c)
document.addEventListener('visibilitychange',()=>{if(document.hidden){track.pause();if(clock)clock.paused=performance.now()}else if(clock){clock.at+=performance.now()-(clock.paused||performance.now());clock.lastAt=performance.now();if(enabled)startTrack(track.currentTime)}})
reset();captions();switchPage(0)
actor.ready.then(()=>{ready=true;actor.play(layout(),'film')})
