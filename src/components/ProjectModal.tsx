import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  ExternalLink,
  Github,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  Network,
} from 'lucide-react';
import { Project } from '../types';
import { ProjectArchitectureVisual } from './ProjectArchitectureVisual';
import { EASE_EDITORIAL } from './MotionReveal';

interface ProjectModalProps {
  project: Project | null;
  projects?: Project[];
  darkMode?: boolean;
  onSelectProject?: (project: Project) => void;
  onClose: () => void;
}

/**
 * Editorial slide-over case study drawer (#F7F3EB warm cream surface, #111111 ink).
 * Supports Prev/Next navigation across projects and toggling between the high-res
 * 16:9 project artwork preview and interactive system architecture schematic.
 */
export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  projects = [],
  onSelectProject,
  onClose,
}) => {
  const [visualMode, setVisualMode] = useState<'artwork' | 'diagram'>('artwork');
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  const { currentIndex, canStep } = useMemo(() => {
    if (!project || projects.length <= 1 || !onSelectProject) {
      return { currentIndex: -1, canStep: false };
    }
    const idx = projects.findIndex((p) => p.id === project.id);
    return {
      currentIndex: idx,
      canStep: idx !== -1 && projects.length > 1,
    };
  }, [project, projects, onSelectProject]);

  const stepProject = (delta: -1 | 1) => {
    if (!canStep || !onSelectProject || projects.length <= 1) return;
    const nextIndex = (currentIndex + delta + projects.length) % projects.length;
    onSelectProject(projects[nextIndex]);
  };

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && canStep) {
        stepProject(1);
      } else if (e.key === 'ArrowLeft' && canStep) {
        stepProject(-1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, canStep, currentIndex, projects]);

  const hasArtwork = Boolean(project?.thumbnail && !failedThumbIds[project.id]);
  const showArtworkView = visualMode === 'artwork' && hasArtwork;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          id="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-50 bg-[#0D0D0D]/65 backdrop-blur-sm flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            id="project-modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-project-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            className="relative w-full max-w-2xl h-full bg-[#F7F3EB] text-[#111111] border-l border-[#111111]/12 shadow-[-24px_0_60px_-15px_rgba(17,17,17,0.3)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="px-6 sm:px-8 py-5 border-b border-[#111111]/10 bg-[#FAF7F2] flex items-start justify-between gap-4 shrink-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#111111]/60">
                  {canStep && (
                    <>
                      <span className="font-bold text-[#111111] tabular-nums">
                        {String(currentIndex + 1).padStart(2, '0')} /{' '}
                        {String(projects.length).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-semibold text-[#D95D39]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.role}</span>
                </div>
                <h2
                  id="drawer-project-title"
                  className="font-sans font-extrabold text-2xl sm:text-[26px] tracking-[-0.02em] text-[#111111] leading-tight"
                >
                  {project.title}
                </h2>
                <p className="font-sans text-sm text-[#111111]/70">{project.subtitle}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {canStep && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepProject(-1)}
                      id="btn-drawer-prev-project"
                      aria-label="Previous project case study"
                      className="p-2 rounded-full border border-[#111111]/15 bg-[#F7F3EB] text-[#111111]/80 hover:text-[#111111] hover:border-[#111111]/45 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepProject(1)}
                      id="btn-drawer-next-project"
                      aria-label="Next project case study"
                      className="p-2 rounded-full border border-[#111111]/15 bg-[#F7F3EB] text-[#111111]/80 hover:text-[#111111] hover:border-[#111111]/45 transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  id="btn-close-project-modal"
                  className="p-2 rounded-full border border-[#111111]/15 bg-[#F7F3EB] text-[#111111]/70 hover:text-[#111111] hover:border-[#111111]/45 transition-colors cursor-pointer"
                  aria-label="Close case study drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-7">
              {/* Visual Switcher: 16:9 Artwork Preview <-> System Blueprint */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D95D39]">
                    {showArtworkView ? 'Project Visual Showcase' : 'System Architecture Diagram'}
                  </span>

                  {hasArtwork && (
                    <div
                      role="group"
                      aria-label="Switch project visual mode"
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E6DFD0]/90 border border-[#111111]/10"
                    >
                      <button
                        type="button"
                        onClick={() => setVisualMode('artwork')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          visualMode === 'artwork'
                            ? 'bg-[#111111] text-[#FAF7F2]'
                            : 'text-[#111111]/72 hover:text-[#111111]'
                        }`}
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span>Visual</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualMode('diagram')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          visualMode === 'diagram'
                            ? 'bg-[#111111] text-[#FAF7F2]'
                            : 'text-[#111111]/72 hover:text-[#111111]'
                        }`}
                      >
                        <Network className="w-3 h-3" />
                        <span>Blueprint</span>
                      </button>
                    </div>
                  )}
                </div>

                {showArtworkView ? (
                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-[#111111] border border-[#111111]/12 shadow-sm">
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThumbIds((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <ProjectArchitectureVisual projectId={project.id} hovered inDrawer />
                )}
              </div>

              {/* Overview Summary */}
              <div className="space-y-2">
                <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111]/55">
                  Executive Overview
                </h3>
                <p className="font-sans text-[15px] leading-[1.68] text-[#111111]/82">
                  {project.longDescription || project.description}
                </p>
              </div>

              {/* Metrics Strip */}
              {project.metrics && project.metrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-[#111111]/10">
                  {project.metrics.map((m, idx) => (
                    <div key={idx}>
                      <p className="font-poster font-extrabold text-xl sm:text-2xl tracking-wide uppercase tabular-nums text-[#D95D39]">
                        {m.value}
                      </p>
                      <p className="text-[11px] font-mono text-[#111111]/60 mt-0.5">
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Problem-to-Solution Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-[#111111]/10 bg-[#FAF7F2] space-y-2">
                  <span className="inline-block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#D95D39]">
                    01 · Problem Context
                  </span>
                  <p className="font-sans text-[13.5px] leading-[1.62] text-[#111111]/78">
                    {project.challenge ||
                      'Designing reliable retrieval and reasoning pipelines under production latency and accuracy constraints.'}
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-[#111111]/10 bg-[#DCE2DF]/50 space-y-2">
                  <span className="inline-block font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                    02 · Architectural Solution
                  </span>
                  <p className="font-sans text-[13.5px] leading-[1.62] text-[#111111]/80">
                    {project.solution ||
                      'Modular Python services, grounded vector retrieval, and automated evaluation suites.'}
                  </p>
                </div>
              </div>

              {/* Key Engineering Decisions */}
              {project.highlights && project.highlights.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111]/55">
                    Key Engineering Decisions
                  </h3>
                  <ul className="space-y-2.5">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-[#111111]/80"
                      >
                        <span aria-hidden="true" className="text-[#D95D39] font-semibold mt-0.5">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Stack Summary */}
              <div className="space-y-2">
                <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111]/55">
                  Technology Stack
                </h3>
                <div className="font-mono text-xs text-[#111111]/78 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {project.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[#111111]/25">
                          ·
                        </span>
                      )}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 sm:px-8 py-4 border-t border-[#111111]/10 bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    id="btn-project-github-link"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#D95D39] text-[#F7F3EB] font-sans font-semibold text-xs uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>View Source</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    id="btn-project-live-link"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#111111]/20 bg-[#F7F3EB] hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] font-sans font-semibold text-xs uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                  >
                    <span>Visit Live App</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                {canStep && (
                  <div className="inline-flex items-center gap-1.5 pr-1">
                    <button
                      type="button"
                      onClick={() => stepProject(-1)}
                      className="px-3 py-2 rounded-full border border-[#111111]/16 bg-[#F7F3EB] hover:bg-[#111111] hover:text-[#FAF7F2] font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => stepProject(1)}
                      className="px-3 py-2 rounded-full border border-[#111111]/16 bg-[#F7F3EB] hover:bg-[#111111] hover:text-[#FAF7F2] font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Next
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  id="btn-project-modal-done"
                  className="px-4 py-2 rounded-full font-sans font-semibold text-xs border border-[#111111]/18 hover:bg-[#111111]/6 text-[#111111]/75 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
