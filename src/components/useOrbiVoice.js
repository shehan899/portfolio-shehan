import {useCallback,useEffect,useRef,useState} from 'react'
import {voicePath} from './orbiQuestions.js'

const KEY='orbital:pet-voice-muted'
export function useOrbiVoice(){
 const [muted,setMuted]=useState(()=>{try{return sessionStorage.getItem(KEY)==='1'}catch{return false}})
 const player=useRef(null)
 const mutedRef=useRef(muted)
 const stop=useCallback(()=>{if(player.current){player.current.pause();player.current=null}},[])
 const toggle=useCallback(()=>{
  const next=!mutedRef.current;mutedRef.current=next;setMuted(next)
  try{sessionStorage.setItem(KEY,next?'1':'0')}catch{/* optional */}
  if(next)stop()
 },[stop])
 const speak=useCallback(id=>{
  const src=voicePath(id)
  if(!src||mutedRef.current||document.hidden||typeof Audio!=='function')return
  stop()
  // This function is invoked directly by a deliberate click, not by timers.
  const clip=new Audio(src);clip.preload='auto';player.current=clip
  clip.play().catch(()=>{/* words remain visible if sound is unavailable */})
 },[stop])
 useEffect(()=>{
  const hide=()=>{if(document.hidden)stop()}
  document.addEventListener('visibilitychange',hide)
  return()=>{document.removeEventListener('visibilitychange',hide);stop()}
 },[stop])
 return {muted,toggle,speak,stop,supported:typeof Audio==='function'}
}
