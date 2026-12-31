import React from 'react';

/**
 * Short, realistic 4.5s cinematic orbital intro (no loading counters, no bright flashes).
 * 0-1s: distant starfield -> 1-2.5s: Earth's atmospheric horizon -> 2.5-3.5s: satellite glides in -> 3.5-4.5s: hero reveals.
 */
export default function CinematicIntro({ active, phase, onSkip }) {
  if (!active) return null;

  // Smooth veil opacity that opens from dark starfield into Earth's horizon
  const veilOpacity = phase < 0.22 ? 0.82 : phase < 0.56 ? 0.35 : 0;

  return (
    <div
      aria-label="Orbital introduction"
      className="no-print fixed inset-0 z-[60] pointer-events-none transition-opacity duration-700"
    >
      {/* Gentle lower-horizon curtain lifting during 0-2.5s */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#03060D] via-[#03060D]/80 to-transparent transition-opacity duration-1000 ease-out"
        style={{ opacity: veilOpacity }}
      />

      {/* Minimal Skip button (clickable, never blocks normal navigation once skipped) */}
      <button
        type="button"
        onClick={onSkip}
        className="pointer-events-auto fixed bottom-6 right-6 px-4 py-2 rounded-full bg-[#07111F]/80 border border-white/20 text-xs font-medium tracking-[0.16em] uppercase text-[#F5F7FA]/85 hover:text-[#8DD8F8] hover:border-[#8DD8F8]/60 backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8DD8F8]"
      >
        Skip Intro
      </button>
    </div>
  );
}
