import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCw } from 'lucide-react';
import { Project } from '../types';
import { FourPointStar } from './EditorialAsterisk';
import { ProjectArchitectureVisual } from './ProjectArchitectureVisual';
import { SPRING_TAB } from './MotionReveal';

type FilterId = 'all' | 'rag' | 'agentic' | 'multimodal';

interface PipelineStep {
  num: string;
  label: string;
  detail: string;
}

interface FlagshipSpec {
  id: string;
  num: string;
  filters: Exclude<FilterId, 'all'>[];
  eyebrow: string;
  year: string;
  title: string;
  description: string;
  pills: string[];
  surface: 'charcoal' | 'ivory' | 'sage' | 'stone';
  steps: [PipelineStep, PipelineStep, PipelineStep];
  highlight: string;
  githubUrl: string;
}

const FLAGSHIP_SPECS: FlagshipSpec[] = [
  {
    id: 'gh-readfusion',
    num: '01',
    filters: ['rag'],
    eyebrow: 'FLAGSHIP • RAG PIPELINE',
    year: '2025',
    title: 'ReadFusion — Multimodal RAG',
    description:
      'Multimodal Retrieval-Augmented Generation engine parsing PDFs, tables, and diagrams into cited answers.',
    pills: ['Python', 'Gemini Multimodal', 'Streamlit'],
    surface: 'charcoal',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Extracts OCR text, structured tables, and high-res diagram crops from mixed PDFs.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'Indexes multimodal embeddings and retrieves top-k visual and textual chunks.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Synthesizes grounded Gemini answers with inline page citations inside Streamlit.',
      },
    ],
    highlight:
      'Preserved diagram page crops alongside text embeddings so chart-heavy technical queries stay accurately grounded.',
    githubUrl: 'https://github.com/ranjithjunnu09/ReadFusion',
  },
  {
    id: 'gh-autonomous-analyst-agent',
    num: '02',
    filters: ['agentic'],
    eyebrow: 'AGENTIC SYSTEMS',
    year: '2025',
    title: 'Autonomous Analyst Agent',
    description:
      'Multi-agent analytics system powered by Gemini 2.5 Flash, LangGraph, and FastAPI for executive insights.',
    pills: ['LangGraph', 'Gemini 2.5 Flash', 'FastAPI'],
    surface: 'ivory',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Ingests raw CSV/Parquet datasets and Slack analytical requests via FastAPI hooks.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'LangGraph planner generates sandboxed Python statistical scripts with retry edges.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Validates computed metrics and publishes structured executive reports automatically.',
      },
    ],
    highlight:
      'Separated planning from sandboxed Python execution to eliminate arithmetic hallucinations on tabular KPIs.',
    githubUrl: 'https://github.com/ranjithjunnu09/autonomous-analyst-agent',
  },
  {
    id: 'gh-ai-rag-agent',
    num: '03',
    filters: ['rag', 'agentic'],
    eyebrow: 'RAG PIPELINE',
    year: '2025',
    title: 'LangGraph RAG AI Agent',
    description:
      'Stateful retrieval agent featuring adaptive query routing, hybrid semantic search, and context grading.',
    pills: ['Python', 'LangGraph', 'Hybrid RAG'],
    surface: 'sage',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Decomposes complex multi-hop prompts and routes queries to targeted vector indices.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'Combines BM25 lexical and dense embeddings with a CRAG relevance self-grader.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Runs hallucination checks and rewrites queries automatically when context scores low.',
      },
    ],
    highlight:
      'Added a lightweight CRAG relevance gate before generation, preventing noisy retrieval chunks from reaching the LLM.',
    githubUrl: 'https://github.com/ranjithjunnu09/AI-RAG-AGENT',
  },
  {
    id: 'gh-realtime-audio-platform',
    num: '04',
    filters: ['multimodal'],
    eyebrow: 'MULTIMODAL & AUDIO',
    year: '2026',
    title: 'Real-Time Audio Intelligence Platform',
    description:
      'Low-latency speech analytics engine processing live audio feeds for transcription and intent detection.',
    pills: ['Python', 'Streaming ASR', 'NLP'],
    surface: 'charcoal',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Ingests 16kHz PCM audio streams with sliding-window VAD voice framing.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'Streams real-time ASR transcripts through entity extraction and sentiment scoring.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Emits structured intent events, mood recommendations, and live call summaries.',
      },
    ],
    highlight:
      'Used overlapping sliding-window buffers so entity extraction begins mid-utterance with sub-second turnaround.',
    githubUrl:
      'https://github.com/ranjithjunnu09/Real-Time-Audio-Intelligence-Conversational-Analytics-Platform',
  },
  {
    id: 'gh-agentic-ai-market-analyst',
    num: '05',
    filters: ['agentic'],
    eyebrow: 'AGENTIC SYSTEMS',
    year: '2025',
    title: 'Agentic AI Market Analyst',
    description:
      'Offline multi-agent simulation framework modeling competitive market dynamics and deterministic research briefs.',
    pills: ['Multi-Agent', 'Python', 'Local LLM'],
    surface: 'ivory',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Loads local filings, macro indicators, and competitor transcripts without cloud egress.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'Macro Researcher and Risk Critic agents debate theses across structured rounds.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Synthesis Lead converges peer critiques into a schema-validated decision brief.',
      },
    ],
    highlight:
      'Enforced an adversarial Risk Critic pass prior to final synthesis, cutting one-sided conviction bias offline.',
    githubUrl: 'https://github.com/ranjithjunnu09/Agentic-AI-Market-Analyst',
  },
  {
    id: 'gh-ai-multimodal-studio',
    num: '06',
    filters: ['multimodal'],
    eyebrow: 'FULL-STACK & MULTIMODAL',
    year: '2025',
    title: 'AI Multimodal Studio',
    description:
      'Full-stack multimodal workbench on FastAPI orchestrating Gemini text, vision, and structured pipelines.',
    pills: ['FastAPI', 'Python', 'Gemini AI'],
    surface: 'stone',
    steps: [
      {
        num: '01',
        label: 'Input & Parsing',
        detail: 'Accepts prompts, visual frames, and Pydantic schema contracts via async FastAPI.',
      },
      {
        num: '02',
        label: 'Reasoning & Retrieval',
        detail: 'Routes workloads dynamically across Gemini text, vision, and constrained JSON modes.',
      },
      {
        num: '03',
        label: 'Deterministic Output',
        detail: 'Streams validated responses and typed JSON payloads back to the studio workbench.',
      },
    ],
    highlight:
      'Unified text, vision, and schema-constrained JSON routes behind one typed async FastAPI router.',
    githubUrl: 'https://github.com/ranjithjunnu09/AI-Multimodal-Studio',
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

interface EditorialProjectsSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export const EditorialProjectsSection: React.FC<EditorialProjectsSectionProps> = ({
  projects,
  onSelectProject,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });
  const hasDraggedRef = useRef(false);

  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const visibleSpecs = useMemo(() => {
    if (activeFilter === 'all') return FLAGSHIP_SPECS;
    return FLAGSHIP_SPECS.filter((spec) => spec.filters.includes(activeFilter));
  }, [activeFilter]);

  const syncScrollMetrics = () => {
    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, el.scrollLeft / maxScroll)) : 1;
    setScrollProgress(ratio);
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft < maxScroll - 8);
    setActiveIndex(
      maxScroll > 0 ? Math.round(ratio * Math.max(0, visibleSpecs.length - 1)) : 0
    );
  };

  useEffect(() => {
    syncScrollMetrics();
    const ro = new ResizeObserver(syncScrollMetrics);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', syncScrollMetrics);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncScrollMetrics);
    };
  }, [visibleSpecs.length]);

  const handleSelectFilter = (filterId: FilterId) => {
    setActiveFilter(filterId);
    setActiveIndex(0);
    setScrollProgress(0);
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const navigateBy = (direction: -1 | 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const stepPx = Math.min(504, Math.max(320, el.clientWidth * 0.45));
    el.scrollBy({ left: direction * stepPx, behavior: 'smooth' });
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !viewportRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: viewportRef.current.scrollLeft,
    };
    hasDraggedRef.current = false;
    setIsDragging(true);
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !viewportRef.current) return;
    const delta = e.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      hasDraggedRef.current = true;
    }
    if (hasDraggedRef.current) {
      viewportRef.current.scrollLeft = dragStateRef.current.startScrollLeft - delta;
    }
  };

  const endViewportDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      hasDraggedRef.current = false;
    }, 0);
  };

  const toggleFlip = (id: string) => {
    if (hasDraggedRef.current) return;
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openCaseStudy = (spec: FlagshipSpec) => {
    const base = projectMap.get(spec.id);
    const merged: Project = base
      ? {
          ...base,
          title: spec.title,
          description: spec.description,
          githubUrl: spec.githubUrl,
        }
      : {
          id: spec.id,
          title: spec.title,
          subtitle: spec.eyebrow,
          category: 'Creative AI & Tools',
          featured: true,
          thumbnail: '',
          images: [],
          description: spec.description,
          longDescription: spec.description,
          tags: spec.pills,
          metrics: [],
          duration: spec.year,
          year: Number(spec.year) || 2025,
          role: 'AI Systems Architect',
          highlights: [spec.highlight],
          githubUrl: spec.githubUrl,
        };
    onSelectProject(merged);
  };

  return (
    <section
      id="projects"
      className="relative py-20 border-t border-[#111111]/10"
    >
      <div className="overflow-hidden">
        {/* 1. FULL-WIDTH TOP EDITORIAL HEADER BAR */}
        <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 mb-7 lg:mb-8">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            {/* Left: Eyebrow + Mixed Display/Cursive Headline */}
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 font-sans font-semibold text-[11px] uppercase tracking-[0.14em] text-[#D95D39]">
                <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
                <span>04 • SELECTED WORK</span>
              </div>

              <h2 className="text-[#111111]">
                <span className="font-poster font-extrabold uppercase text-[clamp(3rem,4.5vw,4.2rem)] leading-[0.92] tracking-[-0.02em]">
                  SELECTED{' '}
                </span>
                <span className="font-cursive font-bold text-[#D95D39] text-[clamp(3.4rem,5vw,4.6rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
                  work.
                </span>
              </h2>
            </div>

            {/* Right: Filter Pills + Circular Arrows + GitHub Archive Link */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between xl:justify-end gap-4 flex-wrap">
              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectFilter(tab.id)}
                      id={`btn-filter-${tab.id}`}
                      className={`relative px-3.5 py-2 rounded-full font-sans text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'text-[#F7F3EB]'
                          : 'text-[#111111]/75 border border-[#111111]/18 bg-[#FAF7F2]/80 hover:border-[#111111]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="editorial-project-filter"
                          transition={SPRING_TAB}
                          className="absolute inset-0 rounded-full bg-[#111111]"
                        />
                      )}
                      <span className="relative z-10">
                        {tab.label} ({tab.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Arrow Controls + Archive Link */}
              <div className="flex items-center gap-3.5">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateBy(-1)}
                    disabled={!canScrollPrev}
                    aria-label="Previous project card"
                    className="w-10 h-10 rounded-full border border-[#111111]/20 bg-[#FAF7F2] hover:border-[#111111] hover:bg-[#111111] hover:text-[#F7F3EB] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateBy(1)}
                    disabled={!canScrollNext}
                    aria-label="Next project card"
                    className="w-10 h-10 rounded-full border border-[#111111]/20 bg-[#FAF7F2] hover:border-[#111111] hover:bg-[#111111] hover:text-[#F7F3EB] disabled:opacity-35 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <a
                  href="https://github.com/ranjithjunnu09?tab=repositories"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-instrument italic text-[15px] text-[#111111]/75 hover:text-[#D95D39] transition-colors whitespace-nowrap"
                >
                  <span>Explore all 17 GitHub repos</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 2. FULL-BLEED HORIZONTAL DRAG & SCROLL TRACK + INTERACTIVE 3D FLIP CARDS */}
        <div
          ref={viewportRef}
          onScroll={syncScrollMetrics}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={endViewportDrag}
          onPointerCancel={endViewportDrag}
          onPointerLeave={endViewportDrag}
          className={`w-full overflow-x-auto scrollbar-none ${
            isDragging
              ? 'cursor-grabbing scroll-auto'
              : 'cursor-grab scroll-smooth snap-x snap-mandatory'
          }`}
        >
          <div className="flex items-stretch gap-6 w-max pl-5 sm:pl-8 lg:pl-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] pr-6 sm:pr-10 lg:pr-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] py-2">
            {visibleSpecs.map((spec) => {
              const isFlipped = Boolean(flippedIds[spec.id]);
              const isDarkFront = spec.surface === 'charcoal';
              const isHovered = hoveredCardId === spec.id;

              const frontSurfaceClass =
                spec.surface === 'charcoal'
                  ? 'bg-[#111111] border-white/14 text-[#FAF7F2]'
                  : spec.surface === 'sage'
                  ? 'bg-[#DCE2DF] border-[#111111]/12 text-[#111111]'
                  : spec.surface === 'stone'
                  ? 'bg-[#EFECE6] border-[#111111]/14 text-[#111111]'
                  : 'bg-[#FAF7F2] border-[#111111]/12 text-[#111111]';

              // Back Face contrasts cleanly with Front Face
              const backIsDark = !isDarkFront;

              return (
                <div
                  key={spec.id}
                  id={`project-card-${spec.id}`}
                  style={{ perspective: 1200 }}
                  className="w-[86vw] sm:w-[440px] lg:w-[460px] xl:w-[480px] h-[500px] shrink-0 snap-center select-none"
                  onMouseEnter={() => setHoveredCardId(spec.id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                >
                  <motion.div
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
                    style={{ transformStyle: 'preserve-3d' }}
                    onClick={() => toggleFlip(spec.id)}
                    className="relative w-full h-full cursor-pointer"
                  >
                    {/* ===================================================== */}
                    {/* FRONT FACE (Visual + Editorial Overview)              */}
                    {/* ===================================================== */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className={`absolute inset-0 rounded-2xl border p-6 flex flex-col justify-between shadow-[0_18px_44px_-18px_rgba(17,17,17,0.18)] ${frontSurfaceClass}`}
                    >
                      {/* Top Row: Category + Year | Flip Blueprint ↻ */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em]">
                          <span
                            className={`font-semibold ${
                              isDarkFront ? 'text-[#E59A38]' : 'text-[#D95D39]'
                            }`}
                          >
                            {spec.eyebrow}
                          </span>
                          <span aria-hidden="true" className={isDarkFront ? 'text-white/35' : 'text-[#111111]/35'}>
                            •
                          </span>
                          <span className={isDarkFront ? 'text-[#FAF7F2]/55 tabular-nums' : 'text-[#111111]/55 tabular-nums'}>
                            {spec.year}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlip(spec.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] font-medium transition-colors cursor-pointer shrink-0 ${
                            isDarkFront
                              ? 'bg-white/8 hover:bg-[#E59A38] text-[#FAF7F2] hover:text-[#111111] border border-white/15'
                              : 'bg-[#F7F3EB] hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] border border-[#111111]/15'
                          }`}
                        >
                          <span>Flip Blueprint</span>
                          <RotateCw className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Middle: Custom Coded SVG Architectural Diagram (210px height) */}
                      <ProjectArchitectureVisual projectId={spec.id} hovered={isHovered} />

                      {/* Bottom: Title + Complete 2-Line Description + 3 Stack Pills */}
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <h3
                            className={`font-sans font-bold text-[22px] leading-snug tracking-[-0.015em] ${
                              isDarkFront ? 'text-[#FAF7F2]' : 'text-[#111111]'
                            }`}
                          >
                            {spec.title}
                          </h3>
                          <p
                            className={`font-sans text-[13.5px] leading-[1.58] ${
                              isDarkFront ? 'text-[#FAF7F2]/75' : 'text-[#111111]/75'
                            }`}
                          >
                            {spec.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {spec.pills.map((pill) => (
                            <span
                              key={pill}
                              className={`px-2.5 py-1 rounded-full font-mono text-[11px] whitespace-nowrap ${
                                isDarkFront
                                  ? 'bg-white/6 border border-white/12 text-[#FAF7F2]/85'
                                  : 'bg-[#F7F3EB] border border-[#111111]/12 text-[#111111]/80'
                              }`}
                            >
                              {pill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* ===================================================== */}
                    {/* BACK FACE (Engineered System Blueprint & Links)       */}
                    {/* ===================================================== */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className={`absolute inset-0 rounded-2xl border p-6 flex flex-col justify-between shadow-[0_18px_44px_-18px_rgba(17,17,17,0.22)] ${
                        backIsDark
                          ? 'bg-[#111111] border-white/14 text-[#FAF7F2]'
                          : 'bg-[#FAF7F2] border-[#111111]/14 text-[#111111]'
                      }`}
                    >
                      {/* Top Bar: Spec Label + ← Front View */}
                      <div className="flex items-center justify-between gap-3 pb-3 border-b border-current/12">
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${
                            backIsDark ? 'text-[#E59A38]' : 'text-[#D95D39]'
                          }`}
                        >
                          {spec.num} • SYSTEM BLUEPRINT
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlip(spec.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10.5px] font-medium transition-colors cursor-pointer ${
                            backIsDark
                              ? 'bg-white/8 hover:bg-white/15 text-[#FAF7F2] border border-white/15'
                              : 'bg-[#F7F3EB] hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] border border-[#111111]/15'
                          }`}
                        >
                          <ArrowLeft className="w-3 h-3" />
                          <span>Front View</span>
                        </button>
                      </div>

                      {/* System Architecture Flow: 3 Numbered Steps */}
                      <div className="space-y-2.5 my-auto py-2">
                        <div
                          className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                            backIsDark ? 'text-[#FAF7F2]/50' : 'text-[#111111]/55'
                          }`}
                        >
                          System Architecture Flow
                        </div>
                        <div className="space-y-2">
                          {spec.steps.map((step, sIdx) => (
                            <div key={step.num} className="relative flex items-start gap-3">
                              <div className="flex flex-col items-center shrink-0 pt-0.5">
                                <span
                                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                                    backIsDark
                                      ? 'bg-[#E59A38]/18 text-[#E59A38] border border-[#E59A38]/45'
                                      : 'bg-[#D95D39]/12 text-[#D95D39] border border-[#D95D39]/45'
                                  }`}
                                >
                                  {step.num}
                                </span>
                                {sIdx < spec.steps.length - 1 && (
                                  <span
                                    aria-hidden="true"
                                    className={`w-px h-4 mt-1 ${
                                      backIsDark ? 'bg-white/20' : 'bg-[#111111]/20'
                                    }`}
                                  />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-sans font-bold text-[12.5px] leading-tight">
                                  {step.label}
                                </div>
                                <p
                                  className={`font-sans text-[12px] leading-[1.45] mt-0.5 ${
                                    backIsDark ? 'text-[#FAF7F2]/72' : 'text-[#111111]/72'
                                  }`}
                                >
                                  {step.detail}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Key Engineering Highlight */}
                        <div
                          className={`mt-2 rounded-xl p-3 border ${
                            backIsDark
                              ? 'bg-white/[0.04] border-white/10'
                              : 'bg-[#F7F3EB] border-[#111111]/10'
                          }`}
                        >
                          <div
                            className={`font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                              backIsDark ? 'text-[#E59A38]' : 'text-[#D95D39]'
                            }`}
                          >
                            Key Engineering Highlight
                          </div>
                          <p
                            className={`font-sans text-[12px] leading-[1.48] mt-1 ${
                              backIsDark ? 'text-[#FAF7F2]/85' : 'text-[#111111]/82'
                            }`}
                          >
                            {spec.highlight}
                          </p>
                        </div>
                      </div>

                      {/* Direct Action Footer: Full-Width Split Buttons */}
                      <div className="grid grid-cols-2 gap-2.5 pt-2">
                        <a
                          href={spec.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full font-sans font-semibold text-[11.5px] transition-colors whitespace-nowrap ${
                            backIsDark
                              ? 'bg-white/10 hover:bg-white/20 text-[#FAF7F2] border border-white/15'
                              : 'bg-[#F7F3EB] hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] border border-[#111111]/20'
                          }`}
                        >
                          <span>View GitHub Repo</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </a>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCaseStudy(spec);
                          }}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full font-sans font-semibold text-[11.5px] transition-colors whitespace-nowrap cursor-pointer ${
                            backIsDark
                              ? 'bg-[#E59A38] hover:bg-[#d88c28] text-[#111111]'
                              : 'bg-[#111111] hover:bg-[#D95D39] text-[#F7F3EB]'
                          }`}
                        >
                          <span>Case Study</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. BOTTOM ARCHITECTURAL PROGRESS BAR */}
        <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 mt-6 lg:mt-7">
          <div className="relative h-px w-full bg-[#111111]/12 overflow-hidden">
            <div
              style={{
                transform: `scaleX(${Math.max(0.16, scrollProgress)})`,
              }}
              className="h-full w-full origin-left bg-[#D95D39] transition-transform duration-150"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#111111]/60">
            <span className="tabular-nums font-semibold text-[#111111]">
              {String(activeIndex + 1).padStart(2, '0')} —{' '}
              {String(visibleSpecs.length).padStart(2, '0')}
            </span>
            <span className="text-[10.5px] tracking-[0.12em]">
              DRAG, USE ARROWS, OR FLIP ANY CARD TO INSPECT ARCHITECTURE
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
