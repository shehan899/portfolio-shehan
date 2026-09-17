import React from 'react';
import { 
  GraduationCap, 
  Award, 
  CheckCircle, 
  Sparkles, 
  Trophy, 
  FileCheck,
  TrendingUp,
  Star
} from 'lucide-react';
import { educationAndCertifications } from '../data/portfolioData';

export default function EducationAchievements() {
  const { education, certifications, achievements, stats } = educationAndCertifications;

  return (
    <section id="education" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-950/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Trophy className="w-3.5 h-3.5" />
            <span>Credentials & Impact</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Education & <span className="gradient-text-purple">Achievements</span>
          </h2>
          <p className="text-slate-300 max-w-xl text-base">
            Undergraduate coursework in Information & Communication Technology at University of Colombo, verified technical certifications, and campus artistic recognition.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        {/* Stats Counters Highlight Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              className="glass-card rounded-2xl p-6 text-center border border-purple-500/25 hover:border-purple-400/50 hover:shadow-glow-sm transition-all group"
            >
              <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white group-hover:text-purple-300 transition-colors flex items-center justify-center gap-1 mb-1">
                <span>{stat.value}</span>
                {stat.suffix && <span className="text-xs text-purple-400 uppercase font-mono">{stat.suffix}</span>}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-300">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* 2-Column Grid: Education/Certifications on Left, Achievements on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Education & Certifications */}
          <div className="lg:col-span-6 space-y-8">
            
            {/* Education Box */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Formal Education</h3>
                  <p className="text-xs text-slate-400">Foundation in engineering & UX design</p>
                </div>
              </div>

              <div className="space-y-4">
                {education.map((edu, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/15">
                    <div className="flex items-center justify-between text-xs text-purple-300 font-semibold mb-1">
                      <span>{edu.institution}</span>
                      <span className="px-2 py-0.5 rounded bg-purple-500/20 text-[10px]">{edu.period}</span>
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-white mb-2">
                      {edu.degree}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {edu.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications Box */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-fuchsia-600/30 border border-fuchsia-500/40 flex items-center justify-center text-fuchsia-300">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Verified Certifications</h3>
                  <p className="text-xs text-slate-400">Continuous skill mastery</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {certifications.map((cert, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 rounded-xl bg-purple-950/25 border border-purple-500/15 hover:border-purple-400/40 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-semibold uppercase text-purple-400">{cert.issuer}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{cert.year}</span>
                      </div>
                      <h5 className="text-xs font-bold text-white mb-2 leading-tight">
                        {cert.title}
                      </h5>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                      <CheckCircle className="w-3 h-3" />
                      <span>{cert.badge}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Achievements & Awards */}
          <div id="achievements" className="lg:col-span-6">
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-purple-500/25">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Honors & Industry Recognition</h3>
                  <p className="text-xs text-slate-400">Milestones of design distinction</p>
                </div>
              </div>

              <div className="space-y-4">
                {achievements.map((ach, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-2xl bg-purple-950/25 border border-purple-500/15 hover:border-purple-400/40 transition-all flex items-start gap-4 group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0 mt-0.5 group-hover:scale-105 group-hover:text-amber-300 transition-all">
                      <Star className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-0.5">
                        {ach.organization}
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-purple-200 transition-colors mb-1">
                        {ach.title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
