import React, { useEffect } from 'react';
import { 
  X, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles, 
  BarChart3, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { FigmaIcon } from './Icons';

export default function ProjectModal({ project, onClose }) {
  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    
    // Prevent background scrolling while modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 overflow-y-auto backdrop-blur-md bg-space-950/80 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl glass-card bg-space-950/95 border border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()} // Prevent clicking modal content from closing
      >
        {/* Glowing top line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500" />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-xl bg-purple-950/50 border border-purple-500/30 text-slate-300 hover:text-white hover:border-purple-400 hover:bg-purple-900/50 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Category & Badge */}
        <div className="flex items-center gap-2 mb-3">
          <span className="px-3 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md bg-purple-500/20 border border-purple-500/40 text-purple-300">
            {project.category}
          </span>
          <span className="text-xs text-slate-400">• Deep Dive Case Study</span>
        </div>

        {/* Title & Subtitle */}
        <h3 id="modal-title" className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          {project.title}
        </h3>
        <p className="text-purple-300 text-sm font-medium mb-6">
          {project.subtitle}
        </p>

        {/* Highlight Metric Banner */}
        <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/25 flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-purple-300">Key Business Impact</div>
            <div className="text-sm font-semibold text-white">{project.metrics}</div>
          </div>
        </div>

        {/* Problem vs Solution Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2">
              The User Challenge / Problem
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {project.problem}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
              The UX Solution & Strategy
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {project.solution}
            </p>
          </div>
        </div>

        {/* Key Product Features */}
        <div className="mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-3">
            Core Architecture & Capabilities
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {project.features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/15 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-purple-900/30 border border-purple-500/20 text-purple-200"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-purple-500/20">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-purple-950/50 transition-colors"
          >
            Close Overview
          </button>
          
          <a
            href={project.figmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glow-btn-primary px-5 py-2.5 text-xs font-semibold flex items-center gap-2"
          >
            <FigmaIcon className="w-4 h-4" />
            <span>Open in Figma</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
