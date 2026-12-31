import { memo } from 'react'
import { educationAndCertifications as data } from '../data/portfolioData'

function EducationAchievements() {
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
            <p>{e.details}</p>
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
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default memo(EducationAchievements)
