import { memo } from 'react'
import { aboutData as about, personalInfo } from '../data/portfolioData'
import { MapPin } from 'lucide-react'

function About() {
  return (
    <section id="about" className="wrap chapter">
      <div className="bio">
        <figure>
          <img
            src="./orbit/shehan.webp"
            width="960"
            height="1280"
            decoding="async"
            alt="Shehan Kavinda wearing a navy suit and glasses"
            loading="lazy"
          />
          <figcaption>
            <MapPin size={15} />
            {personalInfo.location}
          </figcaption>
        </figure>
        <div>
          <span className="eyebrow">About me</span>
          <h2>{about.title}</h2>
          {personalInfo.currentEmployment && (
            <div className="current-role" aria-label="Current employment">
              <span className="status-pill">{personalInfo.currentEmployment.status}</span>
              <p className="current-role-title">
                <strong>{personalInfo.currentEmployment.position}</strong> ·{' '}
                {personalInfo.currentEmployment.company}
              </p>
              <p className="current-role-meta">
                {personalInfo.currentEmployment.type} · {personalInfo.currentEmployment.industry}
              </p>
            </div>
          )}
          <p>{about.bio}</p>
          <p>{about.bioSecondary}</p>
          <h3>Core focus</h3>
          <p>{about.focusAreas.join(' · ')}</p>
        </div>
      </div>
      <div className="pillars">
        {about.pillars.map((p) => (
          <article key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default memo(About)
