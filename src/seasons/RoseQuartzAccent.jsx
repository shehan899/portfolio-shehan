import {useEffect,useRef,useState} from 'react'
import {quartzUiColour} from './starlightPlacement.js'
import {horizonAt} from './avuruduMotion.js'
export default function RoseQuartzAccent({cfg,fixed}){
 const ref=useRef(null),[rim,setRim]=useState(null),color=cfg.color
 useEffect(()=>{
  if(!fixed)return;const site=document.querySelector('.site');if(!site)return
  site.classList.add('season-rose-quartz');site.style.setProperty('--season-rose-quartz',color);site.style.setProperty('--season-rose-quartz-ui',quartzUiColour(color));site.style.setProperty('--season-rose-glow-opacity',cfg.opacity/100)
  return()=>{site.classList.remove('season-rose-quartz');site.style.removeProperty('--season-rose-quartz');site.style.removeProperty('--season-rose-quartz-ui');site.style.removeProperty('--season-rose-glow-opacity')}
 },[fixed,color,cfg.opacity])
 useEffect(()=>{
  let timer=0;const update=()=>{timer=0;const el=ref.current;if(!el)return;const {width:w,height:h}=el.getBoundingClientRect();if(w<1||h<1)return;let anchorWidth=w,anchorTop=h*.78
   if(fixed){const hero=document.querySelector('#hero'),anchor=hero?.querySelector('.horizon');if(!anchor||hero.getBoundingClientRect().top<-90){setRim(null);return}anchorWidth=anchor.offsetWidth;anchorTop=anchor.getBoundingClientRect().top}
   const y=x=>horizonAt(x,w,anchorWidth,anchorTop),left=w*(w<700?.48:.65),right=w+1;if(y(left)>h+5){setRim(null);return}const points=Array.from({length:25},(_,i)=>{const x=left+(right-left)*i/24;return `${x.toFixed(1)} ${y(x).toFixed(1)}`});setRim({w,h,path:'M'+points.join(' L')})
  };const invalidate=()=>{if(!timer)timer=requestAnimationFrame(update)};const observer=new ResizeObserver(invalidate);observer.observe(ref.current);update();window.addEventListener('resize',invalidate);if(fixed)window.addEventListener('scroll',invalidate,{passive:true});return()=>{cancelAnimationFrame(timer);observer.disconnect();window.removeEventListener('resize',invalidate);if(fixed)window.removeEventListener('scroll',invalidate)}
 },[fixed])
 return <div ref={ref} className="fx-rose-quartz" aria-hidden="true">{!fixed&&<div className="fx-rose-sky-preview" style={{'--season-rose-quartz':color}}/>}{rim&&<svg viewBox={`0 0 ${rim.w} ${rim.h}`} className="fx-rose-rim" aria-hidden="true"><defs><linearGradient id={fixed?'rose-rim-live':'rose-rim-preview'} x1="0" x2="1" y1="0" y2="0"><stop stopColor={color} stopOpacity="0"/><stop offset=".45" stopColor={color} stopOpacity=".38"/><stop offset=".82" stopColor={color} stopOpacity=".9"/><stop offset="1" stopColor={color} stopOpacity=".55"/></linearGradient></defs><path d={rim.path} stroke={`url(#rose-rim-${fixed?'live':'preview'})`} strokeWidth="6" fill="none" className="fx-rose-rim-halo"/><path d={rim.path} stroke={`url(#rose-rim-${fixed?'live':'preview'})`} strokeWidth="1.5" fill="none"/></svg>}</div>
}
