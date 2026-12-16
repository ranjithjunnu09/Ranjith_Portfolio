import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, RotateCcw, ArrowUpRight, Code2, Layers } from 'lucide-react';
import { EASE_EDITORIAL, SPRING_TAB, MotionReveal } from './MotionReveal';

interface ArchitectureNode {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  metric: string;
  responsibility: string;
  tradeoff: string;
  specs: { label: string; value: string }[];
  payloadPreview: string;
}

interface ArchitectureBlueprint {
  id: string;
  shortLabel: string;
  title: string;
  summary: string;
  totalBudget: string;
  linkedActionLabel: string;
  linkedType: 'blog' | 'project';
  linkedId: string;
  nodes: ArchitectureNode[];
}

const BLUEPRINTS: ArchitectureBlueprint[] = [
  {
    id: 'oppora-crag',
    shortLabel: 'Oppora.ai — Qwen3-8B & CRAG',
    title: 'Fine-Tuned Qwen3-8B + Corrective RAG Pipeline',
    summary:
      'Production B2B SDR engine separating domain behavior (QLoRA weights) from evolving business knowledge (Qdrant HNSW + zero-LLM heuristic grading).',
    totalBudget: '1.2s avg latency · ~$0.002 / generation · 92% judge agreement',
    linkedActionLabel: 'Read full engineering story',
    linkedType: 'blog',
    linkedId: 'post-oppora-qwen3-8b',
    nodes: [
      {
        id: 'opp-ingest',
        index: '01',
        title: 'Lead & Campaign Context',
        subtitle: 'FastAPI + Schema Validation',
        metric: '8 ms',
        responsibility:
          'Normalizes inbound CRM prospect profiles, industry taxonomy, seniority level, and sequence stage into a strict deterministic request contract.',
        tradeoff:
          'Enforcing Pydantic schemas at ingress prevents downstream template variable corruption ({first_name}, {company}) before embedding or generation begins.',
        specs: [
          { label: 'Runtime', value: 'FastAPI (Async Python)' },
          { label: 'Protected Vars', value: '{first_name}, {company}, {signature}' },
          { label: 'Output Contract', value: 'Plain Email / Strict JSON' },
        ],
        payloadPreview: `{
  "persona": "VP of Sales · B2B SaaS",
  "sequence_step": "first_touch",
  "angle": "pipeline_velocity",
  "max_words": 85
}`,
      },
      {
        id: 'opp-embed',
        index: '02',
        title: 'Asymmetric Encoding',
        subtitle: 'intfloat/e5-large-v2',
        metric: '24 ms',
        responsibility:
          'Encodes the normalized outreach intent with mandatory asymmetric "query: " instruction prefixes into 1024-dimensional L2-normalized dense vectors.',
        tradeoff:
          'Omitting e5 instruction prefixes silently degrades recall without throwing errors. Centralizing encoder wrappers guarantees identical prefixing across index and query paths.',
        specs: [
          { label: 'Model', value: 'intfloat/e5-large-v2' },
          { label: 'Dimensions', value: '1,024-dim float32' },
          { label: 'Normalization', value: 'L2 Unit Cosine' },
        ],
        payloadPreview: `prefix = "query: "
vector = encoder.encode(prefix + intent, normalize_embeddings=True)
# shape=(1024,), norm=1.0000`,
      },
      {
        id: 'opp-qdrant',
        index: '03',
        title: 'Semantic Vector Retrieval',
        subtitle: 'Qdrant HNSW + Metadata Filters',
        metric: '19 ms',
        responsibility:
          'Queries a thread-safe Qdrant collection holding annotated high-converting reference playbooks, filtered by industry and email type.',
        tradeoff:
          'Multi-worker server restarts contended on embedded storage locks; solved with a double-checked locking lazy singleton and exponential backoff.',
        specs: [
          { label: 'Vector Store', value: 'Qdrant (HNSW Cosine)' },
          { label: 'Top-K Candidates', value: 'k = 5 playbooks' },
          { label: 'Concurrency', value: 'Thread-safe singleton lock' },
        ],
        payloadPreview: `hits = qdrant.search(collection="oppora_playbooks", limit=5)
# top_1: cosine=0.79 · SaaS · first_touch
# top_2: cosine=0.71 · SaaS · follow_up
# top_3: cosine=0.29 · Fintech · cold_intro`,
      },
      {
        id: 'opp-crag',
        index: '04',
        title: 'Heuristic CRAG Grader',
        subtitle: 'Zero-LLM Composite Scorer',
        metric: '2 ms',
        responsibility:
          'Scores every retrieved candidate using Cosine Similarity + Keyword Overlap Bonus (≤0.20) + Metadata Match (2×0.10), stripping irrelevant context below 0.35.',
        tradeoff:
          'Replaced slow, costly LLM-as-a-Judge grading with a deterministic heuristic that achieves ~92% agreement against an LLM judge in 2ms at zero marginal cost.',
        specs: [
          { label: 'Relevant Tier', value: 'score ≥ 0.55 (Inject)' },
          { label: 'Partial Tier', value: '0.35–0.55 (Warn)' },
          { label: 'Irrelevant Tier', value: '< 0.35 (Strip)' },
        ],
        payloadPreview: `doc_1 -> 0.79 + 0.14 + 0.10 = 1.00 [RELEVANT]
doc_2 -> 0.71 + 0.08 + 0.10 = 0.89 [RELEVANT]
doc_3 -> 0.29 + 0.02 + 0.00 = 0.31 [STRIPPED]`,
      },
      {
        id: 'opp-vllm',
        index: '05',
        title: 'Qwen3-8B QLoRA Inference',
        subtitle: 'vLLM · RunPod L40S (48GB)',
        metric: '1,120 ms',
        responsibility:
          'Generates concise, on-brand outreach using our merged Qwen3-8B checkpoint fine-tuned across 7 SDR skills (r=64, α=128, 3,852 ChatML pairs, best val_loss 0.0530).',
        tradeoff:
          'Prompt engineering collapsed past 2,500 tokens of competing rules; baking tone, structure, and suppressed reasoning tokens into 2.087% LoRA parameters stabilized output.',
        specs: [
          { label: 'Trainable Params', value: '174.5M / 8.36B (2.087%)' },
          { label: 'Serving Engine', value: 'vLLM PagedAttention' },
          { label: 'Unit Economics', value: '~$0.002 / generation' },
        ],
        payloadPreview: `model: "ranjith0909/oppora-qwen3-8b-merged"
temperature: 0.35 · max_tokens: 240
prompt_tokens: 612 · completion_tokens: 94`,
      },
      {
        id: 'opp-post',
        index: '06',
        title: 'Guardrails & MCP Dispatch',
        subtitle: 'Post-Processor + DeepEval',
        metric: '6 ms',
        responsibility:
          'Deterministically normalizes subject lines, verifies verbatim template variables, checks anti-hallucination constraints, and hands off via MCP tools.',
        tradeoff:
          'Never trust raw token sampling for syntactic invariants—deterministic string checks plus 200+ DeepEval regression cases guarantee zero stray placeholders in production.',
        specs: [
          { label: 'Evaluation Suite', value: '200+ DeepEval cases' },
          { label: 'Tool Protocol', value: 'Model Context Protocol' },
          { label: 'Failure Fallback', value: 'Low-confidence warning flag' },
        ],
        payloadPreview: `Subject: Closing Deals 2x Faster Without Rep Busywork
Verified vars: [{first_name}, {company}] OK
Hallucinated metrics: 0 · Word count: 74 / 85`,
      },
    ],
  },
  {
    id: 'langgraph-analyst',
    shortLabel: 'Autonomous Analyst — LangGraph',
    title: 'Autonomous Data Analyst Multi-Agent Graph',
    summary:
      'Slack-triggered LangGraph state machine pairing Gemini 2.5 Flash reasoning with sandboxed Python statistical execution and self-correcting error loops.',
    totalBudget: 'FastAPI + Slack · Stateful LangGraph · Sandboxed Python',
    linkedActionLabel: 'Inspect project case study',
    linkedType: 'project',
    linkedId: 'gh-autonomous-analyst-agent',
    nodes: [
      {
        id: 'ana-slack',
        index: '01',
        title: 'Slack Event Ingress',
        subtitle: 'FastAPI Webhook + Signature Auth',
        metric: '12 ms',
        responsibility:
          'Receives natural-language analytics mentions from Slack channels, verifies signing secrets, and acknowledges immediately while queueing async graph execution.',
        tradeoff:
          'Slack enforces a strict 3-second webhook timeout; decoupling ingestion from the LangGraph worker via FastAPI background tasks prevents duplicate retries.',
        specs: [
          { label: 'Gateway', value: 'FastAPI Async Webhook' },
          { label: 'Auth', value: 'HMAC-SHA256 Verification' },
          { label: 'Thread Context', value: 'Thread-TS Memory Key' },
        ],
        payloadPreview: `@analyst Compare Q3 vs Q4 retention cohorts
channel: "#rev-ops" · user: "vp_product"
ack: 200 OK (12ms) -> queued job #8492`,
      },
      {
        id: 'ana-planner',
        index: '02',
        title: 'Supervisor Decomposition',
        subtitle: 'LangGraph + Gemini 2.5 Flash',
        metric: '310 ms',
        responsibility:
          'Breaks ambiguous stakeholder questions into explicit analytical sub-steps: required tables, cohort definitions, statistical tests, and visualization outputs.',
        tradeoff:
          'Direct single-shot code generation fails on multi-step joins; inserting an explicit planning state cuts execution retries by isolating schema assumptions first.',
        specs: [
          { label: 'Orchestrator', value: 'LangGraph StateGraph' },
          { label: 'Reasoning Model', value: 'Gemini 2.5 Flash' },
          { label: 'State Persistence', value: 'Typed Checkpointer' },
        ],
        payloadPreview: `plan: [
  "1. Load cohort_events schema & null counts",
  "2. Compute 30/60/90d retention deltas",
  "3. Test significance & summarize anomalies"
]`,
      },
      {
        id: 'ana-schema',
        index: '03',
        title: 'Schema & Metric Grounding',
        subtitle: 'Catalog Retriever',
        metric: '28 ms',
        responsibility:
          'Injects verified column types, business metric formulas, and sample row distributions so the code-writing node never invents column names.',
        tradeoff:
          'Passing full warehouse DDL wastes context budget; scoped metadata retrieval supplies only the tables relevant to the current analytical plan.',
        specs: [
          { label: 'Grounding Source', value: 'Live Table Catalog' },
          { label: 'Type Safety', value: 'Column & Enum Constraints' },
          { label: 'Guardrail', value: 'Read-only dataset access' },
        ],
        payloadPreview: `tables_bound: ["fact_subscriptions", "dim_accounts"]
columns: ["signup_week", "active_d30", "mrr_usd", "segment"]`,
      },
      {
        id: 'ana-sandbox',
        index: '04',
        title: 'Sandboxed Python Execution',
        subtitle: 'Isolated Compute Worker',
        metric: '440 ms',
        responsibility:
          'Synthesizes and executes deterministic Pandas / NumPy / SciPy analysis scripts inside an isolated runtime with strict memory and timeout ceilings.',
        tradeoff:
          'LLMs frequently miscalculate arithmetic directly in tokens; delegating every aggregation to real Python execution guarantees exact numerical accuracy.',
        specs: [
          { label: 'Libraries', value: 'Pandas · NumPy · SciPy' },
          { label: 'Isolation', value: 'Resource-capped sandbox' },
          { label: 'Stdout Capture', value: 'Structured JSON tables' },
        ],
        payloadPreview: `exec_status: 0 (440ms)
q3_d60_retention: 68.4% -> q4_d60_retention: 74.1%
delta: +5.7pp (p = 0.0042, enterprise segment)`,
      },
      {
        id: 'ana-reflect',
        index: '05',
        title: 'Self-Reflection Loop',
        subtitle: 'Conditional Graph Edge',
        metric: '165 ms',
        responsibility:
          'Inspects execution tracebacks, NaN anomalies, or empty joins; routes back to code synthesis with concrete error feedback up to a bounded retry limit.',
        tradeoff:
          'Unbounded agent loops burn latency and tokens; capping self-correction at 3 iterations with structured traceback diffs keeps tail latency predictable.',
        specs: [
          { label: 'Max Retries', value: '3 bounded cycles' },
          { label: 'Checks', value: 'NaN ratio · Row count · Exceptions' },
          { label: 'Routing', value: 'Conditional LangGraph edge' },
        ],
        payloadPreview: `validation_passed: true
null_check: 0.0% · row_count: 14,820
route -> "synthesize_executive_summary"`,
      },
      {
        id: 'ana-deliver',
        index: '06',
        title: 'Executive Slack Delivery',
        subtitle: 'Block Kit Formatter',
        metric: '95 ms',
        responsibility:
          'Synthesizes verified quantitative findings into concise executive takeaways with methodology notes and posts cleanly back into the originating Slack thread.',
        tradeoff:
          'Non-technical leaders rarely read raw SQL or stack traces; presenting headline metrics first with collapsible methodology maximizes decision speed.',
        specs: [
          { label: 'Format', value: 'Slack Block Kit Thread' },
          { label: 'Provenance', value: 'Exact computed figures only' },
          { label: 'Audit Trail', value: 'Execution script logged' },
        ],
        payloadPreview: `Q4 D60 Retention rose +5.7pp to 74.1% (p=0.004).
Primary driver: Enterprise onboarding cohort (+9.2pp).
Posted to #rev-ops thread cleanly.`,
      },
    ],
  },
  {
    id: 'readfusion-mmrag',
    shortLabel: 'ReadFusion — Multimodal RAG',
    title: 'Multimodal OCR & Cross-Modal Citation Pipeline',
    summary:
      'End-to-end document intelligence workbench ingesting PDFs, charts, and scanned diagrams with Gemini multimodal reasoning and inline source citations.',
    totalBudget: 'PDF + Vision OCR · Cross-Modal Embeddings · Verified Citations',
    linkedActionLabel: 'Inspect project case study',
    linkedType: 'project',
    linkedId: 'gh-readfusion',
    nodes: [
      {
        id: 'rf-upload',
        index: '01',
        title: 'Multi-Format Ingestion',
        subtitle: 'PDF · Scans · Diagrams',
        metric: '35 ms',
        responsibility:
          'Accepts heterogeneous documents—text PDFs, embedded charts, and handwritten scans—splitting each document into page-indexed streams.',
        tradeoff:
          'Text-only PDF extractors silently drop tables and architecture diagrams; dual-path ingestion preserves both raw text spans and visual page renders.',
        specs: [
          { label: 'Inputs', value: 'PDF · PNG · JPG · TXT' },
          { label: 'Tracking', value: 'Page & bounding-box IDs' },
          { label: 'Interface', value: 'Streamlit Workbench' },
        ],
        payloadPreview: `file: "Q4_Architecture_Review.pdf"
pages: 24 · detected_charts: 6 · scanned_figures: 3`,
      },
      {
        id: 'rf-ocr',
        index: '02',
        title: 'Visual OCR & Layout Parsing',
        subtitle: 'Multimodal Vision Extractor',
        metric: '290 ms',
        responsibility:
          'Extracts dense text, structured tables, and semantic captions for figures and diagrams while retaining exact page coordinates.',
        tradeoff:
          'Running naive OCR flattens multi-column tables into unreadable strings; layout-aware extraction keeps headers coupled with values.',
        specs: [
          { label: 'Extraction', value: 'Text + Table + Diagram Captions' },
          { label: 'Metadata', value: 'Page #, Section, Modality' },
          { label: 'Noise Filter', value: 'Header/footer deduplication' },
        ],
        payloadPreview: `page_11_figure_2:
  modality: "architecture_diagram"
  caption: "Dual-index dense + sparse retrieval flow"`,
      },
      {
        id: 'rf-chunk',
        index: '03',
        title: 'Semantic Visual Chunking',
        subtitle: 'Context-Preserving Splitter',
        metric: '18 ms',
        responsibility:
          'Segments prose and diagram descriptions along semantic boundaries with sliding overlap so cross-paragraph arguments remain intact.',
        tradeoff:
          'Fixed character windows cleave equations and figure captions in half; semantic boundary chunking improves top-3 retrieval precision dramatically.',
        specs: [
          { label: 'Strategy', value: 'Recursive + Semantic Boundaries' },
          { label: 'Window', value: '512 tokens · 64 overlap' },
          { label: 'Anchors', value: 'Source page + figure link' },
        ],
        payloadPreview: `chunks_created: 142
text_chunks: 124 · visual_figure_chunks: 18`,
      },
      {
        id: 'rf-index',
        index: '04',
        title: 'Cross-Modal Vector Index',
        subtitle: 'Gemini Embeddings + Vector Search',
        metric: '42 ms',
        responsibility:
          'Embeds both prose chunks and visual descriptors into a unified vector space, enabling natural-language questions to match charts and text simultaneously.',
        tradeoff:
          'Separate text and image indices force brittle score calibration; a shared embedding space allows unified similarity ranking in one pass.',
        specs: [
          { label: 'Embeddings', value: 'Gemini Multimodal Embeddings' },
          { label: 'Similarity', value: 'Cosine Top-K + Rerank' },
          { label: 'Latency', value: 'Sub-50ms query lookup' },
        ],
        payloadPreview: `query: "What caused the p99 latency spike in Fig 4?"
matched: [chunk_48 (text, 0.88), fig_4_p14 (visual, 0.91)]`,
      },
      {
        id: 'rf-fusion',
        index: '05',
        title: 'Cross-Modal Context Fusion',
        subtitle: 'Prompt Assembly + Deduplication',
        metric: '9 ms',
        responsibility:
          'Assembles top-ranked text passages alongside matched figure summaries and page references into a tightly bounded, citation-indexed prompt.',
        tradeoff:
          'Stuffing 20 redundant chunks induces lost-in-the-middle degradation; deduplicating overlapping spans keeps context dense and high-signal.',
        specs: [
          { label: 'Context Budget', value: 'Top 6 fused evidence spans' },
          { label: 'Citation Map', value: '[1]..[6] -> Page & Figure' },
          { label: 'Strict Mode', value: 'Abstain if ungrounded' },
        ],
        payloadPreview: `fused_evidence: 5 unique spans
sources: ["p.14 Fig 4", "p.15 §3.2", "p.18 Table 2"]`,
      },
      {
        id: 'rf-cite',
        index: '06',
        title: 'Grounded Citation Synthesis',
        subtitle: 'Gemini Reasoning Output',
        metric: '780 ms',
        responsibility:
          'Synthesizes a clear factual answer with inline clickable citations pointing back to the exact page number and visual diagram in the source document.',
        tradeoff:
          'Users distrust unverified summaries on technical PDFs; inline source markers let reviewers verify every claim in seconds.',
        specs: [
          { label: 'Reasoning Model', value: 'Gemini Multimodal API' },
          { label: 'Verification', value: 'Inline [Page · Figure] citations' },
          { label: 'Hallucination Guard', value: 'Evidence-only synthesis' },
        ],
        payloadPreview: `The p99 latency spike at 14:20 UTC corresponds to
cold-start vector cache eviction [p.14, Fig 4], resolved
by pinning HNSW segments in RAM [p.15, §3.2].`,
      },
    ],
  },
];

interface ArchitectureStudioProps {
  darkMode: boolean;
  onOpenLinkedProject?: (projectId: string) => void;
  onOpenLinkedBlog?: (blogId: string) => void;
}

export const ArchitectureStudio: React.FC<ArchitectureStudioProps> = ({
  darkMode,
  onOpenLinkedProject,
  onOpenLinkedBlog,
}) => {
  const [activeBlueprintId, setActiveBlueprintId] = useState<string>(BLUEPRINTS[0].id);
  const [selectedNodeIdx, setSelectedNodeIdx] = useState<number>(3); // Default to Heuristic CRAG Grader
  const [isTracing, setIsTracing] = useState<boolean>(false);
  const [tracedUpTo, setTracedUpTo] = useState<number>(-1);
  const [showPayload, setShowPayload] = useState<boolean>(true);
  const timerRef = useRef<number | null>(null);

  const blueprint =
    BLUEPRINTS.find((b) => b.id === activeBlueprintId) || BLUEPRINTS[0];
  const selectedNode = blueprint.nodes[selectedNodeIdx] || blueprint.nodes[0];

  const clearTraceTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTraceTimer();
  }, []);

  const handleSelectBlueprint = (id: string) => {
    clearTraceTimer();
    setIsTracing(false);
    setTracedUpTo(-1);
    setActiveBlueprintId(id);
    setSelectedNodeIdx(id === 'oppora-crag' ? 3 : 0);
  };

  const handleStartTrace = () => {
    if (isTracing) {
      clearTraceTimer();
      setIsTracing(false);
      return;
    }

    clearTraceTimer();
    setIsTracing(true);
    setSelectedNodeIdx(0);
    setTracedUpTo(0);

    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= blueprint.nodes.length) {
        clearTraceTimer();
        setIsTracing(false);
        setTracedUpTo(blueprint.nodes.length - 1);
        return;
      }
      setSelectedNodeIdx(step);
      setTracedUpTo(step);
    }, 1150);
  };

  const handleReset = () => {
    clearTraceTimer();
    setIsTracing(false);
    setTracedUpTo(-1);
    setSelectedNodeIdx(0);
  };

  const handleLinkedAction = () => {
    if (blueprint.linkedType === 'blog' && onOpenLinkedBlog) {
      onOpenLinkedBlog(blueprint.linkedId);
    } else if (blueprint.linkedType === 'project' && onOpenLinkedProject) {
      onOpenLinkedProject(blueprint.linkedId);
    }
  };

  return (
    <section
      id="architecture"
      className={`py-20 sm:py-28 border-t ${
        darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <MotionReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
              System{' '}
              <span
                className={`font-serif-editorial italic font-normal ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                Architecture
              </span>
            </h2>
            <p
              className={`text-sm sm:text-[15px] leading-relaxed ${
                darkMode ? 'text-zinc-400' : 'text-slate-600'
              }`}
            >
              Inspect how my production AI pipelines actually run under the hood. Select any stage to review architectural trade-offs, latency budgets, and intermediate payloads, or run an interactive request trace.
            </p>
          </div>

          {/* Interactive Trace Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleStartTrace}
              id="btn-architecture-trace"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 shadow-cta transition-all duration-150 active:scale-[0.98] ${
                isTracing
                  ? darkMode
                    ? 'bg-[#60A5FA] text-[#07080B]'
                    : 'bg-[#2563EB] text-white'
                  : darkMode
                  ? 'bg-zinc-100 text-[#07080B] hover:bg-white'
                  : 'bg-[#0F1117] text-white hover:bg-slate-800'
              }`}
            >
              {isTracing ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Trace</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Trace Request</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              id="btn-architecture-reset"
              aria-label="Reset architecture view"
              title="Reset view"
              className={`glass-panel inline-flex items-center justify-center p-2.5 rounded-xl transition-colors ${
                darkMode
                  ? 'text-zinc-400 hover:text-zinc-100'
                  : 'text-slate-600 hover:text-[#0F1117]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </MotionReveal>

        {/* Segmented Blueprint Selector */}
        <MotionReveal delay={0.04} className="mb-8">
          <div className="glass-panel inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none max-w-full">
            {BLUEPRINTS.map((bp) => {
              const active = bp.id === blueprint.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => handleSelectBlueprint(bp.id)}
                  id={`btn-blueprint-${bp.id}`}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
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
                      layoutId="arch-blueprint-active"
                      transition={SPRING_TAB}
                      className={`absolute inset-0 rounded-lg shadow-xs ${
                        darkMode ? 'bg-zinc-100' : 'bg-[#0F1117]'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{bp.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </MotionReveal>

        {/* Main Interactive Studio Frame */}
        <MotionReveal delay={0.08}>
          <div className="glass-panel-elevated rounded-2xl overflow-hidden">
            {/* Blueprint Context Bar */}
            <div
              className={`px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
              }`}
            >
              <div className="space-y-0.5">
                <h3 className="font-serif-editorial text-lg sm:text-xl font-normal tracking-tight">
                  {blueprint.title}
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  {blueprint.totalBudget}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLinkedAction}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 underline underline-offset-4 decoration-1 transition-colors ${
                  darkMode
                    ? 'text-[#93C5FD] decoration-[#93C5FD]/40 hover:text-white'
                    : 'text-[#2563EB] decoration-[#2563EB]/40 hover:text-[#0F1117]'
                }`}
              >
                <span>{blueprint.linkedActionLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Split Workspace: 7-col Interactive Node Graph + 5-col Engineering Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Interactive Pipeline Canvas */}
              <div
                className={`lg:col-span-7 p-6 sm:p-8 blueprint-grid relative border-b lg:border-b-0 lg:border-r ${
                  darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-6 text-xs font-mono text-slate-500 dark:text-zinc-400">
                  <span>Interactive Execution Graph · Click any stage</span>
                  <span className="tabular-nums">
                    Stage 0{selectedNodeIdx + 1} / 0{blueprint.nodes.length}
                  </span>
                </div>

                {/* Desktop Precision SVG Signal Connectors behind the 3x2 Node Matrix */}
                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 600 280"
                    preserveAspectRatio="none"
                    className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-0"
                  >
                    {/* Row 1 horizontal path: 01 -> 02 -> 03 */}
                    <path
                      d="M 100 62 L 300 62 L 500 62"
                      fill="none"
                      stroke={darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    {/* Connector drop: 03 -> 04 (smooth S-curve across rows) */}
                    <path
                      d="M 500 62 C 555 62, 555 140, 300 140 C 45 140, 45 218, 100 218"
                      fill="none"
                      stroke={darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    {/* Row 2 horizontal path: 04 -> 05 -> 06 */}
                    <path
                      d="M 100 218 L 300 218 L 500 218"
                      fill="none"
                      stroke={darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />

                    {/* Highlighted Active Trace Segments */}
                    {tracedUpTo >= 1 && (
                      <line
                        x1="100"
                        y1="62"
                        x2="300"
                        y2="62"
                        stroke={darkMode ? '#60A5FA' : '#2563EB'}
                        strokeWidth="2.2"
                      />
                    )}
                    {tracedUpTo >= 2 && (
                      <line
                        x1="300"
                        y1="62"
                        x2="500"
                        y2="62"
                        stroke={darkMode ? '#60A5FA' : '#2563EB'}
                        strokeWidth="2.2"
                      />
                    )}
                    {tracedUpTo >= 3 && (
                      <path
                        d="M 500 62 C 555 62, 555 140, 300 140 C 45 140, 45 218, 100 218"
                        fill="none"
                        stroke={darkMode ? '#60A5FA' : '#2563EB'}
                        strokeWidth="2.2"
                      />
                    )}
                    {tracedUpTo >= 4 && (
                      <line
                        x1="100"
                        y1="218"
                        x2="300"
                        y2="218"
                        stroke={darkMode ? '#60A5FA' : '#2563EB'}
                        strokeWidth="2.2"
                      />
                    )}
                    {tracedUpTo >= 5 && (
                      <line
                        x1="300"
                        y1="218"
                        x2="500"
                        y2="218"
                        stroke={darkMode ? '#60A5FA' : '#2563EB'}
                        strokeWidth="2.2"
                      />
                    )}
                  </svg>

                  {/* 3x2 Interactive Architecture Node Grid */}
                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-y-10">
                    {blueprint.nodes.map((node, idx) => {
                      const isSelected = idx === selectedNodeIdx;
                      const isVisited = tracedUpTo >= idx;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => {
                            clearTraceTimer();
                            setIsTracing(false);
                            setSelectedNodeIdx(idx);
                          }}
                          id={`arch-node-${node.id}`}
                          className={`relative text-left rounded-xl p-4 border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#60A5FA] ${
                            isSelected
                              ? darkMode
                                ? 'bg-[#121722] border-[#60A5FA] shadow-[0_12px_32px_-12px_rgba(96,165,250,0.35)]'
                                : 'bg-white border-[#2563EB] shadow-[0_14px_32px_-12px_rgba(37,99,235,0.22)]'
                              : isVisited
                              ? darkMode
                                ? 'bg-[#11141C]/95 border-[#60A5FA]/45 hover:border-[#60A5FA]/80'
                                : 'bg-white/95 border-[#2563EB]/40 hover:border-[#2563EB]/75'
                              : darkMode
                              ? 'bg-[#0E1016]/90 border-white/[0.09] hover:border-white/25 hover:-translate-y-0.5'
                              : 'bg-white/90 border-slate-900/[0.09] hover:border-slate-900/25 hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums mb-2">
                            <span
                              className={
                                isSelected || isVisited
                                  ? darkMode
                                    ? 'text-[#60A5FA] font-semibold'
                                    : 'text-[#2563EB] font-semibold'
                                  : 'text-slate-400 dark:text-zinc-500'
                              }
                            >
                              {node.index}
                            </span>
                            <span className="text-slate-500 dark:text-zinc-400">
                              {node.metric}
                            </span>
                          </div>

                          <p
                            className={`font-display font-semibold text-sm leading-snug tracking-tight ${
                              darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
                            }`}
                          >
                            {node.title}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1 truncate">
                            {node.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quiet Legend & Architectural Summary */}
                <p
                  className={`mt-7 pt-4 border-t text-xs leading-relaxed ${
                    darkMode
                      ? 'border-white/[0.08] text-zinc-400'
                      : 'border-slate-900/[0.08] text-slate-600'
                  }`}
                >
                  {blueprint.summary}
                </p>
              </div>

              {/* Right Panel: Engineering Inspector */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${blueprint.id}-${selectedNode.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                    className="space-y-6"
                  >
                    {/* Stage Header */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                        <span className={darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'}>
                          Stage {selectedNode.index} · {selectedNode.subtitle}
                        </span>
                        <span className="text-slate-500 dark:text-zinc-400">
                          {selectedNode.metric}
                        </span>
                      </div>
                      <h4 className="font-serif-editorial text-2xl font-normal tracking-tight">
                        {selectedNode.title}
                      </h4>
                    </div>

                    {/* Responsibility */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                        Role in Pipeline
                      </p>
                      <p
                        className={`text-sm leading-[1.65] ${
                          darkMode ? 'text-zinc-300' : 'text-slate-700'
                        }`}
                      >
                        {selectedNode.responsibility}
                      </p>
                    </div>

                    {/* Trade-off Solved */}
                    <div
                      className={`pt-4 border-t space-y-1.5 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                        Engineering Trade-Off Solved
                      </p>
                      <p
                        className={`text-sm leading-[1.65] ${
                          darkMode ? 'text-zinc-400' : 'text-slate-600'
                        }`}
                      >
                        {selectedNode.tradeoff}
                      </p>
                    </div>

                    {/* Tabular Spec Key-Values */}
                    <div
                      className={`pt-4 border-t space-y-2.5 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      {selectedNode.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex items-baseline justify-between gap-4 text-xs"
                        >
                          <span className="text-slate-500 dark:text-zinc-400 shrink-0">
                            {spec.label}
                          </span>
                          <span className="font-mono font-medium text-right tabular-nums truncate">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Toggleable Stage Payload Preview */}
                    <div
                      className={`pt-4 border-t space-y-2.5 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setShowPayload((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 text-xs font-mono transition-colors ${
                          darkMode
                            ? 'text-zinc-300 hover:text-[#60A5FA]'
                            : 'text-slate-700 hover:text-[#2563EB]'
                        }`}
                      >
                        {showPayload ? (
                          <Code2 className="w-3.5 h-3.5" />
                        ) : (
                          <Layers className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {showPayload ? 'Hide stage payload' : 'Show stage payload'}
                        </span>
                      </button>

                      {showPayload && (
                        <pre
                          className={`rounded-xl p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto border ${
                            darkMode
                              ? 'bg-[#090B10] border-white/[0.08] text-zinc-300'
                              : 'bg-slate-950/[0.035] border-slate-900/[0.08] text-slate-800'
                          }`}
                        >
                          <code>{selectedNode.payloadPreview}</code>
                        </pre>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
};
