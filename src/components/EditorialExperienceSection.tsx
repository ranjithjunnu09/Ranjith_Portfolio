import React from 'react';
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

const CARD_03_BULLETS = [
  'Worked on ETL pipelines for data ingestion, transformation, and processing.',
  'Used PySpark and Databricks for structured data engineering workflows.',
  'Created reports and data visualizations in Power BI to support analytics.',
];

const CARD_03_TECH = [
  'Python',
  'SQL',
  'PySpark',
  'Databricks',
  'Power BI',
  'ETL',
];

export const EditorialExperienceSection: React.FC = () => {
  return (
    <section
      id="experience"
      className="py-20 md:py-28 border-t border-[#111111]/10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* LEFT COLUMN (4 cols — Sticky Editorial Header Rail) */}
        <MotionReveal className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#D95D39]">
            <span className="font-mono text-[11px] font-medium text-[#111111]/40 tabular-nums">
              02
            </span>
            <span>Experience</span>
          </div>

          <h2 className="font-sans font-bold text-[clamp(2.15rem,3.4vw,3rem)] leading-[1.08] tracking-[-0.025em] text-[#111111]">
            Engineering impact in{' '}
            <span className="font-serif-editorial italic font-normal text-[#D95D39]">
              production
            </span>
          </h2>

          <p className="font-sans text-[15px] leading-[1.68] text-[#111111]/72 max-w-sm">
            Applying stateful agentic workflows, multimodal RAG pipelines, and open-weight fine-tuning to solve real-world enterprise challenges.
          </p>

          {/* Integrated Editorial Career Note (No Nested Box) */}
          <div className="pt-5 border-t border-[#111111]/12 space-y-1.5 max-w-sm">
            <div className="font-sans text-xs font-semibold tracking-[0.03em] text-[#D95D39]">
              Career Focus
            </div>
            <div className="font-sans font-semibold text-[15px] text-[#111111]">
              GenAI, Agentic AI &amp; Applied ML Systems
            </div>
            <p className="font-sans text-[13.5px] leading-[1.6] text-[#111111]/68">
              Deterministic multi-agent graphs, multimodal retrieval, and cost-efficient open-weight inference.
            </p>
          </div>
        </MotionReveal>

        {/* RIGHT COLUMN (8 cols — Editorial Role Monograph Cards) */}
        <div className="lg:col-span-8 space-y-7">
          {/* ROLE 01 — Current Production Role */}
          <MotionReveal>
            <article className="relative rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-8 shadow-[0_14px_36px_-18px_rgba(17,17,17,0.1)] hover:border-[#D95D39]/45 transition-colors duration-200">
              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#111111]/10">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="font-sans font-bold text-xs tracking-[0.06em] uppercase text-[#D95D39]">
                    Petabytz Technologies
                  </span>
                  <span aria-hidden="true" className="text-[#111111]/25">
                    ·
                  </span>
                  <a
                    href="https://oppora.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="font-serif-editorial italic text-[16px] text-[#111111] hover:text-[#D95D39] transition-colors"
                  >
                    Building Oppora.ai ↗
                  </a>
                </div>

                <div className="font-mono text-[11.5px] text-[#111111]/62 tabular-nums whitespace-nowrap">
                  Mar 2026 – Dec 2026 · Hyderabad, India
                </div>
              </div>

              {/* Role Title */}
              <h3 className="mt-5 font-sans font-bold text-[25px] text-[#111111] tracking-[-0.02em] leading-tight">
                AI Engineer
              </h3>

              {/* Clean Hairline-Divided 2x2 Editorial Grid (No Boxes Inside Boxes) */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 pt-5 border-t border-[#111111]/8">
                {CARD_01_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="space-y-1.5">
                    <h4 className={`font-sans font-semibold text-[14px] leading-snug ${item.accentClass}`}>
                      {item.title}
                    </h4>
                    <p className="font-sans text-[13.5px] leading-[1.62] text-[#111111]/74">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Unboxed Stack Summary */}
              <div className="mt-6 pt-4 border-t border-[#111111]/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-[#111111]/68">
                {CARD_01_TECH.map((tech, idx) => (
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
            </article>
          </MotionReveal>

          {/* ROLE 02 — Previous Engineering Role */}
          <MotionReveal delay={0.06}>
            <article className="relative rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-8 shadow-[0_14px_36px_-18px_rgba(17,17,17,0.1)] hover:border-[#D95D39]/45 transition-colors duration-200">
              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#111111]/10">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="font-sans font-bold text-xs tracking-[0.06em] uppercase text-[#D95D39]">
                    Smartncode Technologies Pvt Ltd
                  </span>
                  <span aria-hidden="true" className="text-[#111111]/25">
                    ·
                  </span>
                  <span className="font-serif-editorial italic text-[16px] text-[#111111]/80">
                    Generative AI &amp; NLP Systems
                  </span>
                </div>

                <div className="font-mono text-[11.5px] text-[#111111]/62 tabular-nums whitespace-nowrap">
                  Nov 2025 – Mar 2026 · India
                </div>
              </div>

              {/* Role Title */}
              <h3 className="mt-5 font-sans font-bold text-[23px] text-[#111111] tracking-[-0.02em] leading-tight">
                AI / Generative AI Developer
              </h3>

              {/* Clean Hairline-Divided 2x2 Editorial Grid */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 pt-5 border-t border-[#111111]/8">
                {CARD_02_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="space-y-1.5">
                    <h4 className={`font-sans font-semibold text-[14px] leading-snug ${item.accentClass}`}>
                      {item.title}
                    </h4>
                    <p className="font-sans text-[13.5px] leading-[1.62] text-[#111111]/74">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Unboxed Stack Summary */}
              <div className="mt-6 pt-4 border-t border-[#111111]/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-[#111111]/68">
                {CARD_02_TECH.map((tech, idx) => (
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
            </article>
          </MotionReveal>

          {/* ROLE 03 — Compact Earlier Role */}
          <MotionReveal delay={0.1}>
            <article className="relative rounded-2xl bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-7 shadow-[0_14px_36px_-18px_rgba(17,17,17,0.1)] hover:border-[#D95D39]/45 transition-colors duration-200">
              {/* Top Metadata Row */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#111111]/10">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="font-sans font-bold text-xs tracking-[0.06em] uppercase text-[#D95D39]">
                    Datapulse Infotech
                  </span>
                  <span aria-hidden="true" className="text-[#111111]/25">
                    ·
                  </span>
                  <span className="font-serif-editorial italic text-[16px] text-[#111111]/80">
                    Data Engineering &amp; Analytics
                  </span>
                </div>

                <div className="font-mono text-[11.5px] text-[#111111]/62 tabular-nums whitespace-nowrap">
                  Jul 2025 – Nov 2025
                </div>
              </div>

              {/* Role Title */}
              <h3 className="mt-4 font-sans font-bold text-[20px] text-[#111111] tracking-[-0.02em] leading-tight">
                AI Data Engineer
              </h3>

              {/* Short Summary */}
              <p className="mt-3 font-sans text-[14px] leading-[1.64] text-[#111111]/74">
                Worked on data engineering and analytics workflows using PySpark and Databricks, with a focus on ETL pipelines, data processing, and reporting.
              </p>

              {/* 3 Clean Bullets */}
              <ul className="mt-4 pt-4 border-t border-[#111111]/8 space-y-2">
                {CARD_03_BULLETS.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 font-sans text-[13.5px] leading-[1.6] text-[#111111]/74"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.52em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95D39]/75"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Unboxed Stack Summary */}
              <div className="mt-5 pt-4 border-t border-[#111111]/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-[#111111]/68">
                {CARD_03_TECH.map((tech, idx) => (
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
            </article>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
};
