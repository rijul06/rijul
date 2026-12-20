"use client"
import {useEffect,useRef} from 'react'
export default function Backdrop({view}:{view:number}){
 const canvas=useRef<HTMLCanvasElement>(null),target=useRef(0)
 useEffect(()=>{target.current=view;window.dispatchEvent(new Event('houseview'))},[view])
 useEffect(()=>{
  const c=canvas.current!, wrap=c.parentElement!,root=wrap.parentElement!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let villa:Awaited<ReturnType<typeof import('./villa.js').createVilla>>|undefined
  let frame=0,dead=false,x=0,y=0,mx=0,my=0,scroll=0,angle=0,zoom=0,tilted:HTMLElement|null=null
  let last=0
  function paint(now:number){
   frame=0
   const motion=!reduced.matches, v=target.current
   const p=motion?Math.min(1,Math.max(0,window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))):0
   const a=[0,-.5,.36][v],z=v===1?1:0
   const elapsed=last?Math.max(now-last,8):16;last=now
   const factor=motion?1-Math.exp(-Math.min(elapsed,550)/94):1
   scroll+=(p-scroll)*factor;angle+=(a-angle)*factor;zoom+=(z-zoom)*factor
   mx+=((motion?x:0)-mx)*factor;my+=((motion?y:0)-my)*factor
   wrap.style.setProperty('--travel',String(scroll))
   wrap.style.setProperty('--pan',String(angle+mx*.08))
   wrap.style.setProperty('--lift',String(my))
   root.style.setProperty('--parallax',String(mx))
   if(villa){
    villa.draw(wrap.clientWidth,wrap.clientHeight,scroll,angle,mx,my,zoom)
    wrap.classList.add('rendered')
   }
   if(Math.abs(scroll-p)+Math.abs(a-angle)+Math.abs(zoom-z)+Math.abs(mx-(motion?x:0))+Math.abs(my-(motion?y:0))>.004)request()
  }
  function request(){if(!dead&&!frame){if(performance.now()-last>800)last=0;frame=requestAnimationFrame(paint)}}
  function clear(){if(tilted){tilted.style.removeProperty('transform');tilted=null}}
  function move(e:PointerEvent){
   if(e.pointerType!=='mouse'||reduced.matches)return
   x=e.clientX/innerWidth*2-1;y=e.clientY/innerHeight*2-1;request()
   const el=(e.target as HTMLElement).closest<HTMLElement>('#properties article,#services .grid>div')
   if(el!==tilted)clear()
   if(el){tilted=el;const r=el.getBoundingClientRect();el.style.transform='perspective(950px) rotateX('+(0.5-(e.clientY-r.top)/r.height)*7+'deg) rotateY('+((e.clientX-r.left)/r.width-.5)*9+'deg) translateY(-5px)'}
  }
  const events=['resize','houseview','scroll']
  events.forEach(k=>window.addEventListener(k,request,{passive:true}))
  window.addEventListener('pointermove',move);document.addEventListener('pointerleave',clear)
  reduced.addEventListener('change',request)
  const observer=new ResizeObserver(request);observer.observe(root);observer.observe(wrap)
  function lost(){wrap.classList.remove('rendered');villa?.dispose();villa=undefined}
  c.addEventListener('webglcontextlost',lost)
  {
    import('./villa.js').then(m=>m.createVilla(c)).then(model=>{if(dead)model.dispose();else{villa=model;request()}}).catch(lost)
  }
  request()
  return ()=>{dead=true;cancelAnimationFrame(frame);clear();observer.disconnect();villa?.dispose();events.forEach(k=>window.removeEventListener(k,request));window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',clear);reduced.removeEventListener('change',request);c.removeEventListener('webglcontextlost',lost)}
 },[])
 return <div className="backdrop" aria-hidden="true"><div className="sky"/><div className="still"/><canvas ref={canvas}/></div>
}
