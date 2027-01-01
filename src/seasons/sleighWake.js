// A bounded snow-particle wake: emit from Santa's rear sleigh runner, then
// keep particles in screen space so the wake follows his actual trajectory.
export function wakeProfile(compact,intensity='medium'){
 const rate=compact?{low:160,medium:310,high:425}:{low:235,medium:490,high:660}
 const limit=compact?{low:650,medium:1180,high:1500}:{low:1000,medium:1950,high:2350}
 return {rate:rate[intensity]||rate.medium,cap:limit[intensity]||limit.medium}
}
export function sleighWakeOrigin(point,tangent,facing,tilt,width,height,depth){
 const a=tilt*Math.PI/180,x=-width*.44*depth*facing,y=height*.30*depth
 const magnitude=Math.hypot(tangent.x,tangent.y)||1
 return {x:point.x+x*Math.cos(a)-y*Math.sin(a),y:point.y+x*Math.sin(a)+y*Math.cos(a),
  dx:tangent.x/magnitude,dy:tangent.y/magnitude,spread:Math.max(17,Math.min(46,width*.12))}
}
export function createSleighWake({compact=false,intensity='medium',color='#E6F5FF',random=Math.random}={}){
 const {rate,cap}=wakeProfile(compact,intensity)
 const palette=[color,color,'#F5FAFF','#FFFFFF','#D2E8FF','#FFF2DA']
 let particles=[],carry=0
 const reset=()=>{particles=[];carry=0}
 function step(dt,source=null){
  dt=Math.min(.08,Math.max(0,dt))
  for(const p of particles){
   p.age+=dt
   p.vx*=Math.pow(.82,dt);p.vy=p.vy*Math.pow(.92,dt)+13*dt
   p.x+=p.vx*dt;p.y+=p.vy*dt
  }
  particles=particles.filter(p=>p.age<p.life)
  if(!source){carry=0;return particles}
  carry+=rate*dt
  const emit=Math.min(Math.floor(carry),cap);carry-=emit
  for(let i=0;i<emit;i++){
   const jitter=(random()-.5)*source.spread*1.18,along=random()*source.spread*1.35
   const drift=16+random()*48,side=(random()-.5)*(67+source.spread)
   const fine=random(),life=2.35+random()*2.25
   particles.push({
    x:source.x-source.dx*along-source.dy*jitter,
    y:source.y-source.dy*along+source.dx*jitter,
    vx:-source.dx*drift-source.dy*side,vy:-source.dy*drift+source.dx*side+4+random()*18,
    age:0,life,size:fine<.94?.65+random()*1.15:1.45+random()*.9,
    opacity:.50+random()*.47,color:palette[Math.floor(random()*palette.length)],crystal:fine>.94
   })
  }
  if(particles.length>cap)particles=particles.slice(-cap)
  return particles
 }
 return {step,reset}
}
export function paintSleighWake(ctx,particles,width,height){
 ctx.clearRect(0,0,width,height)
 for(const p of particles){
  if(p.x<-8||p.x>width+8||p.y<-8||p.y>height+8)continue
  const fade=Math.pow(1-p.age/p.life,.82)
  ctx.globalAlpha=p.opacity*fade
  ctx.fillStyle=p.color
  const s=p.size
  ctx.fillRect(p.x-s*.5,p.y-s*.5,s,s)
  if(p.crystal){
   ctx.globalAlpha=p.opacity*fade*.7
   ctx.fillRect(p.x-1.5*s,p.y-.22*s,3*s,.44*s)
   ctx.fillRect(p.x-.22*s,p.y-1.5*s,.44*s,3*s)
  }
 }
 ctx.globalAlpha=1
}
