import {CustomFields,CustomSocialLinks} from './CustomFields.jsx'
import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { usePortfolio } from '../data/portfolioContext.js'

export default function CVModal({ open, onClose }) {
  const {personalInfo,aboutData,skillsData,experienceData,projectsData,educationAndCertifications}=usePortfolio();
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-sheet-title"
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-[#01030A]/85 backdrop-blur-md overflow-y-auto p-4 sm:p-8 print:p-0 print:bg-white print:static"
    >
      {/* Top toolbar (hidden in print) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="no-print max-w-4xl mx-auto mb-4 flex items-center justify-between gap-3"
      >
        <div className="text-xs uppercase tracking-[0.18em] text-[#8FD8FF]">
          Printable Curriculum Vitae
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="orbital-btn-primary py-2 px-4 text-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV view"
            className="p-2 rounded-full border border-white/20 text-[#F4F8FC] hover:border-[#8FD8FF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* A4 White Resume Sheet */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="print-cv-sheet max-w-4xl mx-auto rounded-2xl bg-white text-slate-900 p-7 sm:p-10 shadow-2xl"
      >
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 id="cv-sheet-title" className="text-3xl font-bold tracking-tight text-slate-950">
              {personalInfo.name}
            </h1>
            <p className="text-sm font-medium text-sky-700 mt-1">{personalInfo.role}</p>
            {personalInfo.cvUrl&&<a href={personalInfo.cvUrl} target="_blank" rel="noopener noreferrer" className="no-print text-sky-700 underline">Download uploaded CV PDF</a>}
            <p className="text-xs text-slate-600 mt-1">{personalInfo.location}</p>
          </div>
          <div className="text-xs text-slate-700 space-y-1 sm:text-right">
            <div>{personalInfo.email}</div>
            <div>{personalInfo.phone}</div>
            <div>shehankavinda.com</div>
            <div className="flex flex-wrap gap-2 justify-end">{[['LinkedIn',personalInfo.socialLinks.linkedin],['GitHub',personalInfo.socialLinks.github]].filter(([,url])=>url&&url!=='#').map(([label,url])=><a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}<CustomSocialLinks fields={personalInfo.socialLinks.customFields}/></div>
          </div>
        </header>

        {/* Summary */}
        <section className="py-5 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
            Profile Summary
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{aboutData.bio}</p><CustomFields fields={personalInfo.customFields}/><CustomFields fields={aboutData.customFields}/><CustomFields fields={personalInfo.currentEmployment.customFields}/>
        </section>

        {/* Education */}
        <section className="py-5 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-3">
            Education
          </h2>
          {educationAndCertifications.education.map((edu) => (
            <div key={edu.degree}>
              <div className="flex flex-wrap justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{edu.degree}</h3>
                <span className="text-xs font-medium text-slate-600">{edu.period}</span>
              </div>
              <div className="text-xs font-medium text-sky-700 mb-1">{edu.institution}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{edu.details}</p><CustomFields fields={edu.customFields}/>
            </div>
          ))}
        </section>

        {/* Experience & Leadership */}
        <section className="py-5 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-3">
            Professional Experience &amp; Leadership
          </h2>
          <div className="space-y-4">
            {experienceData.map((exp) => (
              <div key={`${exp.role}-${exp.company}`}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {exp.role} — <span className="font-semibold text-sky-700">{exp.company}</span>
                  </h3>
                  <span className="text-xs font-medium text-slate-600">
                    {exp.period || exp.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mb-1.5">
                  {[exp.type, exp.industry || exp.location].filter(Boolean).join(' · ')}
                </div>
                {exp.achievements?.length > 0 ? (
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                    {exp.achievements.map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-700 leading-relaxed">{exp.description}</p>
                )}
                <CustomFields fields={exp.customFields}/>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Projects */}
        <section className="py-5 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-3">
            Selected Projects
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projectsData.map((proj) => (
              <div key={proj.id} className="rounded-lg border border-slate-200 p-3">
                <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                <p className="text-[11px] text-sky-700 mb-1">{proj.subtitle}</p>
                <p className="text-[11px] text-slate-600 leading-relaxed mb-1.5">
                  {proj.description}
                </p>
                <p className="text-[11px] font-medium text-slate-800">{proj.metrics}</p><CustomFields fields={proj.customFields}/>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="py-5 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-3">
            Skills & Tools
          </h2>
          <div className="space-y-2 text-xs text-slate-700">
            <div>
              <strong className="text-slate-900">Design & Multimedia: </strong>
              {skillsData.designTools.map((t) => `${t.name} (${t.level}%)`).join(', ')}
            </div>
            <div>
              <strong className="text-slate-900">Frontend & Web: </strong>
              {skillsData.frontendSkills.join(', ')}
            </div>
            <div>
              <strong className="text-slate-900">Backend & Databases: </strong>
              {skillsData.backendSkills.join(', ')}
            </div>
            <div>
              <strong className="text-slate-900">UX & Soft Skills: </strong>
              {skillsData.softSkills.join(', ')}
            </div>
          </div>
          <CustomFields fields={skillsData.customFields}/>
        </section>

        {/* Certifications & Achievements */}
        <section className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
              Certifications
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {educationAndCertifications.certifications.map((c) => (
                <li key={c.title}>
                  <strong className="text-slate-900">{c.title}</strong> — {c.issuer} ({c.year})<CustomFields fields={c.customFields}/>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
              Honors & Achievements
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {educationAndCertifications.achievements.map((a) => (
                <li key={a.title}>
                  <strong className="text-slate-900">{a.title}</strong> ({a.organization})<CustomFields fields={a.customFields}/>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <CustomFields fields={educationAndCertifications.customFields}/>
      </div>
    </div>
  );
}
