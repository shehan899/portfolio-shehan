import {useEffect,useRef} from 'react'
import branchSource from '../assets/seasonal/erabadu.webp'
import perchedSource from '../assets/seasonal/koha-perched.webp'
import {clamp,horizonAt,dawnState,perchedKohaState,perchAt,branchBend} from './avuruduMotion.js'

const loadImage=url=>{const image=new Image();image.src=url;return image}
const ready=image=>image?.complete&&image.naturalWidth>0
function tint(hex,alpha){return `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${alpha})`}
function skyClip(ctx,w,h,limb){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);for(let x=w;x>=0;x-=Math.max(4,w/100))ctx.lineTo(x,limb(x));ctx.lineTo(0,limb(0));ctx.closePath();ctx.clip()}
function drawSun(ctx,w,h,limb,t,cfg,speed){
 const {rise,alpha}=dawnState(t,speed),x=w*(w<700?.64:.866),edge=limb(x)
 if(edge<0||edge>h+60)return
 const d=clamp(w*.022,8,33)*cfg.scale/100,y=edge+d*(.90-1.12*rise),a=alpha*(cfg.intensity==='high'?1:cfg.intensity==='low'?.67:.86)
 ctx.save();skyClip(ctx,w,h,limb);ctx.globalAlpha=a
 // Broad optical halo and narrow golden rays. Clip all light at the curved planet silhouette.
 const g=ctx.createRadialGradient(x,y,0,x,y,d*6.7)
 g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(.08,'rgba(255,240,167,.90)');g.addColorStop(.19,tint(cfg.color,.61));g.addColorStop(.39,tint(cfg.color,.23));g.addColorStop(.75,tint(cfg.color,.035));g.addColorStop(1,tint(cfg.color,0));ctx.fillStyle=g;ctx.fillRect(x-d*7,y-d*7,d*14,d*14)
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='screen'
 for(let i=0;i<9;i++){
  const ang=-Math.PI+(i/8)*Math.PI+Math.sin(i*12.62)*.032, length=d*(2.7+4.3*Math.pow(Math.abs(Math.sin(i*7.83+1.1)),3));ctx.save();ctx.rotate(ang);const ray=ctx.createLinearGradient(0,0,length,0);ray.addColorStop(0,'rgba(255,253,224,.8)');ray.addColorStop(.16,tint(cfg.color,.36));ray.addColorStop(.7,tint(cfg.color,.035));ray.addColorStop(1,tint(cfg.color,0));ctx.fillStyle=ray;ctx.shadowColor=tint(cfg.color,.75);ctx.shadowBlur=d*.25;ctx.beginPath();ctx.moveTo(0,-d*.10);ctx.lineTo(length,0);ctx.lineTo(0,d*.10);ctx.closePath();ctx.fill();ctx.restore()
 }
 ctx.restore();const disc=ctx.createRadialGradient(x,y,0,x,y,d*1.5);disc.addColorStop(0,'#ffffff');disc.addColorStop(.35,'#fffdf1');disc.addColorStop(.52,'rgba(255,252,217,.93)');disc.addColorStop(.70,'rgba(255,212,126,.55)');disc.addColorStop(1,'rgba(255,177,79,0)');ctx.fillStyle=disc;ctx.fillRect(x-d*1.5,y-d*1.5,d*3,d*3);ctx.restore()
 // Warm refraction immediately along the Earth rim, not a solid orange planet.
 ctx.save();ctx.globalAlpha=a*.72;ctx.lineWidth=Math.max(1,d*.095);ctx.shadowBlur=d*.52;ctx.shadowColor='#ffb15c';const rim=ctx.createLinearGradient(x-d*6,0,x+d*6,0);rim.addColorStop(0,tint(cfg.color,0));rim.addColorStop(.42,tint(cfg.color,.75));rim.addColorStop(.5,'#fff6d2');rim.addColorStop(.6,tint(cfg.color,.75));rim.addColorStop(1,tint(cfg.color,0));ctx.strokeStyle=rim;ctx.beginPath();for(let k=-6*d;k<=6*d;k+=3){const xx=x+k,yy=limb(xx);if(k===-6*d)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.stroke();ctx.restore()
}
function drawBranch(ctx,img,w,top,available,t,cfg,speed,bird,birdCfg){
 if(!ready(img)||available<28)return
 const bw=Math.min(available,clamp(w*.23,70,415)*cfg.scale/100),bh=bw*img.naturalHeight/img.naturalWidth
 const left=w-bw, strips=45,sw=img.naturalWidth/strips,dw=bw/strips
 // Tapered wind deformation: trunk stays attached at the right edge, while
 // twigs and blossom tips move more. Not a rigid rotated picture.
 for(let i=strips-1;i>=0;i--){const f=i/strips;const bend=branchBend(f,t,speed)*bw;const stretch=1+branchBend(f,t+.7,speed)*.25;ctx.drawImage(img,i*sw,0,Math.min(sw+1,img.naturalWidth-i*sw),img.naturalHeight,left+i*dw,top+bend,dw+.65,bh*stretch)}
 if(ready(bird)&&birdCfg)drawPerchedKoha(ctx,bird,perchAt(left,top,bw,bh,t,speed),bw,top,t,birdCfg)
}
// Feet remain on the precise wind-deformed twig. Small head glances, breath,
// blinking and tail flex take place around that fixed point rather than sliding.
function drawPerchedKoha(ctx,img,perch,bw,top,t,cfg){
 if(cfg.mode==='timed'&&t%cfg.repeat>=cfg.duration)return
 const speed=cfg.speed==='slow'?1.4:cfg.speed==='fast'?.75:1,s=perchedKohaState(t,speed)
 const size=Math.min(bw*.34*cfg.scale/100,bw*.36,Math.max(12,(perch.y-top+8)*1.9)),ih=size*img.naturalHeight/img.naturalWidth
 const footX=.355,footY=.681
 ctx.save();ctx.globalAlpha*=cfg.opacity/100;ctx.translate(perch.x,perch.y);ctx.rotate(-.23)
 // A small contact shadow makes the toes settle into the bark.
 ctx.fillStyle='rgba(3,4,6,.36)';ctx.beginPath();ctx.ellipse(0,1,size*.11,Math.max(1,size*.014),0,0,Math.PI*2);ctx.fill()
 const cols=36,sw=img.naturalWidth/cols,dw=size/cols
 const motion=f=>{const head=Math.max(0,(.35-f)/.35),tail=Math.max(0,(f-.57)/.43);return {x:head*head*s.glance*size*.032,y:(head*head*s.glance*.047+tail*tail*s.tail)*ih,scale:1+s.breath*Math.sin(Math.PI*f)}}
 for(let i=0;i<cols;i++){const f=(i+.5)/cols,m=motion(f);ctx.drawImage(img,i*sw,0,Math.min(sw+1,img.naturalWidth-i*sw),img.naturalHeight,(i/cols-footX)*size+m.x,-footY*ih+m.y,dw+.65,ih*m.scale)}
 // Brief blink covers the tiny red iris only, with a natural dark eyelid.
 if(s.blink>.15){const f=.147,m=motion(f);ctx.globalAlpha*=s.blink;ctx.fillStyle='#171d23';ctx.beginPath();ctx.ellipse((f-footX)*size+m.x,(.073-footY)*ih+m.y,size*.017,ih*.014,0,0,Math.PI*2);ctx.fill()}
 ctx.restore()
}
export default function AvuruduDawn({effect,cfg,fixed,compact,birdCfg=null}){
 const ref=useRef(null)
 const {color,duration,repeat,mode,scale,speed:speedMode,intensity}=cfg
 const birdMode=birdCfg?.mode,birdDuration=birdCfg?.duration,birdRepeat=birdCfg?.repeat,birdScale=birdCfg?.scale,birdSpeed=birdCfg?.speed,birdOpacity=birdCfg?.opacity
 useEffect(()=>{
  const cfg={color,duration,repeat,mode,scale,speed:speedMode,intensity}
  const canvas=ref.current,ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return
  const images=effect==='erabadu'?[loadImage(branchSource),birdMode?loadImage(perchedSource):null]:[]
  const bird=birdMode?{mode:birdMode,duration:birdDuration,repeat:birdRepeat,scale:birdScale,speed:birdSpeed,opacity:birdOpacity}:null
  const speed=cfg.speed==='slow'?1.4:cfg.speed==='fast'?.75:1
  let w=0,h=0,ratio=1,top=0,available=0,anchorWidth=0,anchorTop=0,heroVisible=true,frame=0,prior=0,start=performance.now(),dirty=true
  const measure=()=>{const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;ratio=Math.min(devicePixelRatio||1,compact?1.5:2,Math.sqrt(1.9e6/Math.max(1,w*h)));const cw=Math.max(1,Math.round(w*ratio)),ch=Math.max(1,Math.round(h*ratio));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.setTransform(ratio,0,0,ratio,0,0);top=h*.10;available=w*.42;anchorWidth=w;anchorTop=h*.74;heroVisible=true
   if(fixed){const hero=document.querySelector('#hero'),anchor=hero?.querySelector('.horizon'),header=document.querySelector('.site > header'),copy=hero?.querySelector('.hero-copy');if(hero){const b=hero.getBoundingClientRect();heroVisible=b.bottom>h*.65&&b.top<h*.3}top=(header?.getBoundingClientRect().bottom||60)+12
    if(copy){const children=[...copy.children].map(el=>el.getBoundingClientRect());const band=children.filter(r=>r.bottom>top&&r.top<top+h*.30);const right=Math.max(w*.50,...band.map(r=>r.right));available=clamp(w-right-12,0,w*.44);if(w<700){available=clamp(w-Math.max(w*.70,...children.filter(r=>r.bottom>top&&r.top<top+90).map(r=>r.right))-8,0,w*.30);top+=6;}}
    if(anchor){anchorWidth=anchor.offsetWidth;anchorTop=anchor.getBoundingClientRect().top}
   }
   dirty=false
  }
  const invalidate=()=>{dirty=true};const observer=new ResizeObserver(invalidate);observer.observe(canvas);window.addEventListener('scroll',invalidate,{passive:true});window.addEventListener('resize',invalidate);const draw=now=>{frame=requestAnimationFrame(draw);if(now-prior<(compact?1000/27:effect==='avurudu-sun'?1000/30:1000/45))return;prior=now;if(dirty)measure();ctx.clearRect(0,0,w,h);if(!heroVisible||w<=0||h<=0)return;const t=(now-start)/1000;
   if(effect==='avurudu-sun'){const limb=x=>horizonAt(x,w,anchorWidth,anchorTop);drawSun(ctx,w,h,limb,t,cfg,speed)}
   else if(effect==='erabadu')drawBranch(ctx,images[0],w,top,available,t,cfg,speed,images[1],bird)
  };frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',invalidate);window.removeEventListener('resize',invalidate)}
 },[effect,color,duration,repeat,mode,scale,speedMode,intensity,fixed,compact,birdMode,birdDuration,birdRepeat,birdScale,birdSpeed,birdOpacity]) // effect style and time settings are independently customizable
 return <canvas className={'fx-avurudu fx-avurudu-'+effect} ref={ref} aria-hidden="true"/>
}
