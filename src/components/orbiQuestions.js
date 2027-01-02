// Local clock only: no location, API call, identity, or behavioural tracking.
// The first touch in each time period greets; subsequent taps cycle unique lines.
const make=(period,rows)=>rows.map(([text,mood],i)=>Object.freeze({id:period+'-'+(i+1),text,mood,period}))
export const ORBI_DAYPARTS=Object.freeze({
 morning:Object.freeze(make('morning',[
  ["Good morning, sunshine!",'jump'],
  ["Wanna stretch?",'stretch'],
  ["Ready, buddy?",'spin'],
  ["Wanna dance?",'dance'],
  ["Happy today?",'wave'],
  ["Let's go?",'jump'],
 ])),
 afternoon:Object.freeze(make('afternoon',[
  ["Buddy, what's up?",'wave'],
  ["Wanna spin?",'spin'],
  ["Tiny break?",'sit'],
  ["Boop me?",'squish'],
  ["Cool shades?",'dance'],
  ["Wanna explore?",'walk'],
 ])),
 evening:Object.freeze(make('evening',[
  ["Good evening, star!",'wave'],
  ["Wanna stargaze?",'sit'],
  ["Moonwalk, buddy?",'walk'],
  ["One twirl?",'spin'],
  ["Feeling cozy?",'squish'],
  ["Hi, starshine!",'wave'],
 ])),
 night:Object.freeze(make('night',[
  ["Hey, night owl!",'sleep'],
  ["Sit with me?",'sit'],
  ["Count stars?",'sleep'],
  ["Sleepy too?",'yawn'],
  ["Nighty night?",'wave'],
  ["Tiny nap?",'sleep'],
 ])),
})
export const ORBI_QUESTIONS=Object.freeze(Object.values(ORBI_DAYPARTS).flat())
export function daypart(hour=new Date().getHours()){
 if(hour>=5&&hour<12)return 'morning'
 if(hour>=12&&hour<17)return 'afternoon'
 if(hour>=17&&hour<22)return 'evening'
 return 'night'
}
export function questionAt(index,hour=new Date().getHours()){
 const list=ORBI_DAYPARTS[daypart(hour)]
 return list[((index%list.length)+list.length)%list.length]
}
export const voicePath=id=>ORBI_QUESTIONS.some(q=>q.id===id)?'./orbit/orbi-voice/'+id+'.mp3':null
export const moodDuration=mood=>({jump:1850,spin:1700,dance:2000,sit:3300,sleep:3900,yawn:2600,stretch:2100,walk:2100,wave:1550,squish:1450}[mood]||1450)
export const idleMood=part=>part==='night'?'sleep':part==='evening'?'sit':'idle'
