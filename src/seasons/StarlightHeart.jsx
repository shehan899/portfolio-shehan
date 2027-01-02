import {useEffect,useMemo,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {heartStarSize,planStarlightSpot,isSafeStarSpot,makeConstellation} from './starlightPlacement.js'
const toBox=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom})
const movingBoxes=()=>[...document.querySelectorAll('.signal,.roaming-orbi:not([aria-hidden="true"]),#links.open')].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0).map(toBox)
const selectors='main h1,main h2,main h3,main h4,main h5,main h6,main p,main li,main dt,main dd,main a,main button,main input,main textarea,main label,main select,main figure,main article,main img:not(.scope),main svg,main [role="button"],.signal,.roaming-orbi:not([aria-hidden="true"]),.site > header,.site > footer,#links.open'
function localGeometry(node,fixed){
 const r=node.getBoundingClientRect(),w=r.width,h=r.height,top=fixed?(document.querySelector('.site > header')?.getBoundingClientRect().bottom||63):0
 if(!fixed)return {w,h,top,obstacles:[{left:0,top:0,right:w*.45,bottom:h*.66}]}
 const obstacles=[]
 for(const el of document.querySelectorAll(selectors)){
  const b=el.getBoundingClientRect();if(b.width<1||b.height<1||b.bottom<0||b.top>h||b.right<0||b.left>w)continue
  obstacles.push(toBox(b))
 }
 return {w,h,top,obstacles}
}
export default function StarlightHeart({cfg,fixed,compact}){
 const ref=useRef(null),[spot,setSpot]=useState(null),previous=useRef(null),seq=useRef(0)
 const {duration,repeat,scale,color,intensity,speed}=cfg
 const starPink=color.toUpperCase()==='#F6B7C9'?'#FF9EC8':color
 const stars=useMemo(()=>makeConstellation(spot?.id||0),[spot?.id])
 useEffect(()=>{
  let startTimer,hideTimer,guardTimer,visible=null,dead=false
  const clear=()=>{clearTimeout(startTimer);clearTimeout(hideTimer);clearInterval(guardTimer);guardTimer=undefined}
  const hide=()=>{visible=null;setSpot(null);clearInterval(guardTimer);guardTimer=undefined}
  function schedule(delay){clearTimeout(startTimer);startTimer=setTimeout(appear,delay)}
  function appear(){if(dead)return;hide();const node=ref.current;if(!node)return;const g=localGeometry(node,fixed),size=heartStarSize(g.w,g.h,scale,compact)
   const next=planStarlightSpot({...g,size,previous:previous.current,sequence:seq.current});if(next){previous.current=next;const id=seq.current++;visible=next;setSpot({...next,id});hideTimer=setTimeout(hide,duration*1000)
    if(fixed)guardTimer=setInterval(()=>{if(visible&&!isSafeStarSpot(visible,movingBoxes()))hide()},400)
   }
   schedule(repeat*1000)
  }
  function moved(){clear();hide();schedule(1300)}
  schedule(fixed?650:200);window.addEventListener('resize',moved);if(fixed)window.addEventListener('scroll',moved,{passive:true})
  return()=>{dead=true;clear();window.removeEventListener('resize',moved);if(fixed)window.removeEventListener('scroll',moved)}
 },[duration,repeat,scale,fixed,compact])
 const field=<div ref={ref} className="fx-starlight-field" style={fixed?{opacity:cfg.opacity/100}:undefined} aria-hidden="true">{spot&&<svg key={spot.id} className="fx-starlight-heart" data-spot={spot.id} viewBox="0 0 100 100" style={{left:spot.x,top:spot.y,width:spot.size,height:spot.size,'--heart-interval':duration+'s','--star-tone':color,'--star-bright':intensity==='low'?.66:intensity==='high'?1:.85,'--star-twinkle':speed==='slow'?'3.5s':speed==='fast'?'1.8s':'2.7s'}} aria-hidden="true">
  {stars.map((p,i)=><g className="fx-starlight-point" key={i} style={{'--star-delay':p.delay+'s','--point-alpha':p.alpha,transformOrigin:`${p.x}px ${p.y}px`}}>
   {p.r>.9&&p.kind==='outline'&&<circle cx={p.x} cy={p.y} r={p.r*1.8} fill={starPink} opacity=".18"/>}
   <circle cx={p.x} cy={p.y} r={p.r} fill={p.kind==='scatter'?'#dce6fa':p.tone>.60?`color-mix(in srgb,${starPink} 76%,white)`:starPink}/>
  </g>)}
 </svg>}</div>
 const environment=fixed?document.querySelector('.site > .environment'):null
 return environment?createPortal(field,environment):field
}
