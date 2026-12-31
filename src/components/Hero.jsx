import { memo, useEffect, useRef } from 'react'
import { trackHubble } from '../scene/trackHubble'
import { ArrowUpRight, Download, ArrowDown } from 'lucide-react'
import { personalInfo as info, educationAndCertifications } from '../data/portfolioData'
import { handleSectionLinkClick } from '../utils/navigation'

function Hero({ onOpenCV }) {
  const section = useRef(null)
  const telescope = useRef(null)

  useEffect(() => {
    const cleanupHubble = trackHubble(telescope.current)
    const node = section.current
    if (!node || typeof IntersectionObserver === 'undefined') return cleanupHubble
    const io = new IntersectionObserver(
      ([entry]) => {
        node.classList.toggle('hero-offscreen', !entry.isIntersecting)
      },
      { threshold: 0 }
    )
    io.observe(node)
    return () => {
      io.disconnect()
      cleanupHubble?.()
    }
  }, [])

  return (
    <section id="hero" ref={section}>
      <div className="meteor" aria-hidden="true" />
      <div className="horizon" aria-hidden="true" />
      <img
        width="1560"
        height="1036"
        ref={telescope}
        className="scope"
        src="./orbit/hubble.webp"
        srcSet="./orbit/hubble-900.webp 900w, ./orbit/hubble.webp 1560w"
        sizes="(max-width:700px) 74vw, (max-width:1100px) 44vw, min(48vw,79svh,820px)"
        decoding="async"
        alt="Hubble Space Telescope in orbit, photographed by NASA"
        fetchPriority="high"
      />
      <div className="wrap hero-copy">
        <div className="availability">{info.availability}</div>
        <h1>
          Shehan
          <br />
          Kavinda
        </h1>
        <h2>{info.role}</h2>
        <p>
          BICT undergraduate at the University of Colombo. I blend design and development to build
          intuitive, scalable applications.
        </p>
        <div className="actions">
          <a
            href="#projects"
            className="primary"
            onClick={(e) => handleSectionLinkClick(e, 'projects')}
          >
            View Projects <ArrowUpRight size={18} />
          </a>
          <button type="button" onClick={onOpenCV}>
            Download CV <Download size={16} />
          </button>
          <a
            className="touch"
            href="#contact"
            onClick={(e) => handleSectionLinkClick(e, 'contact')}
          >
            Get in touch <ArrowUpRight size={16} />
          </a>
        </div>
        <dl>
          {educationAndCertifications.stats.slice(0, 3).map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <a
        className="scroll"
        href="#about"
        aria-label="Scroll to About"
        onClick={(e) => handleSectionLinkClick(e, 'about')}
      >
        <ArrowDown size={19} />
      </a>
    </section>
  )
}

export default memo(Hero)
