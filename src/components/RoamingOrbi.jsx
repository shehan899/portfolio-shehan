import {useEffect,useRef,useState} from 'react'
import {Volume2,VolumeX} from 'lucide-react'
import OrbiRig from './OrbiRig'
import {choosePetSlot,overlap,petSlots,thoughtPlacement} from './orbiPlacement.js'
import {questionAt,daypart,moodDuration,idleMood} from './orbiQuestions.js'
import {useOrbiVoice} from './useOrbiVoice.js'
import OrbiThought from './OrbiThought.jsx'

const EMPTY={phase:'hidden',slot:null}
function rectangle(node,pad=0){
  const r=node.getBoundingClientRect()
  return {x:r.left-pad,y:r.top-pad,w:r.width+pad*2,h:r.height+pad*2}
}
function visible(node,view){
  const r=node.getBoundingClientRect()
  return r.width>0&&r.height>0&&r.right>view.x&&r.left<view.x+view.w&&r.bottom>view.y&&r.top<view.y+view.h&&getComputedStyle(node).visibility!=='hidden'
}
function measure(root){
  const vv=window.visualViewport
  const view={x:vv?.offsetLeft||0,y:vv?.offsetTop||0,w:vv?.width||innerWidth,h:vv?.height||innerHeight}
  const size={w:root?.offsetWidth||92,h:root?.offsetHeight||110}
  const css=root?getComputedStyle(root):null
  const insets={top:parseFloat(css?.getPropertyValue('--sat'))||0,bottom:parseFloat(css?.getPropertyValue('--sab'))||0,left:parseFloat(css?.getPropertyValue('--sal'))||0,right:parseFloat(css?.getPropertyValue('--sar'))||0}
  const header=document.querySelector('.site>header')?.offsetHeight||68
  const blocked=[...document.querySelectorAll('.site>header, .signal, main a,main button,main input,main textarea,main select,main summary,main [role="button"],footer a,footer button,.site .skip')].filter(n=>visible(n,view)).map(n=>rectangle(n,7))
  const textRects=[...document.querySelectorAll('main h1,main h2,main h3,main p,main li,main dt,main dd')].filter(n=>visible(n,view)).map(n=>rectangle(n,3))
  return {view,size,insets,header,blocked,textRects}
}

export default function RoamingOrbi({active}){
  const root=useRef(null), sequence=useRef({period:null,index:0}), previous=useRef(null)
  const [part,setPart]=useState(()=>daypart())
  const touchTimer=useRef(), moodTimer=useRef(), lastTouch=useRef(-1000)
  const voice=useOrbiVoice()
  const [thought,setThought]=useState(null)
  const [pet,setPet]=useState(EMPTY)
  const [motionLess,setMotionLess]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paused,setPaused]=useState(false)
  const [hovered,setHovered]=useState(false)
  const [focused,setFocused]=useState(false)
  const [touching,setTouching]=useState(false)
  const [soundControl,setSoundControl]=useState(false)
  const [mood,setMood]=useState('idle')
  const [reaction,setReaction]=useState(0)
  const [restart,setRestart]=useState(0)
  const stable=active&&!paused
  const onScreen=stable&&pet.phase!=='hidden'&&pet.phase!=='leaving'&&Boolean(pet.slot)
  const held=hovered||focused||touching
  const stopVoice=voice.stop
  useEffect(()=>{const update=()=>setPart(daypart());const timer=setInterval(update,30000);document.addEventListener('visibilitychange',update);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update)}},[])
  useEffect(()=>{if(!stable)stopVoice()},[stable,stopVoice])

  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const handleMotion=()=>setMotionLess(media.matches)
    function evaluate(){
      const target=document.activeElement
      const typing=target&&!root.current?.contains(target)&&target.matches?.('input,textarea,select,[contenteditable="true"]')
      setPaused(Boolean(document.hidden||typing||document.documentElement.classList.contains('menu-open')||(window.visualViewport?.scale||1)>1.12))
    }
    const observer=new MutationObserver(evaluate)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
    document.addEventListener('visibilitychange',evaluate)
    document.addEventListener('focusin',evaluate)
    let focusTimer
    const onFocusOut=()=>{clearTimeout(focusTimer);focusTimer=setTimeout(evaluate,0)}
    document.addEventListener('focusout',onFocusOut)
    window.visualViewport?.addEventListener('resize',evaluate)
    media.addEventListener('change',handleMotion)
    evaluate()
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',evaluate);document.removeEventListener('focusin',evaluate);document.removeEventListener('focusout',onFocusOut);clearTimeout(focusTimer);window.visualViewport?.removeEventListener('resize',evaluate);media.removeEventListener('change',handleMotion);clearTimeout(touchTimer.current);clearTimeout(moodTimer.current)}
  },[])

  useEffect(()=>{
    if(!stable){
      const t=setTimeout(()=>{setPet(EMPTY);setHovered(false);setFocused(false);setTouching(false);setSoundControl(false);setThought(null)},0)
      return ()=>clearTimeout(t)
    }
    let t
    if(pet.phase==='hidden'){
      t=setTimeout(()=>{
        const {view,size,insets,header,blocked,textRects}=measure(root.current)
        const next=choosePetSlot(petSlots(view,size,insets,header),blocked,textRects,previous.current)
        if(next){previous.current=next.id;setPet({phase:motionLess?'visible':'entering',slot:next});setMood('idle')}
        else setRestart(n=>n+1)
      },motionLess?250:previous.current?2400:650)
    }else if(pet.phase==='entering'){
      t=setTimeout(()=>setPet(p=>({...p,phase:'visible'})),430)
    }else if(pet.phase==='visible'&&!motionLess&&!held){
      t=setTimeout(()=>{setPet(p=>({...p,phase:'leaving'}));setSoundControl(false)},8500)
    }else if(pet.phase==='leaving'){
      t=setTimeout(()=>setPet(EMPTY),390)
    }
    return ()=>clearTimeout(t)
  },[stable,pet.phase,motionLess,held,restart,reaction])

  useEffect(()=>{
    if(!stable||!pet.slot||!onScreen)return
    let t
    function check(){
      clearTimeout(t)
      t=setTimeout(()=>{
        if(thought){setThought(null);stopVoice();setTouching(false)}
        if(held&&!thought)return
        const {view,blocked}=measure(root.current)
        const r=pet.slot
        if(r.x<view.x||r.y<view.y||r.x+r.w>view.x+view.w||r.y+r.h>view.y+view.h||blocked.some(p=>overlap(r,p)>0)){
          setPet(p=>motionLess?EMPTY:{...p,phase:'leaving'})
        }
      },120)
    }
    window.addEventListener('scroll',check,{passive:true})
    window.addEventListener('resize',check,{passive:true})
    window.visualViewport?.addEventListener('resize',check)
    return()=>{clearTimeout(t);window.removeEventListener('scroll',check);window.removeEventListener('resize',check);window.visualViewport?.removeEventListener('resize',check)}
  },[stable,onScreen,pet.slot,held,motionLess,thought,stopVoice])

  function touch(){
    if(!onScreen||performance.now()-lastTouch.current<650)return
    lastTouch.current=performance.now()
    const hour=new Date().getHours(),period=daypart(hour)
    setPart(period)
    if(sequence.current.period!==period)sequence.current={period,index:0}
    const item=questionAt(sequence.current.index,hour);sequence.current.index+=1
    const placement=thoughtPlacement(measure(root.current),pet.slot)
    setMood(item.mood);setReaction(n=>n+1);setTouching(true);setSoundControl(true)
    if(placement){
      if(placement.slot.id!==pet.slot.id){previous.current=placement.slot.id;setPet({phase:'visible',slot:placement.slot})}
      setThought({question:item,placement,key:sequence.current.period+'-'+sequence.current.index})
      voice.speak(item.id)
    }else{setThought(null);voice.stop()}
    clearTimeout(touchTimer.current);clearTimeout(moodTimer.current)
    moodTimer.current=setTimeout(()=>setMood('idle'),moodDuration(item.mood))
    touchTimer.current=setTimeout(()=>{setThought(null);setTouching(false);setSoundControl(false)},Math.max(period==='night'?3900:3500,item.text.length*55+2200))
  }
  const visiblePhase=stable?pet.phase:'hidden'
  return <div ref={root} className={'roaming-orbi mood-'+mood} data-daypart={part} data-rest={mood==='idle'?idleMood(part):''} data-phase={visiblePhase} data-slot={pet.slot?.id||''} aria-hidden={!onScreen||undefined} inert={!onScreen||undefined}
    style={{left:pet.slot?.x??-300,top:pet.slot?.y??-300}}
    onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true)}} onPointerLeave={()=>setHovered(false)}
    onFocusCapture={e=>setFocused(e.target.matches(':focus-visible'))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
    <span className="roam-dust" aria-hidden="true">{Array.from({length:7},(_,i)=><i key={i} style={{'--i':i,'--dx':[-34,-22,-7,11,29,35,3][i]+'px','--dy':[-18,-35,-48,-41,-30,-12,-53][i]+'px'}}/>)}</span>
    <button type="button" className="roam-touch" aria-label="Play with roaming ORBI" tabIndex={onScreen?0:-1} onClick={touch}>
      <OrbiRig key={reaction} className="roam-pose"/>
    </button>
    {!thought&&onScreen&&part==='night'&&mood==='idle'&&<span className="roam-sleep-sparks" aria-hidden="true"><i>z</i><i>z</i></span>}
    {thought&&onScreen&&<OrbiThought key={thought.key} question={thought.question} placement={thought.placement} reduced={motionLess}/>}
    {voice.supported&&<button type="button" className={'roam-audio'+(soundControl||hovered||focused?' shown':'')} aria-label={!voice.muted?'Mute pet ORBI voice':'Enable pet ORBI voice'} aria-pressed={!voice.muted} tabIndex={onScreen?0:-1} onClick={voice.toggle} title={!voice.muted?'Pet voice on':'Pet voice off'}>{!voice.muted?<Volume2 size={16}/>:<VolumeX size={16}/>}</button>}
  </div>
}
