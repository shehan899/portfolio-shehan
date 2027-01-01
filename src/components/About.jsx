import {CustomFields} from './CustomFields.jsx'
import { memo } from 'react'
import { usePortfolio } from '../data/portfolioContext.js'
import { MapPin } from 'lucide-react'

function About() {
  const {aboutData:about, personalInfo}=usePortfolio()
  return (
    <section id="about" className="wrap chapter">
      <div className="bio">
        <figure>
          <img
            src={personalInfo.profileImage || "./orbit/shehan.webp"}
            width="960"
            height="1280"
            decoding="async"
            alt={personalInfo.profileImageAlt}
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
              <CustomFields fields={personalInfo.currentEmployment.customFields}/>
            </div>
          )}
          <p>{about.bio}</p>
          <p>{about.bioSecondary}</p>
          <h3>Core focus</h3>
          <p>{about.focusAreas.join(' · ')}</p>
          <CustomFields fields={about.customFields}/>
        </div>
      </div>
      <div className="pillars">
        {about.pillars.map((p) => (
          <article key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.description}</p><CustomFields fields={p.customFields}/>
          </article>
        ))}
      </div>
    {about.gallery.length>0&&<div className="work" aria-label="Photo gallery">{about.gallery.filter(Boolean).map((src,i)=><img key={i} src={src} alt={personalInfo.brandName+" gallery photo "+(i+1)} loading="lazy" style={{width:"100%",maxHeight:"22rem",objectFit:"cover",borderRadius:"1rem"}} />)}</div>}
    </section>
  )
}

export default memo(About)
