import {useCallback,useEffect,useRef,useState} from 'react'
import {enableOrbiAudio,getAudioConstructor,playOrbiCue} from './orbiSound.js'

// A single opt-in audio session shared by the chat and the roaming pet.
export function useOrbiAudio(){
  const [sound,setSound]=useState(false)
  const [soundUnavailable,setSoundUnavailable]=useState(false)
  const ctx=useRef(null), busy=useRef(false), lastCue=useRef(-1000)
  const enabled=useRef(false)
  const play=useCallback((kind,{resume=true}={})=>{
    const context=ctx.current
    if(!enabled.current||!context||document.hidden)return
    function trigger(){
      if(ctx.current!==context||!enabled.current||document.hidden||performance.now()-lastCue.current<180)return
      if(playOrbiCue(context,kind))lastCue.current=performance.now()
    }
    if(context.state==='suspended'&&resume)context.resume().then(trigger).catch(()=>{})
    else trigger()
  },[])
  const toggle=useCallback(async()=>{
    if(busy.current)return
    if(enabled.current){
      enabled.current=false;setSound(false)
      const context=ctx.current;ctx.current=null
      try{await context?.close()}catch{/* already closed */}
      return
    }
    busy.current=true
    const context=await enableOrbiAudio()
    busy.current=false
    if(!context){setSoundUnavailable(true);return}
    if(document.hidden){await context.close().catch(()=>{});return}
    ctx.current=context;enabled.current=true;setSound(true);setSoundUnavailable(false)
    play('enable')
  },[play])
  useEffect(()=>{
    const hide=()=>{if(document.hidden&&ctx.current?.state==='running')ctx.current.suspend().catch(()=>{})}
    document.addEventListener('visibilitychange',hide)
    return()=>{document.removeEventListener('visibilitychange',hide);enabled.current=false;ctx.current?.close().catch(()=>{});ctx.current=null}
  },[])
  return {sound,soundUnavailable,supported:Boolean(getAudioConstructor()),toggle,play}
}
