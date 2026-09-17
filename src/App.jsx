import React, { useState, useEffect } from 'react';
import ParticleNetwork3D from './components/ParticleNetwork3D';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import EducationAchievements from './components/EducationAchievements';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    // Check saved theme or default to true (dark mode)
    const saved = localStorage.getItem('portfolio-theme');
    if (saved !== null) {
      return saved === 'dark';
    }
    return true;
  });

  // Sync theme with html root class and localStorage
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
      body.classList.add('dark');
      body.classList.remove('light');
      localStorage.setItem('portfolio-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      body.classList.remove('dark');
      body.classList.add('light');
      localStorage.setItem('portfolio-theme', 'light');
    }
  }, [isDark]);

  return (
    <div className={`relative min-h-screen selection:bg-purple-500/30 selection:text-purple-200 transition-colors duration-500 ${
      isDark 
        ? 'bg-space-950 text-slate-100' 
        : 'bg-slate-50 text-slate-900'
    }`}>
      {/* 3D Interactive Constellation & Particle Background */}
      <ParticleNetwork3D isDark={isDark} />

      {/* Atmospheric Ambient Glow Gradients */}
      <div 
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-700 ${
          isDark ? 'opacity-100' : 'opacity-30'
        }`}
      >
        <div className="absolute top-0 left-1/4 w-[700px] h-[700px] bg-purple-900/10 rounded-full blur-[160px]" />
        <div className="absolute top-1/2 right-10 w-[600px] h-[600px] bg-fuchsia-900/10 rounded-full blur-[180px]" />
        <div className="absolute bottom-10 left-1/3 w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[190px]" />
      </div>

      {/* Navigation Bar */}
      <Navbar isDark={isDark} setIsDark={setIsDark} />

      {/* Main Page Sections */}
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <EducationAchievements />
        <Contact />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}