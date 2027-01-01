import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultContent} from './contentModel.js'
import {answerPortfolio,starterQuestions} from './portfolioAssistant.js'
test('each starter retrieves the matching public section',()=>{
  assert.deepEqual(starterQuestions.map(q=>answerPortfolio(q,defaultContent).action),['projects','skills','experience','contact'])
})
test('newly published project and skills appear without editing assistant source',()=>{
  const data=structuredClone(defaultContent)
  data.projectsData.push({...data.projectsData[0],id:'newtest',title:'Nebula Scheduler',subtitle:'',description:'A calendar utility for teams.',tags:['TypeScript'],problem:'Manual booking conflicts.'})
  data.skillsData.frontendSkills.push('Svelte')
  assert.match(answerPortfolio('Tell me about Nebula Scheduler',data).text,/calendar utility/)
  assert.match(answerPortfolio('What problem does Nebula Scheduler solve?',data).text,/Manual booking conflicts/)
  assert.match(answerPortfolio('Does he know Svelte?',data).text,/Svelte/)
})
test('project search avoids pretending to know unsupported details',()=>{
  assert.match(answerPortfolio('What is AgriPulse?',defaultContent).text,/agricultural/i)
  assert.match(answerPortfolio('What is the capital of Italy?',defaultContent).text,/don’t have an answer/)
  assert.match(answerPortfolio('What are his credentials?',defaultContent).text,/only use.*published/)
})
test('contact responses never reveal raw phone or WhatsApp numbers',()=>{
  const data=structuredClone(defaultContent)
  data.personalInfo.phone='+94712345678'
  data.personalInfo.whatsapp='+94798765432'
  for(const q of ['what is his phone number','WhatsApp number','contact him']){
    const reply=answerPortfolio(q,data)
    assert.equal(reply.action,'contact')
    assert.doesNotMatch(reply.text,/947\d+/)
  }
})
test('recognizes Sinhala keyword questions and specific skills',()=>{
  assert.equal(answerPortfolio('එයාගේ අධ්‍යාපනය මොකද්ද',defaultContent).action,'education')
  assert.equal(answerPortfolio('එයාගේ ප්‍රොජෙක්ට් මොනවද',defaultContent).action,'projects')
  assert.equal(answerPortfolio('Does he know React?',defaultContent).action,'skills')
})
test('finds relevant published records beyond preset intent words',()=>{
  const data=structuredClone(defaultContent)
  data.projectsData=[{...data.projectsData[0],title:'Task Scheduler',description:'A solar irrigation scheduling utility.',features:[],tags:[],problem:'',solution:'',subtitle:''}]
  assert.match(answerPortfolio('solar irrigation',data).text,/solar irrigation/)
  assert.match(answerPortfolio('Mars weather tomorrow',data).text,/don’t have an answer/)
})
test('follow-up questions remember the referenced project but explicit topic changes still work',()=>{
  const p=answerPortfolio('Tell me about AgriPulse',defaultContent)
  assert.ok(p.context.projectId)
  const followup=answerPortfolio('What technologies does it use?',defaultContent,p.context)
  assert.match(followup.text,/AgriPulse/)
  assert.match(followup.text,/React/)
  assert.equal(followup.context.projectId,p.context.projectId)
  assert.equal(answerPortfolio('What is his work experience?',defaultContent,p.context).action,'experience')
  assert.equal(answerPortfolio('How can I contact him?',defaultContent,p.context).action,'contact')
})
test('ORBI identifies itself without claiming to be a generative model',()=>{
  assert.match(answerPortfolio('Who are you?',defaultContent).text,/ORBI.*not an external generative AI/)
})

test('ORBI looks up specifically named custom information without inventing missing facts',()=>{
 const content=structuredClone(defaultContent)
 content.personalInfo.customFields=[{label:'Spoken languages',type:'text',value:'Sinhala and English'}]
 const result=answerPortfolio('What are the spoken languages?',content)
 assert.match(result.text,/Sinhala and English/)
 assert.match(answerPortfolio('What is his favourite planet?',content).text,/don’t have an answer/)
})
