import {useEffect,useRef} from 'react'

// Two-dimensional, softly exposed light trails. Fixed frame budget, no filters
// on the full viewport, no external media, sound, abrupt flash or strobe.
export default function RealFireworks({accent,intensity,speed,compact,preview,repeat=24,volleys=4,spacing=2,scale=130,shape='round',heartColor='#FF4D99'}){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  if(!canvas)return
  const ctx=canvas.getContext('2d',{alpha:true})
  if(!ctx)return
  let frame=0,last=0,clock=0,w=1,h=1,nextLaunch=.3,sequenceStart=.3,remaining=volleys,cycle=0
  let particles=[],rockets=[]
  const count=compact?52:intensity==='high'?124:intensity==='medium'?86:54
  const cap=compact?112:260
  const palette=[accent,accent,'#ffe5b4','#f5e3c7','#a9d7ff','#fff2cb']
  const rose=[heartColor,heartColor,'#ff85ba','#ffc1d9','#fff0ef']
  const resize=()=>{
   const size=canvas.getBoundingClientRect();w=Math.max(1,size.width);h=Math.max(1,size.height)
   const scale=Math.min(window.devicePixelRatio||1,compact?1:1.5)
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0)
   particles=[];rockets=[];clock=0;nextLaunch=.3;sequenceStart=.3;remaining=volleys
  }
  resize()
  const observer=new ResizeObserver(resize);observer.observe(canvas)
  const launch=()=>{
   const heart=shape==='heart'||(shape==='mixed'&&cycle%4===1)
   const x=w*(heart?(compact?.68:.73):compact?(cycle%2?.80:.24):[.63,.84,.46][cycle%3])
   const y=h*(preview?.34:heart?.32:compact?.19:[.20,.28,.14][cycle%3])
   const fromY=h*(preview?.88:.82)
   rockets.push({x,y,fromY,age:0,life:.85+Math.random()*.2,heart})
   cycle++
  }
  const burst=(x,y,heart)=>{
   const spread=Math.min(w,h)*(preview?.27:compact?.22:.27)*scale/100
   for(let i=0;i<count;i++){
    const angle=2*Math.PI*(i+(Math.random()-.5)*1.45)/count
    const inner=i%5===0;const velocity=spread*(inner?.20+Math.random()*.32:.42+Math.random()*.76)/1.25
    // Pink heart is a true shaped pyrotechnic bloom, not a continuous path.
    const t=2*Math.PI*i/count+(Math.random()-.5)*.045
    const hx=16*Math.pow(Math.sin(t),3)/16
    const hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17
    const ring=inner?.61+Math.random()*.19:.94+Math.random()*.10
    const vx=heart?hx*spread*.72*ring:Math.cos(angle)*velocity
    const vy=heart?hy*spread*.72*ring:Math.sin(angle)*velocity
    const colours=heart?rose:palette
    particles.push({x,y,vx,vy,age:0,life:heart?2.4+Math.random()*.65:2.1+Math.random()*1.05,colour:colours[i%colours.length],weight:heart?.58+Math.random()*.80:.58+Math.random()*.95,inner,heart,twinkle:Math.random()*Math.PI*2})
   }
   if(particles.length>cap)particles=particles.slice(-cap)
  }
  const tick=t=>{
   frame=requestAnimationFrame(tick)
   if(!last){last=t;return}
   if(t-last<32)return
   const elapsed=(t-last)/1000;const dt=Math.min(elapsed,.06);last=t;clock+=elapsed
   if(clock>=nextLaunch){
    launch();remaining--
    if(remaining>0)nextLaunch=clock+spacing*speed
    else{sequenceStart=Math.max(sequenceStart+repeat,clock+4);nextLaunch=sequenceStart;remaining=volleys}
   }
   ctx.clearRect(0,0,w,h)
   for(const rocket of rockets){
    rocket.age+=dt
    if(rocket.age>=rocket.life){burst(rocket.x,rocket.y,rocket.heart);continue}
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
    const fade=Math.pow(1-p.age/p.life,p.heart?.85:1.1)*Math.min(1,p.age/.14)*(0.91+.09*Math.sin(p.twinkle+p.age*14))
    const tail=p.heart?Math.min(.062,.016+p.age*.022):Math.min(.17,.03+p.age*.045)
    // Tapered photographic exposure: diffuse outer glow, dim trail, fine luminous core.
    ctx.strokeStyle=p.colour;ctx.lineCap='round'
    ctx.globalAlpha=fade*.21;ctx.lineWidth=p.weight*4.3
    ctx.beginPath();ctx.moveTo(px-p.vx*tail*.70,py-p.vy*tail*.70);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.globalAlpha=fade*.46;ctx.lineWidth=p.weight*1.45
    ctx.beginPath();ctx.moveTo(px-p.vx*tail,py-p.vy*tail);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.globalAlpha=fade*.95;ctx.lineWidth=p.weight*.75
    ctx.beginPath();ctx.moveTo(px-p.vx*tail*.24,py-p.vy*tail*.24);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.globalAlpha=fade*.23;ctx.fillStyle=p.colour;ctx.beginPath();ctx.arc(p.x,p.y,p.weight*2.65,0,Math.PI*2);ctx.fill()
    ctx.globalAlpha=fade*.95;ctx.fillStyle=p.heart?'#ffe0ef':'#fff6dc';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.4,p.weight*.55),0,Math.PI*2);ctx.fill()
    if(p.inner||p.heart){
     ctx.globalAlpha=fade*.32;ctx.fillStyle=p.colour
     const spark=1+Math.sin(p.twinkle+p.age*9)*.35
     ctx.fillRect(p.x-Math.sin(p.twinkle)*7,p.y-Math.cos(p.twinkle)*5,spark,spark)
    }
   }
   ctx.globalAlpha=1
   particles=particles.filter(p=>p.age<p.life)
  }
  frame=requestAnimationFrame(tick)
  return()=>{cancelAnimationFrame(frame);observer.disconnect();ctx.clearRect(0,0,w,h)}
 },[accent,intensity,speed,compact,preview,repeat,volleys,spacing,scale,shape,heartColor])
 return <canvas ref={ref} className="fx-real-fireworks" aria-hidden="true"/>
}
