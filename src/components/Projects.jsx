import { memo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projectsData } from '../data/portfolioData'

const previews = { 'agripulse-app': 'orbit/agripulse-1100.webp', 'uniflow-system': 'uniflow.jpeg' }

function Projects({ onOpenProject }) {
  const [filter, setFilter] = useState('All')
  return (
    <section id="projects" className="wrap chapter">
      <span className="eyebrow">Selected work</span>
      <h2>Projects & case studies</h2>
      <div className="filters">
        {['All', 'Web Apps', 'System Dev'].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="work">
        {projectsData
          .filter((p) => filter === 'All' || filter === p.category)
          .map((p) => (
            <article key={p.id}>
              {previews[p.id] && (
                <button type="button" className="preview" onClick={() => onOpenProject(p)}>
                  <img
                    src={'./' + previews[p.id]}
                    alt={p.title + ' preview'}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <small>{p.tags.join(' · ')}</small>
              <strong>{p.metrics}</strong>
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
