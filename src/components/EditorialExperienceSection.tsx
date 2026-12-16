import React from 'react';
import { FourPointStar } from './EditorialAsterisk';
import { MotionReveal } from './MotionReveal';

interface HighlightItem {
  title: string;
  body: string;
  accentClass: string;
}

const CARD_01_HIGHLIGHTS: HighlightItem[] = [
  {
    title: 'Production B2B Sales Automation',
    body: 'Architected end-to-end multi-agent workflows and autonomous outreach pipelines powering core product capabilities at Oppora.ai.',
    accentClass: 'text-[#D95D39]',
  },
  {
    title: 'Hybrid RAG & Semantic Retrieval',
    body: 'Designed and deployed scalable Retrieval-Augmented Generation architectures with vector indexing, query routing, and relevance grading for grounded context delivery.',
    accentClass: 'text-[#B4690E]',
  },
  {
    title: 'Open-Weight Fine-Tuning & Optimization',
    body: 'Fine-tuned domain-adapted LLMs using LoRA and QLoRA, benchmarking open-weight models across quality, latency, throughput, and inference cost efficiency.',
    accentClass: 'text-[#111111]',
  },
  {
    title: 'Scalable API & Pipeline Engineering',
    body: 'Built resilient Python and FastAPI microservices integrating external APIs, structured outputs, and deterministic guardrails for reliable production execution.',
    accentClass: 'text-[#D95D39]',
  },
];

const CARD_01_TECH = [
  'Python',
  'FastAPI',
  'LangGraph',
  'Qdrant Vector DB',
  'LoRA / QLoRA',
  'vLLM',
  'Docker',
];

const CARD_02_HIGHLIGHTS: HighlightItem[] = [
  {
    title: 'Multimodal RAG & Document Intelligence',
    body: 'Engineered multimodal RAG pipelines and automated document processing workflows for structured extraction, summarization, and document creation.',
    accentClass: 'text-[#D95D39]',
  },
  {
    title: 'Speech, Text & Multimodal AI Models',
    body: 'Worked across speech-to-text, text-to-text, and multimodal models to power diverse content generation and cross-modal understanding pipelines.',
    accentClass: 'text-[#B4690E]',
  },
  {
    title: 'Transformer NLP Pipelines',
    body: 'Built production NLP pipelines utilizing transformer-based architectures and structured prompt engineering for high-accuracy text generation.',
    accentClass: 'text-[#111111]',
  },
  {
    title: 'Enterprise REST API Integration',
    body: 'Developed and integrated Python and FastAPI REST endpoints connecting Generative AI services directly into enterprise applications.',
    accentClass: 'text-[#D95D39]',
  },
];

const CARD_02_TECH = [
  'Python',
  'FastAPI',
  'Multimodal RAG',
  'Speech-to-Text',
  'Transformers',
  'Prompt Engineering',
  'REST APIs',
];

const CornerCrosshairs: React.FC = () => (
  <>
    <span
      aria-hidden="true"
      className="absolute top-2.5 left-3 font-mono text-[11px] leading-none text-[#111111]/25 select-none pointer-events-none"
    >
      +
    </span>
    <span
      aria-hidden="true"
      className="absolute top-2.5 right-3 font-mono text-[11px] leading-none text-[#111111]/25 select-none pointer-events-none"
    >
      +
    </span>
    <span
      aria-hidden="true"
      className="absolute bottom-2.5 left-3 font-mono text-[11px] leading-none text-[#111111]/25 select-none pointer-events-none"
    >
      +
    </span>
    <span
      aria-hidden="true"
      className="absolute bottom-2.5 right-3 font-mono text-[11px] leading-none text-[#111111]/25 select-none pointer-events-none"
    >
      +
    </span>
  </>
);

export const EditorialExperienceSection: React.FC = () => {
  return (
    <section
      id="experience"
      className="py-20 md:py-28 border-t border-[#111111]/10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* LEFT COLUMN (4 cols — Sticky Header Rail) */}
        <MotionReveal className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          <div className="inline-flex items-center gap-2 font-sans font-semibold text-[11px] uppercase tracking-[0.14em] text-[#D95D39]">
            <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
            <span>02 • EXPERIENCE</span>
          </div>

          <h2 className="text-[#111111]">
            <span className="font-poster font-extrabold uppercase text-[clamp(2.8rem,4.2vw,3.8rem)] leading-[0.94] tracking-[-0.02em]">
              Engineering impact in{' '}
            </span>
            <span className="font-cursive font-bold text-[#D95D39] text-[clamp(3.2rem,4.6vw,4.2rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
              production.
            </span>
          </h2>

          <p className="font-sans text-[15px] leading-[1.65] text-[#111111]/72 max-w-sm">
            Applying stateful agentic workflows, multimodal RAG pipelines, and open-weight fine-tuning to solve real-world enterprise challenges.
          </p>

          {/* Bottom Callout Card (Muted Sage #DCE2DF/55) */}
          <div className="rounded-2xl bg-[#DCE2DF]/55 border border-[#111111]/12 p-5 space-y-1.5">
            <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D95D39]">
              CAREER TRAJECTORY
            </div>
            <div className="font-sans font-bold text-[14px] text-[#111111]">
              AI Engineer → AI Systems Architect
            </div>
            <p className="font-sans text-[12.5px] leading-[1.55] text-[#111111]/70">
              Focused on deterministic multi-agent graphs, multimodal retrieval, and cost-efficient open-weight inference.
            </p>
          </div>
        </MotionReveal>

        {/* RIGHT COLUMN (8 cols — Stylish Multi-Format Experience Cards) */}
        <div className="lg:col-span-8 space-y-7">
          {/* CARD 01 — Current Production Role */}
          <MotionReveal>
            <article className="relative rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-8 shadow-[0_14px_36px_-18px_rgba(17,17,17,0.1)] hover:border-[#D95D39]/50 hover:-translate-y-0.5 transition-all duration-300">
              <CornerCrosshairs />

              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#111111]/10">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-sans font-bold text-[11px] uppercase tracking-[0.08em] text-[#D95D39]">
                    PETABYTZ TECHNOLOGIES
                  </span>
                  <a
                    href="https://oppora.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="font-instrument italic text-[15px] text-[#111111] hover:text-[#D95D39] transition-colors"
                  >
                    • Building Oppora.ai ↗
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E59A38]/20 border border-[#E59A38] text-[#111111] font-sans font-semibold text-[11px] whitespace-nowrap">
                    <span aria-hidden="true" className="text-[#D95D39]">
                      ●
                    </span>
                    <span>2026 — PRESENT • ACTIVE</span>
                  </span>
                  <span className="font-sans text-[12px] text-[#111111]/60 whitespace-nowrap">
                    Hyderabad, India
                  </span>
                </div>
              </div>

              {/* Role Title */}
              <h3 className="mt-5 font-sans font-extrabold text-[26px] text-[#111111] tracking-[-0.02em] leading-tight">
                AI Engineer
              </h3>

              {/* Mixed-Format 2x2 Highlights Grid */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {CARD_01_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-[#F7F3EB]/75 border border-[#111111]/8 p-4 space-y-1.5"
                  >
                    <h4 className={`font-sans font-bold text-[13.5px] leading-snug ${item.accentClass}`}>
                      {item.title}
                    </h4>
                    <p className="font-sans text-[13.5px] leading-[1.6] text-[#111111]/75">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Bottom Tech Stack Pills */}
              <div className="mt-6 pt-5 border-t border-[#111111]/10 flex flex-wrap gap-2">
                {CARD_01_TECH.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#111111]/12 font-mono text-[11.5px] text-[#111111]/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          </MotionReveal>

          {/* CARD 02 — Previous Engineering Role */}
          <MotionReveal delay={0.06}>
            <article className="relative rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-8 shadow-[0_14px_36px_-18px_rgba(17,17,17,0.1)] hover:border-[#D95D39]/50 hover:-translate-y-0.5 transition-all duration-300">
              <CornerCrosshairs />

              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#111111]/10">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-sans font-bold text-[11px] uppercase tracking-[0.08em] text-[#D95D39]">
                    SMARTNCODE TECHNOLOGIES PVT LTD
                  </span>
                  <span className="font-instrument italic text-[15px] text-[#111111]/80">
                    • Generative AI &amp; NLP Systems
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#111111]/15 font-sans font-semibold text-[11px] text-[#111111]/80 whitespace-nowrap">
                    NOV 2025 — MAR 2026
                  </span>
                  <span className="font-sans text-[12px] text-[#111111]/60 whitespace-nowrap">
                    India
                  </span>
                </div>
              </div>

              {/* Role Title */}
              <h3 className="mt-5 font-sans font-extrabold text-[23px] text-[#111111] tracking-[-0.02em] leading-tight">
                AI / Generative AI Developer
              </h3>

              {/* Mixed-Format 2x2 Highlights Grid */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {CARD_02_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-[#F7F3EB]/75 border border-[#111111]/8 p-4 space-y-1.5"
                  >
                    <h4 className={`font-sans font-bold text-[13.5px] leading-snug ${item.accentClass}`}>
                      {item.title}
                    </h4>
                    <p className="font-sans text-[13.5px] leading-[1.6] text-[#111111]/75">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Bottom Tech Stack Pills */}
              <div className="mt-6 pt-5 border-t border-[#111111]/10 flex flex-wrap gap-2">
                {CARD_02_TECH.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full bg-[#F7F3EB] border border-[#111111]/12 font-mono text-[11.5px] text-[#111111]/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
};
