import React from 'react';

export default function ProfileCard() {
  return (
    <div className="relative p-6 bg-[#0f0720]/80 backdrop-blur-xl border border-purple-500/30 rounded-3xl shadow-[0_0_50px_rgba(168,85,247,0.15)] max-w-sm mx-auto my-6">
      
      {/* Top Available Badge */}
      <div className="flex justify-end mb-4">
        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-emerald-400 text-xs font-medium tracking-wide">Available</span>
        </div>
      </div>

      {/* Main Profile Info Card */}
      <div className="text-center mb-6">
        {/* Real Profile Photo Container */}
        <div className="relative w-32 h-32 mx-auto mb-4 rounded-full p-1 bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_25px_rgba(168,85,247,0.4)]">
          <img 
            src="/ChatGPT Image Sep 16, 2026, 01_22_37 AM.png" 
            alt="Shehan Kavinda" 
            className="w-full h-full object-cover rounded-full bg-[#120822]"
          />
        </div>

        {/* Name & Title */}
        <h3 className="text-xl font-bold text-white tracking-tight mb-1">Shehan Kavinda</h3>
        <p className="text-purple-300 text-xs font-medium mb-3">UI/UX Designer, Multimedia & Web Developer</p>

        {/* Location Tag */}
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-purple-950/40 border border-purple-500/20 rounded-full text-purple-200 text-xs">
          <svg className="w-3.5 h-3.5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          Homagama, Sri Lanka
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
  );
}