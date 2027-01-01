import {CustomFields} from './CustomFields.jsx'
import { memo } from 'react'
import { usePortfolio } from '../data/portfolioContext.js'

function Experience() {
  const {experienceData}=usePortfolio()
  return (
    <section id="experience" className="chapter wrap">
      <span className="eyebrow">Professional experience &amp; campus leadership</span>
      <h2>Experience</h2>
      {experienceData.map((job) => (
        <article key={`${job.role}-${job.company}`} className={'job' + (job.current ? ' job-current' : '')}>
          <div>
            {job.current ? (
              <span className="status-pill">{job.status}</span>
            ) : (
              <strong>{job.period}</strong>
            )}
            <p>{job.type}</p>
            {job.industry && <p className="job-industry">{job.industry}</p>}
          </div>
          <div>
            <h3>{job.role}</h3>
            <strong>{job.company}</strong>
            {job.location && <p>{job.location}</p>}
            <p>{job.description}</p><CustomFields fields={job.customFields}/>
            {job.achievements?.length > 0 && (
              <details>
                <summary>Achievements &amp; skills</summary>
                <ul>
                  {job.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                {job.skillsUsed?.length > 0 && <p>{job.skillsUsed.join(' · ')}</p>}
              </details>
            )}
          </div>
        </article>
      ))}
    </section>
  )
}

export default memo(Experience)
