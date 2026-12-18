import React, { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Project } from '../types';
import { EASE_EDITORIAL, MotionReveal, SPRING_TAB } from './MotionReveal';

import opporaArt from '../assets/images/oppora_emerald_prism_1797419977463.jpg';
import analystArt from '../assets/images/analyst_terracotta_studio_1797419978610.jpg';
import ragAgentArt from '../assets/images/langgraph_rainbow_prism_1797419977882.jpg';
import audioIntelArt from '../assets/images/audio_crimson_waves_1797419978983.jpg';
import marketAnalystArt from '../assets/images/market_mint_debate_1797419979954.jpg';
import studioArt from '../assets/images/multimodal_rgb_lens_1797419979268.jpg';

const READFUSION_WORKFLOW_IMAGE =
  '/assets/aistudio/ReadFusion__Neon_AI_Document_Workflow_0be6852e.png';

type FilterId = 'all' | 'rag' | 'agentic' | 'multimodal';

interface FlagshipSpec {
  id: string;
  num: string;
  shortLabel: string;
  filters: Exclude<FilterId, 'all'>[];
  eyebrow: string;
  year: string;
  title: string;
  signatureLine: string;
  accentHex: string;
  imageSrc: string;
  imageAlt: string;
  githubUrl: string;
  fallbackDescription: string;
  fallbackStack: string[];
  fallbackMetrics: { label: string; value: string }[];
  fallbackHighlight: string;
}

const FLAGSHIP_SPECS: FlagshipSpec[] = [
  {
    id: 'gh-readfusion',
    num: '01',
    shortLabel: 'ReadFusion',
    filters: ['rag', 'multimodal'],
    eyebrow: 'Flagship · Multimodal RAG',
    year: '2025',
    title: 'ReadFusion: Multimodal RAG',
    signatureLine: 'OCR + Diagram Crops · Grounded Citations',
    accentHex: '#2563EB',
    imageSrc: READFUSION_WORKFLOW_IMAGE,
    imageAlt:
      '3D holographic workflow infographic for ReadFusion showing document upload, chunking, semantic vector retrieval, and Gemini-powered grounded answers',
    githubUrl: 'https://github.com/ranjithjunnu09/ReadFusion',
    fallbackDescription:
      'Multimodal Retrieval-Augmented Generation engine parsing PDFs, tables, and diagrams into cited answers.',
    fallbackStack: ['Python', 'Gemini Multimodal', 'Streamlit'],
    fallbackMetrics: [
      { label: 'Ingestion', value: 'OCR + Diagram Crops' },
      { label: 'Grounding', value: 'Inline Citations' },
    ],
    fallbackHighlight:
      'Preserved diagram page crops alongside text embeddings so chart-heavy technical queries stay accurately grounded.',
  },
  {
    id: 'gh-oppora-rag',
    num: '02',
    shortLabel: 'Oppora.ai',
    filters: ['rag'],
    eyebrow: 'Production · RAG + Fine-Tuning',
    year: '2026',
    title: 'Oppora.ai: Qwen3-8B & CRAG',
    signatureLine: '2ms CRAG Gate · 92% Match · vLLM 1.2s',
    accentHex: '#059669',
    imageSrc: opporaArt,
    imageAlt:
      'Emerald-jade crystal honeycomb vector lattice pierced by golden laser beams converging into a precision prism core for Oppora.ai',
    githubUrl: 'https://github.com/ranjithjunnu09/Oppora-RAG',
    fallbackDescription:
      'Production B2B outreach engine pairing QLoRA fine-tuned Qwen3-8B with Qdrant HNSW and zero-LLM CRAG grading.',
    fallbackStack: ['Qwen3-8B', 'Qdrant HNSW', 'vLLM', 'DeepEval'],
    fallbackMetrics: [
      { label: 'CRAG Gate', value: '2ms · 92% Match' },
      { label: 'vLLM Serving', value: '1.2s Avg Latency' },
    ],
    fallbackHighlight:
      'Replaced slow LLM-as-a-Judge grading with a 2ms composite scorer achieving 92% judge agreement at zero marginal cost.',
  },
  {
    id: 'gh-autonomous-analyst-agent',
    num: '03',
    shortLabel: 'Analyst Agent',
    filters: ['agentic'],
    eyebrow: 'Agentic Systems',
    year: '2025',
    title: 'Autonomous Analyst Agent',
    signatureLine: 'LangGraph Planner · Sandboxed Python',
    accentHex: '#D95D39',
    imageSrc: analystArt,
    imageAlt:
      'Warm sandstone architectural studio scene with brushed-copper calibration rings and frosted amber bar chart slabs connected by terracotta ribbons',
    githubUrl: 'https://github.com/ranjithjunnu09/autonomous-analyst-agent',
    fallbackDescription:
      'Multi-agent analytics system powered by Gemini 2.5 Flash, LangGraph, and FastAPI for executive insights.',
    fallbackStack: ['LangGraph', 'Gemini 2.5 Flash', 'FastAPI'],
    fallbackMetrics: [
      { label: 'Execution', value: 'Sandboxed Python' },
      { label: 'Trigger', value: 'Slack + FastAPI' },
    ],
    fallbackHighlight:
      'Separated planning from sandboxed Python execution to eliminate arithmetic hallucinations on tabular KPIs.',
  },
  {
    id: 'gh-ai-rag-agent',
    num: '04',
    shortLabel: 'LangGraph RAG',
    filters: ['rag', 'agentic'],
    eyebrow: 'RAG Pipeline',
    year: '2025',
    title: 'LangGraph RAG AI Agent',
    signatureLine: 'BM25 + Dense Hybrid · Self-CRAG Rewrite',
    accentHex: '#DB2777',
    imageSrc: ragAgentArt,
    imageAlt:
      'Crystal optical prism dispersing white light into vivid RGB rainbow spectrum rays cycling through suspended glass lens rings',
    githubUrl: 'https://github.com/ranjithjunnu09/AI-RAG-AGENT',
    fallbackDescription:
      'Stateful retrieval agent featuring adaptive query routing, hybrid semantic search, and context grading.',
    fallbackStack: ['Python', 'LangGraph', 'Hybrid RAG'],
    fallbackMetrics: [
      { label: 'Retrieval', value: 'BM25 + Dense' },
      { label: 'Verification', value: 'Self-CRAG' },
    ],
    fallbackHighlight:
      'Added a lightweight CRAG relevance gate before generation, preventing noisy retrieval chunks from reaching the LLM.',
  },
  {
    id: 'gh-realtime-audio-platform',
    num: '05',
    shortLabel: 'Audio Intel',
    filters: ['multimodal'],
    eyebrow: 'Multimodal & Audio',
    year: '2026',
    title: 'Real-Time Audio Intelligence',
    signatureLine: '16kHz Sliding VAD · Sub-Second ASR',
    accentHex: '#E11D48',
    imageSrc: audioIntelArt,
    imageAlt:
      'Sculptural crimson red and solar orange kinetic acoustic equalizer fins and undulating soundwave ribbons inside a studio',
    githubUrl:
      'https://github.com/ranjithjunnu09/Real-Time-Audio-Intelligence-Conversational-Analytics-Platform',
    fallbackDescription:
      'Low-latency speech analytics engine processing live audio feeds for transcription and intent detection.',
    fallbackStack: ['Python', 'Streaming ASR', 'NLP'],
    fallbackMetrics: [
      { label: 'Audio Stream', value: '16kHz Sliding VAD' },
      { label: 'Turnaround', value: 'Sub-Second NLP' },
    ],
    fallbackHighlight:
      'Used overlapping sliding-window buffers so entity extraction begins mid-utterance with sub-second turnaround.',
  },
  {
    id: 'gh-agentic-ai-market-analyst',
    num: '06',
    shortLabel: 'Market Analyst',
    filters: ['agentic'],
    eyebrow: 'Agentic Systems',
    year: '2025',
    title: 'Agentic AI Market Analyst',
    signatureLine: '3-Agent Debate · 100% Offline LLM',
    accentHex: '#0D9488',
    imageSrc: marketAnalystArt,
    imageAlt:
      'Isometric quantitative market terrain with mint-green bull vectors opposing coral-crimson bear vectors around a silver gyroscope decision core',
    githubUrl: 'https://github.com/ranjithjunnu09/Agentic-AI-Market-Analyst',
    fallbackDescription:
      'Offline multi-agent simulation framework modeling competitive market dynamics and deterministic research briefs.',
    fallbackStack: ['Multi-Agent', 'Python', 'Local LLM'],
    fallbackMetrics: [
      { label: 'Topology', value: '3-Agent Debate' },
      { label: 'Privacy', value: '100% Offline LLM' },
    ],
    fallbackHighlight:
      'Enforced an adversarial Risk Critic pass prior to final synthesis, cutting one-sided conviction bias offline.',
  },
  {
    id: 'gh-ai-multimodal-studio',
    num: '07',
    shortLabel: 'Multimodal Studio',
    filters: ['multimodal'],
    eyebrow: 'Full-Stack & Multimodal',
    year: '2025',
    title: 'AI Multimodal Studio',
    signatureLine: '310ms Async Stream · Pydantic v2 JSON',
    accentHex: '#B4690E',
    imageSrc: studioArt,
    imageAlt:
      'High-key studio product photograph of a rainbow dichroic chrome optical lens floating above cyan, magenta, and yellow glass filter plates',
    githubUrl: 'https://github.com/ranjithjunnu09/AI-Multimodal-Studio',
    fallbackDescription:
      'Full-stack multimodal workbench on FastAPI orchestrating Gemini text, vision, and structured pipelines.',
    fallbackStack: ['FastAPI', 'Python', 'Gemini AI'],
    fallbackMetrics: [
      { label: 'Text TTFT', value: '310ms Async' },
      { label: 'Contracts', value: 'Pydantic v2' },
    ],
    fallbackHighlight:
      'Unified text, vision, and schema-constrained JSON routes behind one typed async FastAPI router.',
  },
];

const FILTER_TABS: { id: FilterId; label: string; count: number }[] = [
  { id: 'all', label: 'All Systems', count: FLAGSHIP_SPECS.length },
  {
    id: 'rag',
    label: 'RAG & Retrieval',
    count: FLAGSHIP_SPECS.filter((s) => s.filters.includes('rag')).length,
  },
  {
    id: 'agentic',
    label: 'Agentic Systems',
    count: FLAGSHIP_SPECS.filter((s) => s.filters.includes('agentic')).length,
  },
  {
    id: 'multimodal',
    label: 'Multimodal & Audio',
    count: FLAGSHIP_SPECS.filter((s) => s.filters.includes('multimodal')).length,
  },
];

export function buildOrderedShowcaseProjects(baseProjects: Project[]): Project[] {
  const map = new Map<string, Project>();
  baseProjects.forEach((p) => map.set(p.id, p));

  return FLAGSHIP_SPECS.map((spec) => {
    const base = map.get(spec.id);
    if (base) {
      return {
        ...base,
        title: spec.title,
        githubUrl: spec.githubUrl,
        thumbnail: spec.imageSrc,
        images: [spec.imageSrc],
      };
    }
    return {
      id: spec.id,
      title: spec.title,
      subtitle: spec.eyebrow,
      category: 'Creative AI & Tools',
      featured: true,
      thumbnail: spec.imageSrc,
      images: [spec.imageSrc],
      description: spec.fallbackDescription,
      longDescription: spec.fallbackDescription,
      tags: spec.fallbackStack,
      metrics: spec.fallbackMetrics,
      duration: spec.year,
      year: Number(spec.year) || 2025,
      role: 'AI Systems Architect',
      highlights: [spec.fallbackHighlight],
      githubUrl: spec.githubUrl,
    };
  });
}

const StudioPrismFallback: React.FC<{ title: string; accentHex: string }> = ({
  title,
  accentHex,
}) => (
  <div className="relative w-full h-full bg-[#111111] flex items-center justify-center overflow-hidden">
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background: `radial-gradient(circle at 50% 48%, ${accentHex}28 0%, rgba(217,93,57,0.08) 45%, transparent 74%)`,
      }}
    />
    <svg
      viewBox="0 0 280 180"
      fill="none"
      aria-label={title}
      className="w-56 h-36 opacity-90"
    >
      <circle cx="140" cy="90" r="68" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      <polygon
        points="140,28 194,122 86,122"
        stroke={accentHex}
        strokeWidth="1.5"
        fill="rgba(255,255,255,0.04)"
      />
      <circle cx="140" cy="90" r="7" fill={accentHex} />
    </svg>
  </div>
);

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 64 : -64,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -64 : 64,
    opacity: 0,
  }),
};

interface EditorialProjectsSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export const EditorialProjectsSection: React.FC<EditorialProjectsSectionProps> = ({
  projects,
  onSelectProject,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [[activeIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const visibleSpecs = useMemo(() => {
    if (activeFilter === 'all') return FLAGSHIP_SPECS;
    return FLAGSHIP_SPECS.filter((spec) => spec.filters.includes(activeFilter));
  }, [activeFilter]);

  useEffect(() => {
    if (activeIndex >= visibleSpecs.length) {
      setSlideState([0, 1]);
    }
  }, [activeIndex, visibleSpecs.length]);

  const safeIndex = activeIndex < visibleSpecs.length ? activeIndex : 0;
  const currentSpec = visibleSpecs[safeIndex] ?? visibleSpecs[0];

  const stepSlide = (delta: -1 | 1) => {
    const len = visibleSpecs.length;
    if (len <= 1) return;
    setSlideState(([prev]) => [(prev + delta + len) % len, delta]);
  };

  const jumpToIndex = (targetIdx: number) => {
    if (targetIdx === safeIndex || targetIdx < 0 || targetIdx >= visibleSpecs.length) {
      return;
    }
    const dir = targetIdx > safeIndex ? 1 : -1;
    setSlideState([targetIdx, dir]);
  };

  const handleSelectFilter = (filterId: FilterId) => {
    setActiveFilter(filterId);
    setSlideState([0, 1]);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      stepSlide(1);
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      stepSlide(-1);
    }
  };

  const openCaseStudy = (spec: FlagshipSpec) => {
    const base = projectMap.get(spec.id);
    const merged: Project = base
      ? {
          ...base,
          title: spec.title,
          githubUrl: spec.githubUrl,
          thumbnail: spec.imageSrc,
          images: [spec.imageSrc],
        }
      : {
          id: spec.id,
          title: spec.title,
          subtitle: spec.eyebrow,
          category: 'Creative AI & Tools',
          featured: true,
          thumbnail: spec.imageSrc,
          images: [spec.imageSrc],
          description: spec.fallbackDescription,
          longDescription: spec.fallbackDescription,
          tags: spec.fallbackStack,
          metrics: spec.fallbackMetrics,
          duration: spec.year,
          year: Number(spec.year) || 2025,
          role: 'AI Systems Architect',
          highlights: [spec.fallbackHighlight],
          githubUrl: spec.githubUrl,
        };
    onSelectProject(merged);
  };

  if (!currentSpec) return null;

  const isImageBroken = Boolean(failedImages[currentSpec.id]);

  return (
    <section
      id="projects"
      className="py-20 md:py-28 border-t border-[#111111]/10 bg-[#EFE9DC]/55"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* 1. PORTFOLIO-MATCHED HEADER + FILTER TABS + TOP STEPPER */}
        <MotionReveal className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5">
            <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#D95D39]">
              <span className="font-mono text-[11px] font-medium text-[#111111]/40 tabular-nums">
                03
              </span>
              <span>Selected Work</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <h2 className="font-sans font-bold text-[clamp(2.25rem,3.6vw,3.1rem)] leading-[1.06] tracking-[-0.025em] text-[#111111]">
                Selected{' '}
                <span className="font-serif-editorial italic font-normal text-[#D95D39]">
                  Projects
                </span>
              </h2>

              <a
                href="https://github.com/ranjithjunnu09?tab=repositories"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-instrument italic text-[16px] text-[#111111]/70 hover:text-[#D95D39] transition-colors whitespace-nowrap"
              >
                <span>Explore all 18+ GitHub repos</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3">
            {/* Segmented Filter Tabs Matching Skills & Insights */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E6DFD0]/90 border border-[#111111]/10">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectFilter(tab.id)}
                    id={`btn-filter-${tab.id}`}
                    className={`relative px-3.5 py-1.5 rounded-lg font-sans text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'text-[#F7F3EB]'
                        : 'text-[#111111]/72 hover:text-[#111111]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="editorial-project-filter"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-lg bg-[#111111]"
                      />
                    )}
                    <span className="relative z-10 tabular-nums">
                      {tab.label} ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Always-Visible Top Quick Arrows + Counter */}
            <div className="inline-flex items-center gap-2 pl-1">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                disabled={visibleSpecs.length <= 1}
                aria-label="Previous project"
                className="w-9 h-9 rounded-full border border-[#111111]/18 bg-[#FAF7F2] text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] hover:border-[#111111] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs font-semibold text-[#111111] tabular-nums px-1.5 min-w-[54px] text-center">
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(visibleSpecs.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => stepSlide(1)}
                disabled={visibleSpecs.length <= 1}
                aria-label="Next project"
                className="w-9 h-9 rounded-full border border-[#111111]/18 bg-[#FAF7F2] text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] hover:border-[#111111] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </MotionReveal>

        {/* 2. RAZOR-SHARP EDITORIAL SHOWCASE SLIDER (SIDE ARROWS + SWIPEABLE ARCHITECTURAL CARD) */}
        <div
          role="region"
          aria-label="Projects Slider"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') stepSlide(1);
            if (e.key === 'ArrowLeft') stepSlide(-1);
          }}
          className="relative focus:outline-none"
        >
          {/* Side Floating Prev / Next Arrows Positioned Directly Beside Card */}
          {visibleSpecs.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous project slide"
                className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FAF7F2] border border-[#111111]/18 text-[#111111] shadow-[0_10px_24px_-10px_rgba(17,17,17,0.28)] hover:bg-[#111111] hover:text-[#FAF7F2] hover:border-[#111111] active:scale-95 transition-all duration-150 absolute -left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next project slide"
                className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FAF7F2] border border-[#111111]/18 text-[#111111] shadow-[0_10px_24px_-10px_rgba(17,17,17,0.28)] hover:bg-[#111111] hover:text-[#FAF7F2] hover:border-[#111111] active:scale-95 transition-all duration-150 absolute -right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          <div className="relative overflow-hidden rounded-[26px]">
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.article
                key={currentSpec.id}
                id={`project-card-${currentSpec.id}`}
                custom={direction}
                variants={prefersReducedMotion ? undefined : slideVariants}
                initial={prefersReducedMotion ? { opacity: 0 } : 'enter'}
                animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                drag={visibleSpecs.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.12}
                onDragEnd={handleDragEnd}
                className="relative w-full rounded-[26px] bg-[#FAF7F2] border border-[#111111]/12 p-4 sm:p-6 shadow-[0_20px_50px_-24px_rgba(17,17,17,0.14)] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center touch-pan-y cursor-grab active:cursor-grabbing"
              >

                {/* Crisp 16:9 Artwork Stage (Zero Blur, Uncropped Clarity) */}
                <div
                  onClick={() => openCaseStudy(currentSpec)}
                  className="group lg:col-span-7 relative w-full aspect-video rounded-2xl overflow-hidden bg-[#111111] border border-[#111111]/12 cursor-pointer"
                >
                  {!isImageBroken ? (
                    <img
                      src={currentSpec.imageSrc}
                      alt={currentSpec.imageAlt}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [currentSpec.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                    />
                  ) : (
                    <StudioPrismFallback
                      title={currentSpec.title}
                      accentHex={currentSpec.accentHex}
                    />
                  )}
                </div>

                {/* Minimalist Editorial Plaque (Portfolio-Matched Warm Paper Surface) */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6 py-1 sm:px-2">
                  <div className="space-y-4">
                    {/* Clean Unboxed Metadata Line */}
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#111111]/10">
                      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] truncate">
                        <span className="font-bold text-[#D95D39] tabular-nums shrink-0">
                          {currentSpec.num}
                        </span>
                        <span aria-hidden="true" className="text-[#111111]/25 shrink-0">
                          ·
                        </span>
                        <span className="text-[#111111]/75 truncate">
                          {currentSpec.eyebrow}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#111111]/55 tabular-nums shrink-0">
                        {currentSpec.year}
                      </span>
                    </div>

                    {/* Sharp Editorial Title & Signature Metric */}
                    <div className="space-y-2">
                      <h3 className="font-sans font-extrabold text-2xl sm:text-[28px] leading-[1.12] tracking-[-0.02em] text-[#111111]">
                        {currentSpec.title}
                      </h3>
                      <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#D95D39] font-medium">
                        {currentSpec.signatureLine}
                      </p>
                    </div>

                    {/* Unboxed Architecture Stack Summary (Clean Separators) */}
                    <div className="pt-1 font-mono text-[11.5px] text-[#111111]/65 flex flex-wrap items-center gap-x-2 gap-y-1">
                      {currentSpec.fallbackStack.map((tech, idx) => (
                        <React.Fragment key={tech}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#111111]/25">
                              ·
                            </span>
                          )}
                          <span>{tech}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Primary Action Strip + Inline Mobile Prev/Next Arrows */}
                  <div className="pt-5 border-t border-[#111111]/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openCaseStudy(currentSpec)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#D95D39] text-[#FAF7F2] font-sans font-semibold text-xs whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                      >
                        <span>Open Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </button>

                      <a
                        href={currentSpec.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${currentSpec.title} source on GitHub`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#111111]/18 bg-[#F7F3EB] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] text-[#111111] font-mono text-[11px] uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-colors duration-150"
                      >
                        <Github className="w-3.5 h-3.5 shrink-0" />
                        <span>Source</span>
                      </a>
                    </div>

                    {/* Touch / Mobile Prev-Next Arrows Right Next to Actions */}
                    {visibleSpecs.length > 1 && (
                      <div className="inline-flex md:hidden items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stepSlide(-1)}
                          aria-label="Previous project"
                          className="w-9 h-9 rounded-full border border-[#111111]/18 bg-[#F7F3EB] text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepSlide(1)}
                          aria-label="Next project"
                          className="w-9 h-9 rounded-full border border-[#111111]/18 bg-[#F7F3EB] text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>

        {/* 3. DIRECT-CLICK THUMBNAIL FILMSTRIP DOCK (INSTANT PROJECT JUMPING) */}
        <div
          aria-label="Project quick switcher"
          className="mt-5 flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 scrollbar-none lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0"
        >
          {visibleSpecs.map((spec, idx) => {
            const isSelected = idx === safeIndex;
            const thumbBroken = Boolean(failedImages[`thumb-${spec.id}`]);
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => jumpToIndex(idx)}
                className={`group w-[138px] sm:w-[160px] lg:w-auto shrink-0 snap-start text-left rounded-xl p-2 border transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#111111] border-[#111111] text-[#FAF7F2] shadow-sm'
                    : 'bg-[#FAF7F2]/85 border-[#111111]/10 text-[#111111]/80 hover:border-[#D95D39]/55 hover:bg-[#FAF7F2]'
                }`}
              >
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#111111] mb-2">
                  {!thumbBroken ? (
                    <img
                      src={spec.imageSrc}
                      alt={spec.shortLabel}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [`thumb-${spec.id}`]: true,
                        }))
                      }
                      className={`w-full h-full object-cover transition-transform duration-300 ${
                        isSelected
                          ? 'scale-[1.02]'
                          : 'opacity-90 group-hover:opacity-100 group-hover:scale-[1.03]'
                      }`}
                    />
                  ) : (
                    <StudioPrismFallback
                      title={spec.shortLabel}
                      accentHex={spec.accentHex}
                    />
                  )}
                </div>

                <div className="flex items-center gap-1.5 px-0.5">
                  <span
                    className={`font-mono text-[10px] font-bold tabular-nums shrink-0 ${
                      isSelected ? 'text-[#E59A38]' : 'text-[#D95D39]'
                    }`}
                  >
                    {spec.num}
                  </span>
                  <span className="font-sans text-[11.5px] font-semibold truncate">
                    {spec.shortLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
