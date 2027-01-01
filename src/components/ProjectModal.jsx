import {CustomFields} from './CustomFields.jsx'
import React, { useEffect } from 'react';
import { X, Check, ArrowUpRight, BarChart3 } from 'lucide-react';
import { FigmaIcon } from './Icons';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
      className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#01030A]/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl orbital-panel rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-5 right-5 p-2 rounded-full border border-white/15 text-[#F4F8FC]/80 hover:text-[#F4F8FC] hover:border-[#8FD8FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8FD8FF]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8FD8FF] mb-2">
          {project.category} · Deep Dive Case Study
        </div>

        <h3
          id="case-study-title"
          className="text-2xl sm:text-3xl font-bold text-[#F4F8FC] pr-10 mb-1.5"
        >
          {project.title}
        </h3>
        <p className="text-sm text-[#8FD8FF]/85 mb-6">{project.subtitle}</p>

        {project.gallery?.filter(Boolean).length>0&&<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">{project.gallery.filter(Boolean).map((src,i)=><img src={src} key={i} alt={project.title+" screenshot "+(i+1)} loading="lazy" className="w-full rounded-lg" />)}</div>}
        {/* Key Business Impact */}
        <div className="rounded-2xl bg-[#4DA8FF]/10 border border-[#8FD8FF]/25 p-4 flex items-start gap-3 mb-6">
          <BarChart3 className="w-5 h-5 text-[#FFB547] shrink-0 mt-0.5" />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8FD8FF]">
              Key Business Impact
            </div>
            <div className="text-sm font-medium text-[#F4F8FC] mt-0.5">{project.metrics}</div>
          </div>
        </div>

        {/* Problem vs Solution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFB547] mb-2">
              The User Challenge / Problem
            </h4>
            <p className="text-sm text-[#F4F8FC]/80 leading-relaxed">{project.problem}</p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8FD8FF] mb-2">
              The UX Solution & Strategy
            </h4>
            <p className="text-sm text-[#F4F8FC]/80 leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* Core Architecture & Capabilities */}
        <div className="mb-6">
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8FD8FF] mb-3">
            Core Architecture & Capabilities
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {project.features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 text-xs sm:text-sm text-[#F4F8FC]/80"
              >
                <Check className="w-4 h-4 text-[#8FD8FF] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-7">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-xs bg-white/[0.04] border border-white/10 text-[#F4F8FC]/85"
            >
              {tag}
            </span>
          ))}
        </div>

        <CustomFields fields={project.customFields}/>
        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="orbital-btn-secondary py-2.5 px-5 text-xs"
          >
            Close Overview
          </button>

          {project.figmaUrl && project.figmaUrl !== '#' && (
            <a
              href={project.figmaUrl}
              target="_blank" rel="noopener noreferrer"
              className="orbital-btn-primary py-2.5 px-5 text-xs"
            >
              <FigmaIcon className="w-3.5 h-3.5" />
              <span>Open in Figma</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
