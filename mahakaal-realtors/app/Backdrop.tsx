"use client"
import {useEffect,useRef} from 'react'

export default function Backdrop({view}:{view:number}){
 const canvas=useRef<HTMLCanvasElement>(null),target=useRef(0)
 useEffect(()=>{target.current=view; window.dispatchEvent(new Event('houseview'))},[view])
 useEffect(()=>{
  const c=canvas.current!, wrap=c.parentElement!,root=wrap.parentElement!
  const sky=wrap.querySelector<HTMLElement>('.sky')!
  const still=wrap.querySelector<HTMLElement>('.still')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let villa:Awaited<ReturnType<typeof import('./villa.js').createVilla>>|undefined
  let frame=0,dead=false,width=0,height=0,range=1,dirty=true
  let angle=0,zoom=0,last=0,position=-1,previousScroll=0
  let tilted:HTMLElement|null=null,rect:DOMRect|null=null
  let pointerX=0,pointerY=0,tiltFrame=0
  function measure(){
   width=wrap.clientWidth;height=wrap.clientHeight
   range=Math.max(1,document.documentElement.scrollHeight-height)
   dirty=false
  }
  function paint(now:number){
   frame=0
   if(dirty)measure()
   const motion=!reduced.matches, v=target.current
   const p=motion?Math.min(1,Math.max(0,window.scrollY/range)):0
   const a=[0,-.5,.36][v],z=v===1?1:0
   const dt=last?Math.max(1,now-last):16
   last=now
   // Follow continuous scrolling directly. Ease discrete wheel steps without coasting on reversal.
   const delta=p-previousScroll
   if(position<0||!motion||delta*(p-position)<0)position=p
   previousScroll=p
   const follow=1-Math.exp(-dt/32)
   position+=(p-position)*follow
   if(Math.abs(p-position)*range<.65)position=p
   const ease=motion&&!villa?.cached?1-Math.exp(-dt/125):1
   angle+=(a-angle)*ease;zoom+=(z-zoom)*ease
   if(Math.abs(a-angle)<.001)angle=a
   if(Math.abs(z-zoom)<.001)zoom=z
   if(!villa?.nativeScroll)sky.style.transform='translate3d(0,'+(-position*9)+'%,0) scale(1.16)'
   if(villa){
    villa.draw(width,height,position,angle,zoom)
    if(!wrap.classList.contains('rendered'))wrap.classList.add('rendered')
   }else{
    still.style.transform='translate3d('+(angle*13-position*6)+'%,'+(-position*9)+'%,0) scale('+(1.13+position*.35)+')'
   }
   if(position!==p||angle!==a||zoom!==z)request()
   else last=0
  }
  function request(){if(!dead&&!frame)frame=requestAnimationFrame(paint)}
  function clear(){
   if(tilted){tilted.style.removeProperty('transform');tilted=null;rect=null}
  }
  function tilt(){
   tiltFrame=0
   if(!tilted||!rect)return
   const x=(pointerX-rect.left)/rect.width,y=(pointerY-rect.top)/rect.height
   tilted.style.transform='perspective(950px) rotateX('+(0.5-y)*7+'deg) rotateY('+(x-.5)*9+'deg) translateY(-5px)'
  }
  function move(e:PointerEvent){
   if(e.pointerType!=='mouse'||reduced.matches)return
   const el=(e.target as HTMLElement).closest<HTMLElement>('#properties article,#services .grid>div')
   if(el!==tilted){clear();tilted=el;rect=el?.getBoundingClientRect()??null}
   pointerX=e.clientX;pointerY=e.clientY
   if(el&&!tiltFrame)tiltFrame=requestAnimationFrame(tilt)
  }
  function scroll(){clear();if(!villa?.nativeScroll)request()}
  function resize(){dirty=true;clear();request()}
  const observer=new ResizeObserver(resize);observer.observe(root);observer.observe(wrap)
  window.addEventListener('scroll',scroll,{passive:true})
  window.addEventListener('resize',resize)
  window.addEventListener('houseview',request)
  window.addEventListener('pointermove',move,{passive:true})
  document.addEventListener('pointerleave',clear)
  reduced.addEventListener('change',resize)
  function lost(){wrap.classList.remove('rendered');villa?.dispose();villa=undefined;request()}
  c.addEventListener('webglcontextlost',lost)
  import('./villa.js').then(m=>m.createVilla(c)).then(model=>{
   if(dead)model.dispose()
   else{villa=model;request()}
  }).catch(lost)
  request()
  return ()=>{
   dead=true;cancelAnimationFrame(frame);cancelAnimationFrame(tiltFrame);clear();observer.disconnect();villa?.dispose()
   window.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize)
   window.removeEventListener('houseview',request);window.removeEventListener('pointermove',move)
   document.removeEventListener('pointerleave',clear);reduced.removeEventListener('change',resize)
   c.removeEventListener('webglcontextlost',lost)
  }
 },[])
 return <div className="backdrop" aria-hidden="true"><div className="sky"/><div className="still"/><canvas ref={canvas}/></div>
}
