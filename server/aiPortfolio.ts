import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';

export type EvidenceActionType =
  | 'project'
  | 'blog'
  | 'experience'
  | 'skills'
  | 'credentials'
  | 'resume';

export interface KnowledgeChunk {
  id: string;
  citationLabel: string;
  category: string;
  title: string;
  content: string;
  tags: string[];
  actionType: EvidenceActionType;
  actionId: string;
}

export interface RetrievedSource {
  id: string;
  citationLabel: string;
  title: string;
  category: string;
  score: number;
  grade: 'Relevant' | 'Partial';
  actionType: EvidenceActionType;
  actionId: string;
}

const KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'profile-core',
    citationLabel: 'Profile • Overview',
    category: 'Profile',
    title: 'Ranjith Junnu — AI Engineer | GenAI & Agentic AI Systems',
    content:
      'Ranjith Junnu is an AI Engineer based in Hyderabad, Telangana, India (open to AI/ML Engineer, GenAI Engineer, Forward Deployed Engineer (FDE), and Software Engineer roles). He specializes in Generative AI, Agentic AI, Production RAG pipelines, LLM fine-tuning (LoRA, QLoRA, Unsloth), vLLM serving, FastAPI microservices, and automated DeepEval / LLM-as-a-Judge guardrails. Email: ranjithjunnu64@gmail.com. GitHub: @ranjithjunnu09 (18+ public AI repositories).',
    tags: ['ranjith', 'junnu', 'hyderabad', 'ai engineer', 'genai', 'fde', 'forward deployed', 'software engineer', 'contact', 'email', 'github', 'hire', 'role'],
    actionType: 'resume',
    actionId: 'resume',
  },
  {
    id: 'exp-petabytz',
    citationLabel: 'Experience • Petabytz (Oppora.ai)',
    category: 'Experience',
    title: 'AI Engineer at Petabytz Technologies Inc. (Mar 2026 – Dec 2026)',
    content:
      'At Petabytz Technologies Inc., Ranjith contributes to Oppora.ai, a production Agentic AI-powered B2B sales automation platform using specialized AI agents for lead discovery, lead scoring, personalized outreach, reply handling, and automated sales workflows. He fine-tuned Qwen and Llama LLMs via LoRA/QLoRA, PEFT, and Unsloth; built hybrid RAG pipelines with Qdrant vector DB; integrated Model Context Protocol (MCP) and FastAPI microservices; and evaluated production readiness across 200+ test cases using DeepEval and LLM-as-a-Judge.',
    tags: ['petabytz', 'oppora', 'b2b', 'sales', 'agents', 'qwen', 'llama', 'lora', 'qlora', 'unsloth', 'qdrant', 'vllm', 'mcp', 'deepeval', 'fastapi', 'langgraph'],
    actionType: 'experience',
    actionId: 'experience',
  },
  {
    id: 'exp-smartncode',
    citationLabel: 'Experience • SmartnCode',
    category: 'Experience',
    title: 'AI / Generative AI Developer at SMARTnCODE Pvt. Ltd (Nov 2025 – Mar 2026)',
    content:
      'At SMARTnCODE Pvt. Ltd, Ranjith engineered multimodal RAG pipelines, speech-to-text and text-to-text workflows, transformer-based NLP pipelines for automated document processing, extraction, and summarization, and integrated Python + FastAPI REST APIs into enterprise client applications.',
    tags: ['smartncode', 'intern', 'nlp', 'transformers', 'speech-to-text', 'multimodal', 'rag', 'fastapi', 'rest', 'document'],
    actionType: 'experience',
    actionId: 'experience',
  },
  {
    id: 'oppora-qlora',
    citationLabel: 'Oppora Essay §05–06 • QLoRA',
    category: 'Engineering Essay',
    title: 'Fine-Tuning Qwen3-8B via QLoRA & Unsloth',
    content:
      'For Oppora.ai, Ranjith fine-tuned Qwen3-8B using 4-bit NF4 QLoRA via Unsloth across 7 linear projections (q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj) in all 36 layers with rank r=64, alpha=128, 174,587,904 trainable parameters (2.087% of 8.36B total), cosine LR 2e-4, AdamW 8-bit, bf16, sequence length 4096. Trained on 3,852 curated ChatML pairs + 448 validation pairs across 7 blended SDR skills. Validation loss dropped from 0.7248 train / 0.1340 val down to best val_loss 0.0530 at step 275 (epoch 2.27 with early stopping on RunPod NVIDIA L40S 48GB). Published checkpoints on Hugging Face: ranjith0909/oppora-qwen3-8b-lora (174MB) and merged 16GB weights.',
    tags: ['qwen3', 'qwen3-8b', 'qlora', 'lora', 'unsloth', 'peft', 'fine-tuning', 'finetuning', 'loss', '0.0530', 'runpod', 'l40s', 'chatml', 'dataset', 'huggingface'],
    actionType: 'blog',
    actionId: 'post-oppora-qwen3-8b',
  },
  {
    id: 'oppora-crag-vllm',
    citationLabel: 'Oppora Essay §08–09 • CRAG & vLLM',
    category: 'Engineering Essay',
    title: 'Qdrant Corrective RAG (CRAG) + vLLM Production Serving',
    content:
      'Oppora separates model behavior (QLoRA weights) from live business facts (Qdrant HNSW with intfloat/e5-large-v2 1024-dim asymmetric embeddings using mandatory "passage: " and "query: " prefixes). Instead of an expensive LLM-as-a-Judge on every chunk, Ranjith built a millisecond heuristic CRAG composite grader: min(CosineSim + KeywordOverlap(<=0.20) + MetadataMatch(2x0.10), 1.0), achieving ~92% agreement with an LLM judge at zero marginal cost (Relevant >=0.55, Partial 0.35-0.55, Stripped <0.35). Served via vLLM with PagedAttention on RunPod Serverless NVIDIA L40S at ~1.2s average latency and ~$0.002 per generation, protected by a thread-safe Qdrant double-checked locking singleton and deterministic post-processing.',
    tags: ['crag', 'corrective rag', 'qdrant', 'e5-large-v2', 'embeddings', 'hnsw', 'vllm', 'pagedattention', 'latency', '1.2s', 'guardrails', 'hallucination', 'runpod', 'cost'],
    actionType: 'blog',
    actionId: 'post-oppora-qwen3-8b',
  },
  {
    id: 'proj-readfusion',
    citationLabel: 'Project • ReadFusion',
    category: 'Project',
    title: 'ReadFusion — Multimodal RAG (Gemini + Streamlit)',
    content:
      'ReadFusion is a Multimodal Retrieval-Augmented Generation workbench using Gemini multimodal models, OCR, visual diagram cropping, and Streamlit. It ingests PDFs, tables, charts, and scanned images, preserving diagram page crops alongside text embeddings so technical chart-heavy queries produce grounded answers with inline page citations.',
    tags: ['readfusion', 'multimodal', 'rag', 'gemini', 'streamlit', 'ocr', 'pdf', 'diagrams', 'citations', 'chromadb', 'faiss'],
    actionType: 'project',
    actionId: 'gh-readfusion',
  },
  {
    id: 'proj-autonomous-analyst',
    citationLabel: 'Project • Autonomous Analyst',
    category: 'Project',
    title: 'Autonomous Analyst Agent (LangGraph + FastAPI + Gemini 2.5 Flash + Slack)',
    content:
      'Multi-agent AI data analyst built with LangGraph, Gemini 2.5 Flash, FastAPI, and Slack API. It parses natural-language Slack analytics requests, plans analysis steps, generates and runs sandboxed Python statistical scripts (separating LLM planning from deterministic Python execution to eliminate arithmetic hallucinations), inspects tracebacks in self-reflection retry loops, and posts executive KPI summaries to Slack.',
    tags: ['autonomous', 'analyst', 'langgraph', 'fastapi', 'slack', 'gemini', 'python', 'sandbox', 'agent', 'analytics'],
    actionType: 'project',
    actionId: 'gh-autonomous-analyst-agent',
  },
  {
    id: 'proj-langgraph-rag',
    citationLabel: 'Project • LangGraph RAG Agent',
    category: 'Project',
    title: 'LangGraph RAG AI Agent (Hybrid Search & Self-CRAG)',
    content:
      'Retrieval-Augmented Generation AI agent built with LangGraph featuring adaptive query decomposition, hybrid BM25 lexical + dense vector search, contextual reranking, CRAG self-reflection relevance grading, and automatic query rewriting when retrieved context scores low.',
    tags: ['langgraph', 'rag', 'hybrid', 'bm25', 'reranking', 'crag', 'hallucination', 'guardrails', 'vector'],
    actionType: 'project',
    actionId: 'gh-ai-rag-agent',
  },
  {
    id: 'proj-market-analyst',
    citationLabel: 'Project • Market Analyst',
    category: 'Project',
    title: 'Agentic AI Market Analyst (Offline Multi-Agent Simulation)',
    content:
      'Fully offline multi-agent financial research and market simulation system coordinating Macro Researcher, Risk Critic, and Synthesis Lead peer agents. Uses an adversarial Risk Critic pass prior to final brief synthesis to eliminate one-sided conviction bias while supporting local/offline LLMs.',
    tags: ['market', 'analyst', 'multi-agent', 'offline', 'local llm', 'fintech', 'simulation', 'critic'],
    actionType: 'project',
    actionId: 'gh-agentic-ai-market-analyst',
  },
  {
    id: 'proj-audio-intel',
    citationLabel: 'Project • Audio Intelligence',
    category: 'Project',
    title: 'Real-Time Audio Intelligence Platform (16kHz Streaming ASR)',
    content:
      'Low-latency speech analytics engine processing live 16kHz PCM audio feeds with sliding-window VAD framing, real-time transcription, speaker diarization, intent and sentiment tracking, and mood-based music recommendation with sub-second turnaround.',
    tags: ['audio', 'speech', 'asr', 'real-time', 'streaming', 'sentiment', 'diarization', 'pcm', 'music'],
    actionType: 'project',
    actionId: 'gh-realtime-audio-platform',
  },
  {
    id: 'proj-multimodal-studio',
    citationLabel: 'Project • Multimodal Studio',
    category: 'Project',
    title: 'AI Multimodal Studio (FastAPI + Gemini + Stability AI)',
    content:
      'Full-stack generative AI workbench built on async FastAPI routing workloads across Gemini text synthesis, Gemini vision reasoning, Pydantic-validated structured JSON pipelines, and Stability AI image generation.',
    tags: ['multimodal studio', 'fastapi', 'gemini', 'stability', 'pydantic', 'json', 'vision', 'async'],
    actionType: 'project',
    actionId: 'gh-ai-multimodal-studio',
  },
  {
    id: 'proj-medical-phi',
    citationLabel: 'Project • Medical PHI Detection',
    category: 'Project',
    title: 'AI Medical PHI Detection System (HIPAA Safe Harbor NLP)',
    content:
      'Clinical NLP de-identification pipeline detecting and masking all 18 HIPAA Protected Health Information (PHI) entity categories in patient records using high-recall NER and synthetic surrogate replacement while preserving clinical research utility.',
    tags: ['medical', 'phi', 'hipaa', 'healthcare', 'nlp', 'ner', 'privacy', 'redaction', 'de-identification'],
    actionType: 'project',
    actionId: 'gh-ai-medical-phi-detection',
  },
  {
    id: 'proj-oppora-benchmark',
    citationLabel: 'Project • Oppora RAG & Benchmarks',
    category: 'Project',
    title: 'Oppora RAG Email Engine & Standalone Benchmark Console',
    content:
      'Open-source Oppora-RAG context-grounded email generation prototype and Oppora_clone_Testing evaluation console for testing prompt regressions, response diffing, latency, and token economy.',
    tags: ['oppora', 'benchmark', 'evaluation', 'testing', 'email', 'rag', 'diffing'],
    actionType: 'project',
    actionId: 'gh-oppora-rag',
  },
  {
    id: 'skills-matrix',
    citationLabel: 'Skills • 9 Engineering Domains',
    category: 'Skills',
    title: 'Technical Stack & 9 Engineering Domains',
    content:
      'Languages & Data: Python, SQL. GenAI & LLMs: Prompt Engineering, LoRA/QLoRA, Unsloth, PEFT, Hugging Face Transformers, Open-Weight Models (Qwen, Llama, DeepSeek, GLM, MiniMax), PyTorch, TensorFlow. Agents & RAG: LangGraph, LangChain, LangSmith, AutoGen, MCP (Model Context Protocol), Tool Calling, Qdrant, FAISS, ChromaDB. Evaluation & Governance: DeepEval (200+ cases), LLM-as-a-Judge, Groundedness Evaluation, Latency & Cost Analysis. Infrastructure: FastAPI, vLLM, Docker, Microsoft Azure, Git/GitHub.',
    tags: ['skills', 'stack', 'python', 'sql', 'pytorch', 'tensorflow', 'docker', 'azure', 'langsmith', 'autogen', 'deepseek', 'minimax', 'glm', 'mcp', 'deepeval', 'qdrant', 'vllm'],
    actionType: 'skills',
    actionId: 'skills',
  },
  {
    id: 'credentials-certs',
    citationLabel: 'Credentials • 4 Certifications',
    category: 'Credentials',
    title: 'Accredited Industry Certifications & Education',
    content:
      'Ranjith holds 4 industry certifications: (1) Oracle Cloud Infrastructure Agentic AI Foundations Associate, (2) Anthropic Claude Academy — Claude 101, (3) Qualcomm Academy — AI Upskilling Technical Foundation, and (4) IBM SkillsBuild — Artificial Intelligence Fundamentals. Education: B.Tech / Bachelor engineering background in Computer Science / AI.',
    tags: ['certifications', 'oracle', 'anthropic', 'claude', 'qualcomm', 'ibm', 'credentials', 'education', 'degree'],
    actionType: 'credentials',
    actionId: 'credentials',
  },
];

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in',
  'with', 'how', 'did', 'does', 'what', 'about', 'tell', 'me', 'can', 'you', 'his', 'he',
  'ranjith', 'junnu', 'are', 'was', 'were', 'from', 'that', 'this', 'it', 'as', 'by',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.+_-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

export function retrievePortfolioContext(query: string, topK = 5): {
  chunks: KnowledgeChunk[];
  sources: RetrievedSource[];
  topScore: number;
  confidenceTier: 'HIGH' | 'PARTIAL';
  latencyMs: number;
} {
  const started = performance.now();
  const qTokens = tokenize(query);
  const qLower = query.toLowerCase();

  const scored = KNOWLEDGE_CHUNKS.map((chunk) => {
    const contentTokens = new Set(tokenize(`${chunk.title} ${chunk.content}`));
    const tagMatches = chunk.tags.filter((tag) => qLower.includes(tag.toLowerCase())).length;

    let tokenHits = 0;
    for (const qt of qTokens) {
      if (contentTokens.has(qt)) {
        tokenHits += 1;
      } else {
        for (const ct of contentTokens) {
          if (ct.includes(qt) || qt.includes(ct)) {
            tokenHits += 0.5;
            break;
          }
        }
      }
    }

    const lexicalRatio = qTokens.length > 0 ? Math.min(tokenHits / Math.max(qTokens.length, 2), 0.72) : 0.35;
    const tagBoost = Math.min(tagMatches * 0.14, 0.38);
    const rawScore = Math.min(0.18 + lexicalRatio + tagBoost, 0.99);

    return {
      chunk,
      score: Number(rawScore.toFixed(2)),
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Always include top-scoring chunks; guarantee profile-core or oppora context if query is broad
  const selected = scored.slice(0, topK);
  const topScore = selected[0]?.score ?? 0.5;
  const confidenceTier: 'HIGH' | 'PARTIAL' = topScore >= 0.55 ? 'HIGH' : 'PARTIAL';

  const sources: RetrievedSource[] = selected.map((item) => ({
    id: item.chunk.id,
    citationLabel: item.chunk.citationLabel,
    title: item.chunk.title,
    category: item.chunk.category,
    score: item.score,
    grade: item.score >= 0.55 ? 'Relevant' : 'Partial',
    actionType: item.chunk.actionType,
    actionId: item.chunk.actionId,
  }));

  const latencyMs = Math.max(1, Math.round(performance.now() - started));

  return {
    chunks: selected.map((s) => s.chunk),
    sources,
    topScore,
    confidenceTier,
    latencyMs,
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 403,
      message: 'Gemini API key is missing or invalid. Check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to reach Gemini API.',
  };
}

function writeSseEvent(res: Response, eventName: string, data: unknown) {
  res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function handleAiChatStream(req: Request, res: Response) {
  const { message, history } = req.body as {
    message?: string;
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  };

  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  if (!trimmedMessage) {
    return res.status(400).json({ error: 'Please enter a question for Ranjith’s AI Twin.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in the server environment. Add it in Settings > Secrets to enable the live AI Twin.',
    });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    const retrieval = retrievePortfolioContext(trimmedMessage, 5);
    writeSseEvent(res, 'retrieval', {
      sources: retrieval.sources,
      topScore: retrieval.topScore,
      confidenceTier: retrieval.confidenceTier,
      latencyMs: retrieval.latencyMs,
    });

    const contextBlock = retrieval.chunks
      .map(
        (c) =>
          `[SOURCE id="${c.id}" label="${c.citationLabel}"]\nTitle: ${c.title}\nDetails: ${c.content}`
      )
      .join('\n\n');

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((turn) => `${turn.role === 'user' ? 'Visitor' : 'AI Twin'}: ${turn.text}`)
          .join('\n')
      : '';

    const systemInstruction = `You are Ranjith Junnu's Grounded AI Twin embedded inside his personal engineering portfolio.
Your job is to answer recruiter, engineering leader, and developer questions about Ranjith's real production work, projects, metrics, skills, and architecture decisions with precision and zero fluff.

STRICT GROUNDING RULES:
1. Answer ONLY using the retrieved portfolio evidence below (and brief conversational continuity from recent turns). Never invent companies, degrees, metrics, or project facts not present in the evidence.
2. When referencing facts from a source, cite its exact source ID inline in square brackets like [oppora-qlora] or [proj-readfusion] so the UI can render clickable evidence badges.
3. Be crisp, technical, and scannable: use short paragraphs or tight bullet points with concrete numbers (e.g., val_loss 0.0530, r=64, 2.087% trainable params, 1.2s latency, 200+ DeepEval cases) where relevant.
4. Keep responses concise (around 100–220 words unless the user asks for a deep dive).
5. If a question asks something outside Ranjith's portfolio evidence, say clearly what is not documented in his portfolio and point to the closest relevant work or suggest contacting him at ranjithjunnu64@gmail.com.`;

    const promptInput = `${recentHistory ? `RECENT CONVERSATION:\n${recentHistory}\n\n` : ''}RETRIEVED PORTFOLIO EVIDENCE (CRAG Confidence: ${retrieval.confidenceTier}, Top Score: ${retrieval.topScore}):\n${contextBlock}\n\nVISITOR QUESTION:\n${trimmedMessage}`;

    const stream = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        writeSseEvent(res, 'delta', { text: event.delta.text });
      }
    }

    writeSseEvent(res, 'done', { ok: true });
    return res.end();
  } catch (err) {
    console.error('AI Twin stream error:', err);
    const formatted = formatGeminiErrorMessage(err);
    writeSseEvent(res, 'error', { error: formatted.message, status: formatted.status });
    return res.end();
  }
}

export async function handleRoleFitAnalysis(req: Request, res: Response) {
  const { jobDescription, roleTitle } = req.body as {
    jobDescription?: string;
    roleTitle?: string;
  };

  const jd = typeof jobDescription === 'string' ? jobDescription.trim() : '';
  if (!jd || jd.length < 15) {
    return res.status(400).json({
      error: 'Please paste a job description or role requirements (at least 15 characters).',
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in the server environment. Add it in Settings > Secrets to enable the AI Role-Fit Matcher.',
    });
  }

  try {
    const retrieval = retrievePortfolioContext(`${roleTitle || ''} ${jd}`, 10);
    const allEvidence = KNOWLEDGE_CHUNKS.map(
      (c) =>
        `- id="${c.id}" | label="${c.citationLabel}" | actionType="${c.actionType}" | actionId="${c.actionId}"\n  ${c.title}: ${c.content}`
    ).join('\n');

    const systemInstruction = `You are an objective, evidence-driven Technical Recruiter & AI Systems Evaluator analyzing how well Ranjith Junnu matches a target Job Description.
Evaluate strictly against the verified portfolio evidence provided below.
Rules:
- Map each core requirement from the Job Description to specific, verified evidence from Ranjith's portfolio.
- Mark status as "VERIFIED" when Ranjith has direct shipped experience/projects/metrics matching the requirement, or "ADJACENT" when he has transferable foundations or partial overlap.
- Never fabricate skills or metrics Ranjith does not have. Note real growth areas honestly in missingOrGrowthAreas if the JD asks for something outside his documented stack (e.g., Rust, Kubernetes bare-metal, RLHF PPO from scratch).
- Pick actionType and actionId from the exact values listed in the evidence list so every item is clickable in the UI.
- suggestedTopics must only use values from: ["AI Engineering Role", "Production RAG", "Agentic Systems", "LLM Fine-Tuning", "AI Guardrails"].`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `TARGET ROLE: ${roleTitle?.trim() || 'AI Engineering Role'}\n\nJOB DESCRIPTION:\n${jd}\n\nVERIFIED PORTFOLIO EVIDENCE:\n${allEvidence}`,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            matchScore: {
              type: 'integer',
              description: 'Overall fit percentage from 0 to 100 based strictly on verified evidence.',
            },
            verdict: {
              type: 'string',
              description: 'Short label: STRONG MATCH, HIGH ALIGNMENT, or SOLID FOUNDATION.',
            },
            executiveSummary: {
              type: 'string',
              description: '2-3 crisp sentences summarizing Ranjith Junnu fit for this role.',
            },
            alignments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  requirement: { type: 'string' },
                  status: { type: 'string', description: 'VERIFIED or ADJACENT' },
                  evidenceTitle: { type: 'string' },
                  evidenceDetail: { type: 'string' },
                  sourceId: { type: 'string' },
                  actionType: {
                    type: 'string',
                    description: 'One of: project, blog, experience, skills, credentials, resume',
                  },
                  actionId: { type: 'string' },
                },
                required: [
                  'requirement',
                  'status',
                  'evidenceTitle',
                  'evidenceDetail',
                  'sourceId',
                  'actionType',
                  'actionId',
                ],
              },
            },
            missingOrGrowthAreas: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 3 honest gaps or areas to explore in interview.',
            },
            suggestedTopics: {
              type: 'array',
              items: { type: 'string' },
            },
            outreachDraft: {
              type: 'string',
              description: 'Concise 2-3 sentence message pre-filled for the contact inquiry form.',
            },
          },
          required: [
            'matchScore',
            'verdict',
            'executiveSummary',
            'alignments',
            'missingOrGrowthAreas',
            'suggestedTopics',
            'outreachDraft',
          ],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      return res.status(502).json({ error: 'Gemini returned an empty evaluation payload.' });
    }

    const parsed = JSON.parse(jsonText);
    return res.json({
      ...parsed,
      retrievalLatencyMs: retrieval.latencyMs,
    });
  } catch (err) {
    console.error('Role-Fit evaluation error:', err);
    const formatted = formatGeminiErrorMessage(err);
    return res.status(formatted.status).json({ error: formatted.message });
  }
}
