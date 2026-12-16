import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { UserProfile } from '../types';
import { EASE_EDITORIAL } from './MotionReveal';
import { HeroWebGLCanvas } from './HeroWebGLCanvas';

interface HeroProps {
  profile: UserProfile;
  darkMode: boolean;
  scenePaused: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  profile,
  darkMode,
  scenePaused,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Gentle scroll-scrubbed depth separation between display typography and blended portrait
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const textColumnY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 32]
  );
  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 14]
  );

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden min-h-[82vh] sm:min-h-[88vh] flex items-end pt-24 sm:pt-28 pb-0"
    >
      {/* Interactive Three.js WebGL Architectural Backdrop */}
      <HeroWebGLCanvas darkMode={darkMode} paused={scenePaused} />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Column: Minimal, Uncluttered Editorial Landing Copy */}
          <motion.div
            style={{ y: textColumnY }}
            className="lg:col-span-6 pb-8 sm:pb-16 lg:pb-24 lg:self-center space-y-6 will-change-transform"
          >
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
              className={`text-xs font-mono tracking-wide ${
                darkMode ? 'text-zinc-400' : 'text-slate-600'
              }`}
            >
              {profile.name} <span aria-hidden="true">·</span> {profile.title}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.05, ease: EASE_EDITORIAL }}
              className="font-display font-bold text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.03] tracking-[-0.038em]"
            >
              Production RAG &amp;{' '}
              <span
                className={`block font-serif-editorial italic font-normal tracking-[-0.02em] ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                agentic systems.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: EASE_EDITORIAL }}
              className={`text-base sm:text-lg leading-relaxed max-w-[40ch] ${
                darkMode ? 'text-zinc-300' : 'text-slate-700'
              }`}
            >
              Fine-tuned LLMs and multi-agent infrastructure at Oppora.ai.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.15, ease: EASE_EDITORIAL }}
              className="flex flex-wrap items-center gap-6 pt-2"
            >
              <a
                href="#projects"
                id="hero-btn-projects"
                className={`group inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 shadow-cta transition-all duration-150 active:scale-[0.985] ${
                  darkMode
                    ? 'bg-zinc-100 text-[#07080B] hover:bg-white'
                    : 'bg-[#0F1117] text-white hover:bg-slate-800'
                }`}
              >
                <span>Explore Work</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="#overview"
                id="hero-btn-overview"
                className={`text-sm font-semibold underline underline-offset-4 decoration-1 whitespace-nowrap shrink-0 transition-colors ${
                  darkMode
                    ? 'text-zinc-200 decoration-zinc-600 hover:text-[#60A5FA] hover:decoration-[#60A5FA]'
                    : 'text-[#0F1117] decoration-slate-400 hover:text-[#2563EB] hover:decoration-[#2563EB]'
                }`}
              >
                About &amp; Overview
              </a>
            </motion.div>
          </motion.div>

          {/* Right Column: Frameless Blended Transparent Portrait Rising Organically From the Page */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_EDITORIAL }}
            className="lg:col-span-6 relative flex justify-center lg:justify-end items-end will-change-transform"
          >
            {/* Subtle atmospheric studio halo behind shoulders so blazer & hair separate cleanly in both themes */}
            <div
              aria-hidden="true"
              className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[88%] max-w-[460px] aspect-square rounded-full pointer-events-none ${
                darkMode
                  ? 'bg-[radial-gradient(circle,rgba(96,165,250,0.22)_0%,rgba(37,99,235,0.08)_42%,transparent_72%)]'
                  : 'bg-[radial-gradient(circle,rgba(37,99,235,0.13)_0%,rgba(148,163,184,0.1)_44%,transparent_72%)]'
              }`}
            />

            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className={`relative z-10 w-[82%] sm:w-[68%] lg:w-[92%] max-w-[470px] h-auto object-contain object-bottom select-none pointer-events-none portrait-blend-mask ${
                darkMode
                  ? 'drop-shadow-[0_24px_54px_rgba(0,0,0,0.68)] brightness-[0.97] contrast-[1.03]'
                  : 'drop-shadow-[0_20px_44px_rgba(15,23,42,0.16)] contrast-[1.02]'
              }`}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
