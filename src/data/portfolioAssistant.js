// On-device portfolio lookup: no model, API request, analytics or persisted conversation.
const normalize=value=>String(value||'').toLowerCase().normalize('NFKC').replace(/[\u200c\u200d]/g,'').replace(/[^\p{L}\p{M}\p{N}\s+.#-]/gu,' ').replace(/\s+/g,' ').trim()
const includesPhrase=(query,phrase)=>{ const p=normalize(phrase);return Boolean(p)&&(query===p||(' '+query+' ').includes(' '+p+' ')) }
const has=(query,words)=>words.some(word=>includesPhrase(query,word))
const clean=value=>String(value||'').trim()
const unique=items=>[...new Set(items.map(clean).filter(Boolean))]
const join=items=>unique(items).join(', ')
const summarize=(value,max=460)=>{const t=clean(value);return t.length<=max?t:t.slice(0,max).replace(/\s+\S*$/,'')+'…'}
const answer=(text,action,context=action?{section:action}:null)=>({text,action,context})
const topics={
  projects:['project','projects','portfolio','work samples','case study','case studies','demo','demos','built','build','ව්‍යාපෘති','ප්‍රොජෙක්ට්','ප්‍රොජෙක්ට්ස්'],
  skills:['skill','skills','technology','technologies','tech stack','tools','languages','frameworks','programming','coding','දක්ෂතා','ස්කිල්','ස්කිල්ස්'],
  experience:['experience','work','job','career','working','intern','internship','employed','company','employment','රැකියාව','අත්දැකීම්','එක්ස්පීරියන්ස්'],
  education:['education','degree','university','student','studies','academic','qualification','qualifications','certifications','certificates','courses','course','අධ්‍යාපනය','පාඨමාලා','කෝස්'],
  contact:['contact','reach','email','hire','hiring','available','availability','collaboration','collaborate','message','call','whatsapp','phone','number','කතා','සම්බන්ධ','වට්සැප්'],
  cv:['cv','resume','résumé','curriculum vitae','download cv'],
  social:['github','linkedin','social','socials','source code'],
  about:['about','who','name','profile','introduce','introduction','කවුද','ගැන','යනු'],
  location:['location','where','based','country','city','කොහෙද','ස්ථානය','ජීවත්'],
}
const stop=new Set(['app','system','project','smart','management','web','development','software','application','study','design','student','mobile','solution'])
const projectMatches=(q,projects)=>projects.filter(p=>{
  const title=normalize(p.title)
  if(title.length>2&&includesPhrase(q,title))return true
  return title.split(' ').some(t=>t.length>=4&&!stop.has(t)&&includesPhrase(q,t))
})
const commonWords=new Set(['what','which','where','when','with','does','doing','tell','about','show','have','has','know','learn','work','built','make','their','your','shehan','kavinda','portfolio','information','details','please','project','projects','skills','experience','system','smart','application','software','development','design','technology','technologies','his','the','and','for','this','that','from'])
function searchableTokens(value){
  return unique(normalize(value).split(' ').filter(t=>t.length>=4&&!commonWords.has(t)))
}
function findRelevantRecord(question,data){
  const q=searchableTokens(question)
  if(!q.length)return null
  const records=[]
  for(const p of data.projectsData)records.push({title:p.title,summary:p.description,context:[p.subtitle,p.problem,p.solution,...p.tags,...p.features].join(' '),action:'projects'})
  for(const e of data.experienceData)records.push({title:e.role+' at '+e.company,summary:e.description,context:[e.company,e.industry,e.period,...e.skillsUsed,...e.achievements].join(' '),action:'experience'})
  for(const e of data.educationAndCertifications.education)records.push({title:e.degree,summary:[e.institution,e.period,e.details].filter(Boolean).join(' · '),context:e.institution,action:'education'})
  for(const c of data.educationAndCertifications.certifications)records.push({title:c.title,summary:[c.issuer,c.year].filter(Boolean).join(' · '),context:c.issuer,action:'education'})
  const ranked=records.map(record=>{
    const title=searchableTokens(record.title), body=searchableTokens(record.summary+' '+record.context)
    const hits=q.filter(t=>title.includes(t)||body.includes(t))
    const score=hits.reduce((n,t)=>n+(title.includes(t)?4:2),0)
    return {record,score,hits}
  }).sort((a,b)=>b.score-a.score)
  const best=ranked[0]
  if(!best||best.score<2||best.hits.length/q.length<0.5||best.score===(ranked[1]?.score||0))return null
  return answer(best.record.title+'\n\n'+summarize(best.record.summary),best.record.action)
}
// Match explicitly named custom fields; never infer missing facts.
function findCustomField(question,data){
  const records=[]
  const add=(obj,section,title)=>{
    for(const field of obj?.customFields||[])records.push({...field,section,title})
  }
  const {personalInfo:info,aboutData:about,skillsData:skills,educationAndCertifications:ed}=data
  add(info,'contact','Profile')
  add(info.socialLinks,'contact','Social links')
  add(info.currentEmployment,'experience','Current employment')
  add(about,'about','About')
  add(skills,'skills','Skills')
  add(ed,'education','Education')
  for(const p of about.pillars)add(p,'about',p.title)
  for(const s of [...skills.designTools,...skills.uxSkills])add(s,'skills',s.name||s.title)
  for(const j of data.experienceData)add(j,'experience',j.role+' at '+j.company)
  for(const p of data.projectsData)add(p,'projects',p.title)
  for(const e of ed.education)add(e,'education',e.degree)
  for(const e of [...ed.certifications,...ed.achievements])add(e,'education',e.title)
  const matches=records.filter(f=>normalize(f.label).length>=3&&includesPhrase(question,f.label))
  const scoped=matches.filter(f=>includesPhrase(question,f.title))
  const selected=scoped.length?scoped:matches
  if(selected.length===1){const f=selected[0];return answer(f.title+' — '+f.label+': '+summarize(f.value,700),f.section)}
  if(selected.length>1)return answer('Multiple published entries match that field. Please specify: '+join(selected.map(f=>f.title))+'.')
  return null
}
export const starterQuestions=['What projects has Shehan built?','What are his skills?','Tell me about his experience','How can I contact him?']
export function answerPortfolio(question,data,previousContext=null){
  let q=normalize(question).slice(0,500)
  const {personalInfo:info,aboutData,skillsData,experienceData,projectsData,educationAndCertifications:ed}=data
  const name=info.brandName||info.name||'Shehan'
  if(!q)return answer('Choose a topic below or ask a question about the portfolio.')
  if(has(q,['who are you','your name','what are you','what can you do','who is orbi','what is orbi']))return answer('I’m ORBI, the portfolio guide for '+name+'. I look up published projects, skills, experience and education and help you find contact options. I’m a free, on-device smart assistant, not an external generative AI.')
  if(has(q,['password','secret','private key','api key','admin password','credentials','token','database password','private information']))return answer('I only use the portfolio’s published content. I cannot access private accounts, passwords or administrative data.')
  if(['hi','hey','hello','good morning','good evening','ආයුබෝවන්','හෙලෝ'].includes(q))return answer('Hello! I can help you explore '+name+'’s projects, skills, experience, education and contact options.')
  if(has(q,['thanks','thank you','thankyou','ස්තුතියි']))return answer('You’re welcome! Ask another portfolio question whenever you like.')
  // Only carry context when a visitor explicitly refers back, not on unrelated questions.
  const followUp=/^(tell me more|more details|explain more|what else|how does it work|more info|more|and what else)$/.test(q)
  const refersBack=followUp||has(q,['it','that project','this project','that one','this one','there','its','these','those','ඒක','එක','ඒ ගැන'])
  if(refersBack&&previousContext){
    const previousProject=projectsData.find(p=>p.id===previousContext.projectId)
    if(previousProject&&!projectMatches(q,projectsData).length&&!has(q,topics.contact)&&!has(q,topics.cv))q=normalize(previousProject.title)+' '+q
    else if(followUp&&previousContext.section)q=previousContext.section+' '+q
  }
  const custom=findCustomField(q,data)
  if(custom)return custom
  const matched=projectMatches(q,projectsData)
  const isContact=has(q,topics.contact)
  if(isContact)return answer((info.availability?info.availability+'. ':'')+'Use the Contact Me tab to send a message, or the website’s contact section for the available contact options.','contact')
  if(has(q,topics.cv))return answer(info.cvUrl?'An uploaded CV PDF is available in the Quick Portfolio.':'The Quick Portfolio includes a printable profile you can save as a PDF.','quick')
  if(matched.length===1){
    const p=matched[0]
    const tags=join(p.tags)
    const details=has(q,['problem','challenge','why'])?p.problem:has(q,['solution','solve','solves','how'])?p.solution:has(q,['features','functionality'])?join(p.features):''
    return answer([p.title+(p.subtitle?' — '+p.subtitle:''),summarize(details||p.description,700),
      p.problem&&details!==p.problem?'Problem: '+summarize(p.problem,500):'',
      p.solution&&details!==p.solution?'Solution: '+summarize(p.solution,500):'',
      p.features.length?'Key features: '+join(p.features.slice(0,8)):'',
      tags?'Technologies / tags: '+tags+'.':''].filter(Boolean).join('\n\n'),'projects',{section:'projects',projectId:p.id})
  }
  if(matched.length>1)return answer('Matching projects: '+join(matched.map(p=>p.title))+'. Open the Projects section to compare their details.','projects')
  if(has(q,topics.social))return answer('Public social links are available in the Contact section. Project source/demo links appear on the relevant projects when provided.','contact')
  if(has(q,topics.projects))return answer(projectsData.length?'Published projects ('+projectsData.length+'): '+join(projectsData.map(p=>p.title))+'. Ask about a project by name for details.':'No projects have been published yet.','projects')
  const allSkills=unique([...skillsData.frontendSkills,...skillsData.backendSkills,...skillsData.designTools.map(x=>x.name),...skillsData.uxSkills.map(x=>x.title),...skillsData.softSkills])
  const specific=allSkills.filter(skill=>{const s=normalize(skill);return s.length>=3&&(includesPhrase(q,s)||(s.endsWith('.js')&&includesPhrase(q,s.slice(0,-3))))})
  if(specific.length&&!has(q,topics.skills))return answer('The published skills list includes '+join(specific)+'. Check the Skills section for more technologies and methods.','skills')
  if(has(q,topics.skills)){
    return answer([skillsData.frontendSkills.length?'Frontend: '+join(skillsData.frontendSkills):'',skillsData.backendSkills.length?'Backend & databases: '+join(skillsData.backendSkills):'',skillsData.designTools.length?'Design tools: '+join(skillsData.designTools.map(x=>x.name)):'' ].filter(Boolean).join('\n\n')||'No skills have been published yet.','skills')
  }
  if(has(q,topics.education)){
    const qualifications=ed.education.map(e=>[e.degree,e.institution,e.period].filter(Boolean).join(' — '))
    const certificates=ed.certifications.map(c=>[c.title,c.issuer].filter(Boolean).join(' — '))
    return answer([qualifications.length?'Education:\n'+qualifications.join('\n'):'',certificates.length?'Courses & certificates:\n'+certificates.join('\n'):''].filter(Boolean).join('\n\n')||'No education details have been published yet.','education')
  }
  if(has(q,topics.experience)){
    return answer(experienceData.length?experienceData.map(e=>[e.role+' at '+e.company,e.period||e.status,summarize(e.description,260)].filter(Boolean).join(' · ')).join('\n\n'):info.currentEmployment?.description||'No experience details have been published yet.','experience')
  }
  if(has(q,topics.location))return answer(info.location?name+' is based in '+info.location+'.':'A location has not been published.','contact')
  if(has(q,topics.about)||has(q,[normalize(name)]))return answer([name+' — '+info.role,info.secondaryRole,summarize(aboutData.bio)].filter(Boolean).join('\n\n'),'about')
  const relevant=findRelevantRecord(q,data)
  if(relevant)return relevant
  return answer('I don’t have an answer to that in the published portfolio. Try asking about projects, skills, experience, education, CV or contact details.','contact',null)
}
