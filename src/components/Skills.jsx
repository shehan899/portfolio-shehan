import {CustomFields} from './CustomFields.jsx'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { usePortfolio } from '../data/portfolioContext.js'



// Desktop / wide tablet horizontal constellation (% coordinates)
const DESKTOP_POINTS = [
  [10, 28],
  [35, 12],
  [59, 31],
  [88, 15],
  [81, 68],
  [55, 83],
  [31, 63],
  [11, 82],
]

// Mobile vertical organic constellation (% coordinates) — prevents overlaps for 6 or 8 nodes
const MOBILE_POINTS_6 = [
  [25, 9],
  [75, 20],
  [25, 39],
  [75, 51],
  [25, 70],
  [75, 81],
]

const MOBILE_POINTS_8 = [
  [25, 7],
  [75, 16],
  [25, 31],
  [75, 40],
  [25, 55],
  [75, 64],
  [25, 78],
  [75, 87],
]

function getEdges(count, compact) {
  const edges = []
  // Primary constellation spine connecting consecutive visible stars
  for (let i = 0; i < count - 1; i++) {
    edges.push([i, i + 1, 'primary'])
  }
  if (compact) {
    // Subtle secondary celestial chords on mobile (only between valid visible nodes)
    const chords = [
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 6],
      [5, 7],
    ]
    for (const [a, b] of chords) {
      if (a < count && b < count) edges.push([a, b, 'secondary'])
    }
  } else {
    if (count > 4) edges.push([2, 4, 'primary'])
    if (count > 6) edges.push([0, 6, 'primary'])
  }
  return edges
}

function Skills() {
  const {skillsData:data}=usePortfolio()
  const groups = useMemo(()=>({
  'Design & multimedia': data.designTools,
  'Frontend & web': data.frontendSkills,
  'Backend & databases': data.backendSkills,
  'UX & methods': data.uxSkills,
  'Soft skills': data.softSkills,
}),[data])
  const [group, setGroup] = useState(Object.keys(groups)[0])
  const [selected, setSelected] = useState(0)
  const [page,setPage]=useState(0)
  const chartRef = useRef(null)
  const [size, setSize] = useState({ w: 960, h: 380 })

  const allSkills = groups[group];
  const pages=Math.max(1,Math.ceil(allSkills.length/8));
  const shownPage=Math.min(page,pages-1);
  const skills = useMemo(()=>allSkills.slice(shownPage*8,shownPage*8+8),[allSkills,shownPage])
  const current = skills[selected] || skills[0]
  const compact = size.w < 620

  useEffect(() => {
    const el = chartRef.current
    if (!el) return
    const measure = () => {
      const w = Math.round(el.clientWidth)
      const h = Math.round(el.clientHeight)
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [group])

  const layout = useMemo(() => {
    const raw = compact
      ? skills.length > 6
        ? MOBILE_POINTS_8
        : MOBILE_POINTS_6
      : DESKTOP_POINTS

    const nodes = skills.map((_, i) => {
      const [px, py] = raw[i]
      return {
        x: Math.round((px / 100) * size.w * 10) / 10,
        y: Math.round((py / 100) * size.h * 10) / 10,
      }
    })
    const edges = getEdges(skills.length, compact)
    return { nodes, edges }
  }, [skills, compact, size.w, size.h])

  return (
    <section id="skills" className="chapter wrap">
      <span className="eyebrow">Skills</span>
      <h2>Skills &amp; expertise</h2>
      <div className="filters">
        {Object.keys(groups).map((g) => (
          <button
            type="button"
            key={g}
            aria-pressed={group === g}
            onClick={() => {
              setGroup(g)
              setPage(0)
              setSelected(0)
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <div
        ref={chartRef}
        className={
          'chart' +
          (compact ? ' chart-compact' : '') +
          (compact && skills.length > 6 ? ' chart-tall' : '')
        }
        key={group}
      >
        <svg
          viewBox={`0 0 ${size.w} ${size.h}`}
          width={size.w}
          height={size.h}
          aria-hidden="true"
        >
          {layout.edges.map(([a, b, kind]) => {
            const activeEdge = a === selected || b === selected
            return (
              <line
                key={`${a}-${b}`}
                x1={layout.nodes[a].x}
                y1={layout.nodes[a].y}
                x2={layout.nodes[b].x}
                y2={layout.nodes[b].y}
                className={
                  (kind === 'secondary' ? 'edge-secondary' : 'edge-primary') +
                  (activeEdge ? ' edge-active' : '')
                }
              />
            )
          })}
        </svg>
        {skills.map((s, i) => {
          const label = s.name || s.title || s
          const pos = layout.nodes[i]
          return (
            <button
              type="button"
              key={label}
              style={{ left: pos.x + 'px', top: pos.y + 'px' }}
              aria-pressed={i === selected}
              onFocus={() => setSelected(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setSelected(i)
              }}
              onClick={() => setSelected(i)}
            >
              <span>{label}</span>
            </button>
          )
        })}
      </div>
      {pages>1&&<div className="filters"><button disabled={shownPage===0} onClick={()=>{setPage(shownPage-1);setSelected(0)}}>Previous</button><span aria-live="polite">{shownPage+1} / {pages}</span><button disabled={shownPage===pages-1} onClick={()=>{setPage(shownPage+1);setSelected(0)}}>Next</button></div>}
      <div className="skill-info" aria-live="polite">
        {current ? (current.category || current.desc || current.name || current.title || current) : "No skills added yet."}
        <CustomFields fields={current?.customFields}/>
      </div>
      <CustomFields fields={data.customFields}/>
    </section>
  )
}

export default memo(Skills)
