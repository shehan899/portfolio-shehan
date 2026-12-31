import React, { useState } from 'react';
import { 
  FolderGit2, 
  ArrowUpRight, 
  ExternalLink, 
  Sparkles, 
  Eye, 
  Layers, 
  Activity, 
  Cpu, 
  Smartphone, 
  Workflow,
  CheckCircle2,
  Calendar,
  QrCode,
  ShoppingCart,
  Timer,
  Sprout
} from 'lucide-react';
import { FigmaIcon } from './Icons';
import { projectsData } from '../data/portfolioData';
import ProjectModal from './ProjectModal';

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const categories = ['All', 'Web Apps', 'System Dev'];

  const filteredProjects = filter === 'All' 
    ? projectsData 
    : projectsData.filter(p => p.category === filter);

  // Render visual mockups inside the card preview
  const renderVisualMockup = (projectId) => {
    switch (projectId) {
      case 'agripulse-app':
        return (
          <div className="w-full h-full relative overflow-hidden bg-space-950 flex items-center justify-center group">
            <img 
              src="/agripulse.png" 
              alt="AgriPulse Smart Agriculture App by Shehan Kavinda" 
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        );

      case 'uniflow-system':
        return (
          <div className="w-full h-full relative overflow-hidden bg-space-950 flex items-center justify-center group">
            <img 
              src="/uniflow.jpeg" 
              alt="UniFlow Student Management System by Shehan Kavinda" 
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        );

      case 'odos-pos-system':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between font-mono text-[10px]">
            <div className="flex items-center justify-between pb-1 border-b border-purple-500/20">
              <span className="text-purple-300 font-bold flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-fuchsia-400" />
                ODOS Supermarket POS
              </span>
              <span className="text-[9px] text-emerald-400">Barcode Ready</span>
            </div>
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-950 to-indigo-950 border border-purple-500/30 my-auto">
              <div className="flex justify-between text-[9px] text-slate-400 mb-1">
                <span>Active Cart: 6 Items</span>
                <span>Tax Included</span>
              </div>
              <div className="text-base font-bold text-white tracking-wide">
                Rs. 4,850.00
              </div>
              <div className="flex justify-between text-[9px] text-purple-300 mt-1">
                <span>Payment: Cash / Card</span>
                <span className="text-emerald-400">Sub-sec Sync</span>
              </div>
            </div>
            <div className="flex justify-between text-[9px] text-slate-400">
              <span>Smooth Motion UI</span>
              <span className="text-purple-300">Auto Inventory Log</span>
            </div>
          </div>
        );

      case 'odos-study-app':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between font-mono text-[10px]">
            <div className="flex items-center justify-between pb-1 border-b border-purple-500/20">
              <span className="text-fuchsia-300 font-bold flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-fuchsia-400" />
                ODOS Study Performance
              </span>
              <span className="text-[9px] text-amber-300">A/L Focus Mode</span>
            </div>
            <div className="grid grid-cols-2 gap-2 py-2">
              <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-center">
                <div className="text-sm font-bold text-white">45:00</div>
                <div className="text-[8px] text-purple-300">Deep Work Timer</div>
              </div>
              <div className="p-2 rounded-xl bg-fuchsia-950/60 border border-fuchsia-500/30 text-center shadow-glow-fuchsia">
                <div className="text-sm font-bold text-fuchsia-300">Shuffled</div>
                <div className="text-[8px] text-slate-300">Topic Interleaving</div>
              </div>
            </div>
            <div className="flex justify-between text-[9px] text-emerald-400 pt-1 border-t border-purple-500/10">
              <span>Cognitive Fatigue: Low</span>
              <span className="text-white">+35% Retention</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full h-full p-4 flex flex-col items-center justify-center text-center">
            <Cpu className="w-8 h-8 text-purple-400 mb-2 opacity-80" />
            <div className="text-xs font-bold text-white">{projectId}</div>
            <div className="text-[10px] text-purple-300">Interactive System Visual</div>
          </div>
        );
    }
  };

  return (
    <section id="projects" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-950/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Featured Case Studies & Systems</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Projects & <span className="gradient-text-purple">Case Studies</span>
          </h2>
          <p className="text-slate-300 max-w-2xl text-base">
            Practical applications spanning smart agriculture, campus management platforms, supermarket POS, and study performance timers.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                filter === cat
                  ? 'bg-purple-600 text-white shadow-glow-sm border border-purple-400/50'
                  : 'glass-card border-purple-500/20 text-slate-300 hover:text-white hover:border-purple-500/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="glass-card rounded-3xl overflow-hidden border border-purple-500/20 hover:border-purple-500/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow-sm flex flex-col group"
            >
              {/* Interactive Visual Canvas Container */}
              <div 
                onClick={() => setSelectedProject(project)}
                className="relative h-48 sm:h-52 bg-gradient-to-tr from-space-950 via-purple-950/60 to-space-900 border-b border-purple-500/20 cursor-pointer overflow-hidden group-hover:brightness-105 transition-all"
              >
                {/* Background Grid Pattern */}
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(168, 85, 247, 0.4) 1px, transparent 0)`,
                    backgroundSize: '16px 16px',
                  }}
                />

                {/* Render Custom Mockup */}
                <div className="relative z-10 h-full">
                  {renderVisualMockup(project.id)}
                </div>

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-purple-950/60 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-semibold text-xs z-20">
                  <Eye className="w-4 h-4 text-purple-300" />
                  <span>Inspect Case Study</span>
                </div>

                {/* Category Pill */}
                <div className="absolute top-3 left-3 z-20">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-space-950/80 border border-purple-500/30 text-purple-300 backdrop-blur-md">
                    {project.category}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 
                    onClick={() => setSelectedProject(project)}
                    className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors cursor-pointer mb-1.5 flex items-center justify-between"
                  >
                    <span>{project.title}</span>
                    <ArrowUpRight className="w-4 h-4 text-purple-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </h3>

                  <p className="text-xs text-purple-400 font-medium mb-3">
                    {project.subtitle}
                  </p>

                  <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 mb-4 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div>
                  {/* Tech Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-purple-950/40 border border-purple-500/20 text-purple-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-purple-500/15">
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold text-purple-300 hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Deep Dive Case Study</span>
                    </button>

                    <button
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold text-slate-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
                    >
                      <span>Explore Overview</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Case Study Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
}