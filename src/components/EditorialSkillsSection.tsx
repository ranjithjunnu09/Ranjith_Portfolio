import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  BadgeCheck,
  BarChart3,
  BookOpenCheck,
  Bot,
  Box,
  BrainCircuit,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Container,
  Cpu,
  Database,
  FileText,
  Flame,
  FolderGit2,
  Gauge,
  GitBranch,
  GitFork,
  GitMerge,
  Globe,
  Grid,
  HardDrive,
  Languages,
  Layers,
  Lightbulb,
  Link2,
  Lock,
  MessageSquare,
  Network,
  Plug,
  Scale,
  Search,
  Server,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Timer,
  Users,
  Webhook,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { FourPointStar } from './EditorialAsterisk';
import { MotionReveal, SPRING_TAB } from './MotionReveal';

type StageFilter = 'all' | 'models' | 'agents' | 'backend' | 'eval';
type DomainSurface = 'ivory' | 'charcoal' | 'sage';

interface SkillEntry {
  name: string;
  icon: LucideIcon;
  source: string;
  detail: string;
}

interface SkillDomain {
  num: string;
  title: string;
  stage: Exclude<StageFilter, 'all'>;
  surface: DomainSurface;
  badge?: string;
  skills: SkillEntry[];
}

const FILTER_BAR: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'All Domains (9)' },
  { id: 'models', label: '01 • Models & GenAI' },
  { id: 'agents', label: '02 • Agents, RAG & Frameworks' },
  { id: 'backend', label: '03 • Backend, Vectors & Cloud' },
  { id: 'eval', label: '04 • Evaluation & Strategy' },
];

const SKILL_DOMAINS: SkillDomain[] = [
  {
    num: '01',
    title: 'PROGRAMMING & DATA',
    stage: 'models',
    surface: 'ivory',
    skills: [
      {
        name: 'Python',
        icon: Code2,
        source: 'OPPORA.AI • SMARTNCODE • READFUSION',
        detail: 'Core production runtime across B2B multi-agent workflows, FastAPI microservices, and multimodal RAG pipelines.',
      },
      {
        name: 'SQL',
        icon: Database,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Structured data extraction, analytical query generation, and relational checkpoint inspection.',
      },
    ],
  },
  {
    num: '02',
    title: 'AI / ML FOUNDATIONS',
    stage: 'models',
    surface: 'ivory',
    skills: [
      {
        name: 'Machine Learning',
        icon: BrainCircuit,
        source: 'SMARTNCODE TECHNOLOGIES',
        detail: 'Empirical feature pipelines, ranking heuristics, and model evaluation workflows across enterprise datasets.',
      },
      {
        name: 'Deep Learning',
        icon: Network,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Transformer fine-tuning dynamics, gradient optimization, and representation learning across modalities.',
      },
      {
        name: 'Natural Language Processing (NLP)',
        icon: Languages,
        source: 'SMARTNCODE TECHNOLOGIES',
        detail: 'Production transformer NLP pipelines, entity extraction, and automated document classification.',
      },
      {
        name: 'Generative AI (GenAI)',
        icon: Sparkles,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'End-to-end generative applications shipped across B2B sales automation, multimodal RAG, and studio synthesis.',
      },
      {
        name: 'Large Language Models (LLMs)',
        icon: Bot,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Architected grounded reasoning pipelines, structured JSON outputs, and open-weight LLM deployments.',
      },
      {
        name: 'Data Analytics',
        icon: BarChart3,
        source: 'READFUSION & ANALYST AGENT',
        detail: 'Automated statistical profiling and executive KPI summaries driven by sandboxed Python execution.',
      },
    ],
  },
  {
    num: '03',
    title: 'GENERATIVE AI & LLM ENGINEERING',
    stage: 'models',
    surface: 'charcoal',
    skills: [
      {
        name: 'Prompt Engineering',
        icon: Terminal,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Deterministic system prompt contracts, few-shot rubrics, and self-critique chains preventing format drift.',
      },
      {
        name: 'LLM Fine-Tuning (LoRA, QLoRA)',
        icon: Sliders,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Fine-tuned Qwen3-8B via 4-bit QLoRA (r=64, 2.087% trainable params, val_loss 0.0530) for domain accuracy.',
      },
      {
        name: 'Embeddings',
        icon: Grid,
        source: 'OPPORA.AI & READFUSION',
        detail: 'Calibrated dense and multimodal embeddings (e5-large-v2, Gemini) for high-recall semantic retrieval.',
      },
      {
        name: 'Semantic Search',
        icon: Search,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Hybrid dense and lexical vector retrieval surfacing verified enterprise context with low-latency lookup.',
      },
      {
        name: 'Open-Weight Models (Qwen, Llama, DeepSeek, GLM, MiniMax)',
        icon: Cpu,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Evaluated and benchmarked Qwen, Llama, DeepSeek, GLM, and MiniMax across quality, latency, and unit cost.',
      },
    ],
  },
  {
    num: '04',
    title: 'AGENTIC AI & RAG',
    stage: 'agents',
    surface: 'ivory',
    skills: [
      {
        name: 'Agentic AI',
        icon: Workflow,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Stateful planning, tool calling, and self-corrective execution loops powering B2B sales automation.',
      },
      {
        name: 'AI Agents',
        icon: Bot,
        source: 'OPPORA.AI & AUTONOMOUS ANALYST',
        detail: 'Role-specialized autonomous agents executing multi-step research, outreach, and reporting tasks.',
      },
      {
        name: 'Multi-Agent Systems',
        icon: Share2,
        source: 'OPPORA.AI & MARKET ANALYST',
        detail: 'Coordinated planner, critic, and synthesis peer agents across LangGraph state machines.',
      },
      {
        name: 'Retrieval-Augmented Generation (RAG)',
        icon: BookOpenCheck,
        source: 'OPPORA.AI & READFUSION',
        detail: 'Production RAG architectures pairing Qdrant HNSW indexing with heuristic relevance grading.',
      },
      {
        name: 'RAG Pipelines',
        icon: GitMerge,
        source: 'SMARTNCODE & READFUSION',
        detail: 'Multimodal RAG pipelines extracting PDFs, tables, and diagrams into grounded, cited answers.',
      },
      {
        name: 'Tool Calling',
        icon: Wrench,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Schema-enforced function calling connecting LLM reasoning reliably to FastAPI, CRM, and Slack tools.',
      },
      {
        name: 'Model Context Protocol (MCP)',
        icon: Plug,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Standardized MCP tool servers enabling multi-agent workflows to access external APIs safely.',
      },
    ],
  },
  {
    num: '05',
    title: 'AI EVALUATION, GOVERNANCE & CONTROLS',
    stage: 'eval',
    surface: 'charcoal',
    skills: [
      {
        name: 'DeepEval',
        icon: ShieldCheck,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: '200+ automated DeepEval regression test cases verifying faithfulness, relevancy, and context recall.',
      },
      {
        name: 'LLM-as-a-Judge',
        icon: Scale,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Automated rubric-based quality scoring across prompt iterations and fine-tuned checkpoints.',
      },
      {
        name: 'Groundedness Evaluation',
        icon: CheckCircle2,
        source: 'OPPORA.AI & READFUSION',
        detail: 'Citation verification and context-faithfulness checks preventing unsupported model claims.',
      },
      {
        name: 'Model Benchmarking & Comparison',
        icon: Gauge,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Side-by-side benchmarking of open-weight and hosted models on accuracy, TTFT, and token economics.',
      },
      {
        name: 'Model Validation',
        icon: BadgeCheck,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Pre-release validation gates testing structured output contracts and edge-case failure modes.',
      },
      {
        name: 'Responsible AI',
        icon: Lock,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Deterministic guardrails, source grounding, and privacy-conscious handling of enterprise data.',
      },
      {
        name: 'Latency & Cost Analysis',
        icon: Timer,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Optimized vLLM inference and model sizing to achieve ~1.2s average latency with lower unit cost.',
      },
    ],
  },
  {
    num: '06',
    title: 'FRAMEWORKS & LIBRARIES',
    stage: 'agents',
    surface: 'ivory',
    skills: [
      {
        name: 'LangChain',
        icon: Link2,
        source: 'SMARTNCODE & READFUSION',
        detail: 'Composable document loaders, text splitters, and structured output chains across Python services.',
      },
      {
        name: 'LangGraph',
        icon: GitFork,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Stateful multi-agent orchestration graphs with conditional routing, retries, and human-in-the-loop hooks.',
      },
      {
        name: 'LangSmith',
        icon: Activity,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Step-by-step agent trace inspection, prompt latency profiling, and regression dataset runs.',
      },
      {
        name: 'AutoGen',
        icon: Users,
        source: 'R&D • MULTI-AGENT WORKFLOWS',
        detail: 'Prototyped multi-agent conversational collaboration and role-based task delegation patterns.',
      },
      {
        name: 'Hugging Face Transformers',
        icon: Box,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Model loading, tokenizer pipelines, and transformer sequence modeling for open-weight inference.',
      },
      {
        name: 'PEFT',
        icon: Layers,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Parameter-efficient LoRA and QLoRA adapter training and checkpoint merging.',
      },
      {
        name: 'Unsloth',
        icon: Zap,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Accelerated 4-bit QLoRA fine-tuning workflows cutting GPU memory footprint and training turnaround.',
      },
      {
        name: 'PyTorch',
        icon: Flame,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Deep learning tensor pipelines, custom evaluation scripts, and GPU inference workflows.',
      },
      {
        name: 'TensorFlow',
        icon: Cpu,
        source: 'FOUNDATIONS & R&D',
        detail: 'Neural network training diagnostics and multimodal experimentation workflows.',
      },
    ],
  },
  {
    num: '07',
    title: 'BACKEND, APIS & VECTOR STORES',
    stage: 'backend',
    surface: 'ivory',
    skills: [
      {
        name: 'FastAPI',
        icon: Zap,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Asynchronous Python REST microservices powering B2B agent workflows and multimodal API endpoints.',
      },
      {
        name: 'REST APIs',
        icon: Globe,
        source: 'SMARTNCODE TECHNOLOGIES',
        detail: 'Engineered production REST endpoints connecting Generative AI pipelines directly into client apps.',
      },
      {
        name: 'API Integration',
        icon: Webhook,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Integrated CRM webhooks, Slack events, and external LLM provider APIs with resilient retries.',
      },
      {
        name: 'vLLM',
        icon: Server,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Served fine-tuned Qwen3-8B on L40S GPUs with continuous batching at ~1.2s average response latency.',
      },
      {
        name: 'Qdrant',
        icon: Database,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Production HNSW vector database with metadata filtering and hybrid retrieval scoring.',
      },
      {
        name: 'FAISS',
        icon: HardDrive,
        source: 'READFUSION & MARKET ANALYST',
        detail: 'Local high-speed dense vector indexing for offline document and research retrieval.',
      },
      {
        name: 'ChromaDB',
        icon: Layers,
        source: 'READFUSION (MULTIMODAL RAG)',
        detail: 'Persistent embedding store supporting multimodal PDF, table, and diagram similarity lookup.',
      },
    ],
  },
  {
    num: '08',
    title: 'CLOUD & DEVELOPER TOOLS',
    stage: 'backend',
    surface: 'ivory',
    skills: [
      {
        name: 'Microsoft Azure',
        icon: Cloud,
        source: 'ENTERPRISE CLOUD DEPLOYMENT',
        detail: 'Cloud infrastructure, containerized AI service hosting, and enterprise deployment workflows.',
      },
      {
        name: 'Docker',
        icon: Container,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Containerized FastAPI backends, vector databases, and inference workers for reproducible deploys.',
      },
      {
        name: 'Git',
        icon: GitBranch,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Clean version control, feature branching, and reproducible model experiment tracking.',
      },
      {
        name: 'GitHub',
        icon: FolderGit2,
        source: '18+ PUBLIC AI REPOSITORIES',
        detail: 'Published open-source RAG, LangGraph, and audio intelligence architectures at @ranjithjunnu09.',
      },
    ],
  },
  {
    num: '09',
    title: 'PROFESSIONAL SKILLS',
    stage: 'eval',
    surface: 'sage',
    badge: 'DELIVERY & LEADERSHIP',
    skills: [
      {
        name: 'Technical Documentation',
        icon: FileText,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Authored system architecture specs, API contracts, and operational runbooks for engineering teams.',
      },
      {
        name: 'Stakeholder Communication',
        icon: MessageSquare,
        source: 'OPPORA.AI & SMARTNCODE',
        detail: 'Aligned product leadership and clients on model trade-offs, latency budgets, and evaluation outcomes.',
      },
      {
        name: 'Analytical Problem-Solving',
        icon: Lightbulb,
        source: 'OPPORA.AI (PETABYTZ TECHNOLOGIES)',
        detail: 'Diagnosed retrieval recall gaps, prompt regressions, and latency bottlenecks in live production.',
      },
      {
        name: 'Business Requirement Analysis',
        icon: Compass,
        source: 'SMARTNCODE & OPPORA.AI',
        detail: 'Translated B2B sales and document automation goals into measurable, ROI-positive AI architectures.',
      },
    ],
  },
];

const ALL_SKILL_LOOKUP = new Map<string, SkillEntry>(
  SKILL_DOMAINS.flatMap((d) => d.skills).map((item) => [item.name, item])
);

export const EditorialSkillsSection: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeStage, setActiveStage] = useState<StageFilter>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [pinnedSkill, setPinnedSkill] = useState<string | null>(null);

  const selectedSkillName = hoveredSkill ?? pinnedSkill;
  const telemetry = selectedSkillName ? ALL_SKILL_LOOKUP.get(selectedSkillName) ?? null : null;

  return (
    <section
      id="skills"
      className="py-20 md:py-28 border-t border-[#111111]/10"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* 1. EDITORIAL HEADER (12-COL SPLIT) */}
        <MotionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 font-sans font-semibold text-[11px] uppercase tracking-[0.14em] text-[#D95D39]">
              <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
              <span>05 • TECHNICAL SKILLS</span>
            </div>

            <h2 className="text-[#111111]">
              <span className="font-poster font-extrabold uppercase text-[clamp(3rem,4.8vw,4.4rem)] leading-[0.92] tracking-[-0.02em]">
                TECHNICAL{' '}
              </span>
              <span className="font-cursive font-bold text-[#D95D39] text-[clamp(3.4rem,5.2vw,4.8rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
                capabilities.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="font-sans text-[15px] leading-[1.65] text-[#111111]/72 max-w-lg lg:ml-auto">
              End-to-end engineering proficiency across foundation models, multi-agent orchestration, retrieval infrastructure, evaluation controls, and enterprise delivery.
            </p>
          </div>
        </MotionReveal>

        {/* FILTER TABS */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {FILTER_BAR.map((tab) => {
            const isActive = activeStage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveStage((prev) =>
                    prev === tab.id && tab.id !== 'all' ? 'all' : tab.id
                  )
                }
                id={`btn-skill-stage-${tab.id}`}
                aria-pressed={isActive}
                className={`relative px-3.5 py-2 rounded-full font-mono text-[11px] font-medium tracking-[0.04em] whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[#F7F3EB]'
                    : 'text-[#111111]/75 border border-[#111111]/15 bg-[#FAF7F2]/80 hover:border-[#111111]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="skills-domain-filter"
                    transition={SPRING_TAB}
                    className="absolute inset-0 rounded-full bg-[#111111]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2. CLEAN, ALIGNED 3x3 ARCHITECTURAL MATRIX (2-TONE SURFACE SYSTEM) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {SKILL_DOMAINS.map((domain) => {
            const isHighlighted =
              activeStage === 'all' || activeStage === domain.stage;
            const isCharcoal = domain.surface === 'charcoal';
            const isSage = domain.surface === 'sage';

            const cardClass = isCharcoal
              ? 'bg-[#111111] border-white/12 text-[#FAF7F2]'
              : isSage
              ? 'bg-[#DCE2DF]/65 border-[#111111]/12 text-[#111111]'
              : 'bg-[#FAF7F2] border-[#111111]/12 text-[#111111]';

            return (
              <article
                key={domain.num}
                className={`rounded-xl border p-6 flex flex-col transition-all duration-300 ${cardClass} ${
                  isHighlighted
                    ? 'opacity-100 hover:border-[#D95D39]/50'
                    : 'opacity-30'
                }`}
              >
                {/* Domain Header */}
                <div
                  className={`flex flex-wrap items-baseline justify-between gap-2 pb-3.5 mb-4 border-b ${
                    isCharcoal ? 'border-white/12' : 'border-[#111111]/12'
                  }`}
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                        isCharcoal
                          ? 'text-[#E59A38]'
                          : isSage
                          ? 'text-[#111111]'
                          : 'text-[#D95D39]'
                      }`}
                    >
                      {domain.num}
                    </span>
                    <span
                      aria-hidden="true"
                      className={isCharcoal ? 'text-white/30' : 'text-[#111111]/30'}
                    >
                      •
                    </span>
                    <h3
                      className={`font-sans font-bold text-xs tracking-[0.09em] uppercase ${
                        isCharcoal ? 'text-[#E59A38]' : 'text-[#111111]'
                      }`}
                    >
                      {domain.title}
                    </h3>
                  </div>

                  {domain.badge && (
                    <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#D95D39]">
                      {domain.badge}
                    </span>
                  )}
                </div>

                {/* Tactile Icon-Chips */}
                <div className="flex flex-wrap gap-2 content-start">
                  {domain.skills.map((entry) => {
                    const Icon = entry.icon;
                    const isActive = selectedSkillName === entry.name;
                    const usesDarkChip = isCharcoal || isSage;

                    const chipStyle = usesDarkChip
                      ? isCharcoal
                        ? isActive
                          ? 'bg-[#E59A38] border-[#E59A38] text-[#111111]'
                          : 'bg-white/[0.06] border-white/15 text-[#FAF7F2] hover:bg-white/[0.12] hover:border-[#E59A38]/70'
                        : isActive
                        ? 'bg-[#D95D39] border-[#D95D39] text-[#FAF7F2]'
                        : 'bg-[#111111] border-[#111111] text-[#FAF7F2] hover:bg-[#111111]/90 hover:border-[#D95D39]'
                      : isActive
                      ? 'bg-[#111111] border-[#111111] text-[#FAF7F2]'
                      : 'bg-[#F7F3EB] border-[#111111]/12 text-[#111111]/88 hover:bg-[#111111] hover:text-[#FAF7F2] hover:border-[#111111]';

                    const iconColor = isActive
                      ? isCharcoal
                        ? 'text-[#111111]'
                        : 'text-[#FAF7F2]'
                      : usesDarkChip
                      ? 'text-[#E59A38]'
                      : 'text-[#D95D39] group-hover/chip:text-[#E59A38]';

                    return (
                      <motion.button
                        key={entry.name}
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                        onMouseEnter={() => setHoveredSkill(entry.name)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        onFocus={() => setHoveredSkill(entry.name)}
                        onBlur={() => setHoveredSkill(null)}
                        onClick={() =>
                          setPinnedSkill((prev) =>
                            prev === entry.name ? null : entry.name
                          )
                        }
                        aria-pressed={pinnedSkill === entry.name}
                        className={`group/chip rounded-lg px-3 py-1.5 flex items-center gap-2 font-['JetBrains_Mono'] text-[11.5px] border transition-colors cursor-pointer text-left ${chipStyle}`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 transition-colors ${iconColor}`}
                          strokeWidth={2}
                        />
                        <span>{entry.name}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        {/* 4. BOTTOM ACTIVE TELEMETRY READOUT BAR */}
        <div
          aria-live="polite"
          className="rounded-xl bg-[#111111] text-[#FAF7F2] border border-white/12 px-5 py-4 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          {selectedSkillName && telemetry ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E59A38] shrink-0">
                <FourPointStar className="w-2.5 h-2.5 text-[#D95D39]" />
                <span>{selectedSkillName}</span>
              </span>
              <span aria-hidden="true" className="text-white/30">
                •
              </span>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#D95D39] shrink-0">
                {telemetry.source}
              </span>
              <span aria-hidden="true" className="text-white/30">
                —
              </span>
              <span className="font-sans text-[13.5px] text-[#FAF7F2]/88">
                {telemetry.detail}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-mono text-[11.5px] tracking-[0.06em] uppercase text-[#FAF7F2]/75">
              <FourPointStar className="w-2.5 h-2.5 text-[#E59A38] shrink-0" />
              <span>
                HOVER OR TAP ANY SKILL CHIP TO INSPECT PRODUCTION DEPLOYMENT TELEMETRY
              </span>
            </div>
          )}

          {pinnedSkill && (
            <button
              type="button"
              onClick={() => setPinnedSkill(null)}
              className="font-mono text-[10.5px] uppercase tracking-wider text-[#E59A38] hover:underline shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
