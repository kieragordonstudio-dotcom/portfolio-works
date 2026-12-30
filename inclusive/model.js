function makeStudy(canvas,update){
 const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30)
 const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false})
 render.setPixelRatio(Math.min(2,devicePixelRatio))
 camera.position.set(0,.47,7);camera.lookAt(0,0,0)
 const rig=new T.Group();scene.add(rig)
 scene.add(new T.HemisphereLight(0xfffbf7,0xb6aec4,1.02))
 function light(x,y,z,k){let l=new T.DirectionalLight(0xfff8ed,k);l.position.set(x,y,z);scene.add(l)}
 light(-3,4,2.45,2.19);light(4,2,-3,2.85);light(3,0,3,.57);light(-5,1,-3,1.25)
 const {sin,cos,PI,sqrt,abs,pow,exp}=Math
 function cloth(draw){
  const c=document.createElement('canvas');c.width=c.height=1024
  const ctx=c.getContext('2d')
  const rect=(color,x=0,y=0,w=1,h=1)=>{ctx.fillStyle=color;ctx.fillRect(x*1024,y*1024,w*1024,h*1024)}
  const ink='#13111a',red='#d60320',blue='#132d83',ivory='#f5f5f6'
  draw(rect,ink,red,blue,ivory)
  let data=ctx.getImageData(0,0,1024,1024),seed=537
  for(let i=0;i<data.data.length;i+=4){
   seed=(seed*16807)%2147483647
   let a=(seed/2147483647-.5)*17+((i&4)?3:-3)+((i&4096)?2:-2)
   for(let j=0;j<3;j++)data.data[i+j]+=a
  }
  ctx.putImageData(data,0,0)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4
  return new T.MeshPhysicalMaterial({map:tex,side:T.DoubleSide,roughness:.78,sheen:.37,sheenRoughness:.76,sheenColor:0x827b75,metalness:0})
 }
 const front=cloth((r,k,red,b,w)=>{
  r(w);r(b,0,.274,.502,.245)
  for(let j of [.265,.51,.772])r(k,0,j,1,.029)
  r(k,.488,.27,.023,.51);r(k,0,.978,1,.022)
 })
 const back=cloth((r,k,red,b,w)=>{
  r(w);r(b,0,.269,1,.203);r(red,0,.47,1,.11)
  for(let j of [.253,.46,.574,.73,.968])r(k,0,j,1,.031)
 })
 const sleeves=[0,1,2,3].map(n=>cloth((r,k,red,b,w)=>{
  r(n===1?b:n===2?red:w)
  if(n<2){r(red,0,0,1,.27);r(k,0,.26,1,.035)}
  if(n===0){r(k,.52,.27,.075,.73);r(red,.595,.27,.4,.73)}
  if(n===1)r(w,.43,.62,.19,.38)
  if(n===3){r(k,0,.37,1,.036);r(k,0,.59,1,.14);r(red,0,.62,1,.08)}
  r(k,0,0,.055,1);r(k,.948,0,.052,1);r(k,0,.945,1,.055)
 }))
 const skirtMat=cloth((r,k,red,b,w)=>{
  r('#1a1925')
  r('#0b0a13',0,0,1,.025);r('#101018',0,.987,1,.013)
 })
 skirtMat.roughness=.89;skirtMat.sheen=.18
 let textureReady=0
const black=new T.MeshStandardMaterial({color:0x14111c,side:T.DoubleSide,roughness:.66})
 function patch(group,mat,fn,nu,nv,reverse=false){
  let geom=new T.BufferGeometry(),pos=new Float32Array((nu+1)*(nv+1)*3),uv=[],idx=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   uv.push(i/nu,j/nv)
   if(i<nu&&j<nv){let a=j*(nu+1)+i,b=a+nu+1;idx.push(...(reverse?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1]))}
  }
  geom.setIndex(idx);geom.setAttribute('position',new T.BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  let mesh=new T.Mesh(geom,mat);group.add(mesh)
  function shape(open){
   for(let i=0;i<uv.length;i+=2)pos.set(fn(uv[i],uv[i+1],open),i*1.5)
   geom.attributes.position.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingSphere()
  }
  shape(0);return shape
 }
// Tailored surfaces in relative units. The edge positions are also Tilt's fingertip targets.
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
 const blend=(x,y,u)=>x+(y-x)*u
 const halves=[],bodyShapes=[],shoulders=[]
 let upper=0
 const binding=new T.MeshStandardMaterial({color:0x181720,side:T.DoubleSide,roughness:.58})
 for(const sign of [1,-1]){
  const g=new T.Group();halves.push(g);rig.add(g)
  const panel=(mat,fn,nu,nv,rev=sign<0)=>bodyShapes.push(patch(g,mat,fn,nu,nv,rev))
  function body(u,t){
   const s=u*2-1,a=abs(s),neck=sqrt(Math.max(0,1-(s/.455)**2))
   const y=1.217-.069*a**1.8-t*(.718-.069*a**1.8)-neck*(sign>0?.086:.04)*(1-t)**5
   const slack=ease((t-.28)/.72)
   const bunch=.013*sin(17*t+4*s+4.1*s*s)+.009*sin(31*t-4*s+1.5*s*s)+.005*sin(49*t+7*s)
   const fold=.012*sin(9*s+2*t)*sin(PI*t)+bunch*slack+.006*sin(18*s-4*t)*t
   const crease=.023*sin(24*t+3*s+2*sin(3*s))*exp(-((t-.872)**2)/.011)
   const tuck=.011*sin(36*t+9*s)*exp(-((t-.756)**2)/.022)+.012*cos(16*s+5*t)*t**4
   const x=s*(.252+.043*sin(PI*t)+.022*t+.011*sin(11*t+s)*t)+.013*sin(4*t+.5)*t
   let z=(.149+.049*sin(PI*t)+.073*t+fold+.76*crease+.72*tuck)*sqrt(Math.max(0,1-.825*s*s))
   z*=1-ease((t-.45)/.19)*ease((a-.77)/.23)
   z=blend(.105*neck+.001,z,Math.min(1,t/.21)**.84)
   return [x,y+.011*sin(5*s+9*t)*t+.019*sin(s*5-2)*t**5+.042*s*sin(PI*t)-.016*t*t,sign*z]
  }
  shoulders.push(()=>body(.924,.004))
  panel(sign>0?front:back,body,76,64)
  function trim(curve,r=.005,steps=50,mat=binding){
   panel(mat,(u,v)=>{
    let p=curve(u),b=curve(Math.min(1,u+.002)),a=curve(Math.max(0,u-.002))
    let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
    let d=sin(v*PI*2)*r
    return [p[0]-dy*d/l,p[1]+dx*d/l,p[2]+cos(v*PI*2)*r]
   },steps,6)
  }
  trim(u=>body(u,1),.006)
  trim(u=>body(u,0),.010,88)
  trim(u=>body(u,.016),.004,88)
  for(const e of [0,1])trim(t=>body(e,.49+.5*t),.0045,42)
  for(const edge of [0,1])trim(u=>body(edge,.64+.36*u))
  panel(black,(u,t)=>{const p=body(.27+u*.46,t*.031);p[2]+=.0035*sign;return p},48,4)
  // The piping stands proud of the printed grid along the fold lines.
  for(const t of sign>0?[]:[.268,.475,.589,.745]){
   trim(u=>{const p=body(u,t);p[2]+=sign*.003;return p},.0032,40)
  }
  for(const side of [-1,1]){
   function arm(u,v){
    const [x,y,z]=body(side===1?1:0,Math.min(v/.74,1)*.64)
    const hem=ease((v-.74)/.26),rib=sin(u*PI),flare=sin(v*PI)
    const ox=.252+.329*pow(v,.77)+.017*flare+.017*sin(6.3*v+side)*v,oy=1.148-.636*v+.021*side*v
    const sag=.018*sin(PI*u)*v+.018*sin(9*u+side)*v**3+.008*sin(15*u-4.1*v)*v**2
    const crest=.107+.034*sin(8*u-1.7*v)+.023*sin(15*u+1.2*v+side)+.011*sin(21*u+2.2*v)+.014*cos(19*u+12*v+side)*v+.01*sin(22*v+7*u)*v*v
    return [side*(blend(blend(abs(x),.301,hem),ox,u)+.009*rib*sin(4*v-6*u)),
     blend(blend(y,.48,hem),oy,u)-sag,
     z*(1-u)+sign*crest*rib*ease(v*4)**.62]
   }
   panel(sleeves[(sign<0?2:0)+(side===1?1:0)],arm,36,44,side!==sign)
   trim(u=>arm(u,1),.009)
   trim(u=>arm(u,.955),.003)
   trim(v=>arm(.04,v),.0042)
   trim(v=>arm(1,v),.0045)
  }
  // Precompute local rest vertices. Release travels from the held shoulder to the far side and hem.
  for(const mesh of g.children){
   mesh.userData.rest=mesh.geometry.attributes.position.array.slice()
  }
 }
 function peel(x,y,z,k,q){
  const delay=.335*(1.24-y)+.157*(.55-x)
  const a=ease((q-delay)/.54)
  const flutter=sin(PI*q)
  const wave=sin(13*y-6*q+5*x)*flutter
  const released=a*(1.21-y)
  const edge=ease((abs(x)-.19)/.36)*a
  const lift=.147*q*(.55+x)+.084*flutter*a
  return [x+k*.023*wave-.014*released+.032*q*x,y+.088*q+lift-.073*edge+.012*wave,
    z+k*(.207*(a-q)+.024*wave+.049*q*sin(4*x+2*y)-.152*released+.088*edge)]
 }
 function topShape(q){
  halves.forEach((g,i)=>{
   const k=i?-1:1
   for(const mesh of g.children){
    const geom=mesh.geometry,attr=geom.attributes.position,buf=attr.array,base=mesh.userData.rest
    for(let j=0;j<buf.length;j+=3)buf.set(peel(base[j],base[j+1],base[j+2],k,q),j)
    attr.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingSphere()
   }
   const slide=ease((q-.15)/.85)
   g.position.set(-.172*k*slide,-.038*q,k*(.468*slide+.07*q))
   g.rotation.set(-.22*k*q,.28*k*slide,.033*k*q)
  })
 }
 // A cut sweep. Each successive row unwraps a fraction later than the waist.
 // sin(x)/x keeps the open limit continuous as curvature approaches zero.
 function skirt(u,t,q){
  const lag=.235*t+.038*(1-cos(PI*u))
  const o=ease((q-lag)/(1-lag))
  const theta=(u-.5)*2*PI,a=theta+PI*1.5
  const curv=1-.962*o,arc=theta*curv
  // Wider hip, angled long folds and local buckling where the hem meets the floor.
  const base=.198+.088*(1-exp(-8*t))+.125*t**1.84
  const ridge=(center,width)=>{const d=sin(.5*(a-center));return exp(-d*d/(width*width))}
  const fold=.039*ridge(5.88+.17*t,.113)-.038*ridge(5.57+.39*t,.102)
    +.021*ridge(.46-.16*t,.134)-.041*ridge(.79-.3*t,.132)
    +.027*sin(5*a+1.4*t+.66*sin(3*a))-.013*sin(9*a-1.03*t)+.012*sin(13*a+.7*t)
  const train=ease((t-.63)/.37)
  const pool=sin(36*t+2*sin(6*a)+4*a)*.017*train**2+.014*sin(22*a+t)*train
  const waistRidge=(.019*sin(34*t+6*a+sin(3*a))+.009*sin(54*t+9*a))*exp(-7*t)
  const drape=(fold*(.08+.89*t**1.15)+pool+waistRidge)*(1-.71*o)
  const hem=.022*sin(3*a)+.014*sin(7*a+.5)+.013*cos(11*a-1.3)
  const lip=exp(-Math.min(u,1-u)*48)*o
  const wave=sin(PI*o)*(.065*sin(3*theta+7*t)+.022*sin(18*t+theta))
  return [-(base+drape)*cos(arc)*(1.-.17*exp(-23.*t)*(1-o))+.41*o+.079*lip+wave+.037*sin(PI*t)*o,
   .528-1.716*t+hem*t**5+.012*sin(a*6+13*t)*exp(-5*t)-.145*o+.026*o*theta**2/10+.046*lip*(1-t)+.041*wave,
   (base*(.725+.14*o)*sin(arc)/curv+drape*sin(arc))*(1.-.21*exp(-20.*t)*(1-o))+.032*lip*(u-.5)]
 }
 const shapes=[patch(rig,skirtMat,skirt,144,62)]
 const satin=new T.MeshPhysicalMaterial({color:0xe1dcd1,roughness:.24,sheen:1,sheenColor:0xfff6ed,sheenRoughness:.26,side:T.DoubleSide})
 const edgeMat=new T.MeshStandardMaterial({color:0x25222b,roughness:.8,side:T.DoubleSide})
 const along=(mat,fn,n,m)=>shapes.push(patch(rig,mat,fn,n,m))
 for(const k of [.164,.336]){
  along(satin,(u,t,o)=>{
   const a=k+(u-.5)*.010,p=skirt(a,.012+.98*t,o),b=skirt(a+.001,.012+.98*t,o)
   const dx=b[0]-p[0],dz=b[2]-p[2],lift=(.0035+.0041*sin(PI*u)+.0009*sin(54*t+4*u))/Math.max(1e-6,Math.hypot(dx,dz))
   p[0]-=dz*lift;p[2]+=dx*lift
   return p
  },6,80)
 }
 for(const edge of [0,1]){
  along(edgeMat,(u,t,o)=>{const p=skirt(edge?1-.008*u:.008*u,t,o);p[0]+=.006*sin(PI*u)+.002;return p},6,72)
 }
 for(const end of [0,1]){
  along(black,(u,t,o)=>{const p=skirt(u,end?1-.009*t:.028*t,o);p[1]+=end?-.002:.002;return p},144,4)
 }
 let last=-1,w,h
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  if(w&&h)render.setSize(w,h,false)
 }
 function paint(angle,top,zoom,open=0,aim=0){
  if(!w||!h)return
  if(last!==open){shapes.forEach(fn=>fn(open));last=open}
  if(upper!==top){topShape(top);upper=top}
  const size=Math.max(1.318+.125*Math.max(open,top),(.66+Math.max(open*.59,top*.57))*h/w)/zoom
  Object.assign(camera,{top:size+aim,bottom:-size+aim,left:-size*w/h,right:size*w/h})
  camera.updateProjectionMatrix()
  rig.rotation.y=angle
  render.render(scene,camera)
  function project(obj,p){
   const v=obj.localToWorld(new T.Vector3(...p)).project(camera)
   return [(v.x+1)*w/2,(1-v.y)*h/2]
  }
  update([project(halves[1],peel(...shoulders[1](),-1,top)),project(rig,skirt(0,.17,open)),project(rig,skirt(.336,.48,open)),project(rig,skirt(.164,.34,open)),project(halves[0],peel(-.114,.926,.183,1,top))])
 }
 resize()
 function hit(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*x/w-1,1-2*y/h),camera)
  let h0=ray.intersectObject(rig,true)[0]
  if(!h0)return -1
  if(h0.object.material===satin)return 2; if(h0.object.parent!==rig)return 0
  return h0.object.material===skirtMat&&[0.164,0.336].some(u=>Math.abs(h0.uv.x-u)<.027)?2:1
 }
 return {resize,paint,hit,get registered(){return textureReady}}
}

