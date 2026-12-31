import { memo, useState } from 'react'
import { skillsData as data } from '../data/portfolioData'

const groups = {
  'Design & multimedia': data.designTools,
  'Frontend & web': data.frontendSkills,
  'Backend & databases': data.backendSkills,
  'UX & methods': data.uxSkills,
  'Soft skills': data.softSkills,
}
const points = [
  [10, 28],
  [35, 12],
  [59, 31],
  [88, 15],
  [81, 68],
  [55, 83],
  [31, 63],
  [11, 82],
]

function Skills() {
  const [group, setGroup] = useState(Object.keys(groups)[0])
  const [selected, setSelected] = useState(0)
  const skills = groups[group]
  const current = skills[selected]
  return (
    <section id="skills" className="chapter wrap">
      <span className="eyebrow">Skills</span>
      <h2>Skills & expertise</h2>
      <div className="filters">
        {Object.keys(groups).map((g) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => {
              setGroup(g)
              setSelected(0)
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="chart" key={group}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points.slice(0, skills.length).join(' ')} />
          <line x1="59" y1="31" x2="81" y2="68" />
          {skills.length > 6 && <line x1="10" y1="28" x2="31" y2="63" />}
        </svg>
        {skills.map((s, i) => {
          const label = s.name || s.title || s
          return (
            <button
              key={label}
              style={{ left: points[i][0] + '%', top: points[i][1] + '%' }}
              aria-pressed={i === selected}
              onFocus={() => setSelected(i)}
              onMouseEnter={() => setSelected(i)}
              onClick={() => setSelected(i)}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div className="skill-info" aria-live="polite">
        {current.category || current.desc || current}
      </div>
    </section>
  )
}

export default memo(Skills)
