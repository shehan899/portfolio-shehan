import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight, Send, Volume2, VolumeX, Sparkles, X} from 'lucide-react'
import {usePortfolio} from '../data/portfolioContext.js'
import {answerPortfolio,starterQuestions} from '../data/portfolioAssistant.js'
import {enableOrbiAudio,getAudioConstructor,playOrbiCue} from './orbiSound.js'

const MAX_QUESTION=240
const MAX_MESSAGES=24
const welcome={role:'assistant',text:'Hi! I’m ORBI, your personal portfolio guide. Ask me about Shehan’s projects, skills, experience, or how to get in touch.'}
const labels={contact:'Contact Me',projects:'View projects',skills:'View skills',experience:'View experience',education:'View education',about:'About Shehan',quick:'Open Quick Portfolio'}
const prompts=[
  {text:'Ready for a little mission? Let’s explore a project!',question:starterQuestions[0],mood:'hop',cue:'hop'},
  {text:'Curious about Shehan’s tech superpowers?',question:starterQuestions[1],mood:'wiggle',cue:'wiggle'},
  {text:'Want the story behind his journey so far?',question:starterQuestions[2],mood:'orbit',cue:'orbit'},
  {text:'Boop! Want to send Shehan a message?',question:starterQuestions[3],mood:'squish',cue:'squish'},
]

export default function PortfolioAssistant({active,onAction}){
  const data=usePortfolio()
  const [messages,setMessages]=useState([welcome])
  const [question,setQuestion]=useState('')
  const [reaction,setReaction]=useState({id:0,mood:'greet'})
  const [prompt,setPrompt]=useState(null)
  const [sound,setSound]=useState(false)
  const [soundUnavailable,setSoundUnavailable]=useState(false)
  const [interaction,setInteraction]=useState(0)
  const audio=useRef(null)
  const enabling=useRef(false)
  const log=useRef(null)
  const input=useRef(null)
  const promptIndex=useRef(0)
  const autoPromptCount=useRef(0)
  const lastCue=useRef(0)
  const activeRef=useRef(active)
  useEffect(()=>{activeRef.current=active},[active])
  useEffect(()=>{
    if(!active||reaction.mood==='idle')return
    const id=setTimeout(()=>setReaction(previous=>({...previous,mood:'idle'})),1150)
    return ()=>clearTimeout(id)
  },[active,reaction.id,reaction.mood])

  function move(mood){setReaction(previous=>({id:previous.id+1,mood}))}
  function interact(){setInteraction(previous=>previous+1)}
  function cue(kind){
    if(!activeRef.current||!audio.current||!sound||document.hidden)return
    const now=performance.now()
    if(now-lastCue.current<180)return
    if(playOrbiCue(audio.current,kind))lastCue.current=now
  }
  function nextPrompt(){
    const item=prompts[promptIndex.current%prompts.length]
    promptIndex.current+=1
    return item
  }
  useEffect(()=>{
    const node=log.current
    if(!active||!node)return
    const latest=node.lastElementChild
    if(latest&&latest.offsetHeight>node.clientHeight){
      node.scrollTop+=latest.getBoundingClientRect().top-node.getBoundingClientRect().top
    }else node.scrollTop=node.scrollHeight
  },[messages,active])
  useEffect(()=>{
    if(!active){autoPromptCount.current=0;return}
    if(question.trim()||prompt||autoPromptCount.current>=2)return
    // Quiet, optional prompts only when the ORBI panel is open and idle.
    const timer=setTimeout(()=>{
      if(!activeRef.current||document.hidden||document.activeElement===input.current)return
      autoPromptCount.current+=1
      const item=prompts[promptIndex.current%prompts.length]
      promptIndex.current+=1
      setPrompt(item);setReaction(previous=>({id:previous.id+1,mood:'greet'}))
      // An idle nudge can make a gentle sound only after the visitor opted in.
      if(sound&&audio.current?.state==='running')playOrbiCue(audio.current,'prompt')
    },28000)
    return ()=>clearTimeout(timer)
  },[active,question,prompt,interaction,sound])
  useEffect(()=>()=>{audio.current?.close().catch(()=>{});audio.current=null},[])
  useEffect(()=>{
    if(!active&&audio.current?.state==='running')audio.current.suspend().catch(()=>{})
    // Reopening is caused by a visitor interaction, but sound resumes on the next explicit tap.
  },[active])

  async function toggleSound(){
    interact()
    if(enabling.current)return
    if(sound){
      setSound(false);const ctx=audio.current;audio.current=null
      try{await ctx?.close()}catch{/* already closed */}
      return
    }
    enabling.current=true
    const ctx=await enableOrbiAudio()
    enabling.current=false
    if(!ctx){setSoundUnavailable(true);return}
    if(!activeRef.current){await ctx.close().catch(()=>{});return}
    audio.current=ctx;setSound(true);setSoundUnavailable(false)
    playOrbiCue(ctx,'enable')
  }
  function play(kind){
    const ctx=audio.current
    if(sound&&ctx?.state==='suspended'&&activeRef.current){
      ctx.resume().then(()=>{if(audio.current===ctx&&activeRef.current&&!document.hidden)cue(kind)}).catch(()=>{})
    }else cue(kind)
  }
  function touch(){
    const item=nextPrompt()
    setPrompt(item);move(item.mood);interact();play(item.cue)
  }
  function submit(value){
    const text=value.trim().slice(0,MAX_QUESTION)
    if(!text)return
    const previousContext=messages.findLast(m=>m.role==='assistant'&&m.context)?.context
    const reply=answerPortfolio(text,data,previousContext)
    setMessages(previous=>[...previous,{role:'user',text},{role:'assistant',...reply}].slice(-MAX_MESSAGES))
    setQuestion('');setPrompt(null);interact()
    move(reply.context?'reply':'curious');play('reply')
  }
  function reset(){setMessages([welcome]);setQuestion('');setPrompt(null);interact();move('greet');play('clear');input.current?.focus()}
  return <div className="portfolio-assistant">
    <div className="assistant-status orbi-stage">
      <button type="button" className={'orbi-mascot mood-'+reaction.mood} aria-label="Play with ORBI" title="Tap ORBI for a reaction" onClick={touch}>
        <span className="orbi-halo" aria-hidden="true"/>
        <span key={reaction.id} className="orbi-avatar orbi-pose"><img src="./orbit/orbi.webp" width="72" height="72" alt=""/></span>
        <span key={'spark-'+reaction.id} className="orbi-sparkles" aria-hidden="true"><Sparkles size={13}/><Sparkles size={10}/></span>
      </button>
      <div className="orbi-identity"><strong>ORBI</strong><small>Portfolio Guide</small><span className="orbi-invite">Tap me!</span></div>
      <div className="orbi-controls">
        {getAudioConstructor()&&<button type="button" aria-label={sound?'Mute ORBI sounds':'Enable ORBI sounds'} aria-pressed={sound} title={sound?'Sound on':'Sound off'} onClick={toggleSound}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>}

      </div>
    </div>
    {soundUnavailable&&<p className="assistant-disclosure" role="status">Sound is unavailable in this browser.</p>}
    <div className="orbi-disclosure-row"><p className="assistant-disclosure">Smart answers from published portfolio information. No external AI service; chat stays in this browser session.</p>{messages.length>1&&<button type="button" aria-label="Clear chat" className="orbi-new-chat" onClick={reset}>New chat</button>}</div>
    {prompt&&<div className="orbi-nudge" aria-live="polite"><div><Sparkles size={14} aria-hidden="true"/><span>{prompt.text}</span><button type="button" aria-label="Dismiss ORBI suggestion" onClick={()=>{setPrompt(null);interact()}}><X size={15}/></button></div><button type="button" className="orbi-nudge-question" onClick={()=>submit(prompt.question)}>{prompt.question} <ArrowUpRight size={13}/></button></div>}
    <div className="assistant-log" ref={log} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Portfolio conversation">
      {messages.map((message,i)=><div className={'assistant-message '+message.role} key={i}>
        <span className="assistant-speaker">{message.role!=='user'&&<img src="./orbit/orbi.webp" width="18" height="18" alt=""/>}{message.role==='user'?'You':'ORBI'}</span>
        <p>{message.text}</p>
        {message.action&&<button type="button" className="assistant-action" onClick={()=>onAction(message.action)}>{labels[message.action]||'Explore'} <ArrowUpRight size={14} aria-hidden="true"/></button>}
      </div>)}
    </div>
    {messages.length===1&&!prompt&&<div className="assistant-suggestions" aria-label="Suggested questions">{starterQuestions.map(q=><button key={q} type="button" onClick={()=>submit(q)}>{q}</button>)}</div>}
    <form className="assistant-compose" onSubmit={e=>{e.preventDefault();submit(question)}}>
      <input ref={input} aria-label="Ask about the portfolio" value={question} maxLength={MAX_QUESTION} placeholder="Ask about the portfolio…" onFocus={interact} onChange={e=>{const value=e.target.value;if(!question.trim()&&value.trim())move('curious');setQuestion(value);setPrompt(null);interact()}} autoComplete="off"/>
      <button type="submit" aria-label="Send question" disabled={!question.trim()}><Send size={18} aria-hidden="true"/></button>
    </form>
  </div>
}
