import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Atom,
  BadgeCheck,
  BarChart3,
  BookOpenCheck,
  Bot,
  Box,
  Braces,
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
  Layout,
  Lightbulb,
  Link2,
  Lock,
  MessageSquare,
  Network,
  Palette,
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
import { EASE_EDITORIAL, MotionReveal, SPRING_TAB } from './MotionReveal';

type StageFilter = 'all' | 'models' | 'agents' | 'backend' | 'eval';

interface SkillEntry {
  name: string;
  icon: LucideIcon;
}

interface SkillDomain {
  num: string;
  title: string;
  stage: Exclude<StageFilter, 'all'>;
  stageLabel: string;
  skills: SkillEntry[];
}

const FILTER_BAR: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'All Domains (9)' },
  { id: 'models', label: 'Models & Data' },
  { id: 'agents', label: 'Agents & RAG' },
  { id: 'backend', label: 'Backend & Cloud' },
  { id: 'eval', label: 'Eval & Delivery' },
];

const SKILL_DOMAINS: SkillDomain[] = [
  {
    num: '01',
    title: 'Programming & Data',
    stage: 'models',
    stageLabel: 'Models & Data',
    skills: [
      { name: 'Python', icon: Code2 },
      { name: 'SQL', icon: Database },
      { name: 'React.js', icon: Atom },
      { name: 'JavaScript', icon: Braces },
      { name: 'HTML', icon: Layout },
      { name: 'CSS', icon: Palette },
    ],
  },
  {
    num: '02',
    title: 'AI / ML Foundations',
    stage: 'models',
    stageLabel: 'Models & Data',
    skills: [
      { name: 'Machine Learning', icon: BrainCircuit },
      { name: 'Deep Learning', icon: Network },
      { name: 'NLP', icon: Languages },
      { name: 'Generative AI', icon: Sparkles },
      { name: 'LLMs', icon: Bot },
      { name: 'Data Analytics', icon: BarChart3 },
    ],
  },
  {
    num: '03',
    title: 'GenAI & LLM Engineering',
    stage: 'models',
    stageLabel: 'Models & Data',
    skills: [
      { name: 'Prompt Engineering', icon: Terminal },
      { name: 'LoRA & QLoRA', icon: Sliders },
      { name: 'Embeddings', icon: Grid },
      { name: 'Semantic Search', icon: Search },
      { name: 'Qwen / Llama / DeepSeek', icon: Cpu },
      { name: 'GLM & MiniMax', icon: Cpu },
    ],
  },
  {
    num: '04',
    title: 'Agentic AI & RAG',
    stage: 'agents',
    stageLabel: 'Agents & RAG',
    skills: [
      { name: 'Agentic AI', icon: Workflow },
      { name: 'AI Agents', icon: Bot },
      { name: 'Multi-Agent Systems', icon: Share2 },
      { name: 'CRAG & RAG', icon: BookOpenCheck },
      { name: 'RAG Pipelines', icon: GitMerge },
      { name: 'Tool Calling', icon: Wrench },
      { name: 'MCP Protocol', icon: Plug },
    ],
  },
  {
    num: '05',
    title: 'Frameworks & Libraries',
    stage: 'agents',
    stageLabel: 'Agents & RAG',
    skills: [
      { name: 'LangGraph', icon: GitFork },
      { name: 'LangChain', icon: Link2 },
      { name: 'LangSmith', icon: Activity },
      { name: 'AutoGen', icon: Users },
      { name: 'Hugging Face', icon: Box },
      { name: 'PEFT', icon: Layers },
      { name: 'Unsloth', icon: Zap },
      { name: 'PyTorch', icon: Flame },
      { name: 'TensorFlow', icon: Cpu },
    ],
  },
  {
    num: '06',
    title: 'Backend, APIs & Vectors',
    stage: 'backend',
    stageLabel: 'Backend & Cloud',
    skills: [
      { name: 'FastAPI', icon: Zap },
      { name: 'REST APIs', icon: Globe },
      { name: 'API Integration', icon: Webhook },
      { name: 'vLLM', icon: Server },
      { name: 'Qdrant HNSW', icon: Database },
      { name: 'FAISS', icon: HardDrive },
      { name: 'ChromaDB', icon: Layers },
    ],
  },
  {
    num: '07',
    title: 'Cloud & Developer Tools',
    stage: 'backend',
    stageLabel: 'Backend & Cloud',
    skills: [
      { name: 'Microsoft Azure', icon: Cloud },
      { name: 'Docker', icon: Container },
      { name: 'Git', icon: GitBranch },
      { name: 'GitHub', icon: FolderGit2 },
    ],
  },
  {
    num: '08',
    title: 'AI Evaluation & Controls',
    stage: 'eval',
    stageLabel: 'Eval & Delivery',
    skills: [
      { name: 'DeepEval', icon: ShieldCheck },
      { name: 'LLM-as-a-Judge', icon: Scale },
      { name: 'Groundedness Eval', icon: CheckCircle2 },
      { name: 'Model Benchmarking', icon: Gauge },
      { name: 'Model Validation', icon: BadgeCheck },
      { name: 'Responsible AI', icon: Lock },
      { name: 'Latency & Cost Ops', icon: Timer },
    ],
  },
  {
    num: '09',
    title: 'Professional Skills',
    stage: 'eval',
    stageLabel: 'Eval & Delivery',
    skills: [
      { name: 'Technical Docs', icon: FileText },
      { name: 'Stakeholder Alignment', icon: MessageSquare },
      { name: 'Problem Solving', icon: Lightbulb },
      { name: 'Requirement Analysis', icon: Compass },
    ],
  },
];

const TOTAL_CAPABILITIES = SKILL_DOMAINS.reduce((sum, d) => sum + d.skills.length, 0);

export const EditorialSkillsSection: React.FC = () => {
  const [activeStage, setActiveStage] = useState<StageFilter>('all');

  const visibleDomains = useMemo(() => {
    if (activeStage === 'all') return SKILL_DOMAINS;
    return SKILL_DOMAINS.filter((d) => d.stage === activeStage);
  }, [activeStage]);

  const handleStageSelect = (stage: StageFilter) => {
    setActiveStage((prev) => (prev === stage && stage !== 'all' ? 'all' : stage));
  };

  return (
    <section
      id="skills"
      className="py-20 md:py-28 border-t border-[#111111]/10"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* 1. HEADER & IMMEDIATE SCAN SUMMARY */}
        <MotionReveal className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5">
            <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#D95D39]">
              <span className="font-mono text-[11px] font-medium text-[#111111]/40 tabular-nums">
                04
              </span>
              <span>Technical Skills</span>
            </div>

            <h2 className="font-sans font-bold text-[clamp(2.25rem,3.6vw,3.1rem)] leading-[1.06] tracking-[-0.025em] text-[#111111]">
              Technical{' '}
              <span className="font-serif-editorial italic font-normal text-[#D95D39]">
                Capabilities
              </span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between xl:justify-end gap-4 flex-wrap">
            {/* Layer Filter */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAE4D7]/80 border border-[#111111]/10">
              {FILTER_BAR.map((tab) => {
                const isActive = activeStage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleStageSelect(tab.id)}
                    id={`btn-skill-stage-${tab.id}`}
                    aria-pressed={isActive}
                    className={`relative px-3.5 py-1.5 rounded-lg font-sans text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'text-[#F7F3EB]'
                        : 'text-[#111111]/72 hover:text-[#111111]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-domain-filter"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-lg bg-[#111111]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111]/60 tabular-nums whitespace-nowrap">
              {SKILL_DOMAINS.length} Domains · {TOTAL_CAPABILITIES} Skills
            </div>
          </div>
        </MotionReveal>

        {/* 2. ALL-AT-ONCE SCANNABLE ARCHITECTURAL MATRIX */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          <AnimatePresence mode="popLayout">
            {visibleDomains.map((domain) => (
              <motion.article
                key={domain.num}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                className="rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-7 flex flex-col transition-colors duration-200 hover:border-[#D95D39]/40"
              >
                {/* Clean Unboxed Domain Header */}
                <div className="flex items-baseline justify-between gap-3 pb-4 mb-4 border-b border-[#111111]/12">
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] font-medium text-[#D95D39] tabular-nums shrink-0">
                      {domain.num}
                    </span>
                    <h3 className="font-sans font-bold text-[15.5px] tracking-[-0.01em] text-[#111111] truncate">
                      {domain.title}
                    </h3>
                  </div>

                  <span className="font-mono text-[10.5px] text-[#111111]/45 tabular-nums shrink-0">
                    {domain.stageLabel}
                  </span>
                </div>

                {/* Unboxed Typographic Capability List with Subtle Hairlines */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5">
                  {domain.skills.map((skill) => {
                    const Icon = skill.icon;
                    return (
                      <li
                        key={skill.name}
                        className="group flex items-center gap-2.5 py-2.5 border-b border-[#111111]/7 transition-colors duration-150"
                      >
                        <Icon
                          className="w-3.5 h-3.5 shrink-0 text-[#D95D39]/80 group-hover:text-[#D95D39] transition-colors"
                          strokeWidth={1.85}
                        />
                        <span className="font-sans text-[13.5px] font-medium text-[#111111]/88 group-hover:text-[#111111] truncate transition-colors">
                          {skill.name}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
