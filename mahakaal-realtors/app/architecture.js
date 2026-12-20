// Rasterise the static facade details once. Only the perspective camera moves on scroll.
export function architecture(canvas){
 const upper=document.createElement('canvas')
 upper.className='upperView'
 canvas.after(upper)
 let ctx=canvas.getContext('2d')
 const faces=[]
 const layers=new Map()
 const scale=80
 let seed=7
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function surface(x,y,z,w,h,turn=0,pitch=0){
  const el=document.createElement('canvas')
  el.width=Math.ceil(w*scale);el.height=Math.ceil(h*scale)
  faces.push({x,y,z,w,h,el,turn,pitch,back:Math.abs(x)>8.5,depth:0})
  return el.getContext('2d')
 }
 function face(x,y,z,w,h,paint,side=0){
  // Group neighbouring trim, lighting, glazing and joinery on the same architectural plane.
  const d=side?x:z, u=side?-z:x
  const bucket=side+':'+Math.round(d*6)+':'+(y>4?1:0)
  if(!layers.has(bucket))layers.set(bucket,{side,d,parts:[]})
  layers.get(bucket).parts.push({u,y,w,h,d,paint})
 }
 function fill(mat,shade=0){
  return (c,w,h)=>{
   if(mat.map)c.drawImage(mat.map.image,0,0,w,h)
   else{c.fillStyle='#'+mat.color.getHexString();c.fillRect(0,0,w,h)}
   if(shade){c.fillStyle='rgba(30,15,8,'+shade+')';c.fillRect(0,0,w,h)}
  }
 }
 function plane(x,y,z,w,h,mat,turn=0){
  if(mat.alphaTest){
   // Palms are individual lightweight silhouettes.
   const c=surface(x,y,z,w,h,turn)
   c.drawImage(mat.map.image,0,0,c.canvas.width,c.canvas.height)
   return
  }
  face(x,y,z,w,h,mat.transparent?(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9ecffe46');g.addColorStop(.5,'#ddd1');g.addColorStop(1,'#a3c4d628')
   c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#9fcfe271';c.strokeRect(0,0,w,h)
  }:fill(mat),turn?1:0)
 }
 function box(x,y,z,w,h,d,mat){
  if(h>.045||d<.1)face(x,y,z+d/2,w,h,fill(mat,mat.map?.image?.src ? .18 : 0))
  if(d>.08&&h>.03){
   face(x+w/2,y,z,d,h,fill(mat,.27),1)
   if(w>1&&h>1)face(x-w/2,y,z,d,h,fill(mat,.24),1)
  }
  if(w>1&&d>1){
   // One horizontal surface per roof or terrace. Thin decorative strips share its canvas.
   if(h<.04)return
   const top=h>.1
   const c=surface(x,y+(top?h/2:-h/2),z,w,d,0,Math.PI/2)
   faces[faces.length-1].top=top
   fill(mat,top?0:.17)(c,c.canvas.width,c.canvas.height)
  }
 }
 function lamp(x,y,z){
  face(x,y-.025,z,.8,.8,(c,w,h)=>{
   const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
   g.addColorStop(0,'#fffbea');g.addColorStop(.12,'#ffe19c');g.addColorStop(.23,'#ffb33477');g.addColorStop(1,'#ffaf3000')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  })
 }
 function garden(x,y,z,w){
  face(x,y+.91,z+.3,w,1.15,(c,width,height)=>{
   for(let i=0;i<width*1.5;i++){
    c.save();c.translate(random()*width,height);c.rotate(random()*1.85-.92)
    c.fillStyle=['#132e20','#293c1f','#465428','#526327'][i%4]
    c.beginPath();c.ellipse(0,-19,2+random()*3,random()*40+17,0,0,2*Math.PI);c.fill();c.restore()
   }
  })
 }
 function louvers(x,y,z,w,h,side=false){
  face(x,y,z,w,h,(c,width,height)=>{
   c.fillStyle='#372217';c.fillRect(0,0,width,height)
   for(let i=0;i<width;i+=12){
    c.fillStyle='#b97948';c.fillRect(i,0,3,height)
    c.fillStyle='#794522';c.fillRect(i+3,0,5,height)
   }
  },side?1:0)
 }
 function assemble(){
  for(const {side,d,parts} of layers.values()){
   const left=Math.min(...parts.map(p=>p.u-p.w/2)),right=Math.max(...parts.map(p=>p.u+p.w/2))
   const bottom=Math.min(...parts.map(p=>p.y-p.h/2)),top=Math.max(...parts.map(p=>p.y+p.h/2))
   const mid=(left+right)/2
   const c=surface(side?d:mid,(bottom+top)/2,side?-mid:d,right-left,top-bottom,side?Math.PI/2:0)
   for(const p of parts.sort((a,b)=>a.d-b.d)){
    c.save();c.translate((p.u-p.w/2-left)*scale,(top-p.y-p.h/2)*scale)
    c.beginPath();c.rect(0,0,p.w*scale,p.h*scale);c.clip();p.paint(c,p.w*scale,p.h*scale);c.restore()
   }
  }
  layers.clear()
 }
 // Project the cached surfaces onto one canvas. Each strip uses two affine
 // triangles so the image follows the changing perspective of the camera.
 function triangle(image,a,b,c,u,v,du,dv){
  const ax=(b.x-a.x)/du,ay=(b.y-a.y)/du,bx=(c.x-a.x)/dv,by=(c.y-a.y)/dv
  ctx.save()
  const cx=(a.x+b.x+c.x)/3,cy=(a.y+b.y+c.y)/3
  ctx.beginPath()
  for(const pt of [a,b,c]){
   const dx=pt.x-cx,dy=pt.y-cy, k=1+.85/(Math.hypot(dx,dy)||1)
   ctx.lineTo(cx+dx*k,cy+dy*k)
  }
  ctx.closePath();ctx.clip()
  ctx.setTransform(ax,ay,bx,by,a.x-u*ax-v*bx,a.y-u*ay-v*by)
  ctx.drawImage(image,0,0)
  ctx.restore()
 }
 let ready=false
 return {plane,box,lamp,garden,louvers,
 draw(w,h,camera,high){
  const target=high?upper:canvas;ctx=target.getContext("2d")
  if(!ready){assemble();ready=true}
  const scale=Math.min(1.2,Math.sqrt(890000/(w*h)))
  const W=Math.round(w*scale),H=Math.round(h*scale)
  if(target.width!==W||target.height!==H){target.width=W;target.height=H}
  else ctx.clearRect(0,0,W,H)
  const f=H*.5/Math.tan(camera.fov*Math.PI/360)
  const {x,y,z}=camera.position
  const cx=W*.5-camera.view.offsetX*scale,cy=H*.5-camera.view.offsetY*scale
  camera.updateMatrixWorld()
  const e=camera.matrixWorldInverse.elements
  function project(X,Y,Z){
   const q=X-x,r=Y-y,s=Z-z
   const depth=-(q*e[2]+r*e[6]+s*e[10])
   const k=f/Math.max(depth,.1)
   return {x:cx+k*(q*e[0]+r*e[4]+s*e[8]),y:cy-k*(q*e[1]+r*e[5]+s*e[9]),depth}
  }
  const horizon=cy+f*e[9]/e[10]
  const pool=ctx.createLinearGradient(0,horizon,0,H)
  pool.addColorStop(0,'#05343b');pool.addColorStop(.59,'#19727b');pool.addColorStop(1,'#073640')
  ctx.fillStyle=pool;ctx.fillRect(0,horizon,W,H-horizon)
  const glint=project(1,0,5.5)
  for(let i=-4;i<5;i++){
   const sx=glint.x+i*W*.071
   const g=ctx.createLinearGradient(0,glint.y,0,glint.y+H*.3)
   g.addColorStop(0,'#efad6f91');g.addColorStop(1,'#ffae4500')
   ctx.fillStyle=g
   for(let n=0;n<50;n++)ctx.fillRect(sx+Math.sin(n*i+3*n)*8,glint.y+n*H*.006,12+10*Math.cos(n*5),2)
  }
  for(const face of faces){
   face.depth=face.back?100:face.pitch?(face.y<1?70:face.y>7&&face.top?1:60):Math.hypot(x-face.x,z-face.z)
  }
  faces.sort((a,b)=>b.depth-a.depth)
  for(const face of faces){
   if(face.pitch&&face.top!==(y>=face.y))continue
   const {x:X,y:Y,z:Z,w:fw,h:fh,turn,pitch,el}=face
   const dx=Math.cos(turn)*fw,dz=-Math.sin(turn)*fw
   const point=(u,v)=>project(X+dx*(u-.5),Y+(pitch?0:fh*(.5-v)),Z+dz*(u-.5)+(pitch?fh*(v-.5):0))
   const A=point(0,0),B=point(1,0),C=point(0,1),D=point(1,1)
   if(Math.max(A.x,B.x,C.x,D.x)<0||Math.min(A.x,B.x,C.x,D.x)>W||Math.min(A.y,B.y,C.y,D.y)>H||Math.max(A.y,B.y,C.y,D.y)<0)continue
   const cols=Math.min(9,1+Math.floor(Math.abs(A.depth-B.depth)*.65))
   const rows=pitch?4:1
   const dw=el.width/cols,dh=el.height/rows
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=point(i/cols,j/rows),b=point((i+1)/cols,j/rows),c=point(i/cols,(j+1)/rows),d=point((i+1)/cols,(j+1)/rows)
    triangle(el,a,b,c,i*dw,j*dh,dw,dh)
    triangle(el,d,c,b,(i+1)*dw,(j+1)*dh,-dw,-dh)
   }
  }
 },upper,dispose(){upper.remove();faces.length=0}}
}
