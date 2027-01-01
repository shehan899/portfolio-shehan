import {CustomFields,CustomSocialLinks} from '../components/CustomFields.jsx'
import {usePublishedSeasons} from '../services/seasonSettings.js'
import {useActiveSeason} from '../seasons/useActiveSeason.js'
import {SeasonGreeting} from '../seasons/SeasonEffects.jsx'
import {useState} from 'react'
import {ArrowUpRight, ArrowLeft, Download, Mail, Phone, MapPin, Briefcase, MessageCircle, Code2, UserRound, Sparkles} from 'lucide-react'
import {usePortfolio} from '../data/portfolioContext.js'
import {internationalNumber} from '../data/contentModel.js'
import {initialContent} from '../services/portfolioContent.js'

const isDraft=()=>new URLSearchParams(location.search).get('adminPreview')==='1'
const media=value=>value.startsWith('./')?'../'+value.slice(2):value
const validLink=url=>url&&url!=='#'
function External({url,children}) {
  return validLink(url)?<a href={media(url)} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={14} aria-hidden="true"/></a>:null
}
function Tags({items}) {
  return items.length>0&&<ul className="q-tags">{[...new Set(items.filter(Boolean))].map(tag=><li key={tag}>{tag}</li>)}</ul>
}
function Section({id,kicker,title,children}) {
  return <section id={id} className="q-section"><div className="q-heading"><span>{kicker}</span><h2>{title}</h2></div>{children}</section>
}
export default function QuickPortfolio(){
  const {personalInfo:info,aboutData,experienceData,projectsData,skillsData,educationAndCertifications:ed}=usePortfolio()
  const season=useActiveSeason(usePublishedSeasons())
  const phone=internationalNumber(info.phone), whatsapp=internationalNumber(info.whatsapp)
  const [draft]=useState(()=>initialContent().preview)
  const home='../'+(draft?'?adminPreview=1':'')
  const skills=[
    ['Frontend & web',skillsData.frontendSkills],
    ['Backend & databases',skillsData.backendSkills],
    ['Design & multimedia',skillsData.designTools.map(s=>s.name)],
    ['UX & methods',skillsData.uxSkills.map(s=>s.title)],
    ['Soft skills',skillsData.softSkills],
  ]
  return <div className="q-page">
    <a className="q-skip" href="#main">Skip to content</a>
    <header className="q-header"><div className="q-wrap q-header-inner">
      <a className="q-brand" href="#main"><img src="../favicon.svg?v=4" width="36" height="36" alt=""/><span>{info.brandName}<small>QUICK PORTFOLIO</small></span></a>
      <a className="q-switch" href={home}><Sparkles size={16} aria-hidden="true"/> <span>Space experience</span><ArrowUpRight size={14} aria-hidden="true"/></a>
    </div></header>
    <main className="q-wrap" id="main">
      {draft?<div className="q-draft">Draft preview · Changes are not public</div>:isDraft()&&<div className="q-draft">Draft unavailable · Showing the public portfolio</div>}
      <section className="q-hero" aria-label="Profile">
        <div className="q-hero-copy"><div className="q-available"><span/>{info.availability}</div>
          <SeasonGreeting season={season}/><h1>{info.brandName}</h1><p className="q-role">{info.role}</p>{info.secondaryRole&&<p className="q-role-secondary">{info.secondaryRole}</p>}
          <p className="q-summary">{info.heroSummary}</p>
          <div className="q-facts">{info.currentEmployment.company&&<span><Briefcase size={16}/>{info.currentEmployment.company}</span>}{info.location&&<span><MapPin size={16}/>{info.location}</span>}</div>
          <div className="q-actions"><a className="q-primary" href="#projects">View projects <ArrowUpRight size={17}/></a>
            {info.cvUrl?<a className="q-button" href={media(info.cvUrl)} target="_blank" rel="noopener noreferrer"><Download size={17}/> CV PDF</a>:<button className="q-button" onClick={()=>window.print()}><Download size={17}/> Print / Save PDF</button>}
            <a className="q-button" href="#contact"><Mail size={17}/> Contact</a>
          </div>
        </div>
        {info.profileImage&&<div className="q-photo"><img src={media(info.profileImage)} alt={info.profileImageAlt||info.brandName} width="240" height="300" decoding="async"/><div>ORBITAL <span>•</span> PROFILE</div></div>}
      </section>
      <nav className="q-nav" aria-label="Portfolio sections">{[['about','About'],['experience','Experience'],['projects','Projects'],['skills','Skills'],['education','Education'],['contact','Contact']].map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
      <Section id="about" kicker="01 / PROFILE" title="About me"><div className="q-panel q-about"><p>{aboutData.bio}</p>{aboutData.bioSecondary&&<p>{aboutData.bioSecondary}</p>}<Tags items={aboutData.focusAreas}/><CustomFields fields={aboutData.customFields}/><CustomFields fields={info.currentEmployment.customFields}/>{aboutData.pillars.filter(p=>p.customFields?.length).map((p,i)=><div key={i}><h3>{p.title}</h3><CustomFields fields={p.customFields}/></div>)}</div></Section>
      <Section id="experience" kicker="02 / CAREER" title="Experience"><div className="q-stack">{experienceData.map((job,i)=><article className="q-panel q-job" key={i}><div className="q-row"><div><h3>{job.role}</h3><p className="q-accent">{job.company}</p></div><div className="q-date">{job.period||job.status}{job.current&&<span className="q-current">Current</span>}</div></div><p className="q-meta">{[job.type,job.industry,job.location].filter(Boolean).join(' · ')}</p><p>{job.description}</p>{job.achievements.length>0&&<ul className="q-bullets">{job.achievements.map((a,i)=><li key={i}>{a}</li>)}</ul>}<Tags items={job.skillsUsed}/><CustomFields fields={job.customFields}/></article>)}</div></Section>
      <Section id="projects" kicker="03 / SELECTED WORK" title="Projects"><div className="q-projects">{projectsData.map(p=><article className="q-panel q-project" key={p.id}>
        {p.image&&<img className="q-project-image" src={media(p.image)} loading="lazy" decoding="async" alt={p.title+' preview'} width="640" height="360"/>}
        <div className="q-project-body"><span className="q-label">{p.category}{p.featured?' · Featured':''}</span><h3>{p.title}</h3>{p.subtitle&&<p className="q-accent">{p.subtitle}</p>}<p>{p.description}</p><Tags items={p.tags}/><CustomFields fields={p.customFields}/>
          {(p.problem||p.solution||p.features.length>0)&&<details><summary>Case study</summary>{p.problem&&<p><b>Challenge:</b> {p.problem}</p>}{p.solution&&<p><b>Solution:</b> {p.solution}</p>}{p.features.length>0&&<ul className="q-bullets">{p.features.map((f,i)=><li key={i}>{f}</li>)}</ul>}</details>}
          <div className="q-links"><External url={p.liveUrl}>Live demo</External><External url={p.githubUrl}>Source code</External><External url={p.figmaUrl}>Design</External></div>
        </div></article>)}</div></Section>
      <Section id="skills" kicker="04 / TOOLKIT" title="Skills & technologies"><div className="q-projects">{skills.filter(([,items])=>items.length).map(([title,items])=><article className="q-panel" key={title}><h3>{title}</h3><Tags items={items}/></article>)}</div>{[...skillsData.designTools,...skillsData.uxSkills].filter(s=>s.customFields?.length).map((s,i)=><article className="q-panel" key={i}><h3>{s.name||s.title}</h3><CustomFields fields={s.customFields}/></article>)}<CustomFields fields={skillsData.customFields}/></Section>
      <Section id="education" kicker="05 / LEARNING" title="Education & certifications"><div className="q-projects">{ed.education.map((e,i)=><article className="q-panel" key={'edu'+i}><span className="q-label">Education</span><h3>{e.degree}</h3><p className="q-accent">{e.institution}</p><p className="q-meta">{e.period}</p><p>{e.details}</p><CustomFields fields={e.customFields}/></article>)}
        {ed.certifications.map((c,i)=><article className="q-panel" key={'cert'+i}><span className="q-label">Certification</span><h3>{c.title}</h3><p className="q-accent">{c.issuer}</p><p className="q-meta">{c.year}</p><div className="q-links"><External url={c.credentialUrl}>Credential</External>{c.image&&<External url={c.image}>Certificate</External>}</div><CustomFields fields={c.customFields}/></article>)}
        {ed.achievements.map((a,i)=><article className="q-panel" key={'ach'+i}><span className="q-label">Achievement</span><h3>{a.title}</h3><p className="q-accent">{a.organization}</p><p>{a.description}</p><div className="q-links"><External url={a.credentialUrl}>Evidence</External></div><CustomFields fields={a.customFields}/></article>)}</div><CustomFields fields={ed.customFields}/></Section>
      <Section id="contact" kicker="06 / CONTACT" title="Let's connect"><div className="q-panel q-contact"><p>{info.availability}</p><div className="q-actions">
        <a className="q-primary" href={'mailto:'+info.email}><Mail size={17}/> Email me</a>
        {phone&&<a className="q-button" href={'tel:'+phone}><Phone size={17}/> Call me</a>}
        {whatsapp&&<a className="q-button" href={'https://wa.me/'+whatsapp.slice(1)} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp</a>}
        {validLink(info.socialLinks.linkedin)&&<a className="q-button" href={info.socialLinks.linkedin} target="_blank" rel="noopener noreferrer"><UserRound size={17}/> LinkedIn</a>}
        {validLink(info.socialLinks.github)&&<a className="q-button" href={info.socialLinks.github} target="_blank" rel="noopener noreferrer"><Code2 size={17}/> GitHub</a>}
        <CustomSocialLinks fields={info.socialLinks.customFields}/>
      </div><CustomFields fields={info.customFields}/></div></Section>
    </main>
    <footer className="q-wrap q-footer"><span>© {new Date().getFullYear()} {info.brandName}</span><a href={home}><ArrowLeft size={16}/> Back to space experience</a></footer>
  </div>
}
