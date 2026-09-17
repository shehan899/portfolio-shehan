import React from 'react';
import { 
  Briefcase, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles,
  Building2
} from 'lucide-react';
import { experienceData } from '../data/portfolioData';

export default function Experience() {
  return (
    <section id="experience" className="py-24 relative z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-950/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Campus Leadership & Media Roles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Leadership & <span className="gradient-text-purple">Experience</span>
          </h2>
          <p className="text-slate-300 max-w-xl text-base">
            Active editorial leadership, student media publications, and multimedia design for university initiatives.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        {/* Vertical Timeline */}
        <div className="relative">
          {/* Central glowing vertical guide line */}
          <div className="absolute left-4 md:left-1/2 top-4 bottom-4 w-0.5 bg-gradient-to-b from-purple-500 via-fuchsia-500 to-purple-800/20 -translate-x-1/2 hidden sm:block" />
          <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gradient-to-b from-purple-500 via-fuchsia-500 to-purple-800/20 sm:hidden" />

          <div className="space-y-12">
            {experienceData.map((item, index) => {
              const isEven = index % 2 === 0;

              return (
                <div 
                  key={item.company}
                  className={`relative flex flex-col sm:flex-row items-start ${
                    isEven ? 'sm:flex-row-reverse' : ''
                  }`}
                >
                  
                  {/* Timeline Glowing Node Marker */}
                  <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-space-950 border-2 border-purple-500 shadow-glow-sm flex items-center justify-center z-20 group-hover:scale-110 transition-transform">
                    <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-purple-400 to-fuchsia-400 animate-pulse" />
                  </div>

                  {/* Empty Spacer Column for Desktop */}
                  <div className="hidden sm:block sm:w-1/2" />

                  {/* Card Container */}
                  <div className={`w-full sm:w-1/2 pl-12 sm:pl-0 ${
                    isEven ? 'sm:pr-10' : 'sm:pl-10'
                  }`}>
                    <div className="glass-card rounded-3xl p-6 sm:p-7 border border-purple-500/25 hover:border-purple-400/50 shadow-xl transition-all duration-300 hover:shadow-glow-sm group">
                      
                      {/* Role & Company Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-md bg-purple-500/20 border border-purple-500/30 text-purple-300">
                          {item.type}
                        </span>
                        
                        <div className="flex items-center gap-1.5 text-xs text-purple-300 font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{item.period}</span>
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-white group-hover:text-purple-200 transition-colors">
                        {item.role}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mb-4">
                        <span className="font-semibold text-purple-400 flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {item.company}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <MapPin className="w-3.5 h-3.5" />
                          {item.location}
                        </span>
                      </div>

                      <p className="text-sm text-slate-300/90 mb-4 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Bulleted Achievements */}
                      <div className="space-y-2.5 mb-5">
                        {item.achievements.map((ach, aIdx) => (
                          <div key={aIdx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-300 leading-normal">
                            <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                            <span>{ach}</span>
                          </div>
                        ))}
                      </div>

                      {/* Skills tags used */}
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-purple-500/15">
                        {item.skillsUsed.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 text-[10px] font-semibold rounded-lg bg-purple-950/50 border border-purple-500/20 text-purple-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
