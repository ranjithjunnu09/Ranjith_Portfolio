import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { ExperienceItem } from '../types';
import { MotionReveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  darkMode: boolean;
  onOpenResume: () => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  experience,
  darkMode,
  onOpenResume,
}) => {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 62%'],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section
      id="experience"
      className={`py-20 sm:py-28 border-t ${
        darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
              Career{' '}
              <span
                className={`font-serif-editorial italic font-normal ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                Experience
              </span>
            </h2>
            <p className={`text-sm sm:text-[15px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Production roles shipping fine-tuned LLMs, Corrective RAG retrieval, and multi-agent backends in Python and FastAPI.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenResume}
            id="btn-experience-resume-modal"
            className={`glass-panel glass-panel-hover inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap ${
              darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>View printable CV</span>
          </button>
        </MotionReveal>

        {/* Scroll-Scrubbed Architectural Spine + Glassmorphic Experience Cards */}
        <div ref={timelineRef} className="relative lg:pl-10">
          {/* Desktop Scroll-Linked Vertical Progress Spine */}
          <div
            aria-hidden="true"
            className={`hidden lg:block absolute left-3 top-3 bottom-3 w-[1.5px] ${
              darkMode ? 'bg-white/[0.08]' : 'bg-slate-900/[0.08]'
            }`}
          >
            <motion.div
              style={{
                scaleY: prefersReducedMotion ? 1 : spineScaleY,
                transformOrigin: '50% 0%',
              }}
              className={`w-full h-full will-change-transform ${
                darkMode
                  ? 'bg-gradient-to-b from-[#60A5FA] via-[#3B82F6] to-[#93C5FD]'
                  : 'bg-gradient-to-b from-[#2563EB] via-[#1D4ED8] to-[#3B82F6]'
              }`}
            />
          </div>

          <StaggerGroup staggerDelay={0.09} className="space-y-6">
            {experience.map((exp, idx) => (
              <StaggerItem key={exp.id} className="relative">
                {/* Architectural Calibration Node on the Spine */}
                <span
                  aria-hidden="true"
                  className={`hidden lg:block absolute -left-[34px] top-9 w-3 h-3 rounded-xs rotate-45 border transition-colors ${
                    exp.isCurrent
                      ? darkMode
                        ? 'bg-[#60A5FA] border-[#93C5FD]'
                        : 'bg-[#2563EB] border-[#1D4ED8]'
                      : darkMode
                      ? 'bg-[#0E1016] border-white/25'
                      : 'bg-white border-slate-400'
                  }`}
                />

                <article className="glass-panel glass-panel-hover rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
                  {/* Left Column: Index, Period, Company, Location */}
                  <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <span className="text-slate-400 dark:text-zinc-500">
                          0{idx + 1}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">/</span>
                        <span
                          className={
                            exp.isCurrent
                              ? darkMode
                                ? 'text-[#60A5FA] font-medium'
                                : 'text-[#2563EB] font-medium'
                              : 'text-slate-500 dark:text-zinc-400'
                          }
                        >
                          {exp.period}
                        </span>
                      </div>

                      <div>
                        {exp.companyUrl ? (
                          <a
                            href={exp.companyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`group inline-flex items-center gap-1.5 font-display font-semibold text-base tracking-tight transition-colors ${
                              darkMode
                                ? 'text-zinc-100 hover:text-[#93C5FD]'
                                : 'text-[#0F1117] hover:text-[#2563EB]'
                            }`}
                          >
                            <span>{exp.company}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </a>
                        ) : (
                          <p className="font-display font-semibold text-base tracking-tight">
                            {exp.company}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                          {exp.location} · {exp.type}
                        </p>
                      </div>
                    </div>

                    {exp.isCurrent && (
                      <p
                        className={`text-xs font-mono ${
                          darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'
                        }`}
                      >
                        Current Role
                      </p>
                    )}
                  </div>

                  {/* Right Column: Role Title, Summary, Achievements, Stack */}
                  <div className="lg:col-span-8 space-y-5">
                    <h3 className="font-serif-editorial text-2xl sm:text-[26px] font-normal tracking-tight">
                      {exp.role}
                    </h3>

                    <p
                      className={`text-sm sm:text-[15px] leading-[1.7] max-w-[65ch] ${
                        darkMode ? 'text-zinc-300' : 'text-slate-700'
                      }`}
                    >
                      {exp.summary}
                    </p>

                    {exp.achievements && exp.achievements.length > 0 && (
                      <ul className="space-y-2.5 max-w-[65ch]">
                        {exp.achievements.map((ach, aIdx) => (
                          <li
                            key={aIdx}
                            className={`flex items-start gap-3 text-sm leading-[1.65] ${
                              darkMode ? 'text-zinc-400' : 'text-slate-600'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="text-[#2563EB] dark:text-[#60A5FA] select-none mt-0.5 font-mono"
                            >
                              —
                            </span>
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div
                      className={`pt-4 border-t flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      {exp.technologies.map((tech, tIdx) => (
                        <React.Fragment key={tech}>
                          {tIdx > 0 && <span aria-hidden="true">/</span>}
                          <span>{tech}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
};
