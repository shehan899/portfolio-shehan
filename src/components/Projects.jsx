import {CustomFields} from './CustomFields.jsx'
import { memo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { usePortfolio } from '../data/portfolioContext.js'


function Projects({ onOpenProject }) {
  const {projectsData}=usePortfolio()
  const [filter, setFilter] = useState('All')
  return (
    <section id="projects" className="wrap chapter">
      <span className="eyebrow">Selected work</span>
      <h2>Projects & case studies</h2>
      <div className="filters">
        {['All', ...new Set(projectsData.map(p=>p.category).filter(c=>c&&c!=='All'))].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="work">
        {projectsData
          .filter((p) => filter === 'All' || !projectsData.some(x=>x.category===filter) || filter === p.category)
          .map((p) => (
            <article key={p.id}>
              {p.image && (
                <button type="button" className="preview" onClick={() => onOpenProject(p)}>
                  <img
                    src={p.image}
                    alt={p.title + ' preview'}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <small>{p.tags.join(' · ')}</small>
              <strong>{p.metrics}</strong><CustomFields fields={p.customFields}/>
              <button onClick={() => onOpenProject(p)}>
                Read case study <ArrowUpRight size={17} />
              </button>
              {[
                ['Live demo', p.liveUrl],
                ['GitHub', p.githubUrl],
              ].map(
                ([label, url]) =>
                  url &&
                  url !== '#' && (
                    <a key={label} href={url}>
                      {label}
                    </a>
                  )
              )}
            </article>
          ))}
      </div>
    </section>
  )
}

export default memo(Projects)
