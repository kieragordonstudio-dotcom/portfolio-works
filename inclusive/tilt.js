/* Tilt • Kiera Gordon
   Canvas 2D movement library. All coordinates are local to the stage in CSS pixels.
   Direct verbs play immediately. actions.* make clips for sequence() and cue().
   The portfolio and the movement gallery both embed this exact file. */
function createTilt(host, sprites) {
 "use strict";
 const {el,motion,noise,clack,motor}=host;
 const {gripFrames,loadHands,launchBounds,vents,speechLevel,lines}=sprites;
 const page=el('folio'),rig=el('fetch'),art=rig.getContext('2d'),ground=el('ground'),
       gc=ground.getContext('2d'),footprint=el('sole'),tap=el('greet');
 const figure=el('performer'),ctx=el('motion')?.getContext('2d'),still=host.still,
       skin=el('tilt')?.querySelector('.robot'),arm=el('metalArm'),pen=arm.getContext('2d'),touch=el('fingerTap');
 const image=url=>{const i=new Image();i.src=url;return i};
 const frames=sprites.actingSheets.map(image),atlas=sprites.fetchPictures.map(image),
       launchFrames=sprites.spring.map(image),rollers=(sprites.loadReels||[]).map(image),
       bodies=image(sprites.drHost),joints=image(sprites.drJoints);
 const clip=x=>Math.min(1,Math.max(0,x));
const px=n=>n+'px',mixVal=(a,b,k)=>a+(b-a)*k, stepAt=(a,b,t)=>clip((t-a)/(b-a)),fall=(a,b,t)=>{const f=stepAt(a,b,t);return f*f*(3-2*f)};
const setBox=(n,x,y,w,h)=>{n.style.left=px(x);n.style.top=px(y);n.style.width=px(w);n.style.height=px(h)};
 const invalidate=()=>host.invalidate?.();
 const note=text=>host.announce?.(text);
 const ready=Promise.all([...frames,...atlas,...launchFrames,...rollers,bodies,joints].map(im=>im.decode().catch(()=>false)));
 const tones={blue:'#9db8d5',wine:'#321912',paper:'#321912',cocoa:'#321912',moss:'#929345'};
 function shadowPose(src,part,x,y,sx,sy,flight,dx,dy,w,h){
   const u=102, theme=document.body.dataset.palette;
   gc.clearRect(0,0,600,300);
   gc.save();gc.translate(400,65);gc.transform(.56,0,.50,-.268,0,0);
   gc.drawImage(src,...part,dx*u,dy*u,w*u,h*u);
   gc.restore();
   gc.globalCompositeOperation='source-in';gc.fillStyle=tones[theme]||tones.blue;
   gc.fillRect(0,0,600,300);gc.globalCompositeOperation='source-over';
   ground.style.width=600*sx/u+'px';ground.style.height=300*sy/u+'px';
   ground.style.left=x-400*sx/u+'px';ground.style.top=y-65*sy/u+'px';
   ground.style.opacity=String((theme==='blue'?.62:.32)*(1-.46*flight));
   ground.style.filter='blur('+Math.max(.7,sx*(.019+.038*flight))+'px)';
 }

 // The handwriting renderer takes a mask and the original pen exposures.
// The brush head, pen, shoulder and wrist share the same exposure number.
// Letter contours are kept as exact original SVGs in both resting states.
function constructWriter(score, source, surface){
 const {head,end,plan,s}=score, width=1780,height=348;
 const can=surface(width,height), ink=can.getContext("2d",{willReadFrequently:true});
 ink.drawImage(source,0,0);
 const map=ink.getImageData(0,0,width,height).data;
 const deposits=Array.from({length:plan.length},()=>[]);
 for(let i=0;i<map.length;i+=4){
  if(map[i+1]!==0)deposits[map[i]+map[i+2]*256].push(i);
 }
 if(deposits[head].length<5)throw new Error("Missing pen trace");
 const image=ink.createImageData(width,height), pixels=image.data;
 let last=-1,lastColor="";
 function write(n,color){
  if(n===last&&lastColor===color)return;
  if(n<last){pixels.fill(0);last=-1}
  for(let k=last+1;k<=n;k++)for(const i of deposits[k])pixels[i+3]=map[i+1];
  ink.putImageData(image,0,0);
  ink.globalCompositeOperation='source-in';ink.fillStyle=color;ink.fillRect(0,0,width,height);
  ink.globalCompositeOperation='source-over';
  last=n;lastColor=color;
 }
 const ease=x=>{x=clip(x);return x*x*(3-2*x)},clip=x=>Math.min(1,Math.max(0,x)),mix=(x,y,t)=>x+(y-x)*t;
 const entry=760,exit=680,speed=42,stop=entry+1000*(end-head)/speed;
 const duration=stop+exit;
 function at(ms){
   if(ms<entry)return Math.max(0,Math.round(head*ms/entry));
   if(ms>stop)return Math.min(plan.length-1,end+Math.round((plan.length-end-1)*(ms-stop)/exit));
   return head+Math.round((ms-entry)*speed/1000);
 }
 function render(c,n,box,pens,color){
  const {ix,iy,iw,ih,rx,ry,rw,rh,w,h}=box;
  const [px,py,fx,fy,lift,g,skip]=plan[n],before=n<head,after=n>end;
  const f=before?n:after?plan.length-1-n:head,air=clip((f-5)/11),arc=4*air*(1-air);
  const progress=ease(air),zoom=iw/890,phone=(ry+rh*.5>iy+ih*1.05);
  const room=Math.min(1,(w-Math.max(12,w*.043)-ix)/(zoom*1180));
  const recover=after?ease((n-end-4)/15):0;
  const unit=zoom*mix(room,1,recover);
  const anchor=iy+ih/2,raise=phone?Math.min(h*.117,iw*.30):0;
  const line=anchor+raise*(1-recover),base=anchor+raise;
  const id=(x)=>ix+(x-55)*zoom*room;
  const row=(y)=>base+(y-496.321)*zoom*room;
  // The final handoff to the SVG uses its exact scale and centre.
  if(n>=head){
   write(Math.min(n,end),color);
   c.drawImage(can,ix,line-87*unit,890*unit,174*unit);
  }
  const homeW=rw*288/1456,homeH=rh*288/1336;
  const restX=rx+rw/2+.26*homeW,restY=ry+rh/2+2.072*homeH;
  const sx=mix(homeW,s*zoom*room,progress),sy=mix(homeH,s*zoom*room,progress);
  const hx=mix(restX,id(fx),progress),floor=mix(restY,row(704),progress);
  const hy=mix(restY,row(fy),progress)-arc*Math.min((before?.123:.081)*h,(phone?.85:1.12)*sx);
  const fly=Math.max(arc,skip);
  if(fly>0){
    c.save();c.translate(hx,floor);c.scale(sx,sy*.145);
    const shade=c.createRadialGradient(0,0,.06,0,0,1.06);
    const airborne=document.body.dataset.palette==='blue'?'157,184,213':'0,0,0';shade.addColorStop(0,'rgba('+airborne+','+fly*(.46-.23*fly)+')');shade.addColorStop(1,'rgba('+airborne+',0)');
    c.fillStyle=shade;c.fillRect(-1.1,-1.1,2.2,2.2);c.restore();
  }
  // A small pool of wet ink under the active felt point covers one subpixel
  // of overlap. During travel there is daylight between tip and paper.
  if(g>=0&&n<end){
    c.fillStyle=color;c.beginPath();c.arc(id(px),row(py),zoom*room*3.1,0,2*Math.PI);c.fill();
  }
  const sheet=pens[Math.floor(n/36)],cell=n%36;
  shadowPose(sheet,[cell%6*416,Math.floor(cell/6)*390,416,390],hx,floor,sx,sy,fly,-(512/222+.36),(hy-floor)/sy-(480/222+1.92),1024/222,960/222);
  c.drawImage(sheet,cell%6*416,Math.floor(cell/6)*390,416,390,
   hx-(512/222+.36)*sx,hy-(480/222+1.92)*sy,1024/222*sx,960/222*sy);
  return [hx-2.12*sx,hy-3.86*sy,3.66*sx,4.02*sy];
 }
 return {at,duration,render,head,end,plan};
}

 // Movement clips. A clip has one clock, optional start/end hooks and a sampler.
 // Time in the outer scene is in milliseconds. Pull and tape cues use original frame units.
 const make=(name,ms,opts={})=>({name,ms,...opts});
 const walkTo=target=>make('walkTo',780,{target});
 const jump=(excitement=1)=>make('jump',46/37.5*1000,{excitement:clip(Number.isFinite(+excitement)?+excitement:1)});
 const grab=(target,opts={})=>make('grab',42/.032,{target,...opts});
 const point=(target,opts={})=>make('point',target?1320:27/.026,{target,...opts});
 const wave=()=>make('wave',35/.027);
 const blink=()=>make('blink',35/.027);
 const moods=['curious','excited','shy','pleased'];
 const react=(mood='curious')=>{
   if(!moods.includes(mood))throw new RangeError('Unknown Tilt mood '+mood);
   if(mood==='excited')return jump(1);
   if(mood==='shy')return blink();
   return make('react',mood==='pleased'?1050:1450,{mood})
 };
 const settle=()=>make('settle',560);
 const wait=ms=>make('wait',Math.max(0,Number(ms)||0));
 const speak=line=>{
   const opts=typeof line==='object'&&line?line:{text:typeof line==='number'?lines[line]?.[1]:line};
   const text=String(opts.text??'').trim();
   if(!text)throw new TypeError('Pass a line of text or a valid recorded line number');
   const id=lines.findIndex(row=>row[1]===text);
   const recorded=id>=0&&id<lines.length;
   const offset=recorded?lines[id][0]:0;
   const ms=recorded?((lines[id+1]?.[0]??sprites.end)-offset)*1000:Math.max(1350,Math.min(9000,340+text.length*67));
   return make('speak',ms,{text,offset,recorded})
 };
 const actions=Object.freeze({walkTo,jump,grab,point,wave,blink,react,speak,settle,wait});
 const labels={jump:'Tilt springs up with both hands in the air!',wave:'Tilt waves hello.',blink:'Tilt blinks twice.',point:'Tilt points.',react:'Tilt nods.',walkTo:'Tilt hops across.',grab:'Tilt grabs the handle.',settle:'Tilt settles.'};
function tiltPart(event,target){
 if(!event||!event.detail||!target)return -1;
 const r=target.getBoundingClientRect(),x=(event.clientX-r.x)/r.width,y=(event.clientY-r.y)/r.height;
 if(y<.482&&x>.315&&x<.784)return 3;
 if(y>.758&&x>.397&&x<.667)return 1;
 if(y>.44&&(x<.432||x>.672))return 0;
 return -1
}
 const gesture=(code,cycle=0)=>{
   if(code<0)code=cycle;
   return [wave,()=>jump(1),()=>point(null,{long:true,ms:35/.027}),blink][code]()
 };
 // The original spring clips are shared by Home, every rack and the presenter.
const springRate=37.5,launchSeconds=46/springRate;
let strength=1;
let limits=null;
function primeSpring(excitement=1){
 strength=excitement;
 limits=null;
 if(motion.matches){motor(1);return}
 motor(1);
 noise(.073,.089,970,390,.165);
 noise(.137,.132,530,2600,.29);
 noise(.161,.078,2980,1140,.17);
 noise(.638,.19,230,72,.72);
 clack(.644);
 noise(.72,.108,1240,1770,.087);
 noise(.891,.146,465,145,.36);
 noise(.926,.09,2080,718,.104);
 noise(1.01,.043,1800,1060,.106);
}
function hang(t){
 const a=stepAt(5.86,23.9,t),b=stepAt(27.5,33.75,t);
 return 4*a*(1-a)+.136*4*b*(1-b)
}
function launchRoom(box,where){
 const {x,y,w,h}=box,screen=page.getBoundingClientRect();
 const chapter=host.chapter();
 const mobile=screen.width<=screen.height*1.1,home=where==='home',film=where==='film',deck=where==='rack';
 const clipRect=id=>{
  const z=el(id).getBoundingClientRect();
  return {x:z.x-screen.x,y:z.y-screen.y,right:z.right-screen.x,bottom:z.bottom-screen.y}
 };
 const header=where==='gallery'?{bottom:0}:clipRect('directions');
 let ceiling=header.bottom+Math.min(screen.height*.014,12);
 let maxHeight=(home?.493:deck?.54:where==='gallery'?.62:.46)*h;
 let depth=0;
 let slide=0;
 const pad=Math.max(5,Math.min(12,h*.029)),bodyX=x+w*.55;
 if(home&&clipRect('identity').right>bodyX-.21*w){
  ceiling=Math.max(ceiling,clipRect('role').bottom+pad);
 }
 if(home&&!mobile)slide=Math.min(w*.036,screen.width-(x+w*.877)-5);
 if(deck&&mobile){
  const shelf=clipRect(chapter==='fashion'?'expedition':chapter==='projects'?'libraryRack':'postbox');
  ceiling=Math.max(ceiling,shelf.bottom+pad);
  if(chapter==='contact')ceiling=Math.max(ceiling,clipRect('contactSwitch').bottom+pad);
  if(chapter==='fashion'){
   const pager=clipRect('stepper');
   // Jump beside the arrow, using the open strip on its right.
   if(pager.right>x+.26*w&&pager.bottom>y-.32*h){
    const narrow=clip((pager.bottom-y+.13*h)/(.32*h));
    depth=.15*narrow;
    slide=Math.max(0,Math.min(w*.22,screen.width-x-w*(.85-depth*.30)-6))*narrow;
    maxHeight=h*(.54-.22*narrow);
   }
  }
 }
 if(film){
  const caption=clipRect('tiltWords'),tvBox=clipRect('glass');
  if(caption.right>x+.244*w){
   ceiling=Math.max(ceiling,caption.bottom+pad);
  }
  if(tvBox.right>x+.276*w&&tvBox.y<y+.58*h){
   slide=Math.min(w*.1,Math.max(0,screen.width-x-.873*w-pad));
  }
  depth=mobile?.096:.125;
  maxHeight=h*(mobile?.49:.34)
 }
 // Bound each pose including the tips of the hands and antenna. Pull
 // back a little on compact stages to leave headroom for the landing.
 const extra=clip((h*.27-(y+.15*h-ceiling))/(.27*h));
 depth=Math.max(depth,extra*.176);
 let limit=maxHeight;
 for(let n=6;n<34;n++){
   const a=hang(n),top=launchBounds[n][1],z=.942-(.942-top)*(1-a*depth);
   if(a>.22)limit=Math.min(limit,(y+z*h-ceiling)/a);
 }
 return {x,y,w,h,where,depth,slide,height:Math.max(0,limit-3),width:screen.width}
}
function launchSample(elapsed,box,where){
 const {x,y,w,h}=box;
 if(!limits||limits.where!==where||limits.x!==x||limits.y!==y||limits.w!==w||limits.h!==h)limits=launchRoom(box,where);
 const t=Math.max(0,Math.min(46,elapsed*springRate)),i=Math.round(t),s=launchFrames[Math.floor(i/24)],slot=i%24;
 const a=hang(t)*(.14+.86*strength),z=1-limits.depth*a,baseY=y+.942*h;
 const width=w*z,height=h*z,dy=a*limits.height;
 const row=launchBounds[i],bounds=limits.width;
 let left=x+.55*(w-width)+a*limits.slide;
 const top=baseY-.942*height-dy;
 // Keep the arm sweep inside the frame, even on narrow phones.
 const minX=Math.min(0,bounds-3-x-w*.971);
 const reach=fall(0,5.7,t)-fall(32.5,37,t);
 const arc=fall(6,10.9,t)-fall(20,23.65,t);
 left+=minX*reach+Math.min(-minX,w*.114)*arc;
 left=Math.min(left,bounds-2-row[2]*width);
 const src=[slot%4*650,Math.floor(slot/4)*598,650,598];
 return {s,src,left,top,width,height,baseY,a,i,dy,row}
}
function launchShadow(sample,box){
 const {s,src,left,top,width,height,baseY,a}=sample;
 const sx=width*288/1456,sy=height*288/1336;
 shadowPose(s,src,left+width*.55,baseY,sx,sy,Math.min(1.45,a*1.43),-.55*1456/288,(top-baseY)/sy,1456/288,1336/288)
}
function leapOnStage(elapsed,box,where){
 const p=launchSample(elapsed,box,where);
 const {s,src,left,top,width,height,baseY,a}=p;
 if(!s.naturalWidth)return false;
 art.clearRect(0,0,650,598);art.drawImage(s,...src,0,0,650,598);
 setBox(rig,left,top,width,height);
 setBox(footprint,box.x+box.w*.32,baseY-.043*box.h,box.w*.45,box.h*.086);
 footprint.style.opacity=String(.045+.955*Math.exp(-7.6*a));
 launchShadow(p,box);
 const hitLeft=where==='film'?Math.max(left+.28*width,box.x+.35*box.w):left+.255*width;
 setBox(el('greet'),hitLeft,top+.102*height,Math.max(1,left+.829*width-hitLeft),.856*height);
 invalidate();
 return true
}
function leapAtHome(elapsed){
 const pageRect=page.getBoundingClientRect(),b=figure.getBoundingClientRect();
 const box={x:b.left-pageRect.left,y:b.top-pageRect.top,w:b.width,h:b.height};
 const p=launchSample(elapsed,box,'home');
 if(!p.s.naturalWidth)return;
 ctx.clearRect(0,0,600,552);ctx.drawImage(p.s,...p.src,0,0,600,552);
 el('motion').hidden=false;still.style.visibility='hidden';
 skin.style.transformOrigin='0 0';
 skin.style.transform='translate3d('+(p.left-box.x)+'px,'+(p.top-box.y)+'px,0) scale('+(p.width/box.w)+')';
 launchShadow(p,box)
}
 // Suit poses, single-foot travel, and scene-local targets.
 const local=t=>{
   if(typeof t==='function')return local(t());
   if(typeof t==='string')return local(document.querySelector(t));
   if(t?.getBoundingClientRect){const r=t.getBoundingClientRect(),b=page.getBoundingClientRect();return {x:r.x+r.width/2-b.left,y:r.y+r.height/2-b.top}}
   if(t&&Number.isFinite(t.x)&&Number.isFinite(t.y))return {x:t.x,y:t.y};
   throw new TypeError('Expected a visible target, callback, selector or local {x,y}')
 };
 function cast(box,baseY,flight,opacity){
   const {x,y,w,h}=box;
   setBox(rig,x,y,w,h);
   setBox(footprint,x+.32*w,baseY-.043*h,.45*w,.086*h);
   footprint.style.opacity=String(opacity);
   shadowPose(rig,[0,0,650,598],x+.55*w,baseY,288*w/1456,288*h/1336,flight,-.55*1456/288,((y-baseY)/h)*1336/288,1456/288,1336/288)
 }
 let lastFace=-1,stamp=-1,boxID='';
 function uncache(){lastFace=-1;stamp=-1;boxID='';picture=-1;lastPose=-1;armStamp=''}
 function hideArm(){arm.hidden=true;touch.hidden=true;armStamp=''}
 function plate(source,at){
   art.clearRect(0,0,650,598);
   if(source?.naturalWidth)art.drawImage(source,at%5*650,Math.floor(at/5)*598,650,598,0,0,650,598);
   else if(still?.naturalWidth)art.drawImage(still,0,0,650,598)
 }
 function drawPose(f,hop,box){
   if(!frames[f/25|0]?.naturalWidth)return;
   const {x,y,w,h}=box,key=[x,y,w,h].join('/');
   if(lastFace===f&&stamp===hop&&boxID===key)return;
   hideArm();lastFace=f;stamp=hop;boxID=key;
   const gy=y+.942*h,ty=y-hop*h;
   plate(frames[f/25|0],f%25);
   cast({x,y:ty,w,h},gy,hop*4,1-3.5*hop);
   setBox(tap,x+.145*w,ty+.093*h,.658*w,.867*h);
   invalidate()
 }
 function homePose(f,blinkFrame=null){
   if(blinkFrame!==null){host.pose(blinkFrame);return}
   const source=frames[f/25|0],z=f%25;
   if(!source?.naturalWidth)return;
   const crop=[z%5*650,Math.floor(z/5)*598,650,598],b=figure.getBoundingClientRect(),port=page.getBoundingClientRect(),w=1456/288,h=1336/288;
   ctx.clearRect(0,0,600,552);ctx.drawImage(source,...crop,0,0,600,552);
   el('motion').hidden=false;still.style.visibility='hidden';skin.style.translate='0 0%';
   shadowPose(source,crop,b.left-port.left+.55*b.width,b.top-port.top+.942*b.height,b.width/w,b.height/h,0,-.55*w,-.942*h,w,h)
 }
 function idleFrame(t){
   let f=0;
    if(t<885)f=0;
    else if(t<1040)f=Math.round((t-885)/155*4);
    else if(t<1380)f=0;
    else if(t<1760)f=4+Math.floor((t-1380)/380*7);
    else if(t<2570)f=11;
    else if(t<2720)f=12+Math.round((t-2570)/150*4);
    else if(t<3090)f=16+Math.round((t-2720)/370*5);
    else if(t>4910&&t<5080)f=Math.round((t-4910)/170*4);
    else if(t>6870&&t<7840){let a=(t-6870)/970;f=57+Math.min(21,Math.floor(27*a>15?27*a-5:Math.min(27*a,10)))}
   return f
 }
 function smallPose(action,ms,home){
   let f=0,hop=0,eye=null;const t=ms*.027;
   if(motion.matches){
    f=({wave:home?32:31,jump:13,point:68,blink:2,react:11,settle:0})[action.name]||0;
    if(action.name==='blink'&&home)eye=41;
    return {f,hop,eye}
   }
   switch(action.name){
    case 'wave': {
     f=22+Math.min(34,Math.floor(t));
     const arc=stepAt(3,12,t);if(!home)hop=.105*4*arc*(1-arc);
     break
    }
    case 'blink': {
     const z=Math.min(Math.abs(t-(home?5:6)),Math.abs(t-15));
     if(home)eye=z<1.86?41:z<3.7?40:0;
     else f=z<3?2:z<5?1:0;
     break
    }
    case 'point': {
     const p=ms*.026;
     f=action.long?57+Math.floor(10*stepAt(0,9,t)+11*stepAt(22,32,t)):57+Math.min(21,Math.max(0,Math.floor(p>16?p-5:Math.min(p,11))));
     break
    }
    case 'react': {
     if(action.mood==='curious')f=4+Math.min(17,Math.floor(8*fall(0,.31,ms/action.ms)+9*fall(.65,1,ms/action.ms)));
     else f=ms<77?0:ms<910?Math.min(21,4+Math.floor((ms-77)/49)):0;
     break
    }
    case 'settle': {
     const rest=[0,4,5,6,7,6,5,4,0,0,1,0];
     f=rest[Math.min(rest.length-1,Math.floor(ms/44))];break
    }
   }
   return {f,hop,eye}
 }
 // One leg stays planted during compression, then makes a short ballistic hop.
 function walkSample(c,t,box){
   const p=local(c.target),q=clip(t/c.ms),s=c.startBox||box;
   const toX=p.x-.55*s.w,toY=p.y-.942*s.h;
   const count=c.steps||1,j=Math.min(count-1,Math.floor(q*count)),phase=motion.matches?1:q*count-j;
   const air=stepAt(.17,.77,phase),arc=4*air*(1-air),k=motion.matches?1:(j+air)/count;
   const x=mixVal(s.x,toX,k),y=mixVal(s.y,toY,k),rise=s.h*.098*arc;
   const f=motion.matches?0:phase<.20?Math.floor(phase*24):phase<.66?Math.round(4-3*air):phase<.89?Math.round(1+3*fall(.69,.82,phase)):Math.round(4*(1-fall(.89,1,phase)));
   if(phase>=.76&&j!==c.landed&&!motion.matches){c.landed=j;clack(0)}
   const floor={x,y,w:s.w,h:s.h};
   drawPose(f,rise/s.h,floor);return floor
 }
 // Pull-down trajectory with hand registration. The scene owns only the object it moves.
 function pullAt(x,s){
 const id=Math.max(0,Math.min(42,Math.round(x)));
 const p=gripFrames[id],c=atlas[id<24?0:1],index=id%24;
 const m=fall(8,15,x),r=fall(15,26,x);
 const rx=mixVal(mixVal(s.bx,s.hx-s.hw*gripFrames[15][0],m),s.rx,r);
 const w=mixVal(mixVal(s.bw,s.hw,m),s.rw,r),h=w*598/650;
 const toTop=s.hy-s.hh*gripFrames[15][1];
 const rise=stepAt(8,15,x),drop=stepAt(16,26,x);
 const y=mixVal(mixVal(s.by,toTop,1-(1-rise)*(1-rise)),s.ry,drop*drop);
 const flight=1-(1-rise)*(1-rise)-drop*drop;
 const gx=rx+p[0]*w,gy=y+p[1]*h;
   plate(c,index);
   const baseLine=mixVal(s.by+.942*s.bh,s.ry+.942*s.rh,fall(8,26,x));
   cast({x:rx,y,w,h},baseLine,flight,1-.76*flight);
   return {gx,gy,w,drop,release:s.ry+s.rh*gripFrames[26][1],flight}
 }
 function pullSound(last,jumpFrame){
   if(last<8&&jumpFrame>=8){noise(0,.115,510,2420,.075);clack(0)}
   if(last<15&&jumpFrame>=15){clack(0);noise(.044,.39,1300,260,.17)}
   if(last<26&&jumpFrame>=26)clack(.018);
   if(last<32&&jumpFrame>=32){clack(.01);clack(.072)}
 }
 function pullTarget(c,box){
   const p=local(c.target),{x,y,w,h}=box;
   return {bx:x,by:y,bw:w,bh:h,hx:p.x,hy:p.y,hw:w,hh:h,rx:x,ry:y,rw:w,rh:h}
 }
 // VHS grip registration is reversible. The player can scrub and eject at any frame.
 function tapeAt(t,g,p){
   const {gripX,gripY,base,reach,w,h}=p,m=g.mobile;
   const id=Math.max(0,Math.min(72,Math.round(t)));
   const swing=fall(0,11,t),grasp=fall(2,12,t),shift=fall(24,35,t),after=fall(53,64,t);
   const arc=stepAt(24,35,t),leap=4*arc*(1-arc);
   const rw=mixVal(g.rw,p.scale,shift),rh=rw*.92;
   const ax=mixVal(g.rx+g.rw*.55,gripX,swing),ay=mixVal(g.ry+g.rh*.942,gripY,swing);
   let fx=mixVal(ax,reach,shift),fy=mixVal(ay,base,shift)-leap*(m?.072:.085)*h;
   if(m){fx=mixVal(fx,.789*w,after);fy=mixVal(fy,h*.885,stepAt(53,63,t)**2)+h*.008*Math.sin(Math.PI*stepAt(63,67,t))}
   const x=fx-.55*rw,y=fy-.942*rh,weighted=m?Math.max(leap,fall(23,35,t)*(1-after)):leap;
   const grip=loadHands[id],tipX=x+rw*grip[0],tipY=y+rh*grip[1];
   return {id,grasp,shift,weighted,x,y,rw,rh,tipX,tipY,groundY:m?mixVal(g.ry+g.rh*.942,.885*h,shift):mixVal(ay,base,shift)}
 }
 function tapePose(id,xx,yy,ww,hh,lift,groundY){
   plate(rollers[Math.floor(id/25)],id%25);
   cast({x:xx,y:yy,w:ww,h:hh},groundY,lift,1-.82*lift)
 }
 // Samples are pure with respect to the scene clock, so seeking never starts a second loop.
 function cue(action,t,config){
   if(action.name==='grab'&&action.mode==='tape')return tapeAt(t,config,action.target);
   if(action.name==='grab')return pullAt(t,config||pullTarget(action,currentBox()));
   if(action.name==='point')return {...local(action.target),f:action.weight??1,press:action.press??0,pivot:action.pivot??0};
   if(action.name==='speak')return {text:action.text,level:motion.matches?0:speechLevel[Math.floor(t*50)]||0};
   throw new RangeError('No external clock for '+action.name)
 }
 
 // One arm solver for the film and for free pointing. The housing and the
 // shoulder share the same transform and the index ends on the requested mark.
 // The pin, threaded upper arm, sliding ram, cuff and index are separate renders of Tilt's model.
 function limb(sx,sy,toX,toY,unit,k,rotation,fold){
    const p=pen,dist=Math.hypot(toX-sx,toY-sy);
    const angle=Math.atan2(-(toY-sy),sx-toX);
    const direction=Math.min(1.05,Math.max(-1.18,angle))*.58+.06+rotation;
    const ca=Math.cos(direction),sa=Math.sin(direction);
    const wx=toX+unit*(.505*ca-.095*sa),wy=toY+unit*(.505*sa+.095*ca);
    const dx=wx-sx,dy=wy-sy,d=Math.max(unit*.01,Math.hypot(dx,dy));
    const span=Math.max(1.0,d/unit),l=Math.max(.74,Math.min(1.51,.31*span+.196));
    const reach=Math.max(.84,span-l+.22);
    const a=Math.max(.10,Math.min(l,(span*span+l*l-reach*reach)/(2*span)));
    const b=Math.sqrt(Math.max(0,l*l-a*a))*(1-2*fold);
    const mx=sx+(dx*a+dy*b)/d*unit,my=sy+(dy*a-dx*b)/d*unit;
    function link(i,x,y,u,v,wide=1){
      let len=Math.hypot(u-x,v-y);
      p.save();p.translate(x,y);p.rotate(Math.atan2(v-y,u-x));
      p.drawImage(joints,178,i*146,292,146,-len*2/288,-unit*73/288*wide,len*292/288,unit*146/288*wide);
      p.restore()
    }
    function pin(i,x,y,r=0){
      p.save();p.translate(x,y);p.rotate(r);p.drawImage(joints,0,i*146,490,146,-unit*180/288,-unit*73/288,unit*490/288,unit*146/288);p.restore()
    }
    const real=Math.hypot(wx-mx,wy-my),sleeve=Math.min(.88*unit/Math.max(real,1),.785);
    // The shoulder stays fixed to the housing. Segment lengths change only by exposing a piston.
    const cuff=Math.min(.71*unit/Math.max(1,Math.hypot(mx-sx,my-sy)),.91);
    link(1,sx,sy,mx,my);
    link(0,sx+(mx-sx)*.075,sy+(my-sy)*.075,sx+(mx-sx)*cuff,sy+(my-sy)*cuff);
    link(1,mx,my,wx,wy,.91);link(2,mx,my,mx+(wx-mx)*sleeve,my+(wy-my)*sleeve);
    pin(3,mx,my);pin(4,wx,wy,direction);pin(3,sx,sy);
 }
 let lastPose=-1,picture=-1,armStamp='';
 function present(now,box,state){
   if(!bodies.naturalWidth||!joints.naturalWidth)return false;
   const {step:t,view,playing,inGame,aim:a,level=0,faceAt,foot=0,cuts=[],surprise=-1,reaction=-1}=state;
   const {x,y,w,h}=box,unit=w*288/1456,look=a.f>.04?(-a.pivot*.88+.23)*a.f:0;
   let face=faceAt;
   let hop=0,raise=0;
   const u=(now-surprise)*.001;
   if(surprise>=0&&u<1.25&&!motion.matches){
    let up=fall(.06,.31,u)-fall(.87,1.16,u);
    if(reaction===0){raise=up*(1.08+.34*Math.sin(u*19));face+=up}
    if(reaction===1&&u<launchSeconds&&leapOnStage(u,box,'film')){
     arm.hidden=true;touch.hidden=true;lastPose=-1;picture=-1;armStamp='';return true
    }
    if(reaction===2){face=up;raise=-up*.57}
    if(reaction===3){face=1-up;raise=up*.43}
   }
   face=clip(face)*(1-foot);
   let hdir=foot>0?-foot:look;
   if(!motion.matches&&reaction===3&&u>=0&&u<1)hdir=-Math.sin(Math.PI*clip((u-.13)/.55));
   let f=face>.06?Math.min(8,Math.round(face*8)):Math.abs(hdir)<.07?0:hdir>0?8+Math.ceil(6*clip(hdir)):14+Math.ceil(6*clip(-hdir));
   let blink=0;
   for(const cut of cuts){
    let d=Math.abs(t-cut);if(d<.102)blink=d<.044?2:1;
   }
   
   if(!playing&&!motion.matches){const wait=(now%4470);blink=wait<67?2:wait<135?1:0}
   if(!motion.matches&&reaction===2&&surprise>=0&&((u>.19&&u<.33)||(u>.47&&u<.81)))blink=2;
   if(motion.matches&&surprise>=0&&u<.61){if(reaction===1){face=1;f=7;raise=.29}else if(reaction===0||reaction===3)raise=1.16;else blink=2}
   if(blink)f=(f===0?21:f<=8?23:f<=14?25:27)+blink-1;
   let ty=y-hop*h,gy=y+.942*h;
   if(lastPose!==f*16+level||picture!==ty){
    art.clearRect(0,0,650,598);art.drawImage(bodies,f%5*650,Math.floor(f/5)*598,650,598,0,0,650,598);
    if(level>1){
      art.save();art.fillStyle='#ffe79f';art.shadowColor='#f4aa45';art.shadowBlur=5;
      const pos=vents[f];
      art.translate(pos[2][0],pos[2][1]);art.rotate(Math.atan2(pos[4][1]-pos[0][1],pos[4][0]-pos[0][0]));
      for(let j=-2;j<=2;j++){
       if(level<2+Math.abs(j)*2)continue;
       const dx=pos[2+j][0]-pos[2][0];
       art.fillRect(dx-2.2,-1.65,4.4,3.3);
      }
      art.restore()
    }
    setBox(rig,x,ty,w,h);setBox(footprint,x+.32*w,gy-.043*h,.45*w,.086*h);
    footprint.style.opacity=String(1-3.4*hop);
    shadowPose(rig,[0,0,650,598],x+.55*w,gy,288*w/1456,288*h/1336,hop*4,-.55*1456/288,((ty-gy)/h)*1336/288,1456/288,1336/288);
    setBox(el('greet'),x+.35*w,ty+.106*h,.424*w,.84*h);
    lastPose=f*16+level;picture=ty;invalidate()
   }
   const sx=x+.4289*w,sy=ty+.53665*h;
   const pivot=unit*(.07*Math.sin(1.93*t)-.13*foot);
   const restX=sx-unit*((view.portrait&&inGame?.86:1.19)+.21*raise-1.535*foot),restY=sy-pivot-unit*(.01+raise)+foot*unit*1.366;
   const tx=mixVal(restX,a.x,a.f)+a.f*(1-a.press)*unit*.075,ty2=mixVal(restY,a.y,a.f)+unit*(.026*a.press-.118*Math.sin(Math.PI*a.f));
   const key=[tx,ty2,sx,sy].map(v=>Math.round(3*v)).join(',');
   const rTouch=Math.max(15,unit*.27);
   const txTap=tx+unit*.235,tyTap=ty2+unit*.072;
   touch.hidden=inGame&&txTap-rTouch<view.cx+view.vw*.50;
   setBox(touch,txTap-rTouch,tyTap-rTouch,rTouch*2,rTouch*2);
   if(key!==armStamp){
    armStamp=key;arm.hidden=false;
    const r=Math.min(2,Math.max(1.45,window.devicePixelRatio||1)),left=Math.floor(Math.min(tx,sx)-unit*.92),top=Math.floor(Math.min(ty2,sy)-unit*1.5);
    const aw=Math.ceil(Math.max(tx,sx)+unit*1.65-left),ah=Math.ceil(Math.max(ty2,sy)+unit*1.7-top);
    setBox(arm,left,top,aw,ah);
    if(arm.width!==Math.ceil(aw*r))arm.width=Math.ceil(aw*r);
    if(arm.height!==Math.ceil(ah*r))arm.height=Math.ceil(ah*r);
    pen.setTransform(r,0,0,r,-left*r,-top*r);pen.clearRect(left,top,aw+2,ah+2);
    limb(sx,sy,tx,ty2,unit,a.f,raise*.68+.216*(1-a.f)-1.882*foot,foot)
   }
   return true
 }
 function reachPose(c,ms,box){
    const t=motion.matches?.5:clip(ms/c.ms),p=local(c.target);
    const f=fall(.03,.32,t)-fall(.72,.98,t);
    const q=cue(point(p,{weight:f,press:1,pivot:(p.y-box.y-.51*box.h)/(.38*box.h)}));
    const facing=p.x>box.x+.55*box.w;
    // For a target to the right, mirror both canvases about the same vertical axis.
    const axis=box.x+.55*box.w;
    if(facing)q.x=2*axis-p.x;
    present(performance.now(),box,{step:ms*.001,view:{portrait:false},aim:q,playing:true,faceAt:1-f});
    if(facing){
     for(const v of [rig,arm,ground]){
      v.style.transformOrigin=(axis-parseFloat(v.style.left))+'px center';v.style.transform='scaleX(-1)'
     }
    }else clearMirror()
 }
 function clearMirror(){
   for(const v of [rig,arm,ground]){
    v.style.removeProperty('transform');v.style.removeProperty('transform-origin')
   }
 }
 // A single decoder supplies both the seekable tape and individual spoken lines.
 const enabled=()=>host.enabled();
 let decoded,recording=null,source=null,startedAt=null;
 function prepareVoice(){
    const audio=host.audio();
    if(!audio)return Promise.resolve(null);
    if(decoded)return decoded;
    const bytes=Uint8Array.from(atob(sprites.drVoice),c=>c.charCodeAt(0));
    decoded=audio.decodeAudioData(bytes.buffer).then(b=>recording=b).catch(()=>{host.voiceError?.();return null});
    return decoded
 }
 function silence(){
    if(source){const old=source;source=null;old.onended=null;try{old.stop()}catch{}old.disconnect()}
    startedAt=null
 }
 function startVoice(offset=0,duration,buffer=recording){
    silence();const audio=host.audio();
    if(!audio||!enabled()||!buffer||offset>=buffer.duration)return;
    source=audio.createBufferSource();source.buffer=buffer;source.connect(audio.destination);
    const active=source;
    active.onended=()=>{if(active===source){active.disconnect();source=null;startedAt=null}};
    startedAt=audio.currentTime-offset;
    if(duration==null)source.start(0,Math.max(0,offset));
    else source.start(0,Math.max(0,offset),duration);
 }
 const voice={prepare:prepareVoice,stop:silence,start:startVoice,get ready(){return !!recording},
   get time(){return startedAt!==null&&host.audio()?.state==='running'?Math.max(0,host.audio().currentTime-startedAt):null}};
 function speakAt(c,ms,box){
    const t=c.offset+ms*.001;
    const level=motion.matches||!c.recorded?0:cue(c,t).level;
    present(performance.now(),box,{step:t,level,view:{portrait:false},aim:{f:0,pivot:0,x:0,y:0,press:0},playing:true,faceAt:1})
 }
 function resound(){
   const c=running;
   if(!c||c.name!=='speak')return;
   if(!enabled()){silence();return}
   if(!c.recorded&&!c.buffer)return;
   const start=()=>{if(running!==c||!enabled())return;
    const age=Math.max(0,(performance.now()-c.started)/1000);
    if(c.ms>age*1000)startVoice(c.offset+age,c.ms/1000-age,c.buffer||recording)
   };
   if(c.buffer||recording)start();else prepareVoice().then(start)
 }
 // Lifetime of one actor. A new command interrupts the current sequence.
 // A single rAF drives every interaction, including the gallery.
 let run=0,live=false,base=0,filmBox=null,standing=null,mode='home';
 let running=null,queue=[],resolveRun=null,cycle=-1,filmAction=null,filmCycle=-1;
 const isFilm=()=>mode==='film'&&host.isFilm?.();
 const currentBox=()=>standing||filmBox||host.box();
 function cleanup(c){
    if(!c)return;
    if(c.name==='speak'){silence();host.caption?.('')}
    if(c.name==='point'&&c.target)clearMirror();
    if(c.name==='grab')c.onRelease?.();
    if(mode==='home')host.endHome?.();
    else if(!isFilm())hideArm();
    uncache()
 }
 function done(ok){
   const resolve=resolveRun;resolveRun=null;queue=[];if(resolve)resolve(ok)
 }
 function interrupt(){
   if(running){cleanup(running);running=null}
   done(false);filmAction=null
 }
 function stop(){
   if(run)cancelAnimationFrame(run);run=0;
   interrupt();live=false;tap.hidden=true;hideArm();uncache();standing=filmBox=null;
   mode='home';base=performance.now()
 }
 function mount(view=null,where=view?'film':'rack'){
   stop();live=true;mode=where;filmBox=view;
   base=performance.now();tap.hidden=false;tick(base)
 }
 function notify(c,quiet){
   if(!quiet)note(c.name==='speak'?c.text:labels[c.name]||'');
   host.change?.(c)
 }
 function soundFor(c){
   if(c.name==='jump'){primeSpring(c.excitement);return}
   if(c.name==='wave'&&mode!=='home'&&!isFilm()){
    noise(0,.19,511,2144,.15);noise(.39,.12,1995,675,.14);noise(.54,.11,630,1850,.14);noise(.71,.14,1960,807,.15);clack(.98)
   }else if(!['wait','speak','settle'].includes(c.name))motor(c.name==='wave'?0:2)
 }
 function next(now){
    const c=queue.shift();
    if(!c){
      done(true);base=now;
      if(mode!=='home'&&live&&!isFilm())drawPose(0,0,currentBox());
      host.change?.(null);return
    }
    running=c;c.started=now;
    if(mode==='home')host.startHome(c);
    if(c.name==='walkTo'){
      const b=c.startBox=currentBox(),p=local(c.target);
      c.steps=Math.max(1,Math.min(5,Math.ceil(Math.hypot(p.x-b.x-.55*b.w,p.y-b.y-.942*b.h)/(.30*b.w))));
      c.ms=385*c.steps
    }
    if(c.name==='grab'&&!c.geometry)c.geometry=pullTarget(c,currentBox());
    if(c.name==='jump')strength=c.excitement;
    if(c.name==='speak'){host.caption?.(c.text);resound()}
    if(isFilm()){
     const num={wave:0,jump:1,blink:2,react:3}[c.name];
     if(num!=null){filmAction={reaction:num,surprise:now};filmCycle=num}
    }
    if(motion.matches&&c.name!=='speak'&&c.name!=='wait')c.ms=mode==='home'?35/.027:680;
    if(!motion.matches||isFilm()||mode==='home')soundFor(c);
    notify(c,c.quiet)
 }
 function cancel(reset=false){
   interrupt();if(reset)standing=null;
   if(mode==='home'&&run){cancelAnimationFrame(run);run=0}
   if(live&&!isFilm()){base=performance.now();uncache();drawPose(0,0,currentBox())}
   host.change?.(null)
 }
 function step(c,t){
    const home=mode==='home',box=currentBox(),ms=t-c.started;
    const tt=motion.matches?c.ms*.5:ms;
    if(c.name==='jump'&&!motion.matches){
      if(home)leapAtHome(ms*.001);
      else leapOnStage(ms*.001,box,mode);
      return
    }
    if(c.name==='walkTo'){standing=walkSample(c,tt,box);return}
    if(c.name==='grab'){
       const n=motion.matches?15:Math.min(42,ms*.032);
       const q=cue(c,n,c.geometry);
       c.onGrip?.(q,n);if(!motion.matches)pullSound(c.prev??0,n);c.prev=n;return
    }
    if(c.name==='point'&&c.target){reachPose(c,tt,box);return}
    if(c.name==='speak'){speakAt(c,ms,box);return}
    const {f,hop,eye}=smallPose(c,tt,home);
    if(home)homePose(f,eye);else drawPose(f,hop,box)
 }
 function tick(now){
    run=0;
    if(!live&&!running)return;
    if(document.hidden&&!motion.matches){run=requestAnimationFrame(tick);return}
    if(running&&now-running.started>=running.ms){
      if(running.name==='walkTo')standing=walkSample(running,running.ms,currentBox());
      cleanup(running);running=null;filmAction=null;next(now)
    }
    if(isFilm()){
      if(!host.frame(now,filmBox,filmAction))drawPose(0,0,filmBox)
    }else if(running)step(running,Math.max(now,running.started));
    else if(live)drawPose(motion.matches?0:idleFrame((now-base)%9120),0,currentBox());
    if(running||live&&(!motion.matches||isFilm()))run=requestAnimationFrame(tick)
 }
 function sequence(...list){
    let clips=list.flat();
    if(clips.some(c=>!c||!Object.hasOwn(actions,c.name)||!Number.isFinite(c.ms)))throw new TypeError('Use Tilt.actions to build clips');
    if(!clips.length)return Promise.resolve(true);
    if(host.canPlay&&!host.canPlay(mode,clips))return Promise.resolve(false);
    for(const c of clips)if(c.target)local(c.target);
    host.wake?.();
    interrupt();
    if(mode==='home'&&run){cancelAnimationFrame(run);run=0}
    queue=clips.map(c=>({...c}));
    const result=new Promise(resolve=>{resolveRun=resolve});
    const now=performance.now();next(now);
    if(!run)run=requestAnimationFrame(tick);
    return result
 }
 function greet(kind){
   const i=kind??(filmCycle+1)%3;
   const c=[wave(),jump(),blink(),react('pleased')][i];
   c.ms=c.name==='jump'?c.ms:1250;return sequence(c)
 }
 function hello(event){
   if(!live||running&&!isFilm())return;
   const part=tiltPart(event,rig);
   if(isFilm())return greet(part===3?2:part<0?undefined:part);
   if(part<0)cycle=(cycle+1)%3;
   return sequence(gesture(part,cycle))
 }
 tap.addEventListener('click',hello);
 for(const item of frames)item.addEventListener('load',()=>{if(live&&motion.matches&&!running)drawPose(0,0,currentBox())});
 const api={actions,sequence,cancel,ready,voice,lines,shadowPose,constructWriter,play:mount,stop,
  cue,present,uncache,tapePose,hello,greet,gesture,part:tiltPart,atlas,rollers,pullSound,resound,
  get live(){return live},get busy(){return !!running},get presenting(){return mode==='film'},
  get box(){return currentBox()},get current(){return running?.name||'idle'}};
 for(const [name,fn] of Object.entries(actions))api[name]=(...args)=>sequence(fn(...args));
 return Object.freeze(api)
}

