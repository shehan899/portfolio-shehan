import {useEffect,useRef} from 'react'
import {RIBBON_TRACES} from '../data/ribbonArtwork.js'
import {DIGIT_TRACES,TYPE_TRACES,sparkWriteFrame} from './sparkWritePath.js'

// A miniature pyrotechnic reveal, not a line drawing: a comet writes the
// chrome surface using a soft image mask, then blooms into outward sparks.
export default function SparkWrittenYear({src,cfg,compact,preview}){
 const ref=useRef(null)
 const {repeat,duration,size,position,speed,color,trailColor,intensity,brightness,saturation,hue,artVariant}=cfg
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext('2d',{alpha:true})
  if(!ctx)return
  const chrome=document.createElement('canvas'),mask=document.createElement('canvas')
  const art=chrome.getContext('2d'),m=mask.getContext('2d')
  if(!art||!m)return
  const img=new Image();img.src=src
  const ribbon=artVariant==='ribbon'
  const typography=ribbon||artVariant==='script'||artVariant==='elegant'||artVariant==='minimal'
  const traces=ribbon?RIBBON_TRACES:typography?TYPE_TRACES:DIGIT_TRACES
  const palette=typography?[color,trailColor,'#fff0cd','#fff9e7','#c4e9ff']:[color,trailColor,'#ffdfab','#fff6d9','#9ceaff']
  let frame=0,start=0,last=0,cycle=-1,w=1,h=1,aw=1,ah=1,left=0,top=0,particles=[],tip=null,fired=0
  const cap=compact?135:250
  const resize=()=>{
   const b=canvas.getBoundingClientRect();w=Math.max(1,b.width);h=Math.max(1,b.height)
   const dpr=Math.min(devicePixelRatio||1,compact?1:1.5)
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
   aw=Math.min(size*(preview?1.03:1.13),w*(compact?.69:.32),h*.76)
   ah=aw*.499
   const cx=w*(compact?.54:preview?.72:.76),cy=h*(position==='top'?.26:position==='bottom'?.73:compact?.64:.44)
   left=Math.max(4,Math.min(w-aw-4,cx-aw/2));top=Math.max(4,Math.min(h-ah-4,cy-ah/2))
   chrome.width=mask.width=Math.max(1,Math.round(aw*dpr));chrome.height=mask.height=Math.max(1,Math.round(ah*dpr))
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
  const emit=(x,y,vx,vy,life,colour,core)=>{
   particles.push({x,y,vx,vy,age:0,life,colour,core})
   if(particles.length>cap)particles.splice(0,particles.length-cap)
  }
  const spray=(x,y,dx,dy)=>{
   for(let j=0;j<(compact?3:5);j++)emit(x+(Math.random()-.5)*4,y+(Math.random()-.5)*4,-dx*.15+(Math.random()-.5)*35,-dy*.15+(Math.random()-.5)*35,.28+Math.random()*.55,palette[j%palette.length],.5+Math.random()*.65)
  }
  const burst=(x,y,num)=>{
   const scale=Math.max(65,aw*.60)
   for(let j=0;j<num;j++){
    const a=Math.PI*2*(j+Math.random()*.65)/num,v=scale*(.46+Math.random()*.65)
    emit(x,y,Math.cos(a)*v,Math.sin(a)*v,1.05+Math.random()*1.05,palette[j%palette.length],.85+Math.random()*.85)
   }
  }
  const glow=(x,y,r,colour,alpha)=>{
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff9e9');g.addColorStop(.19,colour);g.addColorStop(1,'transparent')
   ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  const drawArt=(s,p)=>{
   if(!img.complete||!img.naturalWidth||s.write<=0)return
   const cw=chrome.width,ch=chrome.height
   art.clearRect(0,0,cw,ch);m.clearRect(0,0,cw,ch)
   art.filter=`brightness(${brightness}%) saturate(${saturation}%) hue-rotate(${hue}deg) contrast(${typography?101:106}%)`
   art.drawImage(img,0,0,cw,ch);art.filter='none'
   m.strokeStyle='#fff';m.lineCap='round';m.lineJoin='round';m.lineWidth=cw*(ribbon?.052:typography?.10:.148);m.shadowColor='#fff';m.shadowBlur=cw*.013
   for(let i=0;i<=s.digit;i++){
    const trace=traces[i],end=i===s.digit?s.index:trace.length-1
    if(end<1)continue
    m.beginPath();m.moveTo(trace[0][0]*cw,trace[0][1]*ch)
    for(let k=1;k<=end;k++)m.lineTo(trace[k][0]*cw,trace[k][1]*ch)
    m.stroke()
   }
   m.shadowBlur=0
   if(s.full>0){m.globalAlpha=s.full;m.fillStyle='#fff';m.fillRect(0,0,cw,ch);m.globalAlpha=1}
   art.globalCompositeOperation='destination-in';art.drawImage(mask,0,0)
   if(p>.61&&p<.87){
    // A traveling soft specular reflection is clipped to the metal, never a white rectangle.
    const sweep=((p-.61)/.26)*cw*1.45-cw*.23
    const light=art.createLinearGradient(sweep-cw*.13,0,sweep+cw*.13,ch*.2)
    light.addColorStop(0,'transparent');light.addColorStop(.44,'#fff2ce18');light.addColorStop(.5,typography?'#fff6dc80':'#fff6dcc9');light.addColorStop(.56,'#fff2ce18');light.addColorStop(1,'transparent')
    art.globalCompositeOperation='source-atop';art.fillStyle=light;art.fillRect(0,0,cw,ch)
   }
   art.globalCompositeOperation='source-over'
   // Once the ribbon is written, lift it gently off the surface with a small
   // perspective-like scale increase and soft colored depth. No abrupt flash.
   const q=ribbon?Math.max(0,Math.min(1,(p-.64)/.19)):0
   const lift=q*q*(3-2*q),scale=1+lift*.035
   ctx.globalAlpha=s.fade
   if(ribbon&&lift>0){ctx.shadowColor=trailColor+'55';ctx.shadowBlur=aw*.027*lift;ctx.shadowOffsetY=5*lift}
   ctx.drawImage(chrome,left-aw*(scale-1)/2,top-ah*(scale-1)/2-ah*.12*lift,aw*scale,ah*scale)
   ctx.shadowBlur=0;ctx.shadowOffsetY=0
  }
  const tick=t=>{
   frame=requestAnimationFrame(tick)
   if(!start){start=t;last=t}
   if(t-last<32)return
   const dt=Math.min(.075,(t-last)/1000);last=t
   const elapsed=(t-start)/1000,round=Math.floor(elapsed/repeat),time=elapsed%repeat-(preview?.25:1.0)
   if(round!==cycle){cycle=round;tip=null;particles=[];fired=0}
   ctx.clearRect(0,0,w,h)
   if(time<0||time>duration){particles=[];return}
   const p=Math.pow(time/duration,speed==='slow'?1.22:speed==='fast'?.82:1),s=sparkWriteFrame(p,typography,ribbon)
   drawArt(s,p)
   const target=[left+s.tip[0]*aw,top+s.tip[1]*ah]
   if(p<.64){
    const q=s.launch
    const x=q<1?left-aw*.20+(target[0]-left+aw*.20)*q:target[0]
    const y=q<1?top+ah*1.55+(target[1]-top-ah*1.55)*(1-(1-q)**2):target[1]
    if(tip)spray(x,y,(x-tip[0])/Math.max(dt,.016),(y-tip[1])/Math.max(dt,.016));tip=[x,y]
    glow(x,y,Math.max(7,aw*.031),color,.85)
    ctx.globalAlpha=.94;ctx.fillStyle='#fff9ed';ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill()
   }
   if(s.burst&&fired===0){burst(left+aw*.91,top+ah*.24,compact?50:intensity==='high'?82:58);fired=1}
   if(p>.68&&fired===1){burst(left+aw*.08,top+ah*.27,compact?30:54);fired=2}
   if(p>.73&&fired===2){burst(left+aw*.5,top+ah*.02,compact?32:60);fired=3}
   if(p>.78&&fired===3&&intensity==='high'){burst(left+aw*.83,top+ah*.92,compact?24:44);fired=4}
   ctx.lineCap='round';ctx.globalCompositeOperation='lighter'
   for(const a of particles){
    a.age+=dt;if(a.age>=a.life)continue
    a.vx*=Math.pow(.55,dt);a.vy=a.vy*Math.pow(.60,dt)+24*dt;a.x+=a.vx*dt;a.y+=a.vy*dt
    const fade=(1-a.age/a.life)**1.25*s.fade
    const tail=Math.min(.13,.035+a.age*.08)
    ctx.strokeStyle=a.colour
    ctx.globalAlpha=fade*.25;ctx.lineWidth=a.core*4.8;ctx.beginPath();ctx.moveTo(a.x-a.vx*tail*.6,a.y-a.vy*tail*.6);ctx.lineTo(a.x,a.y);ctx.stroke()
    ctx.globalAlpha=fade*.88;ctx.lineWidth=a.core*1.1;ctx.beginPath();ctx.moveTo(a.x-a.vx*tail,a.y-a.vy*tail);ctx.lineTo(a.x,a.y);ctx.stroke()
    ctx.globalAlpha=fade;ctx.fillStyle='#fff7dd';ctx.beginPath();ctx.arc(a.x,a.y,a.core*.52,0,Math.PI*2);ctx.fill()
   }
   particles=particles.filter(a=>a.age<a.life);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);observer.disconnect();ctx.clearRect(0,0,w,h)}
 },[src,repeat,duration,size,position,speed,color,trailColor,intensity,brightness,saturation,hue,artVariant,compact,preview])
 return <canvas className="fx-spark-written-year" ref={ref} aria-hidden="true"/>
}
