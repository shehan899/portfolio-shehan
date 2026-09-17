import React from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Layers, 
  MousePointer2, 
  CheckCircle2, 
  Flame
} from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

export default function Hero() {
  return (
    <section 
      id="hero" 
      className="relative min-h-screen pt-28 pb-16 md:pt-36 md:pb-24 flex items-center justify-center overflow-hidden"
    >
      {/* Ambient background glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-purple-600/15 rounded-full blur-[130px] pointer-events-none -z-10 animate-pulse-glow" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-fuchsia-600/15 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-indigo-600/15 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Hero Content */}
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            
            {/* Floating Role Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-950/40 backdrop-blur-md mb-6 shadow-glow-sm hover:border-purple-400 transition-colors cursor-default">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500"></span>
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-200">
                {personalInfo.role}
              </span>
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            </div>

            {/* Glowing Gradient Heading with Name */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-4">
              <span className="text-slate-100">Hi, I'm </span>
              <span className="gradient-text-purple drop-shadow-sm font-black">
                {personalInfo.name}
              </span>
            </h1>

            {/* Subtitle & Tagline */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-purple-200/95 mb-4 tracking-tight leading-snug">
              {personalInfo.tagline}
            </h2>
            
            <p className="text-base sm:text-lg text-slate-300/85 max-w-2xl mb-8 leading-relaxed">
              {personalInfo.subTagline}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto mb-10">
              <a
                href="#projects"
                className="glow-btn-primary px-7 py-3.5 text-sm sm:text-base font-semibold group flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <span>View My Work</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-200" />
              </a>

              <a
                href="#contact"
                className="glow-btn-secondary px-6 py-3.5 text-sm sm:text-base font-semibold flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <span>Get In Touch</span>
              </a>

              <a
                href="#about"
                className="px-4 py-3.5 text-sm font-medium text-purple-300/90 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Explore Bio</span>
                <span className="text-xs text-purple-400">↓</span>
              </a>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 border-t border-purple-500/20 w-full max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-1">
                  <span>{personalInfo.coreProjects}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Core App Projects</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-1">
                  <span>{personalInfo.academicTasks}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Academic Tasks</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-1">
                  <span>{personalInfo.startYear}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">University Start Year</div>
              </div>
            </div>

          </div>

          {/* Right Column: Original 3D Animated UI Mockup Showcase */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            
            {/* Center Master Card */}
            <div className="w-full max-w-md glass-card rounded-3xl p-6 relative border border-purple-500/30 shadow-2xl overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

              <div className="flex items-center justify-between pb-4 border-b border-purple-500/20 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-[11px] font-mono text-slate-400 ml-2">AgriPulse_UI_v2.fig</span>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase bg-purple-500/20 text-purple-300 rounded-md border border-purple-500/30">
                  Live Sync
                </span>
              </div>

              <div className="bg-space-950/70 rounded-2xl p-4 border border-purple-500/15 mb-4 relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      ❖
                    </div>
                    <span className="text-xs font-semibold text-slate-200">Interactive Web UI</span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-mono">React & Tailwind</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-950/50 border border-purple-500/20">
                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                    <div className="h-2 w-28 bg-purple-400/40 rounded" />
                    <div className="ml-auto h-2 w-10 bg-emerald-400/50 rounded" />
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-950/30 border border-purple-500/10">
                    <div className="w-2 h-2 rounded-full bg-fuchsia-400" />
                    <div className="h-2 w-36 bg-fuchsia-400/40 rounded" />
                    <div className="ml-auto h-2 w-8 bg-purple-400/40 rounded" />
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-950/20 border border-purple-500/10">
                    <div className="w-2 h-2 rounded-full bg-indigo-400" />
                    <div className="h-2 w-20 bg-indigo-400/40 rounded" />
                    <div className="ml-auto h-2 w-12 bg-indigo-400/40 rounded" />
                  </div>
                </div>

                <div className="absolute right-8 bottom-3 flex items-center gap-1 pointer-events-none animate-pulse">
                  <MousePointer2 className="w-4 h-4 text-purple-400 fill-purple-400 rotate-[-45deg]" />
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-purple-600 text-white font-mono shadow-sm">
                    {personalInfo.shortName}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>BICT Colombo (2024)</span>
                </span>
                <span className="font-mono text-purple-300">Clean Code</span>
              </div>
            </div>

            {/* Floating Satellite Card 1 */}
            <div className="absolute -top-6 -left-6 sm:-left-8 glass-card p-3.5 rounded-2xl border border-purple-500/30 shadow-glow-sm animate-float hidden sm:flex items-center gap-3 backdrop-blur-xl">
              <div className="w-9 h-9 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">UI/UX & Multimedia</div>
                <div className="text-[10px] text-purple-300">Figma, Adobe & Maya</div>
              </div>
            </div>

            {/* Floating Satellite Card 2 */}
            <div className="absolute -bottom-6 -right-4 sm:-right-6 glass-card p-3.5 rounded-2xl border border-fuchsia-500/30 shadow-glow-fuchsia animate-float-delayed flex items-center gap-3 backdrop-blur-xl">
              <div className="w-9 h-9 rounded-xl bg-fuchsia-600/30 border border-fuchsia-500/40 flex items-center justify-center text-fuchsia-300">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">System Development</div>
                <div className="text-[10px] text-fuchsia-300">React, Python & SQL</div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}