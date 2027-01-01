import {CustomFields} from './CustomFields.jsx'
import { memo } from 'react'
import { usePortfolio } from '../data/portfolioContext.js'

function EducationAchievements() {
  const {educationAndCertifications:data}=usePortfolio()
  return (
    <section id="education" className="chapter wrap">
      <div className="degree">
        <span className="eyebrow">Academic background</span>
        <h2>Education</h2>
        {data.education.map((e) => (
          <article key={e.degree}>
            <strong>{e.period}</strong>
            <h3>{e.degree}</h3>
            <p>{e.institution}</p>
            <p>{e.details}</p><CustomFields fields={e.customFields}/>
          </article>
        ))}
        <img src="./orbit/luna.webp" width="900" height="900" alt="" loading="lazy" decoding="async" />
      </div>
      <div className="records">
        <div>
          <h3>Certifications</h3>
          {data.certifications.map((c) => (
            <article key={c.title}>
              <h4>{c.title}</h4>
              <p>
                {c.issuer} · {c.year}
              </p>
              {c.image&&<a href={c.image} target="_blank" rel="noopener noreferrer"><img src={c.image} alt={c.title+" certificate"} loading="lazy" style={{width:"100%",maxWidth:"18rem",borderRadius:"0.5rem"}}/></a>}
              {c.credentialUrl&&c.credentialUrl!=="#"&&<a href={c.credentialUrl} target="_blank" rel="noopener noreferrer">View credential</a>}<CustomFields fields={c.customFields}/>
            </article>
          ))}
        </div>
        <div id="achievements">
          <h3>Achievements</h3>
          {data.achievements.map((a) => (
            <article key={a.title}>
              <h4>{a.title}</h4>
              <strong>{a.organization}</strong>
              <p>{a.description}</p>
              {a.image&&<a href={a.image} target="_blank" rel="noopener noreferrer"><img src={a.image} alt={a.title+" evidence"} loading="lazy" style={{width:"100%",maxWidth:"18rem",borderRadius:"0.5rem"}}/></a>}
              {a.credentialUrl&&a.credentialUrl!=="#"&&<a href={a.credentialUrl} target="_blank" rel="noopener noreferrer">View evidence</a>}<CustomFields fields={a.customFields}/>
            </article>
          ))}
        </div>
      </div>
      <CustomFields fields={data.customFields}/>
    </section>
  )
}

export default memo(EducationAchievements)
