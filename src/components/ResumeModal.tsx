import React, { useEffect } from 'react';
import {
  X,
  Printer,
  Download,
  Mail,
  Phone,
  Github,
  Linkedin,
  ExternalLink,
} from 'lucide-react';
import { UserProfile, ExperienceItem, EducationItem, CertificationItem } from '../types';
import { XIcon } from './XIcon';
import { downloadResumePdf } from '../utils/generateResumePdf';

interface ResumeModalProps {
  profile: UserProfile;
  experience: ExperienceItem[];
  education?: EducationItem[];
  certifications?: CertificationItem[];
  darkMode?: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ certifications = [], onClose }) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      id="resume-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0D0D0D]/72 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="resume-modal-content"
        className="glass-modal relative w-full max-w-4xl rounded-2xl overflow-hidden my-4 sm:my-8 text-[#111111] border border-[#111111]/12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#111111]/10 bg-[#F7F3EB]/94 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="font-serif-editorial text-lg sm:text-xl font-medium tracking-tight text-[#111111] truncate">
              Curriculum Vitae
            </h2>
            <span className="hidden sm:inline text-xs font-mono text-[#111111]/55 shrink-0">
              · Printable PDF
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadResumePdf(certifications)}
              id="btn-download-cv-pdf"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-bold text-[11px] sm:text-xs uppercase tracking-[0.08em] bg-[#111111] hover:bg-[#D95D39] text-[#FAF7F2] transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="sm:hidden">PDF</span>
              <span className="hidden sm:inline">Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              id="btn-print-cv"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full font-bold text-[11px] sm:text-xs uppercase tracking-[0.08em] bg-[#E59A38] hover:bg-[#d88c28] text-[#111111] transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="sm:hidden">Print</span>
              <span className="hidden sm:inline">Print View</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              id="btn-close-cv-modal"
              className="p-2 rounded-lg border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/65 hover:text-[#111111] hover:border-[#111111]/30 transition-colors duration-150 cursor-pointer"
              aria-label="Close resume modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Resume Body */}
        <div className="p-4 sm:p-10 space-y-7 max-h-[75dvh] sm:max-h-[78vh] overflow-y-auto font-sans bg-[#FFFDF9] print:p-0 print:max-h-none print:overflow-visible print:bg-white">
          {/* Header Contact details */}
          <div className="text-center border-b pb-6 border-[#111111]/12 space-y-2.5">
            <h1 className="font-poster text-3xl sm:text-4xl tracking-[0.08em] uppercase text-[#111111]">
              Ranjith Junnu
            </h1>

            <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#111111]/75 font-medium pt-1">
              <span className="flex items-center gap-1 font-mono tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#D95D39]" />
                +91 9949543964
              </span>
              <span aria-hidden="true">·</span>
              <a
                href="mailto:ranjithjunnu64@gmail.com"
                className="flex items-center gap-1 hover:text-[#D95D39] hover:underline underline-offset-4 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#D95D39]" />
                ranjithjunnu64@gmail.com
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.linkedin.com/in/ranjith-junnu-71a800211"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[#D95D39] hover:underline underline-offset-4"
              >
                <Linkedin className="w-3.5 h-3.5" />
                linkedin.com/in/ranjith-junnu-71a800211
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://github.com/ranjithjunnu09"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[#D95D39] hover:underline underline-offset-4"
              >
                <Github className="w-3.5 h-3.5" />
                github.com/ranjithjunnu09
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://x.com/RanjithJunnu"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[#D95D39] hover:underline underline-offset-4"
              >
                <XIcon className="w-3.5 h-3.5" />
                x.com/RanjithJunnu
              </a>
            </div>
          </div>

          {/* Section: Professional Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Professional Summary
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-[#111111]/80">
              AI Engineer with hands-on experience building Generative AI, RAG, and Agentic AI applications. Experienced in LLM fine-tuning, prompt engineering, AI agents, semantic retrieval, and developing scalable AI services using Python and FastAPI. Contributing to production AI solutions involving LLMs, multi-agent workflows, and intelligent automation.
            </p>
          </div>

          {/* Section: Technical Skills */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Technical Skills
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs leading-relaxed">
              <div className="space-y-1.5">
                <p>
                  <strong className="text-[#111111]">Programming &amp; Web:</strong>{' '}
                  <span className="text-[#111111]/75">Python, SQL, React.js, JavaScript, HTML, CSS</span>
                </p>
                <p>
                  <strong className="text-[#111111]">AI &amp; Machine Learning:</strong>{' '}
                  <span className="text-[#111111]/75">
                    Generative AI, Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), Agentic AI, AI Agents, LLM Fine-Tuning (LoRA, QLoRA), Prompt Engineering, Embeddings, Semantic Search
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">Frameworks &amp; Libraries:</strong>{' '}
                  <span className="text-[#111111]/75">
                    LangChain, LangGraph, LangSmith, AutoGen, CrewAI, FastAPI, PyTorch, TensorFlow, Hugging Face Transformers, PEFT, Unsloth
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">Backend &amp; Integration:</strong>{' '}
                  <span className="text-[#111111]/75">
                    FastAPI, REST APIs, Model Context Protocol (MCP)
                  </span>
                </p>
              </div>

              <div className="space-y-1.5">
                <p>
                  <strong className="text-[#111111]">Databases &amp; Vector Stores:</strong>{' '}
                  <span className="text-[#111111]/75">
                    PostgreSQL, Qdrant, FAISS, ChromaDB, Vector Databases
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">LLMs &amp; Open-Source Models:</strong>{' '}
                  <span className="text-[#111111]/75">
                    Qwen, Llama, DeepSeek, GLM, MiniMax, Open-Weight LLM Evaluation, Model Benchmarking, LLM Inference
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">LLM Serving &amp; Evaluation:</strong>{' '}
                  <span className="text-[#111111]/75">
                    vLLM, DeepEval, LLM-as-a-Judge, Groundedness Evaluation, Latency &amp; Cost Analysis
                  </span>
                </p>
                <p>
                  <strong className="text-[#111111]">Cloud &amp; Developer Tools:</strong>{' '}
                  <span className="text-[#111111]/75">Microsoft Azure, AWS, Docker, Git, GitHub</span>
                </p>
              </div>
            </div>
          </div>

          {/* Section: Work Experience & Internships */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Work Experience &amp; Internships
            </h3>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-0.5">
                  <h4 className="text-sm font-semibold text-[#111111]">
                    AI Engineer ·{' '}
                    <span className="font-semibold text-[#D95D39]">
                      Petabytz Technologies Inc.
                    </span>
                  </h4>
                  <span className="text-xs font-mono text-[#111111]/55 tabular-nums">
                    Mar 2026 – Dec 2026 · Hyderabad, India
                  </span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#111111]/78 pl-1 leading-relaxed">
                  <li>
                    Contribute to <strong>Oppora.ai</strong>, an Agentic AI-powered B2B sales automation platform using specialized AI agents for lead discovery, lead scoring, personalized outreach, reply handling, and automated sales workflows.
                  </li>
                  <li>
                    Fine-tuned Qwen and Llama-based LLMs using LoRA/QLoRA, Hugging Face Transformers, PEFT, and Unsloth for domain-specific tasks such as personalized email generation and lead scoring.
                  </li>
                  <li>
                    Built and optimize RAG pipelines using Qdrant, vector embeddings, semantic retrieval, and prompt engineering to provide relevant domain context and improve grounded LLM responses.
                  </li>
                  <li>
                    Work with AI agents, REST APIs, FastAPI, and Model Context Protocol (MCP) to integrate LLM capabilities with tool-driven workflows and Oppora&apos;s AI automation ecosystem.
                  </li>
                  <li>
                    Evaluated fine-tuned LLM performance across 200+ test cases using DeepEval and LLM-as-a-Judge, measuring groundedness, instruction adherence, generation quality, and production readiness.
                  </li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-0.5">
                  <h4 className="text-sm font-semibold text-[#111111]">
                    AI Developer Intern ·{' '}
                    <span className="font-semibold text-[#D95D39]">
                      SMARTnCODE Pvt. Ltd
                    </span>
                  </h4>
                  <span className="text-xs font-mono text-[#111111]/55 tabular-nums">
                    Nov 2025 – Mar 2026 · Hyderabad, India
                  </span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-[#111111]/78 pl-1 leading-relaxed">
                  <li>
                    Developed Generative AI applications using Python, FastAPI, and LLMs to automate document processing, content generation, and AI-driven workflows.
                  </li>
                  <li>
                    Built NLP pipelines for text extraction, summarization, and document generation using transformer-based models and prompt engineering.
                  </li>
                  <li>
                    Developed and integrated REST APIs to connect AI solutions with enterprise applications and improve workflow automation.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section: Key Projects */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Key Projects
            </h3>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="space-y-1">
                <span className="font-bold text-[#111111] block">
                  Oppora.ai – Agentic AI B2B Sales Automation Platform · Petabytz Technologies
                </span>
                <p className="text-[#111111]/78">
                  Production Agentic AI platform for B2B sales automation, covering lead discovery, lead scoring, personalized outreach, reply handling, and sales workflow automation. Built multi-agent workflows, RAG pipelines, and tool interactions using LangChain, LangGraph, Qdrant, FastAPI, and MCP with Qwen/Llama fine-tuning.
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-[#111111] block">
                  AI Data-Analyst Agent – Agentic AI System ·{' '}
                  <a
                    href="https://github.com/ranjithjunnu09/autonomous-analyst-agent"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#D95D39] underline inline-flex items-center gap-0.5 font-normal"
                  >
                    GitHub <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </span>
                <p className="text-[#111111]/78">
                  Autonomous Agentic AI system using LangChain and LangGraph for multi-step reasoning and workflow orchestration. Integrated PostgreSQL, REST APIs, and persistent memory to automate data analysis with FastAPI and Slack notifications.
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-[#111111] block">
                  ReadFusion – Multimodal RAG System ·{' '}
                  <a
                    href="https://github.com/ranjithjunnu09/ReadFusion"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#D95D39] underline inline-flex items-center gap-0.5 font-normal"
                  >
                    GitHub <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </span>
                <p className="text-[#111111]/78">
                  Retrieval-Augmented Generation (RAG) system using LangChain, FAISS, FastAPI, and Streamlit for intelligent document-based Q&amp;A with multimodal chunking, vector embeddings, and semantic search.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Education */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Education
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                <div>
                  <strong className="text-[#111111] text-sm">
                    Vaagdevi Engineering College (JNTUH)
                  </strong>
                  <p className="text-[#111111]/78">
                    B. Tech – Computer Science &amp; Engineering (AI &amp; ML) ·{' '}
                    <span className="font-mono font-semibold text-[#D95D39] tabular-nums">
                      CGPA: 6.6
                    </span>
                  </p>
                </div>
                <span className="font-mono text-[#111111]/55 tabular-nums">
                  Nov 2022 – Jul 2025 · Warangal, Telangana
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline pt-1">
                <div>
                  <strong className="text-[#111111] text-sm">
                    Sai Spurthi Institute of Technology
                  </strong>
                  <p className="text-[#111111]/78">
                    Diploma – Electronics Communication and Engineering ·{' '}
                    <span className="font-mono font-semibold text-[#D95D39] tabular-nums">
                      CGPA: 6.75
                    </span>
                  </p>
                </div>
                <span className="font-mono text-[#111111]/55 tabular-nums">
                  Jun 2019 – Aug 2022 · Khammam, Telangana
                </span>
              </div>
            </div>
          </div>

          {/* Section: Certifications */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Certifications
            </h3>

            <ul className="list-disc list-inside space-y-1.5 text-xs text-[#111111]/78 pl-1">
              {certifications.map((cert) => (
                <li key={cert.id}>
                  <strong>{cert.title}</strong> — <em>{cert.issuer}</em>
                  {cert.issueDate ? ` · ${cert.issueDate}` : ''}
                  {cert.credentialId ? ` (ID: ${cert.credentialId})` : ''}
                </li>
              ))}
            </ul>
          </div>

          {/* Section: Interests */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D95D39] border-b border-[#111111]/12 pb-1.5">
              Interests
            </h3>

            <ul className="list-disc list-inside space-y-1 text-xs text-[#111111]/78 pl-1">
              <li>Building intelligent systems and exploring emerging AI research.</li>
              <li>Personal investing and financial data analysis.</li>
              <li>Continuous learning through technical reading and experimentation.</li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#111111]/10 bg-[#F7F3EB]/94 flex justify-between items-center print:hidden">
          <div className="text-xs font-mono text-[#111111]/55 hidden sm:block">
            Ranjith Junnu · AI Engineer
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[#111111]/15 text-[#111111]/75 hover:bg-[#111111]/6 transition-colors duration-150"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
