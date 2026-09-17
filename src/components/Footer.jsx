import React from 'react';
import { 
  ArrowUp, 
  Heart, 
  Sparkles 
} from 'lucide-react';
import { LinkedInIcon, GithubIcon } from './Icons';
import { personalInfo } from '../data/portfolioData';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Projects', href: '#projects' },
    { name: 'Education', href: '#education' },
    { name: 'Achievements', href: '#achievements' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <footer className="relative z-10 border-t border-purple-500/20 bg-space-950/80 backdrop-blur-xl">
      {/* Top glowing line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Brand & Tagline */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <a href="#hero" className="flex items-center gap-2.5 mb-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-fuchsia-600 flex items-center justify-center shadow-glow-sm group-hover:scale-105 transition-transform">
                <span className="font-bold text-white text-sm">S</span>
              </div>
              <span className="font-extrabold text-white text-lg tracking-tight">
                {personalInfo.name}
              </span>
            </a>
            <p className="text-xs text-slate-400 max-w-sm">
              Crafting intuitive digital experiences, multimedia assets, and clean code as a BICT undergraduate at the University of Colombo.
            </p>
          </div>

          {/* Nav Quick Links */}
          <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-400">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="hover:text-purple-300 transition-colors"
              >
                {item.name}
              </a>
            ))}
          </div>

          {/* Socials & Back to Top */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <a
                href={personalInfo.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-xl glass-card border border-purple-500/25 flex items-center justify-center text-slate-400 hover:text-white hover:border-purple-400 hover:bg-purple-600/20 transition-all"
              >
                <LinkedInIcon className="w-4 h-4" />
              </a>
              <a
                href={personalInfo.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-xl glass-card border border-purple-500/25 flex items-center justify-center text-slate-400 hover:text-white hover:border-purple-400 hover:bg-purple-600/20 transition-all"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            </div>

            {/* Back to Top Button */}
            <button
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-300 hover:text-white hover:bg-purple-900/50 hover:border-purple-400 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-sm group"
            >
              <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

        </div>

        {/* Bottom credits */}
        <div className="mt-8 pt-6 border-t border-purple-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © 2026 Built with <Heart className="w-3 h-3 text-rose-400 fill-rose-400 inline mx-0.5" /> by Shehan Kavinda
          </div>
          <div className="flex items-center gap-1.5 text-purple-300/80">
            <span>Faculty of Technology, University of Colombo</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
