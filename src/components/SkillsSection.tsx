import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SkillCategory, EducationItem, CertificationItem } from '../types';
import {
  SPRING_TAB,
  MotionReveal,
  StaggerGroup,
  StaggerItem,
} from './MotionReveal';

interface SkillsSectionProps {
  skills: SkillCategory[];
  education?: EducationItem[];
  certifications?: CertificationItem[];
  darkMode: boolean;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({
  skills,
  education = [],
  certifications = [],
  darkMode,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  const domains = ['All', ...skills.map((s) => s.title)];
  const visibleSkills =
    selectedDomain === 'All'
      ? skills
      : skills.filter((s) => s.title === selectedDomain);

  return (
    <section
      id="skills"
      className={`py-20 sm:py-28 border-t ${
        darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
        {/* Technical Stack Bento Glass Matrix (Zero fake percentage bars) */}
        <div>
          <MotionReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
                Technical{' '}
                <span
                  className={`font-serif-editorial italic font-normal ${
                    darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                  }`}
                >
                  Stack
                </span>
              </h2>
              <p className={`text-sm sm:text-[15px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                Core model frameworks, vector infrastructure, and backend tooling deployed in production at Oppora.ai and across open-source systems.
              </p>
            </div>

            {/* Interactive Domain Filter */}
            <div className="glass-panel inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none max-w-full shrink-0">
              {domains.map((domain) => {
                const active = selectedDomain === domain;
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      active
                        ? darkMode
                          ? 'text-[#07080B]'
                          : 'text-white'
                        : darkMode
                        ? 'text-zinc-400 hover:text-zinc-100'
                        : 'text-slate-600 hover:text-[#0F1117]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="stack-filter-active"
                        transition={SPRING_TAB}
                        className={`absolute inset-0 rounded-lg shadow-xs ${
                          darkMode ? 'bg-zinc-100' : 'bg-[#0F1117]'
                        }`}
                      />
                    )}
                    <span className="relative z-10">{domain}</span>
                  </button>
                );
              })}
            </div>
          </MotionReveal>

          <StaggerGroup
            staggerDelay={0.07}
            className={`grid grid-cols-1 ${
              visibleSkills.length > 1 ? 'md:grid-cols-2' : 'md:grid-cols-1'
            } gap-6`}
          >
            {visibleSkills.map((category) => {
              const originalIndex = skills.findIndex((s) => s.title === category.title);
              return (
                <StaggerItem key={category.title} className="h-full">
                  <div className="h-full glass-panel glass-panel-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
                    <div
                      className={`pb-4 border-b flex items-baseline justify-between gap-4 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      <h3 className="font-serif-editorial text-xl sm:text-2xl font-normal tracking-tight">
                        {category.title}
                      </h3>
                      <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                        0{originalIndex + 1}
                      </span>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 flex-1">
                      {category.skills.map((skill) => (
                        <li
                          key={skill.name}
                          className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                            darkMode ? 'text-zinc-300' : 'text-slate-700'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="text-[#2563EB] dark:text-[#60A5FA] font-mono text-xs mt-1 select-none"
                          >
                            /
                          </span>
                          <span>{skill.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>

        {/* Credentials & Education */}
        {(certifications.length > 0 || education.length > 0) && (
          <MotionReveal
            id="about"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Certifications */}
            {certifications.length > 0 && (
              <div className="lg:col-span-6 glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                    Verified{' '}
                    <span className="font-serif-editorial italic font-normal">
                      Certifications
                    </span>
                  </h3>
                  <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                    {certifications.length} credentials
                  </span>
                </div>

                <div
                  className={`border-t divide-y ${
                    darkMode
                      ? 'border-white/[0.08] divide-white/[0.07]'
                      : 'border-slate-900/[0.08] divide-slate-900/[0.07]'
                  }`}
                >
                  {certifications.map((cert) => (
                    <div key={cert.id} className="py-4 space-y-1">
                      <div className="flex items-baseline justify-between gap-4 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        <span className={darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'}>
                          {cert.issuer}
                        </span>
                        <span className="tabular-nums">
                          {cert.issueDate || 'Verified'}
                        </span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-semibold leading-snug">
                        {cert.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {education.length > 0 && (
              <div className="lg:col-span-6 glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                    Academic{' '}
                    <span className="font-serif-editorial italic font-normal">
                      Education
                    </span>
                  </h3>
                  <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                    CS &amp; AI/ML
                  </span>
                </div>

                <div
                  className={`border-t divide-y ${
                    darkMode
                      ? 'border-white/[0.08] divide-white/[0.07]'
                      : 'border-slate-900/[0.08] divide-slate-900/[0.07]'
                  }`}
                >
                  {education.map((edu) => (
                    <div key={edu.id} className="py-4 space-y-1">
                      <div className="flex items-baseline justify-between gap-4 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        <span className="tabular-nums">{edu.period}</span>
                        <span>{edu.location}</span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-semibold leading-snug">
                        {edu.institution}
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                        {edu.degree}
                        {edu.score && (
                          <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 ml-2 tabular-nums">
                            · {edu.score}
                          </span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </MotionReveal>
        )}
      </div>
    </section>
  );
};
