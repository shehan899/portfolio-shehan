import {useEffect,useRef} from 'react'

// Two-dimensional, softly exposed light trails. Fixed frame budget, no filters
// on the full viewport, no external media, sound, abrupt flash or strobe.
export default function RealFireworks({accent,intensity,speed,compact,preview}){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  if(!canvas)return
  const ctx=canvas.getContext('2d',{alpha:true})
  if(!ctx)return
  let frame=0,last=0,clock=0,w=1,h=1,burstAt=0,cycle=0
  let particles=[],rockets=[]
  const count=compact?36:intensity==='high'?88:intensity==='medium'?60:40
  const cap=compact?72:180
  const palette=[accent,'#ffe5b4','#f5e3c7','#a9d7ff']
  const resize=()=>{
   const size=canvas.getBoundingClientRect();w=Math.max(1,size.width);h=Math.max(1,size.height)
   const scale=Math.min(window.devicePixelRatio||1,compact?1:1.5)
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0)
   particles=[];rockets=[];clock=0;burstAt=0
  }
  resize()
  const observer=new ResizeObserver(resize);observer.observe(canvas)
  const launch=()=>{
   const x=w*(compact?(cycle%2?.80:.24):[.63,.84,.46][cycle%3])
   const y=h*(preview?.29:compact?.19:[.20,.28,.14][cycle%3])
   const fromY=h*(preview?.88:.82)
   rockets.push({x,y,fromY,age:0,life:.85+Math.random()*.2})
   cycle++
  }
  const burst=(x,y)=>{
   const spread=Math.min(w,h)*(preview?.27:compact?.23:.27)
   for(let i=0;i<count;i++){
    const angle=2*Math.PI*i/count+(Math.random()-.5)*.12
    const velocity=(spread*(.56+Math.random()*.68))/1.5
    particles.push({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,age:0,life:1.9+Math.random()*.8,colour:palette[i%palette.length],weight:.7+Math.random()*1.05})
   }
   if(particles.length>cap)particles=particles.slice(-cap)
  }
  const tick=t=>{
   frame=requestAnimationFrame(tick)
   if(!last){last=t;return}
   if(t-last<32)return
   const dt=Math.min((t-last)/1000,.06);last=t;clock+=dt
   if(clock>=burstAt){launch();burstAt=clock+(preview?2.7:intensity==='high'?2.5:4.4)*speed}
   ctx.clearRect(0,0,w,h)
   for(const rocket of rockets){
    rocket.age+=dt
    if(rocket.age>=rocket.life){burst(rocket.x,rocket.y);continue}
    const q=rocket.age/rocket.life, y=rocket.fromY+(rocket.y-rocket.fromY)*(1-Math.pow(1-q,1.5))
    ctx.globalAlpha=.65;ctx.strokeStyle=accent;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(rocket.x,y+Math.min(35,(rocket.fromY-y)*.22));ctx.lineTo(rocket.x,y);ctx.stroke()
    ctx.globalAlpha=.9;ctx.fillStyle='#fff0c2';ctx.fillRect(rocket.x-1,y-1,2,2)
   }
   rockets=rockets.filter(r=>r.age<r.life)
   // Draw tapered streaks and tiny warm cores using alpha decay rather than flashing.
   for(const p of particles){
    p.age+=dt
    if(p.age>=p.life)continue
    const px=p.x,py=p.y
    p.vx*=Math.pow(.63,dt);p.vy=p.vy*Math.pow(.63,dt)+18*dt
    p.x+=p.vx*dt;p.y+=p.vy*dt
    const fade=Math.pow(1-p.age/p.life,1.25)*Math.min(1,p.age/.13)
    const tail=Math.min(.18,.025+p.age*.045)
    ctx.globalAlpha=fade*.42
    ctx.strokeStyle=p.colour;ctx.lineWidth=p.weight*2.8;ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(px-p.vx*tail,py-p.vy*tail);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.globalAlpha=fade*.88;ctx.lineWidth=p.weight
    ctx.beginPath();ctx.moveTo(px-p.vx*tail*.8,py-p.vy*tail*.8);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.fillStyle='#fff3d7';ctx.globalAlpha=fade*.82;ctx.fillRect(p.x-.65,p.y-.65,1.3,1.3)
   }
   ctx.globalAlpha=1
   particles=particles.filter(p=>p.age<p.life)
  }
  frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);observer.disconnect();ctx.clearRect(0,0,w,h)}
 },[accent,intensity,speed,compact,preview])
 return <canvas ref={ref} className="fx-real-fireworks" aria-hidden="true"/>
}
