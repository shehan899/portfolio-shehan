import {useEffect,useRef} from 'react'
import {flightPath} from './flightPaths.js'
import {createSleighWake,sleighWakeOrigin,paintSleighWake} from './sleighWake.js'

export default function CharacterFlyby({src,route='fly',interval=34,travel=11,trail=false,accent='#F2C678',position='middle',size=300,compact=false,speed=1,mirror=true,preview=false,brightness=100,saturation=100,hue=0,sleigh=false,wakeEnabled=false,wakeColor='#E6F5FF',wakeIntensity='medium'}){
 const holder=useRef(null),sprite=useRef(null),svg=useRef(null),path=useRef(null),glow=useRef(null),wakeCanvas=useRef(null)
 useEffect(()=>{
  const box=holder.current,img=sprite.current,line=path.current,halo=glow.current,vector=svg.current
  if(!box||!img||!line||!halo||!vector)return
  let raf=0,previous=0,start=0,length=1,w=1,h=1,spriteWidth=1
  const canvas=wakeCanvas.current,ctx=canvas?.getContext('2d',{alpha:true})
  const wake=ctx?createSleighWake({compact,intensity:wakeIntensity,color:wakeColor}):null
  const paintWake=(dt,source=null)=>{if(wake&&ctx)paintSleighWake(ctx,wake.step(dt,source),w,h)}
  const duration=Math.min(interval-2,travel)*1000,period=interval*1000
  function resize(){
   const bounds=box.getBoundingClientRect();w=Math.max(1,bounds.width);h=Math.max(1,bounds.height)
   const width=sleigh?Math.min(size*1.17,compact?w*.55:w*.36):Math.min(size,compact?w*.43:w*.28)
   spriteWidth=width
   img.style.width=width+'px'
   if(canvas&&ctx){const dpr=Math.min(devicePixelRatio||1,compact?1:1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);wake.reset()}
   const d=flightPath(route,w,h,position,width)
   vector.setAttribute('viewBox',`0 0 ${w} ${h}`)
   line.setAttribute('d',d);halo.setAttribute('d',d)
   length=line.getTotalLength()||1
   for(const elem of [line,halo]){elem.style.strokeDasharray=String(length);elem.style.strokeDashoffset=String(length)}
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(box)
  const animate=t=>{
   raf=requestAnimationFrame(animate)
   if(!start)start=t
   if(t-previous<32)return
   const dt=previous?Math.min(.08,(t-previous)/1000):0
   previous=t
   const elapsed=(t-start)%period
   // Let the hero load and keep the effect visible only for its short flyby.
   const delay=preview?300:1250
   const time=elapsed-delay
   const p=Math.pow(Math.max(0,Math.min(1,time/duration)),speed)
   if(route==='reveal'){
    // A slow, restrained dimensional reveal, not a traced flight path.
    const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
    const appear=smooth(p/.24),fade=1-smooth((p-.74)/.26)
    const opacity=time<0||time>duration?0:Math.min(appear,fade)*.98
    const targetX=compact?w*.54:w*.77
    const targetY=h*(position==='top'?.25:position==='bottom'?.73:compact?.64:.43)
    const drift=Math.sin(p*Math.PI)*Math.min(14,h*.018)
    const depth=.76+appear*.24+Math.sin(p*Math.PI)*.025
    img.style.opacity=String(opacity)
    img.style.transform=`translate3d(${targetX}px,${targetY-drift}px,0) translate(-50%,-50%) perspective(900px) rotateY(${(1-appear)*-10+Math.sin(p*Math.PI)*2}deg) scale(${depth})`
    img.style.filter=`blur(${(1-appear)*3+(1-fade)*2}px) drop-shadow(0 0 18px #EDBF7540) brightness(${brightness}%) saturate(${saturation}%) hue-rotate(${hue}deg)`
    for(const elem of [line,halo])elem.style.opacity='0'
    paintWake(dt)
    return
   }
   const point=line.getPointAtLength(length*p)
   const ahead=line.getPointAtLength(Math.min(length,length*p+5)),behind=line.getPointAtLength(Math.max(0,length*p-5))
   const facing=mirror&&ahead.x<behind.x?-1:1
   const tilt=Math.max(-12,Math.min(12,(ahead.y-behind.y)*.45))
   const depth=1+Math.sin(p*Math.PI)*.12
   const alpha=time<0||time>duration?0:Math.min(1,time/400,(duration-time)/450)*.94
   img.style.transform=`translate3d(${point.x}px,${point.y}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${depth*facing},${depth})`
   img.style.opacity=String(Math.max(0,alpha));img.style.filter=`brightness(${brightness}%) saturate(${saturation}%) hue-rotate(${hue}deg) drop-shadow(0 10px 14px #0008)`
   // Snow comes out of the rear runner, not the reindeer's noses or a
   // static line. It keeps drifting independently after the sleigh exits.
   if(wake){
    const height=Math.min(h*(preview?.46:.38),spriteWidth*(img.naturalHeight/img.naturalWidth||.34))
    const source=alpha>.12?sleighWakeOrigin(point,{x:ahead.x-behind.x,y:ahead.y-behind.y},facing,tilt,spriteWidth,height,depth):null
    paintWake(dt,source)
   }
   const fade=time<0?0:time<=duration?1:Math.max(0,1-(time-duration)/1800)
   for(const elem of [line,halo]){elem.style.strokeDashoffset=String(length*(1-p));elem.style.opacity=String(trail?fade:0)}
  }
  raf=requestAnimationFrame(animate)
  return()=>{cancelAnimationFrame(raf);observer.disconnect();wake?.reset();ctx?.clearRect(0,0,w,h)}
 },[route,interval,travel,trail,position,size,compact,speed,mirror,preview,brightness,saturation,hue,sleigh,wakeEnabled,wakeColor,wakeIntensity])
 return <div className="fx-character" ref={holder} style={{'--trail-colour':accent}}>
  {sleigh&&wakeEnabled&&<canvas ref={wakeCanvas} className="fx-sleigh-wake" aria-hidden="true"/>}
  <svg ref={svg} className="fx-character-trail" aria-hidden="true"><path ref={glow} stroke={accent} strokeWidth="9" className="fx-character-glow"/><path ref={path} stroke={accent} strokeWidth="2.5" className="fx-character-line"/></svg>
  <img ref={sprite} src={src} className="fx-character-sprite" alt="" decoding="async"/>
 </div>
}
