import React, { useState } from 'react';
import { 
  Wrench, 
  Layers, 
  Code2, 
  Database,
  HeartHandshake, 
  Sparkles, 
  Check, 
  Zap,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { skillsData } from '../data/portfolioData';

export default function Skills() {
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All Disciplines' },
    { id: 'tools', label: 'Design & Multimedia Tools' },
    { id: 'frontend', label: 'Frontend & Dev' },
    { id: 'backend', label: 'Backend & Databases' },
    { id: 'ux', label: 'UX & Soft Skills' },
  ];

  return (
    <section id="skills" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-950/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>Core Competencies</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Skills & <span className="gradient-text-purple">Expertise</span>
          </h2>
          <p className="text-slate-300 max-w-xl text-base">
            A balanced synergy of multimedia visual design, human-centered UI/UX principles, and robust system development.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        {/* Filter Navigation Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-glow-sm border border-purple-400/50'
                  : 'glass-card border-purple-500/20 text-slate-300 hover:text-white hover:border-purple-500/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Section 1: Design & Multimedia Tools with Animated Percentage Bars */}
          {(activeTab === 'all' || activeTab === 'tools') && (
            <div className={`${activeTab === 'tools' ? 'lg:col-span-12' : 'lg:col-span-6'} space-y-6`}>
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Design & Multimedia Tools</h3>
                      <p className="text-xs text-slate-400">Industry-standard UI/UX, 3D and 2D creation suites</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-semibold bg-purple-500/15 border border-purple-500/30 text-purple-300 rounded-full">
                    Proficient
                  </span>
                </div>

                <div className="space-y-5">
                  {skillsData.designTools.map((tool) => (
                    <div key={tool.name} className="group">
                      <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5 font-medium">
                        <span className="text-white flex items-center gap-2 group-hover:text-purple-300 transition-colors">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                          {tool.name}
                          <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">
                            ({tool.category})
                          </span>
                        </span>
                        <span className="font-mono text-purple-300 font-bold">{tool.level}%</span>
                      </div>
                      
                      {/* Animated Progress Bar */}
                      <div className="h-2.5 w-full bg-space-950/80 rounded-full overflow-hidden p-0.5 border border-purple-500/20">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-indigo-500 shadow-glow-sm transition-all duration-1000 ease-out group-hover:brightness-110"
                          style={{ width: `${tool.level}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Section 2: UX & Soft Skills */}
          {(activeTab === 'all' || activeTab === 'ux') && (
            <div className={`${activeTab === 'ux' ? 'lg:col-span-12' : 'lg:col-span-6'} space-y-6`}>
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-fuchsia-600/30 border border-fuchsia-500/40 flex items-center justify-center text-fuchsia-300">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">UX Principles & Methodologies</h3>
                      <p className="text-xs text-slate-400">User-centered prototyping and structural workflows</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-semibold bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-300 rounded-full">
                    Iterative
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {skillsData.uxSkills.map((ux) => (
                    <div
                      key={ux.title}
                      className="p-3.5 rounded-2xl bg-purple-950/20 border border-purple-500/15 hover:border-purple-400/40 hover:bg-purple-900/20 transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-5 h-5 rounded-md bg-purple-500/20 flex items-center justify-center text-purple-300">
                          <Check className="w-3 h-3 text-emerald-400" />
                        </div>
                        <h4 className="text-xs font-bold text-white group-hover:text-purple-200 transition-colors">
                          {ux.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        {ux.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Frontend & Backend Engineering */}
          {(activeTab === 'all' || activeTab === 'frontend' || activeTab === 'backend') && (
            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Frontend & Dev */}
              {(activeTab === 'all' || activeTab === 'frontend') && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                      <Code2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Frontend & Web Development</h3>
                      <p className="text-xs text-slate-400">Responsive, performant web interfaces</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {skillsData.frontendSkills.map((tech) => (
                      <span
                        key={tech}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-950/40 border border-indigo-500/25 text-indigo-200 hover:border-indigo-400 hover:text-white transition-all shadow-sm"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Backend & Databases */}
              {(activeTab === 'all' || activeTab === 'backend') && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Backend & Databases</h3>
                      <p className="text-xs text-slate-400">System architecture, APIs & data persistence</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {skillsData.backendSkills.map((tech) => (
                      <span
                        key={tech}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-950/40 border border-purple-500/25 text-purple-200 hover:border-purple-400 hover:text-white transition-all shadow-sm"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </section>
  );
}
