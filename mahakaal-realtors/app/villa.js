import {architecture} from './architecture.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Dimensions are in metres. Positive z faces the pool.
export async function createVilla(canvas){
 const css=canvas.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power"})?null:architecture(canvas)
 const renderer=css?null:new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.15,175)
 const textures=await Promise.all([0,1,2,3].map(i=>new T.TextureLoader().loadAsync('/villa'+i+'.webp')))
 for(const t of textures){t.colorSpace=T.SRGBColorSpace;t.anisotropy=2}
 const [living,suite,sky,stone]=textures
 function paint(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t
 }
 let seed=91
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const timber=paint(512,512,(c,w,h)=>{
   for(let i=0;i<h;i++){
    c.fillStyle='hsl(26, 50%, '+(24+rand()*12+(i%32===0?-18:0))+'%)'
    c.fillRect(0,i,w,1)
   }
 })
 const glow=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#fff4baff');g.addColorStop(.1,'#ffb03577');g.addColorStop(.4,'#ff852023');g.addColorStop(1,'#ff861000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const basic=(color,map)=>new T.MeshBasicMaterial({color,map:map||null,side:T.DoubleSide})
 const wall=(color,map)=>new T.MeshLambertMaterial({color,map:map||null})
 const limestone=wall(0xfff4e1,stone), wood=basic(0xffd3a2,timber), bronze=wall(0x39291e), black=basic(0x191719),warm=basic(0xffd593),light=basic(0xfff4c0),teak=wall(0xb77b47,timber)
 const glass=new T.MeshBasicMaterial({color:0x89c5d8,transparent:true,opacity:.15,side:T.DoubleSide,depthWrite:false})
 const batches=new Map()
 function mesh(g,m,x,y,z,ry=0,rx=0){
   g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z)
   if(!batches.has(m))batches.set(m,[])
   batches.get(m).push(g)
 }
 const box=css?.box||((x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z))
 const plane=css?.plane||((x,y,z,w,h,m,ry=0,rx=0)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z,ry,rx))
 const halos=basic(0xffffff,glow)
 halos.blending=T.AdditiveBlending;halos.transparent=true;halos.depthWrite=false;halos.forceSinglePass=true
 function lamp(x,y,z,size=.72){
   if(css)return css.lamp(x,y,z)
   box(x,y,z,.113,.018,.113,light)
   plane(x,y-.03,z,size,size,halos,.3,-.45)
 }
 scene.add(new T.HemisphereLight(0xfff4e9,0xffb079,1.45))
 const sun=new T.DirectionalLight(0xffe0bb,1.8);sun.position.set(8,12,6);scene.add(sun)
 // Roofs with recessed cedar soffits, edge lighting and shadow joints.
 function slab(x,y,z,w,d){
   box(x,y,z,w,.38,d,limestone)
   box(x,y-.213,z,w-.15,.056,d-.16,black)
   box(x,y-.25,z,w-.29,.042,d-.29,wood)
   box(x,y-.265,z+d/2-.24,w-.5,.028,.05,warm)
   box(x+w/2-.24,y-.265,z,.05,.028,d-.5,warm)
   for(let a=x-w/2+.9;a<x+w/2-.55;a+=1.48)lamp(a,y-.282,z+d/2-.64)
   for(let a=z-d/2+1;a<z+d/2-1;a+=1.6)lamp(x+w/2-.63,y-.282,a)
 }
 slab(0,3.92,-.4,15.9,9.4)
 slab(.75,7.7,-.92,14.7,8.46)
 box(0,-.23,-1.2,25,.42,13,limestone)
 for(let i=0;i<3;i++){
  box(.8,.35-i*.13,3.36+i*.45,15.4,.135,1.55,limestone)
  box(.8,.287-i*.13,4.13+i*.45,15,.026,.02,warm)
 }
 const dayRoom=basic(0xffedda,living),nightRoom=basic(0xffeedb,suite)
 for(let floor=0;floor<2;floor++){
   const base=floor?4.1:.4, h=floor?3.35:3.29, y=base+h/2, z=floor?1.32:2.84
   const x=floor?6.91:6.66
   box(0,y,-4.43,13.42,h,.32,limestone)
   box(-5.93,y,-.8,1.2,h,6.7,limestone)
   box(.48,y,z-1.68,12.28,h,.15,bronze)
   plane(3.49,y,z-.76,6.7,h,floor?nightRoom:dayRoom)
   plane(-2.81,y,z-.76,5.94,h,floor?dayRoom:nightRoom)
   plane(x-.75,y,z-3.25,6.6,h,floor?dayRoom:nightRoom,Math.PI/2)
   box(x-.04,y,z-5.6,.64,h,2.72,limestone)
   box(.32,y,z-.41,.95,h,1.46,limestone)
   box(.32,y,z+.33,.73,h,.035,wood)
   box(.62,y,z+.36,.022,h,.035,warm)
   box(.22,base+.015,z-.2,13.6,.04,1.6,wood)
   for(let i=0;i<=8;i++)box(x-i*1.57,y,z,.058,h,.074,black)
   for(let i=1;i<=4;i++)box(x,y,z-i*1.31,.07,h,.06,black)
   plane(x-6.24,y,z+.014,12.5,h,glass)
   plane(x+.015,y,z-2.68,5.35,h,glass,Math.PI/2)
   for(const j of [base+.06,base+h-.065]){
    box(x-6.24,j,z,12.55,.095,.1,black)
    box(x,j,z-2.5,.1,.095,5,black)
   }
   if(css)css.louvers(-4.95,y,z+.3,2.1,h);else for(let i=0;i<14;i++)box(-5.92+i*.15,y,z+.17,.078,h,.33,teak)
   if(css)css.louvers(x+.19,y,z-4.6,1.42,h,true);else for(let i=0;i<9;i++)box(x+.08,y,z-4-i*.155,.21,h,.074,teak)
 }
 // Balcony handrails and shaded stone piers.
 plane(.36,4.66,3.95,14.6,1.1,glass)
 box(.36,5.22,3.95,14.6,.033,.046,bronze)
 for(let i=0;i<=8;i++)box(-6.94+i*1.825,4.66,3.95,.025,1.1,.035,bronze)
 plane(7.66,4.66,0,7.9,1.1,glass,Math.PI/2)
 box(7.66,5.22,0,.046,.033,7.9,bronze)
 box(-6.4,2,2.75,1.06,3.35,1.4,limestone)
 box(7.33,2,-3.63,1.17,3.42,2.4,limestone)
 if(css)css.louvers(-6.4,2,3.49,.98,3.24);else for(let i=0;i<12;i++)box(-6.84+i*.08,2,3.47,.046,3.24,.06,teak)
 // Planting strips with individual leaves.
 const leaves=[0x25432a,0x536032,0x7c813a,0x1a3727].map(c=>wall(c))
 function garden(x,y,z,w){
  box(x,y+.19,z,w,.38,.64,limestone)
  if(css)return css.garden(x,y,z,w)
  for(let i=0;i<w*37;i++){
   const a=rand()*Math.PI*2
   const g=new T.ConeGeometry(.09,.32+rand()*.68,4)
   g.rotateZ((rand()-.5)*1.85)
   mesh(g,leaves[i%4],x+(rand()-.5)*w,y+.52,z+rand()*.46-.23,a)
  }
 }
 garden(-4.45,4.12,3.4,4.8);garden(-6.37,.42,3.46,2.25);garden(7.2,4.12,2.69,.93)
 // The palms are drawn once on transparent cards in the surrounding landscape.
 const palm=paint(768,1024,c=>{
   c.strokeStyle='#152823';c.beginPath();c.moveTo(360,1050);c.quadraticCurveTo(420,650,380,290);c.lineWidth=24;c.stroke()
   for(let j=0;j<27;j++){
    const a=rand()*6.283,w=Math.cos(a)*(200+rand()*180),h=190*Math.sin(a)-135,b=140+rand()*170
    const xy=t=>[380+w*t,290+h*t+b*t*t]
    c.strokeStyle=['#0c241e','#16352b','#243c2a'][j%3];c.beginPath();c.moveTo(380,290)
    for(let t=0;t<1;t+=.02)c.lineTo(...xy(t))
    c.lineWidth=5;c.stroke()
    for(let k=0;k<100;k++){
     const t=rand(),[x,y]=xy(t),l=(.15+Math.sin(Math.PI*t))*(45+rand()*58)
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.09,y+l*.3,x+w*.13+rand()*22-11,y+l*(k%2?1:.43));c.lineWidth=1+rand()*4;c.stroke()
    }
   }
 })
 const tree=new T.MeshBasicMaterial({map:palm,alphaTest:.36,side:T.DoubleSide})
 for(const [x,z,h] of [[-10,-1,11],[-12,1,7],[10,-6,12],[12,-4,8],[-16,-4,12],[14,-7,13],[9,-9,10]])plane(x,h/2-.65,z,h*.75,h,tree,.52)
 for(const [mat,parts] of batches){
  scene.add(new T.Mesh(mergeGeometries(parts),mat));parts.forEach(g=>g.dispose())
 }
 const water=new Reflector(new T.PlaneGeometry(95,70),{textureWidth:384,textureHeight:256,multisample:0,clipBias:.002})
 water.rotation.x=-Math.PI/2;water.position.set(0,-.12,23)
 water.material.fragmentShader=water.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 uv=vUv.xy/vUv.w;
 float jitter=sin(uv.y*650.+sin(uv.x*58.))*sin(uv.y*451.+uv.x*42.);
 uv.y+=.004*jitter;
 vec4 base=texture2D(tDiffuse,uv);
 `).replace('blendOverlay( base.rgb, color )','base.rgb * vec3(.42,.58,.64) + vec3(.004,.075,.092)*(1.+.19*jitter)')
 scene.add(water)
 let W=0,H=0,view=-1
 function pose(w,h,t,angle,zoom){
   const narrow=w/h<1.04
   const a=.66+angle-.61*t,r=(narrow?Math.min(35,22*h/w):23)-4*Math.sin(Math.PI*t)-zoom*2
   camera.position.set(Math.sin(a)*r,2.55+7*t,Math.cos(a)*r)
   camera.lookAt(0,2.8+.2*t,0)
   camera.fov=44
   camera.setViewOffset(w,h,-w*(narrow?.07:.194)*(1-t),-h*(.04-.19*t),w,h)
 }
 const nativeScroll=!!css&&CSS.supports('animation-timeline: scroll(root block)')
 if(css)canvas.parentElement.classList.add('cachedVilla')
 return {
  cached:!!css,nativeScroll,
  draw(w,h,t,angle,zoom){
   if(css){
    if(W!==w||H!==h||view!==angle){
     W=w;H=h;view=angle
     pose(w,h,0,angle,zoom);css.draw(w,h,camera,false)
     pose(w,h,.89,angle,zoom);css.draw(w,h,camera,true)
    }
    if(!nativeScroll){
     canvas.style.transform='translate3d('+(-13*t)+'%,'+(-17*t)+'%,0) scale('+(1+ .5*t)+')'
     css.upper.style.opacity=String(Math.max(0,Math.min(1,(t-.32)/.21)))
     css.upper.style.transform='translate3d(0,'+(12-23*t)+'%,0) scale('+(1.31-.1*t)+')'
    }
    return
   }
   if(W!==w||H!==h){
    W=w;H=h;renderer.setDrawingBufferSize(w,h,Math.min(window.devicePixelRatio,1.35,Math.sqrt(1380000/(w*h))))
   }
   pose(w,h,t,angle,zoom)
   renderer.render(scene,camera)
  },
  dispose(){
   canvas.parentElement?.classList.remove('cachedVilla')
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   textures.forEach(t=>t.dispose());water.dispose();renderer?.dispose();css?.dispose()
  }
 }
}
