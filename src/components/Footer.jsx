import {CustomSocialLinks} from './CustomFields.jsx'
import React, { memo } from 'react';
import { ArrowUp } from 'lucide-react';
import { LinkedInIcon, GithubIcon } from './Icons';
import { usePortfolio } from '../data/portfolioContext.js'

const FOOTER_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

function Footer({ onNavigate, onOpenCV }) {
  const {personalInfo}=usePortfolio();
  return (
    <footer className="no-print relative z-10 border-t border-white/10 bg-[#01030A]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <a
              href="#hero"
              className="brand w-fit"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigate) onNavigate('hero');
              }}
            >
              <img className="signature" src="./favicon.svg?v=4" alt="" width="33" height="36" />
              {personalInfo.brandName}
            </a>
            <p className="text-xs text-[#F4F8FC]/60 max-w-sm mt-1.5 leading-relaxed">
              {personalInfo.footerSummary}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-xs text-[#F4F8FC]/70">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavigate) onNavigate(link.id);
                }}
                className="hover:text-[#8FD8FF] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenCV}
              className="hover:text-[#8FD8FF] transition-colors"
            >
              CV
            </button>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={personalInfo.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-2.5 rounded-full border border-white/15 text-[#F4F8FC]/75 hover:text-[#F4F8FC] hover:border-[#8FD8FF] transition-colors"
            >
              <LinkedInIcon className="w-4 h-4" />
            </a>
            <a
              href={personalInfo.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2.5 rounded-full border border-white/15 text-[#F4F8FC]/75 hover:text-[#F4F8FC] hover:border-[#8FD8FF] transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <CustomSocialLinks fields={personalInfo.socialLinks.customFields}/>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('hero')}
              aria-label="Return to top of orbit"
              className="p-2.5 rounded-full border border-white/15 text-[#8FD8FF] hover:text-[#F4F8FC] hover:border-[#8FD8FF] transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F4F8FC]/55">
          <div>© {new Date().getFullYear()} Built by {personalInfo.brandName}</div>
          <a href="./orbit/credits.txt" className="hover:text-white">Image & font credits</a>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
