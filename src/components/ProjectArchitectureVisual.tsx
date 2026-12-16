import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type WorkbenchMode = 'text' | 'vision' | 'json';

interface ProjectArchitectureVisualProps {
  projectId: string;
  hovered?: boolean;
  inDrawer?: boolean;
}

const WORKBENCH_ROUTES: Record<
  WorkbenchMode,
  {
    label: string;
    inputTitle: string;
    inputSub: string;
    routerStep: string;
    outputTitle: string;
    outputSub: string;
    latency: string;
  }
> = {
  text: {
    label: 'Text Synthesis',
    inputTitle: 'Prompt Spec',
    inputSub: 'System + Context',
    routerStep: 'FastAPI Async Stream',
    outputTitle: 'Gemini Text',
    outputSub: 'Grounded Prose',
    latency: '310ms TTFT',
  },
  vision: {
    label: 'Vision Reasoning',
    inputTitle: 'Image + Frame',
    inputSub: 'Visual Tensor',
    routerStep: 'FastAPI Async Stream',
    outputTitle: 'Visual Trace',
    outputSub: 'Spatial Reasoning',
    latency: '540ms E2E',
  },
  json: {
    label: 'Structured JSON',
    inputTitle: 'Schema Contract',
    inputSub: 'Pydantic v2',
    routerStep: 'FastAPI Async Stream',
    outputTitle: 'Valid Payload',
    outputSub: 'Typed JSON',
    latency: '280ms E2E',
  },
};

const AUDIO_BARS = [
  0.36, 0.74, 0.52, 0.94, 0.45, 0.84, 0.62, 0.98, 0.48, 0.78, 0.56, 0.88, 0.4, 0.7, 0.52, 0.86,
];

/**
 * Bespoke coded SVG/CSS architectural schematics sized cleanly to 210px height
 * for the front face of the 3D flip cards and full-width drawer preview.
 */
export const ProjectArchitectureVisual: React.FC<ProjectArchitectureVisualProps> = ({
  projectId,
  hovered = false,
  inDrawer = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [workbenchMode, setWorkbenchMode] = useState<WorkbenchMode>('text');

  // 1. READFUSION — MULTIMODAL RAG (#111111)
  if (projectId === 'gh-readfusion') {
    return (
      <div className="relative w-full h-[210px] rounded-xl bg-[#1A1A1A] border border-white/10 p-4 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(250,247,242,0.16) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-[#FAF7F2]/55">
          <span>FIG. 01 • MULTIMODAL FLOW</span>
          <span className="inline-flex items-center gap-1.5 text-[#E59A38]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E59A38] animate-pulse" />
            <span>LIVE</span>
          </span>
        </div>

        <div className="relative z-10 my-auto">
          <svg viewBox="0 0 360 132" fill="none" className="w-full h-auto overflow-visible">
            <path
              d="M 96 36 C 122 36, 126 66, 146 66"
              stroke={hovered ? '#E59A38' : 'rgba(229,154,56,0.5)'}
              strokeWidth={hovered ? '2' : '1.4'}
              className="transition-all duration-300"
            />
            <path
              d="M 96 96 C 122 96, 126 66, 146 66"
              stroke={hovered ? '#D95D39' : 'rgba(217,93,57,0.5)'}
              strokeWidth={hovered ? '2' : '1.4'}
              className="transition-all duration-300"
            />
            <path
              d="M 244 66 L 266 66"
              stroke={hovered ? '#E59A38' : 'rgba(229,154,56,0.6)'}
              strokeWidth={hovered ? '2.2' : '1.5'}
              className="transition-all duration-300"
            />

            {!prefersReducedMotion && (
              <>
                <motion.circle
                  r="3.2"
                  fill="#E59A38"
                  animate={{ cx: [96, 122, 146], cy: [36, 50, 66], opacity: [0, 1, 0] }}
                  transition={{ duration: hovered ? 1.15 : 1.9, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.circle
                  r="3.2"
                  fill="#D95D39"
                  animate={{ cx: [96, 122, 146], cy: [96, 82, 66], opacity: [0, 1, 0] }}
                  transition={{ duration: hovered ? 1.15 : 1.9, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.circle
                  r="3.5"
                  fill="#FDE68A"
                  animate={{ cx: [244, 266], cy: [66, 66], opacity: [0, 1, 0] }}
                  transition={{ duration: hovered ? 0.9 : 1.5, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
                />
              </>
            )}

            <rect x="8" y="18" width="88" height="36" rx="8" fill="#141414" stroke={hovered ? 'rgba(229,154,56,0.8)' : 'rgba(255,255,255,0.16)'} strokeWidth="1.2" />
            <text x="52" y="34" textAnchor="middle" fill="#FAF7F2" fontSize="9.2" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              PDF / Tables
            </text>
            <text x="52" y="46" textAnchor="middle" fill="rgba(250,247,242,0.5)" fontSize="7.4" fontFamily="JetBrains Mono, monospace">
              OCR Extract
            </text>

            <rect x="8" y="78" width="88" height="36" rx="8" fill="#141414" stroke={hovered ? 'rgba(217,93,57,0.8)' : 'rgba(255,255,255,0.16)'} strokeWidth="1.2" />
            <text x="52" y="94" textAnchor="middle" fill="#FAF7F2" fontSize="9.2" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              Diagrams
            </text>
            <text x="52" y="106" textAnchor="middle" fill="rgba(250,247,242,0.5)" fontSize="7.4" fontFamily="JetBrains Mono, monospace">
              Visual Crops
            </text>

            <rect x="146" y="34" width="98" height="64" rx="10" fill={hovered ? '#231D15' : '#161616'} stroke={hovered ? '#E59A38' : 'rgba(229,154,56,0.55)'} strokeWidth="1.4" />
            <text x="195" y="57" textAnchor="middle" fill="#E59A38" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              MULTIMODAL
            </text>
            <text x="195" y="73" textAnchor="middle" fill="#FAF7F2" fontSize="9.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              Embeddings
            </text>

            <rect x="266" y="38" width="88" height="56" rx="10" fill="#141414" stroke={hovered ? '#E59A38' : 'rgba(255,255,255,0.2)'} strokeWidth="1.2" />
            <circle cx="310" cy="53" r="3" fill="#D95D39" />
            <text x="310" y="69" textAnchor="middle" fill="#FAF7F2" fontSize="9.2" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              Cited
            </text>
            <text x="310" y="82" textAnchor="middle" fill="#E59A38" fontSize="9.2" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              Synthesis
            </text>
          </svg>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#FAF7F2]/45">
          <span>STREAMLIT • GEMINI VISION</span>
          <span>GROUNDED OUTPUT</span>
        </div>
      </div>
    );
  }

  // 2. AUTONOMOUS ANALYST AGENT (LangGraph State-Machine)
  if (projectId === 'gh-autonomous-analyst-agent') {
    const steps = ['Ingest Data', 'Plan & Reason', 'FastAPI Tool Call', 'Verified Report'];
    return (
      <div className="relative w-full h-[210px] rounded-xl bg-[#F7F3EB] border border-[#111111]/12 p-4 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.04) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-[#111111]/55">
          <span>FIG. 02 • STATE MACHINE</span>
          <span className="text-[#D95D39] font-semibold">LANGGRAPH</span>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-2.5 my-auto">
          {steps.map((step, idx) => {
            const isActive = idx === 1 || idx === 2;
            return (
              <div
                key={step}
                className={`rounded-lg px-3 py-2.5 border transition-colors ${
                  isActive
                    ? 'bg-[#D95D39]/10 border-[#D95D39]/55 text-[#111111]'
                    : 'bg-[#FAF7F2] border-[#111111]/12 text-[#111111]/85'
                }`}
              >
                <div className="flex items-center justify-between text-[9px] font-mono text-[#D95D39] font-semibold">
                  <span>NODE 0{idx + 1}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-[#D95D39]' : 'bg-[#111111]/30'
                    }`}
                  />
                </div>
                <div className="mt-1 text-[11.5px] font-sans font-bold leading-tight">
                  {step}
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#111111]/50">
          <span>SANDBOX PYTHON EXEC</span>
          <span>OFFLINE CAPABLE</span>
        </div>
      </div>
    );
  }

  // 3. LANGGRAPH RAG AI AGENT (Hybrid Retrieval Stack)
  if (projectId === 'gh-ai-rag-agent') {
    const layers = [
      { label: 'BM25 + Dense Search', status: 'HYBRID', dot: 'bg-emerald-600' },
      { label: 'CRAG Relevance Grader', status: 'SCORING', dot: 'bg-[#D95D39]' },
      { label: 'Hallucination Gate', status: 'VERIFIED', dot: 'bg-emerald-600' },
    ];
    return (
      <div className="relative w-full h-[210px] rounded-xl bg-[#F7F3EB]/85 border border-[#111111]/12 p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-[#111111]/55">
          <span>FIG. 03 • RETRIEVAL STACK</span>
          <span className="text-[#D95D39] font-semibold">SELF-CRAG</span>
        </div>
        <div className="space-y-1.5 my-auto">
          {layers.map((layer, idx) => (
            <React.Fragment key={layer.label}>
              <div className="rounded-lg bg-[#FAF7F2] border border-[#111111]/10 px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${layer.dot}`} />
                  <span className="text-[11.5px] font-sans font-semibold text-[#111111] truncate">
                    {layer.label}
                  </span>
                </div>
                <span className="text-[9.5px] font-mono text-[#111111]/55 shrink-0">
                  {layer.status}
                </span>
              </div>
              {idx < layers.length - 1 && (
                <div className="flex justify-center text-[10px] font-mono text-[#D95D39] leading-none">
                  ↓
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  // 4. REAL-TIME AUDIO INTELLIGENCE PLATFORM (Dark Acoustic Waveform)
  if (projectId === 'gh-realtime-audio-platform') {
    return (
      <div className="relative w-full h-[210px] rounded-xl bg-[#1A1A1A] border border-white/10 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[9.5px] font-mono uppercase tracking-[0.1em] text-[#E59A38]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D95D39] animate-pulse" />
            <span>STREAMING ASR</span>
          </span>
          <span className="text-[10px] font-mono text-[#FAF7F2]/45">16kHz PCM</span>
        </div>

        <div className="h-24 flex items-end justify-between gap-1.5 px-1 my-auto">
          {AUDIO_BARS.map((heightRatio, idx) => {
            const isTerracotta = idx % 3 === 1;
            return (
              <motion.div
                key={idx}
                className={`flex-1 rounded-full ${isTerracotta ? 'bg-[#D95D39]' : 'bg-[#E59A38]'}`}
                style={{ originY: 1 }}
                animate={
                  prefersReducedMotion
                    ? { height: `${Math.round(heightRatio * 100)}%` }
                    : {
                        height: [
                          `${Math.round(heightRatio * 44)}%`,
                          `${Math.round(heightRatio * 100)}%`,
                          `${Math.round(heightRatio * 54)}%`,
                        ],
                      }
                }
                transition={{
                  duration: hovered ? 0.85 : 1.4,
                  delay: idx * 0.06,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-[#FAF7F2]/45">
          <span>INTENT &amp; SENTIMENT</span>
          <span>SUB-SECOND</span>
        </div>
      </div>
    );
  }

  // 5. AGENTIC AI MARKET ANALYST (3-Agent Simulation Matrix)
  if (projectId === 'gh-agentic-ai-market-analyst') {
    const peers = ['Macro Researcher', 'Risk Critic', 'Synthesis Lead'];
    return (
      <div className="relative w-full h-[210px] rounded-xl bg-[#F7F3EB] border border-[#111111]/12 p-4 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.04) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-[#111111]/55">
          <span>FIG. 05 • SIMULATION MATRIX</span>
          <span className="text-[#D95D39] font-semibold">LOCAL LLM</span>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2 my-auto">
          {peers.map((peer, idx) => (
            <div
              key={peer}
              className="rounded-lg bg-[#FAF7F2] border border-[#111111]/12 px-2 py-2.5 text-center"
            >
              <div className="text-[9px] font-mono text-[#D95D39]">0{idx + 1}</div>
              <div className="text-[10.5px] font-sans font-bold text-[#111111] leading-tight mt-1">
                {peer}
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-center gap-6 text-[10px] font-mono text-[#D95D39] leading-none">
          <span>↘</span>
          <span>↓</span>
          <span>↙</span>
        </div>

        <div className="relative z-10 rounded-lg bg-[#111111] text-[#FAF7F2] px-3 py-2 flex items-center justify-between text-[10.5px] font-mono">
          <span>Decision Grid</span>
          <span className="text-[#E59A38]">RESEARCH BRIEF</span>
        </div>
      </div>
    );
  }

  // 6. AI MULTIMODAL STUDIO (Interactive Modality Console)
  if (projectId === 'gh-ai-multimodal-studio') {
    const activeRoute = WORKBENCH_ROUTES[workbenchMode];
    return (
      <div
        onClick={(e) => {
          if (!inDrawer) e.stopPropagation();
        }}
        className="relative w-full h-[210px] rounded-xl bg-[#FAF7F2] border border-[#111111]/15 p-3.5 flex flex-col justify-between shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#D95D39] font-semibold">
            FIG. 06 • WORKBENCH
          </span>
          <span className="text-[10px] font-mono text-[#111111]/55">{activeRoute.latency}</span>
        </div>

        {/* Clickable Modality Tabs */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Workbench modality routes">
          {(Object.keys(WORKBENCH_ROUTES) as WorkbenchMode[]).map((mode) => {
            const active = workbenchMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={(e) => {
                  e.stopPropagation();
                  setWorkbenchMode(mode);
                }}
                onMouseEnter={() => setWorkbenchMode(mode)}
                className={`px-2 py-1 rounded-md text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#111111] text-[#F7F3EB]'
                    : 'bg-[#F7F3EB] text-[#111111]/70 border border-[#111111]/12 hover:border-[#D95D39]/50'
                }`}
              >
                {WORKBENCH_ROUTES[mode].label}
              </button>
            );
          })}
        </div>

        {/* Highlighted Pipeline Route */}
        <div className="grid grid-cols-3 gap-1.5 items-stretch">
          <div className="rounded-lg bg-[#F7F3EB] border border-[#111111]/12 px-2 py-2">
            <div className="text-[8.5px] font-mono uppercase text-[#111111]/50">Input</div>
            <div className="text-[10.5px] font-sans font-bold text-[#111111] mt-0.5 leading-tight">
              {activeRoute.inputTitle}
            </div>
            <div className="text-[9px] font-mono text-[#111111]/55 mt-0.5 truncate">
              {activeRoute.inputSub}
            </div>
          </div>

          <div className="rounded-lg bg-[#E59A38]/20 border border-[#E59A38] px-2 py-2 flex flex-col justify-center text-center">
            <div className="text-[8.5px] font-mono uppercase text-[#B4690E] font-semibold">
              Route
            </div>
            <div className="text-[10px] font-sans font-bold text-[#111111] mt-0.5 leading-tight">
              {activeRoute.routerStep}
            </div>
          </div>

          <div className="rounded-lg bg-[#D95D39]/12 border border-[#D95D39]/50 px-2 py-2">
            <div className="text-[8.5px] font-mono uppercase text-[#D95D39] font-semibold">
              Output
            </div>
            <div className="text-[10.5px] font-sans font-bold text-[#111111] mt-0.5 leading-tight">
              {activeRoute.outputTitle}
            </div>
            <div className="text-[9px] font-mono text-[#111111]/65 mt-0.5 truncate">
              {activeRoute.outputSub}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[210px] rounded-xl bg-[#FAF7F2] border border-[#111111]/12 p-4 flex flex-col justify-between">
      <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#D95D39]">
        SYSTEM ARCHITECTURE BLUEPRINT
      </div>
      <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono my-auto">
        <div className="rounded-lg bg-[#F7F3EB] border border-[#111111]/10 py-3 px-2">Input</div>
        <div className="rounded-lg bg-[#D95D39]/12 border border-[#D95D39]/40 py-3 px-2">Pipeline</div>
        <div className="rounded-lg bg-[#E59A38]/18 border border-[#E59A38]/60 py-3 px-2">Output</div>
      </div>
    </div>
  );
};
