import { memo, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const links = ['About', 'Skills', 'Experience', 'Projects', 'Education', 'Contact']

function Navbar() {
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
      const id =
        y + innerHeight >= end - 3
          ? 'contact'
          : positions.findLast((s) => s.top < y + innerHeight * 0.36)?.id || 'hero'
      if (current !== id) {
        current = id
        setActive(id)
      }
      const nextSolid = y > 12
      if (solid !== nextSolid) {
        solid = nextSolid
        setScrolled(nextSolid)
      }
    }

    function onScroll() {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(measure)
    for (const el of [...sections, document.body]) observer.observe(el)
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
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
        <a className="brand" href="#hero" onClick={() => setOpen(false)}>
          <img className="signature" src="./favicon.svg?v=4" alt="" width="33" height="36" />
          Shehan Kavinda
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
          {links.map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              aria-current={active === label.toLowerCase() ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
              {label === 'Contact' && <ArrowUpRight size={16} />}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default memo(Navbar)
