import React from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { UserProfile } from '../types';
import { MotionReveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface AboutIntroSectionProps {
  profile: UserProfile;
  darkMode: boolean;
  scenePaused: boolean;
  onToggleScenePaused: () => void;
  onOpenResume: () => void;
  onOpenGitHub?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenCustomizer?: () => void;
  isGitHubConnected?: boolean;
  gitHubUsername?: string;
}

export const AboutIntroSection: React.FC<AboutIntroSectionProps> = ({
  profile,
  darkMode,
  scenePaused,
  onToggleScenePaused,
  onOpenResume,
  onOpenGitHub,
  onOpenCommandPalette,
  onOpenCustomizer,
  isGitHubConnected,
  gitHubUsername,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="overview"
      className="py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14 sm:space-y-16">
        {/* Editorial 2-Column Narrative Spread */}
        <MotionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Editorial Headline & Availability Metadata */}
          <div className="lg:col-span-5 space-y-4">
            <div
              className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono ${
                darkMode ? 'text-zinc-400' : 'text-slate-500'
              }`}
            >
              <span>{profile.location}</span>
              {profile.availableForHire && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className={darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'}>
                    Available for AI engineering roles
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
              Turning foundation models into{' '}
              <span
                className={`font-serif-editorial italic font-normal ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                reliable products.
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
              <a
                href="#architecture"
                className={`font-semibold underline underline-offset-4 decoration-1 transition-colors ${
                  darkMode
                    ? 'text-zinc-100 decoration-zinc-600 hover:text-[#60A5FA] hover:decoration-[#60A5FA]'
                    : 'text-[#0F1117] decoration-slate-300 hover:text-[#2563EB] hover:decoration-[#2563EB]'
                }`}
              >
                Inspect AI Architecture
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                id="overview-btn-resume"
                className={`font-medium underline underline-offset-4 decoration-1 transition-colors ${
                  darkMode
                    ? 'text-zinc-400 decoration-zinc-700 hover:text-zinc-100'
                    : 'text-slate-600 decoration-slate-300 hover:text-[#0F1117]'
                }`}
              >
                Curriculum Vitae
              </button>
              <a
                href="#contact"
                className={`font-medium underline underline-offset-4 decoration-1 transition-colors ${
                  darkMode
                    ? 'text-zinc-400 decoration-zinc-700 hover:text-zinc-100'
                    : 'text-slate-600 decoration-slate-300 hover:text-[#0F1117]'
                }`}
              >
                Start a conversation
              </a>
            </div>
          </div>

          {/* Right Column: Full First-Person Bio & Quiet Links */}
          <div className="lg:col-span-7 space-y-7">
            <p
              className={`text-base sm:text-[17px] leading-[1.78] max-w-[60ch] ${
                darkMode ? 'text-zinc-300' : 'text-slate-700'
              }`}
            >
              I&apos;m {profile.name}, an AI Engineer at Petabytz Technologies architecting{' '}
              <a
                href="https://oppora.ai"
                target="_blank"
                rel="noreferrer"
                className={`font-medium underline underline-offset-4 decoration-1 transition-colors ${
                  darkMode
                    ? 'text-zinc-100 decoration-zinc-600 hover:text-[#60A5FA] hover:decoration-[#60A5FA]'
                    : 'text-[#0F1117] decoration-slate-400 hover:text-[#2563EB] hover:decoration-[#2563EB]'
                }`}
              >
                Oppora.ai
              </a>
              . {profile.bio}
            </p>

            {/* Quiet External Profiles & Portfolio Utilities */}
            <div
              className={`pt-5 border-t flex flex-wrap items-center justify-between gap-4 text-xs font-mono ${
                darkMode
                  ? 'border-white/[0.08] text-zinc-400'
                  : 'border-slate-900/[0.08] text-slate-500'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {profile.socialLinks.github && (
                  <a
                    href={profile.socialLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    id="hero-social-github"
                    className={`inline-flex items-center gap-1 transition-colors ${
                      darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                    }`}
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {profile.socialLinks.linkedin && (
                  <a
                    href={profile.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    id="hero-social-linkedin"
                    className={`inline-flex items-center gap-1 transition-colors ${
                      darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                    }`}
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {profile.socialLinks.twitter && (
                  <a
                    href={profile.socialLinks.twitter}
                    target="_blank"
                    rel="noreferrer"
                    id="hero-social-x"
                    className={`inline-flex items-center gap-1 transition-colors ${
                      darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                    }`}
                  >
                    <span>X (@RanjithJunnu)</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                {!prefersReducedMotion && (
                  <button
                    type="button"
                    onClick={onToggleScenePaused}
                    id="hero-toggle-3d-btn"
                    className={`inline-flex items-center gap-1 transition-colors ${
                      darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                    }`}
                  >
                    {scenePaused ? (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Resume 3D</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause 3D</span>
                      </>
                    )}
                  </button>
                )}
                {onOpenCommandPalette && (
                  <>
                    {!prefersReducedMotion && <span aria-hidden="true">·</span>}
                    <button
                      type="button"
                      onClick={onOpenCommandPalette}
                      id="hero-command-palette-btn"
                      className={`transition-colors ${
                        darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                      }`}
                    >
                      Search (⌘K)
                    </button>
                  </>
                )}
                {onOpenGitHub && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onOpenGitHub}
                      id="hero-github-connect-btn"
                      className={`transition-colors ${
                        darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                      }`}
                    >
                      {isGitHubConnected ? `GitHub (@${gitHubUsername})` : 'Sync GitHub'}
                    </button>
                  </>
                )}
                {onOpenCustomizer && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onOpenCustomizer}
                      id="hero-customize-btn"
                      className={`transition-colors ${
                        darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                      }`}
                    >
                      Edit Content
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </MotionReveal>

        {/* Full-Width 3-Column Frosted-Glass Proof Strip */}
        <StaggerGroup
          staggerDelay={0.07}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <StaggerItem>
            <div className="h-full glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif-editorial text-2xl sm:text-[26px] font-normal tracking-tight">
                  Oppora.ai
                </p>
                <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                  01
                </span>
              </div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                Current production AI platform — Qwen3-8B QLoRA fine-tuning, Corrective RAG &amp; MCP multi-agent workflows.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="h-full glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif-editorial text-2xl sm:text-[26px] font-normal tracking-tight tabular-nums">
                  {profile.stats.completedProjects}+ Repositories
                </p>
                <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                  02
                </span>
              </div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                Open-source multimodal RAG systems, autonomous LangGraph analysts, and FastAPI inference pipelines.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="h-full glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif-editorial text-2xl sm:text-[26px] font-normal tracking-tight">
                  Oracle · Qualcomm · IBM
                </p>
                <span className="text-xs font-mono text-slate-400 dark:text-zinc-500 tabular-nums">
                  03
                </span>
              </div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                {profile.stats.certifications || 3} formally assessed industry credentials across Agentic AI and ML foundations.
              </p>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    </section>
  );
};
