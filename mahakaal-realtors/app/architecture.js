// The same villa dimensions drive a CSS perspective camera for browsers without WebGL.
export function architecture(canvas){
 const frame=document.createElement('div')
 frame.className='perspectiveScene'
 const model=document.createElement('div')
 frame.append(model)
 const images=new Map()
 const getMap=mat=>{
  const image=mat.map?.image
  if(!image)return '#'+mat.color.getHexString()
  if(!images.has(image))images.set(image,'url("'+(image.src||image.toDataURL())+'") center / 100% 100%')
  return images.get(image)
 }
 function face(x,y,z,w,h,bg,turn=0,pitch=0,extra=''){
  const el=document.createElement('div')
  el.style.cssText='position:absolute;left:0;top:0;transform-origin:center;width:'+w*100+'px;height:'+h*100+'px;background:'+bg+';transform:translate3d('+x*100+'px,'+(-y*100)+'px,'+z*100+'px) translate(-50%,-50%) rotateY('+turn+'rad) rotateX('+pitch+'rad);'+extra
  model.append(el)
 }
 function plane(x,y,z,w,h,mat,turn,pitch){
  const bg=mat.transparent?'linear-gradient(120deg,#9ecffe4a, #ddd1 50%,#a3c4d628)':getMap(mat)
  face(x,y,z,w,h,bg,turn,pitch,mat.transparent?'border:1px solid #9fcfe260':mat.map?.image?.src?'box-shadow:inset 0 0 68px #280d04a6':'')
 }
 function box(x,y,z,w,h,d,mat){
  const b=getMap(mat),shaded='linear-gradient(#22150e52,#22150e52),'+b
  const room=mat.map?.image?.src
  const front=room?'linear-gradient(#2e252622,#180e0b55),'+b:b
  const lit=b==='#fff4c0'||b==='#ffd593'
  if(h>.045||d<.1||lit)face(x,y,z+d/2,w,h,front,0,0,lit?'box-shadow:0 0 12px #ffae55':'')
  if(d>.08&&h>.03){
   face(x+w/2,y,z,d,h,shaded,Math.PI/2,0,'backface-visibility:hidden')
   if(w>.5)face(x-w/2,y,z,d,h,shaded,-Math.PI/2,0,'backface-visibility:hidden')
  }
  if(w>.18&&d>.18){
    face(x,y+h/2,z,w,d,b,0,Math.PI/2,'backface-visibility:hidden')
    face(x,y-h/2,z,w,d,shaded,0,-Math.PI/2,'backface-visibility:hidden')
  }
 }
 function lamp(x,y,z){face(x,y-.025,z,.8,.8,'radial-gradient(ellipse,#fffbea 0 6%,#ffb33477 13%,transparent 62%)')}
 function garden(x,y,z,w){
  const c=document.createElement('canvas');c.width=Math.ceil(w*120);c.height=138
  const p=c.getContext('2d')
  for(let i=0;i<c.width*1.5;i++){
   p.save();p.translate(Math.random()*c.width,140);p.rotate(Math.random()*1.85-.92)
   p.fillStyle=['#132e20','#293c1f','#465428','#526327'][i%4]
   p.beginPath();p.ellipse(0,-29,3+Math.random()*4,Math.random()*60+25,0,0,2*Math.PI);p.fill();p.restore()
  }
  face(x,y+.91,z+.3,w,1.15,'url('+c.toDataURL()+') center / 100% 100%')
 }
 face(0,-.13,8,110,90,'repeating-linear-gradient(0deg,#ffffff06 0px,transparent 4px,transparent 12px),radial-gradient(ellipse at 53% 48%,#159399,#064c5d 14%,#012c39 30%)',0,Math.PI/2)
 for(let i=-3;i<=3;i++) face(1.5*i,-.11,10,1.85,9,'radial-gradient(ellipse at 50% 0%,#ffb14f6b,transparent 69%)',0,Math.PI/2)
 function louvers(x,y,z,w,h,side=false){
  face(x,y,z,w,h,'repeating-linear-gradient(90deg,#372217 0 6px,#b97948 6px 9px,#794522 9px 15px)',side?Math.PI/2:0)
 }
 return {frame,plane,box,lamp,garden,louvers,
 draw(w,h,camera){
  if(!frame.parentElement)canvas.parentElement?.append(frame)
  const f=h*.5/Math.tan(camera.fov*Math.PI/360)
  const {x,y,z}=camera.position
  const {offsetX,offsetY}=camera.view
  const cx=w*.5-offsetX,cy=h*.5-offsetY
  const rot=camera.rotation.clone().reorder('YXZ')
  frame.style.perspective=f+'px';frame.style.perspectiveOrigin=cx+'px '+cy+'px'
  model.style.transform='translate3d('+cx+'px,'+cy+'px,'+f+'px) rotateX('+(rot.x)+'rad) rotateY('+(-rot.y)+'rad) translate3d('+(-x*100)+'px,'+(y*100)+'px,'+(-z*100)+'px)'
 },dispose(){frame.remove()}}
}
