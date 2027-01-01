// Short original UI sound effects rendered locally with Web Audio.
// No music, downloaded audio files, microphone access, remote API or autoplay.
// ORBI's signature is a tiny elastic "bloip" followed by a soft luminous chirp.
// Every cue is a finite, non-looping effect, never a soundtrack.
const cues={
  tap:[{start:0,duration:.12,from:280,mid:760,to:390,volume:.037,type:'sine'},{start:.028,duration:.065,from:1160,to:680,volume:.011,type:'triangle'}],
  wiggle:[{start:0,duration:.11,from:390,mid:710,to:440,volume:.025,type:'sine'},{start:.09,duration:.13,from:480,mid:880,to:510,volume:.024,type:'sine'}],
  hop:[{start:0,duration:.14,from:240,mid:850,to:570,volume:.030,type:'sine'},{start:.11,duration:.10,from:1050,to:630,volume:.010,type:'triangle'}],
  orbit:[{start:0,duration:.15,from:480,mid:940,to:690,volume:.025,type:'sine'},{start:.115,duration:.11,from:920,to:470,volume:.014,type:'sine'}],
  squish:[{start:0,duration:.13,from:590,mid:210,to:350,volume:.033,type:'sine'},{start:.09,duration:.09,from:340,to:545,volume:.012,type:'triangle'}],
  reply:[{start:0,duration:.11,from:440,mid:690,to:430,volume:.030,type:'sine'},{start:.13,duration:.15,from:650,mid:1120,to:870,volume:.027,type:'sine'},{start:.18,duration:.09,from:1430,to:1010,volume:.010,type:'triangle'}],
  prompt:[{start:0,duration:.12,from:400,mid:700,to:580,volume:.024,type:'sine'},{start:.10,duration:.15,from:570,mid:1020,to:1230,volume:.021,type:'sine'},{start:.16,duration:.085,from:1370,to:1600,volume:.007,type:'triangle'}],
  enable:[{start:0,duration:.14,from:340,mid:770,to:530,volume:.026,type:'sine'}],
  clear:[{start:0,duration:.1,from:520,to:320,volume:.023,type:'sine'}],
}
export function getAudioConstructor(){return globalThis.AudioContext||globalThis.webkitAudioContext||null}
export async function enableOrbiAudio(Context=getAudioConstructor()){
  if(!Context)return null
  let context
  try{
    context=new Context()
    if(context.state==='suspended')await context.resume()
    if(context.state!=='running'){await context.close();return null}
    return context
  }catch{try{await context?.close()}catch{/* already unavailable */}return null}
}
export function playOrbiCue(context,kind){
  if(!context||context.state!=='running'||!Object.hasOwn(cues,kind))return false
  try{
    const start=context.currentTime+.01
    for(const cue of cues[kind]){
      const oscillator=context.createOscillator(), gain=context.createGain()
      const t=start+cue.start
      oscillator.type=cue.type
      oscillator.frequency.setValueAtTime(cue.from,t)
      if(cue.mid)oscillator.frequency.exponentialRampToValueAtTime(cue.mid,t+cue.duration*.42)
      oscillator.frequency.exponentialRampToValueAtTime(cue.to,t+cue.duration)
      gain.gain.setValueAtTime(.0001,t)
      gain.gain.exponentialRampToValueAtTime(cue.volume*2,t+.018)
      gain.gain.exponentialRampToValueAtTime(.0001,t+cue.duration)
      oscillator.connect(gain);gain.connect(context.destination)
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()}
      oscillator.start(t);oscillator.stop(t+cue.duration+.01)
    }
    return true
  }catch{return false}
}
