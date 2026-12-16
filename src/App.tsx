import React, { useState, useEffect, useRef } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  Check,
  Copy,
  Search,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { Project, BlogPost, CertificationItem } from './types';
import {
  loadProfile,
  loadProjects,
  loadExperience,
  loadBlogPosts,
  saveBlogPosts,
  saveContactMessage,
  initialEducation,
  initialCertifications,
} from './data/portfolioData';
import { EditorialAsterisk, FourPointStar } from './components/EditorialAsterisk';
import { EditorialExperienceSection } from './components/EditorialExperienceSection';
import { EditorialProjectsSection } from './components/EditorialProjectsSection';
import { EditorialSkillsSection } from './components/EditorialSkillsSection';
import { EditorialInsightsSection } from './components/EditorialInsightsSection';
import { ProjectModal } from './components/ProjectModal';
import { BlogReaderModal } from './components/BlogReaderModal';
import { ResumeModal } from './components/ResumeModal';
import { CommandPalette } from './components/CommandPalette';
import { MultiAgentStoryScene } from './components/MultiAgentStoryScene';
import { XIcon } from './components/XIcon';
import { EASE_EDITORIAL, SPRING_TAB, MotionReveal } from './components/MotionReveal';

const INQUIRY_TOPICS = [
  'AI Engineering Role',
  'Production RAG',
  'Agentic Systems',
  'LLM Fine-Tuning',
  'AI Guardrails',
] as const;

const TOPIC_PLACEHOLDERS: Record<string, string> = {
  'AI Engineering Role':
    "Tell me about the AI team, core stack, and role scope you're hiring for...",
  'Production RAG':
    'Share details on your document corpus, latency targets, retrieval accuracy, or hybrid RAG needs...',
  'Agentic Systems':
    'Describe your multi-agent workflows, LangGraph state orchestration, tool integrations, or automation goals...',
  'LLM Fine-Tuning':
    'Outline your target open-weight models, dataset scale, LoRA or QLoRA objectives, and serving setup...',
  'AI Guardrails':
    'Share your DeepEval metrics, hallucination checks, compliance guardrails, or validation gates...',
};

const MARQUEE_ITEMS = [
  'PRODUCTION RAG PIPELINES',
  'MULTI-AGENT ORCHESTRATION',
  'DETERMINISTIC GUARDRAILS',
  'LLM FINE-TUNING',
  'SYSTEM EVALUATION',
];

const VERIFIED_HIGHLIGHTS = [
  {
    index: '01',
    title: 'Oppora.ai Production LLM',
    body: 'Fine-tuned Qwen3-8B via QLoRA (r=64, 2.087% trainable params, val_loss 0.0530) paired with Qdrant Corrective RAG and vLLM serving at 1.2s average latency.',
    footer: 'PETABYTZ TECHNOLOGIES · 200+ DEEPEVAL CASES',
  },
  {
    index: '02',
    title: 'Industry Certifications',
    body: 'Formally credentialed across Oracle Agentic AI Foundations Associate, Anthropic Claude 101, Qualcomm AI Upskilling Technical Foundation, and IBM SkillsBuild AI Fundamentals.',
    footer: 'ORACLE • CLAUDE ACADEMY • QUALCOMM • IBM',
  },
  {
    index: '03',
    title: 'Open-Source AI Systems',
    body: '18+ public repositories on GitHub spanning Multimodal RAG workbenches, autonomous LangGraph Slack analysts, HIPAA PHI clinical NLP, and FastAPI services.',
    footer: 'GITHUB @RANJITHJUNNU09 · PYTHON & FASTAPI',
  },
];

export default function App() {
  const [profile] = useState(loadProfile);
  const [projects] = useState<Project[]>(loadProjects);
  const [experience] = useState(loadExperience);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(loadBlogPosts);

  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Modals
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedBlogPost, setSelectedBlogPost] = useState<BlogPost | null>(null);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificationItem | null>(null);
  const [certificateViewMode, setCertificateViewMode] = useState<'image' | 'pdf'>('image');

  // Subtle 3D Pointer Tilt for Hero Portrait Card
  const prefersReducedMotion = useReducedMotion();
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const portraitRotateX = useSpring(tiltXRaw, { stiffness: 180, damping: 22 });
  const portraitRotateY = useSpring(tiltYRaw, { stiffness: 180, damping: 22 });

  // Gentle 3D Hover/Parallax Tilt for About 3D System Asset
  const aboutTiltXRaw = useMotionValue(0);
  const aboutTiltYRaw = useMotionValue(0);
  const aboutRotateX = useSpring(aboutTiltXRaw, { stiffness: 150, damping: 22 });
  const aboutRotateY = useSpring(aboutTiltYRaw, { stiffness: 150, damping: 22 });

  const handleAboutPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    aboutTiltXRaw.set(-ny * 9);
    aboutTiltYRaw.set(nx * 10);
  };

  const handleAboutPointerLeave = () => {
    aboutTiltXRaw.set(0);
    aboutTiltYRaw.set(0);
  };

  const handlePortraitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltXRaw.set(-ny * 8);
    tiltYRaw.set(nx * 10);
  };

  const handlePortraitPointerLeave = () => {
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  // Contact State
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['AI Engineering Role']);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const toggleInquiryTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const activeMessagePlaceholder =
    (selectedTopics[0] && TOPIC_PLACEHOLDERS[selectedTopics[0]]) ||
    "Tell me about the AI team, core stack, or system you're building...";

  // Scroll Progress Hairline & Hero Optical Parallax
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const readingScaleX = useSpring(pageProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(heroScrollProgress, [0, 1], [0, -18]);
  const outlineY = useTransform(heroScrollProgress, [0, 1], [0, 14]);
  const outlineRotate = useTransform(heroScrollProgress, [0, 1], [2.6, 4.2]);
  const squiggleY = useTransform(heroScrollProgress, [0, 1], [0, -26]);
  const squiggleX = useTransform(heroScrollProgress, [0, 1], [0, 8]);

  // Ensure light warm-parchment theme is active cleanly on document root
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Scroll spy for nav active underline
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 260) {
        setActiveSection('home');
        return;
      }
      const sections = ['about', 'experience', 'projects', 'skills', 'blogs', 'contact'];
      const pos = window.scrollY + 260;
      for (const sec of sections) {
        const el = document.getElementById(sec);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (pos >= top && pos < top + height) {
            setActiveSection(sec);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLikeBlogPost = (postId: string) => {
    const updated = blogPosts.map((p) =>
      p.id === postId ? { ...p, likes: p.likes + 1 } : p
    );
    setBlogPosts(updated);
    saveBlogPosts(updated);
    if (selectedBlogPost && selectedBlogPost.id === postId) {
      setSelectedBlogPost({ ...selectedBlogPost, likes: selectedBlogPost.likes + 1 });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return;
    }
    saveContactMessage({
      id: `msg-${Date.now()}`,
      name: formState.name.trim(),
      email: formState.email.trim(),
      subject: selectedTopics.length > 0 ? selectedTopics.join(', ') : 'General Inquiry',
      message: formState.message.trim(),
      createdAt: new Date().toISOString(),
    });
    setFormSubmitted(true);
    setFormState({ name: '', email: '', message: '' });
  };

  const navItems = [
    { label: 'About', href: '#about', id: 'about' },
    { label: 'Experience', href: '#experience', id: 'experience' },
    { label: 'Projects', href: '#projects', id: 'projects' },
    { label: 'Skills', href: '#skills', id: 'skills' },
    { label: 'Blogs', href: '#blogs', id: 'blogs' },
    { label: 'Contact', href: '#contact', id: 'contact' },
  ];

  const [firstName, ...restName] = profile.name.split(' ');
  const lastName = restName.join(' ') || 'Junnu';
  const titleCaseLastName =
    lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F3EB] arch-hairline-grid text-[#111111] font-sans selection:bg-[#E59A38] selection:text-[#111111] overflow-x-clip">
        {/* 1. FIXED 3-ZONE EDITORIAL TOP BAR */}
        <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#F7F3EB]/92 backdrop-blur-md border-b border-[#111111]/10">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 h-full flex items-center justify-between gap-6 lg:gap-8">
            {/* Zone 1: Brand Wordmark + Terracotta Star */}
            <a
              href="#home"
              id="header-brand-link"
              className="inline-flex items-center gap-2 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] rounded-sm"
            >
              <span className="font-poster font-extrabold text-[1.55rem] tracking-tight uppercase text-[#111111]">
                {profile.name}
              </span>
              <EditorialAsterisk className="w-3.5 h-3.5 text-[#D95D39] transition-transform duration-500 group-hover:rotate-90" />
            </a>

            {/* Zone 2: 5 Clean JetBrains Mono Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-7 lg:gap-9"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    id={`nav-link-${item.id}`}
                    className={`relative py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors ${isActive
                      ? 'text-[#111111]'
                      : 'text-[#111111]/70 hover:text-[#D95D39]'
                      }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="header-editorial-indicator"
                        transition={SPRING_TAB}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#D95D39] rounded-full"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Zone 3: Primary Golden-Amber Pill CTA (+ Mobile Toggle) */}
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#contact"
                id="btn-header-cta"
                className="hidden sm:inline-flex items-center gap-2 bg-[#E59A38] hover:bg-[#d88c28] text-[#111111] font-mono font-medium text-[11px] tracking-[0.12em] uppercase px-5 py-2.5 rounded-full whitespace-nowrap shrink-0 transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] shadow-xs"
              >
                <span>Let&apos;s Work Together</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-[#111111] hover:bg-[#111111]/6 transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                className="md:hidden bg-[#F7F3EB] border-b border-[#111111]/12 px-6 pt-2 pb-6 space-y-1"
              >
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 text-xs font-bold tracking-[0.16em] uppercase border-b border-[#111111]/10 last:border-b-0 text-[#111111]/85 hover:text-[#D95D39]"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="#contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-2 bg-[#E59A38] text-[#111111] font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full"
                  >
                    <span>Let&apos;s Work Together</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setResumeModalOpen(true);
                    }}
                    className="text-xs font-semibold underline underline-offset-4 text-[#111111]/75"
                  >
                    Resume
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Razor-thin Terracotta-to-Amber Reading Progress Hairline */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: readingScaleX }}
            className="absolute bottom-0 left-0 right-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#D95D39] via-[#E59A38] to-[#D95D39]"
          />
        </header>

        <main className="pt-16">
          {/* 2. HERO SECTION (3-Column Editorial Poster Split + 3D AI Companion + Sage Portrait) */}
          <section
            ref={heroRef}
            id="home"
            className="relative py-8 sm:py-10 lg:py-8 lg:min-h-[calc(100svh-4rem-3.5rem)] flex items-center overflow-hidden"
          >
            {/* Subtle Architectural Grid Crosshair Markers */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-x-0 top-14 max-w-[1400px] mx-auto px-10 pointer-events-none"
            >
              <span className="absolute left-[33.3%] text-[#111111]/20 font-mono text-sm select-none">+</span>
              <span className="absolute left-[66.6%] text-[#111111]/20 font-mono text-sm select-none">+</span>
            </div>

            <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 xl:gap-8 items-center relative z-10">
              {/* LEFT COLUMN (4 cols): Role Positioning + Mixed Display/Cursive Headline + CTAs + Social Strip */}
              <div className="lg:col-span-4 text-center lg:text-left flex flex-col items-center lg:items-start">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                  className="mb-3 inline-flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#D95D39]"
                >
                  <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
                  <span>AI ENGINEER &amp; SYSTEMS ARCHITECT</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.46, ease: EASE_EDITORIAL }}
                  className="mb-5 text-[#111111]"
                >
                  <span className="block font-poster font-extrabold uppercase text-[clamp(4.2rem,5.4vw,5.8rem)] leading-[0.9] tracking-[-0.02em]">
                    {firstName}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-4 sm:gap-5">
                    <span className="font-cursive font-bold text-[#D95D39] text-[clamp(4.6rem,5.8vw,6.2rem)] leading-[0.85] -rotate-[2.5deg] inline-block origin-center select-none">
                      {titleCaseLastName}
                    </span>

                    {/* Circular Terracotta Stamp Badge right beside Junnu */}
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center justify-center w-[64px] h-[64px] sm:w-[74px] sm:h-[74px] xl:w-[82px] xl:h-[82px] rounded-full border border-[#D95D39]/60 bg-[#F7F3EB] relative shrink-0"
                    >
                      <svg className="w-[88%] h-[88%] animate-stamp-spin" viewBox="0 0 100 100">
                        <defs>
                          <path
                            id="heroStampCircle"
                            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                          />
                        </defs>
                        <text
                          fill="#D95D39"
                          fontSize="8.3"
                          fontWeight="700"
                          letterSpacing="2.1"
                        >
                          <textPath href="#heroStampCircle">
                            HYDERABAD • AI ENGINEER • WORLDWIDE •
                          </textPath>
                        </text>
                      </svg>
                      <FourPointStar className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#D95D39] absolute" />
                    </span>
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.46, delay: 0.08, ease: EASE_EDITORIAL }}
                  className="mb-6 max-w-md font-sans text-[15.5px] text-[#111111]/75 leading-[1.6]"
                >
                  I architect production RAG &amp; agentic systems that scale with{' '}
                  <span className="font-cursive font-semibold text-[26px] leading-none text-[#111111] inline-block align-baseline">
                    precision and reliability.
                  </span>
                </motion.p>

                {/* Primary CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.14, ease: EASE_EDITORIAL }}
                  className="mb-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5"
                >
                  <a
                    href="#projects"
                    id="hero-btn-work"
                    className="group inline-flex items-center gap-2 bg-[#E59A38] hover:bg-[#d88c28] text-[#111111] font-sans font-semibold text-xs tracking-[0.08em] uppercase px-5 py-3 xl:px-6 xl:py-3.5 rounded-full whitespace-nowrap transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] shadow-xs"
                  >
                    <span>Explore Work</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </a>

                  <a
                    href="#contact"
                    id="hero-btn-contact"
                    className="inline-flex items-center gap-2 border border-[#111111]/25 hover:border-[#111111] bg-transparent hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] font-sans font-semibold text-xs tracking-[0.08em] uppercase px-5 py-3 xl:px-6 xl:py-3.5 rounded-full whitespace-nowrap transition-all duration-150"
                  >
                    <span>Get In Touch</span>
                  </a>
                </motion.div>

                {/* Compact Single-Row Secondary Links + CV Trigger */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.2, ease: EASE_EDITORIAL }}
                  className="w-full flex flex-wrap items-center justify-center lg:justify-start gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setResumeModalOpen(true)}
                    id="hero-btn-cv"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF7F0]/75 hover:border-[#D95D39] hover:text-[#D95D39] font-sans text-[11.5px] font-medium text-[#111111]/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>CV</span>
                    <ArrowUpRight className="w-3 h-3 text-[#111111]/55" />
                  </button>
                  {profile.socialLinks.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-github"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF7F0]/75 hover:border-[#111111]/55 hover:bg-white font-sans text-[11.5px] font-medium text-[#111111]/85 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Github className="w-3 h-3" />
                      <span>GitHub</span>
                      <ArrowUpRight className="w-3 h-3 text-[#111111]/55" />
                    </a>
                  )}
                  {profile.socialLinks.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-linkedin"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF7F0]/75 hover:border-[#111111]/55 hover:bg-white font-sans text-[11.5px] font-medium text-[#111111]/85 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Linkedin className="w-3 h-3" />
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3 h-3 text-[#111111]/55" />
                    </a>
                  )}
                  {profile.socialLinks.twitter && (
                    <a
                      href={profile.socialLinks.twitter}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-x"
                      aria-label="X (Twitter)"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF7F0]/75 hover:border-[#111111]/55 hover:bg-white font-sans text-[11.5px] font-medium text-[#111111]/85 transition-colors whitespace-nowrap shrink-0"
                    >
                      <XIcon className="w-2.5 h-2.5" />
                      <ArrowUpRight className="w-3 h-3 text-[#111111]/55" />
                    </a>
                  )}
                  <a
                    href={`mailto:${profile.email}`}
                    id="hero-social-email"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF7F0]/75 hover:border-[#111111]/55 hover:bg-white font-sans text-[11.5px] font-medium text-[#111111]/85 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3 h-3" />
                    <span>Email</span>
                    <ArrowUpRight className="w-3 h-3 text-[#111111]/55" />
                  </a>
                </motion.div>
              </div>

              {/* CENTER COLUMN (4 cols): Real-Time 3D Interactive AI Companion Bot */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.54, delay: 0.1, ease: EASE_EDITORIAL }}
                className="lg:col-span-4 flex items-center justify-center"
              >
                <MultiAgentStoryScene />
              </motion.div>

              {/* RIGHT COLUMN (4 cols): Muted Sage Portrait Card (#DCE2DF) + Offset Border + Amber Squiggle */}
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.54, delay: 0.14, ease: EASE_EDITORIAL }}
                className="lg:col-span-4 flex justify-center lg:justify-end"
              >
                <motion.div
                  onPointerMove={handlePortraitPointerMove}
                  onPointerLeave={handlePortraitPointerLeave}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          perspective: 1100,
                          rotateX: portraitRotateX,
                          rotateY: portraitRotateY,
                          transformStyle: 'preserve-3d',
                        }
                  }
                  className="relative w-full max-w-[290px] sm:max-w-[330px] lg:max-w-[330px] xl:max-w-[365px] will-change-transform"
                >
                  {/* Thin Offset Architectural Border Frame behind the Card */}
                  <motion.div
                    aria-hidden="true"
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { y: outlineY, rotate: outlineRotate }
                    }
                    className="absolute inset-0 rounded-[24px] border border-[#111111]/18 rotate-[2deg] translate-x-1.5 -translate-y-1 pointer-events-none will-change-transform"
                  />

                  {/* Hand-Drawn Golden-Amber (#E59A38) Organic Squiggle overlapping Top-Right */}
                  <motion.svg
                    aria-hidden="true"
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { y: squiggleY, x: squiggleX }
                    }
                    className="w-24 h-16 sm:w-28 sm:h-20 text-[#E59A38] absolute -top-5 -right-4 sm:-top-6 sm:-right-5 z-20 pointer-events-none will-change-transform"
                    viewBox="0 0 130 84"
                    fill="none"
                  >
                    <path
                      d="M10 38 C 34 10, 64 4, 70 18 C 75 30, 52 48, 60 54 C 70 62, 92 26, 102 44 C 109 56, 114 68, 122 68"
                      stroke="currentColor"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>

                  {/* Sage-Grey (#DCE2DF) Portrait Frame with Cutout Blazer Portrait Flush to Bottom */}
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: portraitY }}
                    className="relative rounded-[24px] bg-[#DCE2DF] overflow-hidden border border-[#111111]/10 shadow-[0_22px_52px_-18px_rgba(17,17,17,0.18)] aspect-[3/4] flex items-end justify-center will-change-transform"
                  >
                    <img
                      src="/ranjith.png"
                      alt={`${profile.name} — ${profile.title}`}
                      onError={(e) => {
                        if (e.currentTarget.src !== profile.avatar) {
                          e.currentTarget.src = profile.avatar;
                        }
                      }}
                      className="relative z-10 w-full h-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.02] select-none"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* 3. JET-BLACK INFINITE MARQUEE TICKER */}
          <div
            aria-hidden="true"
            className="poster-marquee bg-[#0D0D0D] text-[#F7F3EB] py-3 sm:py-3.5 border-y border-[#111111] overflow-hidden select-none"
          >
            <div className="poster-marquee-track items-center">
              {[0, 1, 2, 3].map((groupIdx) => (
                <div key={groupIdx} className="flex items-center shrink-0">
                  {MARQUEE_ITEMS.map((label) => (
                    <div key={`${groupIdx}-${label}`} className="flex items-center shrink-0">
                      <span className="font-poster font-extrabold text-lg sm:text-xl tracking-wider uppercase px-6 whitespace-nowrap text-[#E59A38]">
                        {label}
                      </span>
                      <FourPointStar className="w-3.5 h-3.5 text-[#E59A38] shrink-0" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 4. ABOUT SECTION (3D RAG & Agentic System Model + Updated Biography) */}
          <section id="about" className="py-20 md:py-28 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10">
            {/* Eyebrow */}
            <MotionReveal className="mb-7">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[#D95D39]">
                <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
                <span>About Me</span>
              </div>
            </MotionReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column (5 cols): 3D System Architecture Asset on Subtle Stage with 3D Hover Tilt */}
              <MotionReveal className="lg:col-span-5">
                <motion.div
                  onPointerMove={handleAboutPointerMove}
                  onPointerLeave={handleAboutPointerLeave}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          perspective: 1000,
                          rotateX: aboutRotateX,
                          rotateY: aboutRotateY,
                          transformStyle: 'preserve-3d',
                        }
                  }
                  className="relative rounded-[24px] bg-gradient-to-br from-[#F2EDE2]/90 via-[#ECE6D9]/80 to-[#E5DEC9]/75 border border-[#111111]/8 p-4 sm:p-6 shadow-[0_24px_56px_-22px_rgba(17,17,17,0.16)] overflow-hidden will-change-transform"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(229,154,56,0.12),transparent_68%)] pointer-events-none"
                  />
                  <img
                    src="/assets/rag-architecture-3d.png"
                    alt="RAG & Agentic Systems Architecture — 3D frosted glass diagram with RAG Vector Engine, Multi-Agent Router, HNSW Qdrant, Qwen3-8B vLLM, and LangGraph Runtime"
                    className="relative z-10 w-full h-auto mix-blend-multiply select-none pointer-events-none"
                  />
                </motion.div>
              </MotionReveal>

              {/* Right Column (7 cols): Display + Caveat Headline, 4-Paragraph Bio & Signature Row */}
              <MotionReveal delay={0.06} className="lg:col-span-7 space-y-6">
                <h2 className="font-poster font-extrabold text-[clamp(2.75rem,4.6vw,4.35rem)] leading-[0.96] tracking-[-0.02em] text-[#111111]">
                  Engineering with purpose.
                  <br />
                  Systems with{' '}
                  <span className="relative inline-block font-cursive font-bold text-[#D95D39] text-[1.12em] leading-[0.85] -rotate-[1.8deg] ml-1">
                    precision.
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 18"
                      fill="none"
                      className="absolute -bottom-2 left-0 w-full h-3.5 text-[#D95D39]/85 pointer-events-none"
                    >
                      <path
                        d="M4 11 C 52 4, 118 5, 174 9"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h2>

                <div className="space-y-4 font-sans text-[15.5px] leading-[1.68] text-[#111111]/78 max-w-2xl">
                  <p>
                    I&apos;m an AI Engineer passionate about building practical AI solutions that solve real-world problems. My experience focuses on{' '}
                    <strong className="font-semibold text-[#111111]">
                      Generative AI, Agentic AI, Large Language Models (LLMs), and Retrieval-Augmented Generation (RAG)
                    </strong>
                    .
                  </p>
                  <p>
                    I&apos;ve worked on developing AI-powered applications and agentic workflows, including{' '}
                    <strong className="font-semibold text-[#111111]">
                      production-level B2B sales automation systems
                    </strong>
                    . My hands-on experience includes building LLM pipelines, integrating APIs, implementing RAG architectures, fine-tuning models using{' '}
                    <strong className="font-semibold text-[#111111]">LoRA/QLoRA</strong>, and evaluating open-weight models for{' '}
                    <strong className="font-semibold text-[#111111]">
                      quality, performance, latency, and cost efficiency
                    </strong>
                    .
                  </p>
                  <p>
                    I enjoy exploring emerging AI technologies, experimenting with open-source models, and turning ideas into reliable, scalable applications.
                  </p>
                  <p>
                    I&apos;m continuously learning, building, and improving my skills with the goal of becoming a strong{' '}
                    <strong className="font-semibold text-[#111111]">AI Architect</strong> and contributing to impactful AI-driven products.
                  </p>
                </div>

                {/* Bottom Row: Handwritten Cursive Signature + Golden-Amber Circular Stamp */}
                <div className="pt-4 flex items-center justify-between gap-6 max-w-2xl">
                  <div>
                    <span className="block font-cursive font-bold text-3xl sm:text-[2.15rem] leading-none text-[#D95D39]">
                      {profile.name}
                    </span>
                    <span className="block text-xs font-mono text-[#111111]/60 mt-1.5">
                      {profile.location} · Open to AI Engineering Roles
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="relative w-[86px] h-[86px] rounded-full bg-[#E59A38] border border-[#111111]/12 flex items-center justify-center shadow-sm shrink-0"
                  >
                    <svg className="w-[88%] h-[88%] animate-stamp-spin" viewBox="0 0 100 100">
                      <defs>
                        <path
                          id="aboutBadgeCircle"
                          d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                        />
                      </defs>
                      <text
                        fill="#111111"
                        fontSize="7.9"
                        fontWeight="800"
                        letterSpacing="2.1"
                      >
                        <textPath href="#aboutBadgeCircle">
                          BUILT FOR PRODUCTION SCALE • AI SYSTEMS •
                        </textPath>
                      </text>
                    </svg>
                    <FourPointStar className="w-4 h-4 text-[#111111] absolute" />
                  </div>
                </div>
              </MotionReveal>
            </div>
          </section>

          {/* 5. EXPERIENCE SECTION (Asymmetric Sticky Rail + Multi-Format Role Cards) */}
          <EditorialExperienceSection />

          {/* 6. SELECTED WORK (Wired to Real Projects & ProjectModal) */}
          <EditorialProjectsSection
            projects={projects}
            onSelectProject={(project) => setSelectedProject(project)}
          />

          {/* 7. TECHNICAL SKILLS (9-Domain Swiss Architectural Matrix + Telemetry Strip) */}
          <EditorialSkillsSection />

          {/* 8. ENGINEERING INSIGHTS */}
          <EditorialInsightsSection
            blogPosts={blogPosts}
            onSelectBlogPost={(post) => setSelectedBlogPost(post)}
          />

          {/* 8. BURNT TERRACOTTA VERIFIED CREDENTIALS & BENCHMARKS BAND */}
          <section className="bg-[#D95D39] text-[#FAF7F2] py-20 md:py-24">
            <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-14">
              <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF7F2]/85">
                    <FourPointStar className="w-3 h-3 text-[#FFE8C2] shrink-0" />
                    <span>07 • VERIFIED CREDENTIALS</span>
                  </div>
                  <h2 className="text-[#FAF7F2]">
                    <span className="font-poster font-extrabold uppercase text-[clamp(3rem,4.5vw,4.2rem)] leading-[0.92] tracking-[-0.02em]">
                      MEASURABLE{' '}
                    </span>
                    <span className="font-cursive font-bold text-[#FFE8C2] text-[clamp(3.4rem,5vw,4.6rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
                      precision.
                    </span>
                  </h2>
                </div>
                <p className="text-sm text-[#FAF7F2]/88 max-w-sm leading-relaxed">
                  Concrete benchmarks, shipped open-source repositories, and accredited industry credentials backing every system.
                </p>
              </MotionReveal>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {VERIFIED_HIGHLIGHTS.map((card, idx) => (
                  <MotionReveal key={card.index} delay={idx * 0.06} className="h-full">
                    <div className="h-full p-7 rounded-2xl bg-[#111111]/14 border border-[#FAF7F2]/22 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <span className="font-mono text-xs text-[#FFE8C2] tabular-nums">
                          {card.index}
                        </span>
                        <h3 className="font-poster text-2xl tracking-wide uppercase">
                          {card.title}
                        </h3>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#FAF7F2]/92">
                          {card.body}
                        </p>
                      </div>
                      <p className="pt-4 border-t border-[#FAF7F2]/18 text-[11px] font-mono tracking-wider uppercase text-[#FAF7F2]/82">
                        {card.footer}
                      </p>
                    </div>
                  </MotionReveal>
                ))}
              </div>

              {/* Architectural Editorial Credential Cards */}
              <div className="pt-10 border-t border-[#FAF7F2]/22 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFE8C2]">
                      ✦ ACCREDITED CERTIFICATIONS
                    </p>
                    <h3 className="text-[#FAF7F2] mt-1">
                      <span className="font-poster font-extrabold uppercase text-[clamp(1.9rem,3vw,2.6rem)] leading-[0.95] tracking-[-0.02em]">
                        INDUSTRY{' '}
                      </span>
                      <span className="font-cursive font-bold text-[#FFE8C2] text-[clamp(2.2rem,3.4vw,3rem)] leading-[0.88] -rotate-[1.5deg] inline-block">
                        credentials.
                      </span>
                    </h3>
                  </div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#FAF7F2]/80">
                    04 Accredited Credentials • Verified &amp; Archival PDF
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                  {initialCertifications.map((cert, idx) => {
                    const openCertViewer = (certItem: CertificationItem, mode: 'image' | 'pdf' = 'image') => {
                      setCertificateViewMode(mode);
                      setSelectedCertificate(certItem);
                    };

                    return (
                      <MotionReveal key={cert.id} delay={idx * 0.05} className="h-full">
                        <div className="group h-full rounded-2xl bg-[#111111] text-[#FAF7F2] border border-white/15 overflow-hidden flex flex-col justify-between shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)] hover:border-[#E59A38]/65 transition-all duration-300 hover:-translate-y-1">
                          {/* Direct Certificate Photo Frame */}
                          <button
                            type="button"
                            onClick={() => openCertViewer(cert, 'image')}
                            className="relative aspect-[4/3] w-full bg-[#FAF7F2] p-2 border-b border-white/10 overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E59A38]"
                            aria-label={`Open ${cert.title} certificate preview`}
                          >
                            {cert.imageUrl && (
                              <img
                                src={cert.imageUrl}
                                alt={`${cert.title} — ${cert.issuer}`}
                                loading="lazy"
                                className="w-full h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            )}
                          </button>

                          {/* Slim Matte-Charcoal Caption Strip */}
                          <div className="px-3.5 py-2.5 space-y-1 bg-[#111111]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E59A38] truncate">
                                {cert.issuer}
                              </span>
                              {cert.credentialUrl ? (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 font-mono text-[10px] font-medium text-[#FAF7F2]/75 hover:text-[#E59A38] transition-colors shrink-0"
                                >
                                  <span>Verify</span>
                                  <ArrowUpRight className="w-2.5 h-2.5" />
                                </a>
                              ) : cert.issueDate ? (
                                <span className="font-mono text-[10px] text-[#FAF7F2]/55 tabular-nums shrink-0">
                                  {cert.issueDate}
                                </span>
                              ) : null}
                            </div>
                            <h4
                              title={cert.title}
                              className="font-sans font-semibold text-[13px] leading-snug text-[#FAF7F2] truncate"
                            >
                              {cert.title}
                            </h4>
                          </div>
                        </div>
                      </MotionReveal>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 9. CONTACT & COLLABORATION SECTION + FOOTER */}
          <section
            id="contact"
            className="bg-[#111111] text-[#FAF7F2] border-t-4 border-[#D95D39] pt-24 pb-12"
          >
            <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Left Column (5 Cols — Editorial Close, Live Availability & Direct Channels) */}
              <div className="lg:col-span-5 space-y-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E59A38]">
                  ✦ 06 • START A CONVERSATION
                </p>

                <h2
                  className="font-poster font-extrabold uppercase text-[#FAF7F2] tracking-[-0.02em]"
                  style={{
                    fontSize: 'clamp(3.2rem, 5vw, 4.6rem)',
                    lineHeight: 0.92,
                  }}
                >
                  LET&apos;S BUILD SOMETHING{' '}
                  <span
                    className="font-cursive font-semibold lowercase text-[#D95D39] inline-block -rotate-[1.5deg] align-baseline"
                    style={{ fontSize: 'clamp(3.6rem, 5.4vw, 5rem)' }}
                  >
                    reliable.
                  </span>
                </h2>

                <p className="font-sans text-[15.5px] leading-[1.65] text-[#FAF7F2]/72 max-w-md">
                  Hiring for an AI Engineer role or architecting a production RAG, fine-tuned LLM, or agentic workflow? Reach out directly.
                </p>

                {/* Live Availability & Location Pill */}
                <div className="inline-flex items-center gap-2.5 bg-white/[0.04] border border-white/12 rounded-lg px-3.5 py-2">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E59A38] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E59A38]" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAF7F2]/85">
                    OPEN TO AI ENGINEER &amp; ARCHITECT ROLES • HYDERABAD, INDIA (IST)
                  </span>
                </div>

                {/* Direct Email + Interactive Copy Micro-Interaction */}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-[17px] text-[#FAF7F2] underline decoration-[#E59A38] underline-offset-8 hover:text-[#E59A38] transition-colors"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    id="btn-copy-email"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-xs transition-all duration-200 ${
                      copiedEmail
                        ? 'bg-white/[0.08] border-[#E59A38] text-[#E59A38]'
                        : 'bg-white/[0.06] border-white/15 text-[#FAF7F2]/85 hover:border-[#E59A38]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E59A38]" />
                        <span>✓ Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Social Links Row */}
                <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12.5px] text-[#FAF7F2]/75">
                  {profile.socialLinks.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors"
                    >
                      <span>GitHub (@ranjithjunnu09)</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:text-[#D95D39] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  <span className="text-[#FAF7F2]/30" aria-hidden="true">
                    •
                  </span>
                  {profile.socialLinks.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:text-[#D95D39] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  <span className="text-[#FAF7F2]/30" aria-hidden="true">
                    •
                  </span>
                  {profile.socialLinks.twitter && (
                    <a
                      href={profile.socialLinks.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors"
                    >
                      <span>X (@RanjithJunnu)</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:text-[#D95D39] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column (7 Cols — Architectural Inquiry Console) */}
              <div className="lg:col-span-7">
                <div className="relative rounded-2xl bg-[#171717] border border-[#FAF7F2]/14 p-7 sm:p-8">
                  {/* Subtle Corner Crosshair Ticks */}
                  <span className="pointer-events-none select-none absolute top-3 left-3.5 font-mono text-xs text-[#FAF7F2]/20">
                    +
                  </span>
                  <span className="pointer-events-none select-none absolute top-3 right-3.5 font-mono text-xs text-[#FAF7F2]/20">
                    +
                  </span>
                  <span className="pointer-events-none select-none absolute bottom-3 left-3.5 font-mono text-xs text-[#FAF7F2]/20">
                    +
                  </span>
                  <span className="pointer-events-none select-none absolute bottom-3 right-3.5 font-mono text-xs text-[#FAF7F2]/20">
                    +
                  </span>

                  {formSubmitted ? (
                    <div className="py-12 px-4 text-center space-y-4">
                      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#E59A38]">
                        ✦ TRANSMISSION RECEIVED
                      </p>
                      <p className="font-sans text-base text-[#FAF7F2]/85 max-w-md mx-auto leading-relaxed">
                        Thanks for reaching out. I&apos;ll reply to your inbox within 24 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => setFormSubmitted(false)}
                        className="mt-2 inline-flex items-center px-5 py-2.5 rounded-full border border-[#FAF7F2]/20 hover:border-[#E59A38] text-[#FAF7F2] hover:text-[#E59A38] font-mono text-xs uppercase tracking-wider transition-colors"
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-5">
                      <div className="space-y-2.5">
                        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#FAF7F2]/60">
                          SELECT INQUIRY TOPIC (MULTI-SELECT)
                        </label>
                        <div
                          role="group"
                          aria-label="Inquiry topics"
                          className="flex flex-wrap gap-2"
                        >
                          {INQUIRY_TOPICS.map((topic) => {
                            const isSelected = selectedTopics.includes(topic);
                            return (
                              <button
                                key={topic}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggleInquiryTopic(topic)}
                                className={`px-3.5 py-1.5 rounded-full border font-mono text-[11.5px] transition-colors duration-150 ${
                                  isSelected
                                    ? 'bg-[#E59A38] text-[#111111] border-[#E59A38] font-semibold'
                                    : 'bg-[#111111] text-[#FAF7F2]/75 border-[#FAF7F2]/15 hover:border-[#FAF7F2]/40'
                                }`}
                              >
                                {topic}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1.5">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAF7F2]/65">
                            Name
                          </span>
                          <input
                            type="text"
                            required
                            value={formState.name}
                            onChange={(e) =>
                              setFormState({ ...formState, name: e.target.value })
                            }
                            placeholder="Your name"
                            className="w-full bg-[#111111] border border-[#FAF7F2]/15 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAF7F2]/65">
                            Email
                          </span>
                          <input
                            type="email"
                            required
                            value={formState.email}
                            onChange={(e) =>
                              setFormState({ ...formState, email: e.target.value })
                            }
                            placeholder="you@company.com"
                            className="w-full bg-[#111111] border border-[#FAF7F2]/15 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1.5">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAF7F2]/65">
                          Project or Role Details
                        </span>
                        <textarea
                          rows={4}
                          required
                          value={formState.message}
                          onChange={(e) =>
                            setFormState({ ...formState, message: e.target.value })
                          }
                          placeholder={activeMessagePlaceholder}
                          className="w-full bg-[#111111] border border-[#FAF7F2]/15 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors resize-none"
                        />
                      </label>

                      <button
                        type="submit"
                        id="btn-submit-inquiry"
                        className="w-full sm:w-auto bg-[#E59A38] hover:bg-[#d88d2c] text-[#111111] font-mono font-bold text-[12px] tracking-wider uppercase px-7 py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <span>SEND MESSAGE</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Architectural Colophon Strip */}
            <footer className="max-w-7xl mx-auto px-6 md:px-12 mt-20 pt-6 border-t border-[#FAF7F2]/10 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-[11px] text-[#FAF7F2]/50">
              <p>© 2026 RANJITH JUNNU • ALL RIGHTS RESERVED</p>
              <p>AI ENGINEER &amp; SYSTEMS ARCHITECT</p>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-[#E59A38] transition-colors"
              >
                BACK TO TOP ↑
              </button>
            </footer>
          </section>
        </main>

        {/* Interactive Case Study, Article Reader, Resume & Command Palette Modals */}
        <ProjectModal
          project={selectedProject}
          darkMode={false}
          onClose={() => setSelectedProject(null)}
        />

        <BlogReaderModal
          post={selectedBlogPost}
          darkMode={false}
          onClose={() => setSelectedBlogPost(null)}
          onLikePost={handleLikeBlogPost}
        />

        {resumeModalOpen && (
          <ResumeModal
            profile={profile}
            experience={experience}
            education={initialEducation}
            certifications={initialCertifications}
            darkMode={false}
            onClose={() => setResumeModalOpen(false)}
          />
        )}

        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          darkMode={false}
          profile={profile}
          projects={projects}
          blogPosts={blogPosts}
          onSelectProject={(project) => setSelectedProject(project)}
          onSelectBlogPost={(post) => setSelectedBlogPost(post)}
          onOpenResume={() => setResumeModalOpen(true)}
        />

        <AnimatePresence>
          {selectedCertificate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
              onClick={() => setSelectedCertificate(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22 }}
                className="relative w-full max-w-4xl rounded-2xl bg-[#FAF7F2] text-[#111111] border border-[#111111]/15 shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 border-b border-[#111111]/10 flex flex-wrap items-center justify-between gap-4 bg-[#F7F3EB]">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#D95D39] font-semibold">
                      {selectedCertificate.issuer}
                      {selectedCertificate.issueDate ? ` • ${selectedCertificate.issueDate}` : ''}
                    </p>
                    <h4 className="font-sans font-bold text-base sm:text-lg text-[#111111] truncate">
                      {selectedCertificate.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {selectedCertificate.imageUrl && selectedCertificate.fileUrl && (
                      <div className="inline-flex items-center rounded-full border border-[#111111]/15 bg-white p-0.5 font-mono text-[11px]">
                        <button
                          type="button"
                          onClick={() => setCertificateViewMode('image')}
                          className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                            certificateViewMode === 'image'
                              ? 'bg-[#111111] text-[#FAF7F2]'
                              : 'text-[#111111]/70 hover:text-[#111111]'
                          }`}
                        >
                          Image
                        </button>
                        <button
                          type="button"
                          onClick={() => setCertificateViewMode('pdf')}
                          className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                            certificateViewMode === 'pdf'
                              ? 'bg-[#111111] text-[#FAF7F2]'
                              : 'text-[#111111]/70 hover:text-[#111111]'
                          }`}
                        >
                          PDF
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedCertificate(null)}
                      className="p-2 rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-[#FAF7F2] transition-colors shrink-0 cursor-pointer"
                      aria-label="Close certificate preview"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-white p-3 sm:p-5 flex items-center justify-center">
                  {certificateViewMode === 'pdf' && selectedCertificate.fileUrl ? (
                    <iframe
                      src={selectedCertificate.fileUrl}
                      title={`${selectedCertificate.title} PDF`}
                      className="w-full h-[68vh] rounded-lg border border-[#111111]/10 bg-white"
                    />
                  ) : selectedCertificate.imageUrl ? (
                    <img
                      src={selectedCertificate.imageUrl}
                      alt={`${selectedCertificate.title} — ${selectedCertificate.issuer}`}
                      className="max-h-[68vh] w-full object-contain rounded-lg"
                    />
                  ) : null}
                </div>

                <div className="px-5 py-3.5 border-t border-[#111111]/10 bg-[#F7F3EB] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {selectedCertificate.credentialId && (
                      <span className="font-mono text-xs text-[#111111]/72">
                        Credential ID: {selectedCertificate.credentialId}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCertificate.fileUrl && (
                      <a
                        href={selectedCertificate.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-[#FAF7F2] font-mono text-xs font-medium hover:bg-[#D95D39] transition-colors"
                      >
                        Open Original PDF
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {selectedCertificate.credentialUrl && (
                      <a
                        href={selectedCertificate.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111]/18 bg-white text-[#111111] font-mono text-xs font-medium hover:border-[#D95D39] hover:text-[#D95D39] transition-colors"
                      >
                        Verify Credential
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}