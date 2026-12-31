import React from 'react';
import { 
  MapPin, 
  Sparkles, 
  Compass, 
  Target, 
  Cpu, 
  UserCheck
} from 'lucide-react';
import { personalInfo, aboutData } from '../data/portfolioData';

export default function About() {
  return (
    <section id="about" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/25 bg-purple-950/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>Discover My Journey</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            About <span className="gradient-text-purple">Me</span>
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Real Profile Card (Replaced placeholder with your gorgeous card & photo) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group w-full max-w-sm">
              
              {/* Glowing gradient backdrops */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 rounded-3xl blur-md opacity-40 group-hover:opacity-75 transition duration-500 group-hover:scale-[1.02]" />
              
              {/* Main Profile Card Container */}
              <div className="relative glass-card rounded-3xl p-6 overflow-hidden border border-purple-500/30 shadow-2xl bg-[#0f0720]/90 backdrop-blur-xl">
                
                {/* Top Available Badge */}
                <div className="flex justify-end mb-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-emerald-400 text-xs font-medium tracking-wide">Available</span>
                  </div>
                </div>

                {/* Main Profile Info */}
                <div className="text-center mb-6">
                  {/* Real Profile Photo Container */}
                  <div className="relative w-32 h-32 mx-auto mb-4 rounded-full p-1 bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_25px_rgba(168,85,247,0.4)]">
                    <img 
                      src="/ChatGPT Image Sep 16, 2026, 01_22_37 AM.png" 
                      alt="Shehan Kavinda - UI/UX Designer, Multimedia & Web Developer in Sri Lanka" 
                      width="128"
                      height="128"
                      loading="eager"
                      className="w-full h-full object-cover rounded-full bg-[#120822]"
                    />
                  </div>

                  {/* Name & Title */}
                  <h3 className="text-xl font-bold text-white tracking-tight mb-1">
                    {personalInfo.name}
                  </h3>
                  <p className="text-purple-300 text-xs font-medium mb-3">
                    {personalInfo.role}
                  </p>

                  {/* Location Tag */}
                  <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-950/40 border border-purple-500/20 rounded-full text-purple-200 text-xs">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    <span>{personalInfo.location}</span>
                  </div>
                </div>

                {/* Bottom Two Cards Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Card 1: BICT */}
                  <div className="p-3.5 bg-purple-950/20 border border-purple-500/20 rounded-2xl text-center hover:border-purple-500/40 transition-all">
                    <h4 className="text-white font-bold text-sm mb-0.5">BICT 2024</h4>
                    <p className="text-purple-300/80 text-[11px]">Uni of Colombo</p>
                  </div>

                  {/* Card 2: Senior Editor */}
                  <div className="p-3.5 bg-purple-950/20 border border-purple-500/20 rounded-2xl text-center hover:border-purple-500/40 transition-all">
                    <h4 className="text-white font-bold text-sm mb-0.5">Senior Editor</h4>
                    <p className="text-purple-300/80 text-[11px]">Media Societies</p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Right Column: Bio, Philosophy & Focus Areas */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Title with Glowing Accent */}
            <div className="inline-flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold uppercase tracking-wider text-purple-300">
                Design Philosophy
              </span>
            </div>
            
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-6">
              {aboutData.title}
            </h3>

            {/* Paragraphs */}
            <div className="space-y-4 text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
              <p>{aboutData.bio}</p>
              <p className="text-slate-400 text-sm sm:text-base">{aboutData.bioSecondary}</p>
            </div>

            {/* Focus Areas Tags */}
            <div className="mb-8">
              <h4 className="text-xs font-bold uppercase tracking-widest text-purple-300 mb-3.5">
                Core Focus Areas
              </h4>
              <div className="flex flex-wrap gap-2">
                {aboutData.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-950/50 border border-purple-500/25 text-purple-200 hover:border-purple-400 hover:bg-purple-900/40 hover:text-white transition-all cursor-default shadow-sm"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            {/* 3 Pillars of Craft */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {aboutData.pillars.map((pillar, idx) => (
                <div 
                  key={pillar.title}
                  className="p-4 rounded-2xl glass-card border border-purple-500/15 hover:border-purple-500/40 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300 mb-2.5">
                    {idx === 0 && <UserCheck className="w-4 h-4" />}
                    {idx === 1 && <Cpu className="w-4 h-4" />}
                    {idx === 2 && <Target className="w-4 h-4" />}
                  </div>
                  <h5 className="text-xs font-bold text-white mb-1">{pillar.title}</h5>
                  <p className="text-[11px] text-slate-400 leading-normal">{pillar.description}</p>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}