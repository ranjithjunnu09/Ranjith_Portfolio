import { CertificationItem } from '../types';

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022|\u25CF/g, '*')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfLiteral(input: string): string {
  return sanitizePdfText(input)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text).replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface PdfOpLine {
  pageOps: string[];
}

export function downloadResumePdf(certifications: CertificationItem[] = []): void {
  const PAGE_WIDTH = 595; // A4 pt
  const PAGE_HEIGHT = 842; // A4 pt
  const MARGIN_X = 44;
  const TOP_Y = 796;
  const BOTTOM_Y = 48;
  const CONTENT_W = PAGE_WIDTH - MARGIN_X * 2;

  const pages: PdfOpLine[] = [{ pageOps: [] }];
  let cursorY = TOP_Y;

  const pushOp = (op: string) => {
    pages[pages.length - 1].pageOps.push(op);
  };

  const ensureSpace = (neededPt: number) => {
    if (cursorY - neededPt < BOTTOM_Y) {
      pages.push({ pageOps: [] });
      cursorY = TOP_Y;
    }
  };

  const drawText = (
    text: string,
    x: number,
    y: number,
    font: 'F1' | 'F2',
    size: number,
    rgb: [number, number, number] = [0.07, 0.07, 0.07]
  ) => {
    const escaped = escapePdfLiteral(text);
    pushOp(
      `BT /${font} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escaped}) Tj ET`
    );
  };

  const drawRule = (y: number, rgb: [number, number, number] = [0.85, 0.82, 0.78], width = 0.6) => {
    pushOp(
      `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${width} w ${MARGIN_X} ${y.toFixed(1)} m ${(PAGE_WIDTH - MARGIN_X).toFixed(1)} ${y.toFixed(1)} l S`
    );
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(28);
    cursorY -= 8;
    drawText(title.toUpperCase(), MARGIN_X, cursorY, 'F2', 9.5, [0.85, 0.36, 0.22]);
    cursorY -= 5;
    drawRule(cursorY, [0.82, 0.78, 0.73], 0.6);
    cursorY -= 13;
  };

  const addParagraph = (text: string, font: 'F1' | 'F2' = 'F1', size = 9.2, leading = 13) => {
    const maxChars = Math.floor(CONTENT_W / (size * 0.52));
    const lines = wrapText(text, maxChars);
    for (const line of lines) {
      ensureSpace(leading + 4);
      drawText(line, MARGIN_X, cursorY, font, size, [0.15, 0.15, 0.15]);
      cursorY -= leading;
    }
    cursorY -= 2;
  };

  const addBullet = (text: string, size = 9, leading = 12.6) => {
    const indentX = MARGIN_X + 12;
    const maxChars = Math.floor((CONTENT_W - 14) / (size * 0.52));
    const lines = wrapText(text, maxChars);
    lines.forEach((line, idx) => {
      ensureSpace(leading + 2);
      if (idx === 0) {
        drawText('*', MARGIN_X + 3, cursorY, 'F2', size, [0.85, 0.36, 0.22]);
      }
      drawText(line, indentX, cursorY, 'F1', size, [0.15, 0.15, 0.15]);
      cursorY -= leading;
    });
  };

  const addRoleHeader = (left: string, right: string) => {
    ensureSpace(18);
    drawText(left, MARGIN_X, cursorY, 'F2', 9.8, [0.07, 0.07, 0.07]);
    const approxRightWidth = sanitizePdfText(right).length * 4.5;
    drawText(right, PAGE_WIDTH - MARGIN_X - approxRightWidth, cursorY, 'F1', 8.5, [0.4, 0.4, 0.4]);
    cursorY -= 13;
  };

  // HEADER
  drawText('RANJITH JUNNU', MARGIN_X, cursorY, 'F2', 20, [0.07, 0.07, 0.07]);
  cursorY -= 15;
  drawText('AI ENGINEER | GENAI & AGENTIC AI SYSTEMS · HYDERABAD, INDIA', MARGIN_X, cursorY, 'F2', 9.2, [0.85, 0.36, 0.22]);
  cursorY -= 14;
  drawText(
    '+91 9949543964 | ranjithjunnu64@gmail.com | github.com/ranjithjunnu09 | linkedin.com/in/ranjith-junnu-71a800211',
    MARGIN_X,
    cursorY,
    'F1',
    8.4,
    [0.25, 0.25, 0.25]
  );
  cursorY -= 8;
  drawRule(cursorY, [0.07, 0.07, 0.07], 1.1);
  cursorY -= 10;

  // SUMMARY
  addSectionHeading('Professional Summary');
  addParagraph(
    'AI Engineer with hands-on experience building Generative AI, RAG, and Agentic AI applications. Experienced in LLM fine-tuning (LoRA, QLoRA, Unsloth), prompt engineering, AI agents, semantic retrieval, and scalable FastAPI microservices for production workflows.'
  );

  // SKILLS (Synced with Portfolio Matrix)
  addSectionHeading('Technical Skills');
  const skillRows: [string, string][] = [
    ['Programming & Web', 'Python, SQL, React.js, JavaScript, HTML, CSS'],
    ['AI & ML Foundations', 'Generative AI, LLMs, RAG, Agentic AI, AI Agents, NLP, Deep Learning, Data Analytics'],
    ['GenAI & Fine-Tuning', 'Prompt Engineering, LoRA, QLoRA, Embeddings, Semantic Search, Qwen, Llama, DeepSeek, GLM, MiniMax'],
    ['Frameworks & Libraries', 'LangGraph, LangChain, LangSmith, AutoGen, CrewAI, Hugging Face, PEFT, Unsloth, PyTorch, TensorFlow'],
    ['Backend, APIs & Vectors', 'FastAPI, REST APIs, MCP Protocol, vLLM, Qdrant HNSW, FAISS, ChromaDB, PostgreSQL'],
    ['Cloud, Eval & Controls', 'Microsoft Azure, AWS, Docker, Git, GitHub, DeepEval, LLM-as-a-Judge, Groundedness Eval, Responsible AI'],
  ];
  for (const [label, value] of skillRows) {
    addBullet(`${label}: ${value}`, 8.8, 12.2);
  }

  // EXPERIENCE
  addSectionHeading('Work Experience');
  addRoleHeader('AI Engineer - Petabytz Technologies Inc. (Oppora.ai)', 'Mar 2026 - Dec 2026 | Hyderabad, India');
  addBullet(
    'Architected end-to-end multi-agent workflows and autonomous outreach pipelines for Oppora.ai covering lead discovery, scoring, personalized outreach, and reply handling.'
  );
  addBullet(
    'Fine-tuned Qwen and Llama LLMs via LoRA/QLoRA, PEFT, and Unsloth; built Qdrant HNSW Corrective RAG pipelines and vLLM serving (~1.2s latency).'
  );
  addBullet(
    'Evaluated fine-tuned models across 200+ test cases using DeepEval and LLM-as-a-Judge for groundedness, instruction adherence, and latency efficiency.'
  );
  cursorY -= 5;

  addRoleHeader('AI Developer Intern - SMARTnCODE Technologies Pvt. Ltd.', 'Nov 2025 - Mar 2026 | Hyderabad, India');
  addBullet(
    'Engineered multimodal RAG pipelines and automated document intelligence workflows using Python, FastAPI, speech-to-text, and transformer NLP models.'
  );
  addBullet(
    'Developed and integrated REST APIs connecting Generative AI text extraction and summarization services directly into enterprise applications.'
  );

  // PROJECTS
  addSectionHeading('Flagship Projects');
  addBullet(
    'Oppora.ai (Qwen3-8B & CRAG): QLoRA fine-tuned Qwen3-8B + Qdrant HNSW + 2ms zero-LLM CRAG gate (92% judge match) served via vLLM.'
  );
  addBullet(
    'ReadFusion (Multimodal RAG): Multimodal document intelligence parsing PDFs, tables, and diagram crops with Gemini & LangChain citations.'
  );
  addBullet(
    'Autonomous Analyst Agent: Multi-agent analytics system powered by LangGraph, Gemini 2.5 Flash, sandboxed Python, FastAPI, and Slack triggers.'
  );
  addBullet(
    'Real-Time Audio Intelligence: 16kHz sliding VAD and streaming ASR pipeline delivering sub-second entity extraction and conversational intent analytics.'
  );

  // EDUCATION
  addSectionHeading('Education');
  addRoleHeader('Vaagdevi Engineering College (JNTUH) - B.Tech CSE (AI & ML)', 'Nov 2022 - Jul 2025 | CGPA: 6.6');
  addRoleHeader('Sai Spurthi Institute of Technology - Diploma ECE', 'Jun 2019 - Aug 2022 | CGPA: 6.75');

  // CERTIFICATIONS
  if (certifications.length > 0) {
    addSectionHeading('Accredited Certifications');
    for (const cert of certifications) {
      const dateStr = cert.issueDate ? ` (${cert.issueDate})` : '';
      const idStr = cert.credentialId ? ` [ID: ${cert.credentialId}]` : '';
      addBullet(`${cert.title} - ${cert.issuer}${dateStr}${idStr}`, 8.8, 12);
    }
  }

  // Assemble valid multi-page PDF 1.4 binary string
  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageIds: number[] = [];
  const pagesRootPlaceholderIndex = objects.length;
  objects.push(''); // reserved for /Pages root

  for (const page of pages) {
    const stream = page.pageOps.join('\n');
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesRootPlaceholderIndex + 1} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  const kidsStr = pageIds.map((id) => `${id} 0 R`).join(' ');
  objects[pagesRootPlaceholderIndex] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${kidsStr}] >>`;

  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesRootPlaceholderIndex + 1} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  objects.forEach((objBody, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${objBody}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Ranjith_Junnu_AI_Engineer_CV.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
