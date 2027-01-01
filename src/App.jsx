import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import {usePublishedSeasons} from './services/seasonSettings.js'
import {useActiveSeason} from './seasons/useActiveSeason.js'
import {EffectCanvas,SeasonGreeting} from './seasons/SeasonEffects.jsx'
import CosmicSignal from './components/CosmicSignal'
import Environment from './scene/Horizon'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import EducationAchievements from './components/EducationAchievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { cancelActiveNavigation, navigateToSection } from './utils/navigation'

const ProjectModal = lazy(() => import('./components/ProjectModal'))
const CVModal = lazy(() => import('./components/CVModal'))

function isBackForwardNavigation() {
  const nav = performance.getEntriesByType?.('navigation')?.[0]
  return nav?.type === 'back_forward'
}

export default function App() {
  const season=useActiveSeason(usePublishedSeasons())
  const [pauseEffects,setPauseEffects]=useState(false)
  const [project, setProject] = useState(null)
  const [cv, setCV] = useState(false)
  const [intro, setIntro] = useState(
    () => !isBackForwardNavigation() && !matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }

    const controller = new AbortController()
    const cancel = () => controller.abort()
    let rafId = 0

    if (!isBackForwardNavigation()) {
      if (location.hash) {
        history.replaceState(null, '', location.pathname + location.search)
      }
      const resetTop = () => {
        if (controller.signal.aborted) return
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        document.documentElement.scrollTop = 0
      }
      resetTop()
      rafId = requestAnimationFrame(resetTop)

      for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
        window.addEventListener(event, cancel, { signal: controller.signal, passive: true })
      }
      document.fonts.ready.then(() => {
        resetTop()
        cancel()
      })
    }

    const onPopState = () => {
      const target = location.hash.slice(1) || 'hero'
      navigateToSection(target, { updateHash: false })
    }
    window.addEventListener('popstate', onPopState)

    const timer = setTimeout(() => setIntro(false), 2400)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      cancel()
      cancelActiveNavigation()
      window.removeEventListener('popstate', onPopState)
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!project && !cv) return
    const trigger = document.activeElement
    const focusTimer = requestAnimationFrame(() => {
      document.querySelector('[role="dialog"] button')?.focus()
    })
    return () => {
      cancelAnimationFrame(focusTimer)
      trigger?.focus({ preventScroll: true })
    }
  }, [project, cv])

  const openCV = useCallback(() => setCV(true), [])
  const closeCV = useCallback(() => setCV(false), [])
  const closeProject = useCallback(() => setProject(null), [])
  const handleNavigate = useCallback((id) => {
    navigateToSection(id)
  }, [])

  return (
    <>
      <div className={'site no-print' + (intro ? ' entering' : '') + (season ? ' season-active' : '')} inert={!!project || cv}>
        <Environment />
        <Navbar />
        <main>
          <Hero onOpenCV={openCV} seasonalGreeting={<SeasonGreeting season={season} paused={pauseEffects} onToggle={()=>setPauseEffects(v=>!v)}/>}/>
          <About />
          <Skills />
          <Experience />
          <Projects onOpenProject={setProject} />
          <EducationAchievements />
          <Contact />
        </main>
        <Footer onNavigate={handleNavigate} onOpenCV={openCV} />
        <EffectCanvas season={season} fixed paused={pauseEffects||intro||!!project||cv}/>
        <CosmicSignal suspended={intro||!!project||cv} />
        {intro && (
          <button type="button" className="skip" onClick={() => setIntro(false)}>
            Skip intro
          </button>
        )}
      </div>
      <Suspense fallback={null}>
        {project && <ProjectModal project={project} onClose={closeProject} />}
        {cv && <CVModal open={cv} onClose={closeCV} />}
      </Suspense>
    </>
  )
}
