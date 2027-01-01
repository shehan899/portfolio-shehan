import { memo, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X, Zap } from 'lucide-react'
import {usePortfolio} from '../data/portfolioContext.js'
import {
  getLockedNavigationTarget,
  handleSectionLinkClick,
  subscribeNavigationActive,
} from '../utils/navigation'

const links = ['About', 'Skills', 'Experience', 'Projects', 'Education', 'Contact']

function Navbar() {
  const {personalInfo}=usePortfolio()
  const [active, setActive] = useState('hero')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)

  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section')]
    let positions = []
    let end = 0
    let current = 'hero'
    let solid = false
    let rafId = 0

    function measure() {
      positions = sections.map((section) => ({
        id: section.id,
        top: section.getBoundingClientRect().top + scrollY,
      }))
      end = document.documentElement.scrollHeight
      update()
    }

    function update() {
      rafId = 0
      const y = scrollY
      const nextSolid = y > 12
      if (solid !== nextSolid) {
        solid = nextSolid
        setScrolled(nextSolid)
      }

      const locked = getLockedNavigationTarget()
      if (locked) {
        if (current !== locked) {
          current = locked
          setActive(locked)
        }
        return
      }

      const headerH = document.querySelector('.site > header')?.getBoundingClientRect().height || 80
      const probe = y + headerH + Math.min(140, innerHeight * 0.22)
      const id =
        y < 40
          ? 'hero'
          : y + innerHeight >= end - 4
            ? 'contact'
            : positions.findLast((s) => s.top <= probe)?.id || 'hero'

      if (current !== id) {
        current = id
        setActive(id)
      }
    }

    function onScroll() {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    const unsubscribeNav = subscribeNavigationActive((id) => {
      current = id
      setActive(id)
    })

    const observer = new ResizeObserver(measure)
    for (const el of [...sections, document.body]) observer.observe(el)
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      unsubscribeNav()
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    function escape(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', escape)
    return () => {
      document.documentElement.classList.remove('menu-open')
      window.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header
      className={scrolled || open ? 'solid' : ''}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap bar">
        <a
          className="brand"
          href="#hero"
          onClick={(e) => handleSectionLinkClick(e, 'hero', () => setOpen(false))}
        >
          <img className="signature" src="./favicon.svg?v=4" alt="" width="33" height="36" />
          {personalInfo.brandName}
        </a>
        <button
          type="button"
          className="toggle"
          ref={toggle}
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="links" className={open ? 'open' : ''} aria-label="Primary">
          <a className="quick-portfolio-link" href={'./quick/'+(new URLSearchParams(location.search).get('adminPreview')==='1'?'?adminPreview=1':'')}><Zap size={15} aria-hidden="true"/> Quick Portfolio</a>
          {links.map((label) => {
            const id = label.toLowerCase()
            return (
              <a
                key={label}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
                onClick={(e) => handleSectionLinkClick(e, id, () => setOpen(false))}
              >
                {label}
                {label === 'Contact' && <ArrowUpRight size={16} />}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default memo(Navbar)
