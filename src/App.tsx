import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Plus,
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
import { EditorialAsterisk } from './components/EditorialAsterisk';
import { EditorialExperienceSection } from './components/EditorialExperienceSection';
import {
  EditorialProjectsSection,
  buildOrderedShowcaseProjects,
} from './components/EditorialProjectsSection';
import { EditorialSkillsSection } from './components/EditorialSkillsSection';
import { EditorialInsightsSection } from './components/EditorialInsightsSection';
import { ProjectModal } from './components/ProjectModal';
import { BlogReaderModal } from './components/BlogReaderModal';
import { ResumeModal } from './components/ResumeModal';
import { MultiAgentStoryScene } from './components/MultiAgentStoryScene';
import { ContactCompanionCameo } from './components/ContactCompanionCameo';
import { XIcon } from './components/XIcon';
import { EASE_EDITORIAL, SPRING_TAB, MotionReveal } from './components/MotionReveal';
import { downloadResumePdf } from './utils/generateResumePdf';

const INQUIRY_TOPICS = [
  'AI / ML Engineer',
  'Software Engineer',
  'Full-Stack Developer',
  'RAG & Agentic AI',
  'LLM Fine-Tuning',
  'Product Consulting',
] as const;

const CUSTOM_TOPIC_OPTION = 'Custom Work / Other';

const TOPIC_PLACEHOLDERS: Record<string, string> = {
  'AI / ML Engineer':
    'Share details on the AI/ML team, model or RAG stack, and role scope you are hiring for...',
  'Software Engineer':
    'Tell me about the engineering team, backend/systems stack, and Software Engineer role scope...',
  'Full-Stack Developer':
    'Describe the product stack (React, TypeScript, FastAPI/Node, databases) and role expectations...',
  'RAG & Agentic AI':
    'Share details on your document corpus, latency targets, retrieval accuracy, or multi-agent workflows...',
  'LLM Fine-Tuning':
    'Outline your target open-weight models, dataset scale, LoRA/QLoRA goals, and serving setup...',
  'Product Consulting':
    'Briefly describe your architecture goals, timeline, and what you are building...',
  [CUSTOM_TOPIC_OPTION]:
    'Describe your custom project, automation, MVP deliverables, timeline, or anything else you need built...',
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
    footer: 'Petabytz Technologies · 200+ DeepEval cases',
  },
  {
    index: '02',
    title: 'Industry Certifications',
    body: 'Formally credentialed across Oracle Agentic AI Foundations Associate, Anthropic Claude 101, Qualcomm AI Upskilling Technical Foundation, and IBM SkillsBuild AI Fundamentals.',
    footer: 'Oracle · Claude Academy · Qualcomm · IBM',
  },
  {
    index: '03',
    title: 'Open-Source AI Systems',
    body: '18+ public repositories on GitHub spanning Multimodal RAG workbenches, autonomous LangGraph Slack analysts, HIPAA PHI clinical NLP, and FastAPI services.',
    footer: 'GitHub (@ranjithjunnu09) · Python & FastAPI',
  },
];

export default function App() {
  const [profile] = useState(loadProfile);
  const [projects] = useState<Project[]>(loadProjects);
  const [experience] = useState(loadExperience);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(loadBlogPosts);
  const orderedShowcaseProjects = useMemo(
    () => buildOrderedShowcaseProjects(projects),
    [projects]
  );

  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Modals
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedBlogPost, setSelectedBlogPost] = useState<BlogPost | null>(null);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificationItem | null>(null);

  // Subtle 3D Pointer Tilt & Studio Spotlight for Hero Portrait Card
  const prefersReducedMotion = useReducedMotion();
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const portraitLightXRaw = useMotionValue(50);
  const portraitLightYRaw = useMotionValue(36);
  const portraitRotateX = useSpring(tiltXRaw, { stiffness: 180, damping: 22 });
  const portraitRotateY = useSpring(tiltYRaw, { stiffness: 180, damping: 22 });
  const portraitLightX = useSpring(portraitLightXRaw, { stiffness: 140, damping: 24 });
  const portraitLightY = useSpring(portraitLightYRaw, { stiffness: 140, damping: 24 });
  const portraitImgX = useSpring(useTransform(tiltYRaw, [-5, 5], [-5, 5]), {
    stiffness: 160,
    damping: 22,
  });
  const portraitImgY = useSpring(useTransform(tiltXRaw, [-4, 4], [4, -4]), {
    stiffness: 160,
    damping: 22,
  });
  const portraitSpotlightBg = useMotionTemplate`radial-gradient(280px circle at ${portraitLightX}% ${portraitLightY}%, rgba(255, 250, 240, 0.56), rgba(229, 154, 56, 0.12) 45%, transparent 72%)`;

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
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = px - 0.5;
    const ny = py - 0.5;
    tiltXRaw.set(-ny * 8);
    tiltYRaw.set(nx * 10);
    portraitLightXRaw.set(px * 100);
    portraitLightYRaw.set(py * 100);
  };

  const handlePortraitPointerLeave = () => {
    tiltXRaw.set(0);
    tiltYRaw.set(0);
    portraitLightXRaw.set(50);
    portraitLightYRaw.set(36);
  };

  // Contact State
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedInquiry, setCopiedInquiry] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['AI / ML Engineer']);
  const [customTopic, setCustomTopic] = useState('');
  const [cameoSignalPulse, setCameoSignalPulse] = useState(0);
  const [cameoCelebrateNonce, setCameoCelebrateNonce] = useState(0);
  const [contactFormFocused, setContactFormFocused] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<
    'sent' | 'submitted_queued' | 'needs_activation' | 'auth_failed' | 'fallback'
  >('sent');
  const [lastInquirySubmission, setLastInquirySubmission] = useState<{
    mailtoHref: string;
    plainSummary: string;
  } | null>(null);

  const pulseCameoSignal = () => {
    setCameoSignalPulse((n) => n + 1);
  };

  const toggleInquiryTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
    pulseCameoSignal();
  };

  const isCustomTopicSelected = selectedTopics.includes(CUSTOM_TOPIC_OPTION);
  const latestSelectedTopic = selectedTopics[selectedTopics.length - 1];
  const activeMessagePlaceholder =
    (latestSelectedTopic && TOPIC_PLACEHOLDERS[latestSelectedTopic]) ||
    "Tell me about the AI team, core stack, or custom system you're building...";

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

  // Ensure light warm-parchment theme is active cleanly on document root
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [mobileMenuOpen]);

  // Close mobile/tablet drawer automatically when expanding to desktop layout
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  // Lock background page scroll whenever a modal/drawer overlay is open
  const hasOpenModal = Boolean(
    selectedProject ||
      selectedBlogPost ||
      resumeModalOpen ||
      selectedCertificate
  );
  useEffect(() => {
    if (!hasOpenModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hasOpenModal]);

  const selectedCertIndex = selectedCertificate
    ? initialCertifications.findIndex((c) => c.id === selectedCertificate.id)
    : -1;

  const stepCertificate = (delta: -1 | 1) => {
    if (selectedCertIndex < 0 || initialCertifications.length <= 1) return;
    const len = initialCertifications.length;
    const nextCert = initialCertifications[(selectedCertIndex + delta + len) % len];
    setSelectedCertificate(nextCert);
  };

  useEffect(() => {
    if (!selectedCertificate) return;
    const handleCertKeys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCertificate(null);
      } else if (e.key === 'ArrowRight') {
        stepCertificate(1);
      } else if (e.key === 'ArrowLeft') {
        stepCertificate(-1);
      }
    };
    window.addEventListener('keydown', handleCertKeys);
    return () => window.removeEventListener('keydown', handleCertKeys);
  }, [selectedCertificate, selectedCertIndex]);

  // Scroll spy for nav active underline
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 260) {
        setActiveSection('home');
        return;
      }
      const sections = ['about', 'experience', 'projects', 'skills', 'blogs', 'credentials', 'contact'];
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

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formSubmitting) return;

    const name = formState.name.trim();
    const email = formState.email.trim();
    const message = formState.message.trim();
    if (!name || !email || !message) {
      return;
    }

    const trimmedCustomTopic = customTopic.trim();
    const effectiveTopics = selectedTopics.map((topic) =>
      topic === CUSTOM_TOPIC_OPTION && trimmedCustomTopic
        ? `Custom Work: ${trimmedCustomTopic}`
        : topic
    );
    const topicsText = effectiveTopics.length > 0 ? effectiveTopics.join(', ') : 'General Inquiry';

    saveContactMessage({
      id: `msg-${Date.now()}`,
      name,
      email,
      subject: topicsText,
      message,
      createdAt: new Date().toISOString(),
    });

    const subject = `[Portfolio Inquiry] ${topicsText} — ${name}`;
    const plainSummary = `Name: ${name}\nReply Email: ${email}\nTopics: ${topicsText}\n\n${message}`;
    const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainSummary)}`;

    setLastInquirySubmission({ mailtoHref, plainSummary });
    setCopiedInquiry(false);
    setFormError(null);
    setFormSubmitting(true);

    let nextStatus: 'sent' | 'submitted_queued' | 'needs_activation' | 'auth_failed' | 'fallback' =
      'fallback';

    try {
      const apiController = new AbortController();
      const apiTimer = window.setTimeout(() => apiController.abort(), 6500);
      const apiRes = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: apiController.signal,
        body: JSON.stringify({
          name,
          email,
          topics: effectiveTopics,
          message,
        }),
      }).finally(() => window.clearTimeout(apiTimer));

      const apiData = await apiRes.json().catch(() => ({}));

      if (apiRes.status === 400 || apiRes.status === 429) {
        setFormError(apiData.error || 'Please check your message details and try again.');
        setFormSubmitting(false);
        return;
      }

      if (apiRes.ok && apiData.sent === true) {
        nextStatus = 'sent';
      } else if (
        apiData.reason === 'not_configured' ||
        apiData.reason === 'provider_failed' ||
        !apiRes.ok
      ) {
        // Fallback to zero-key FormSubmit AJAX relay with a 4.5s wait cap so UI never hangs
        const fsController = new AbortController();
        const fsTimer = window.setTimeout(() => fsController.abort(), 4500);
        try {
          const fsRes = await fetch(
            `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              signal: fsController.signal,
              body: JSON.stringify({
                name,
                email,
                topics: topicsText,
                message,
                _subject: subject,
                _replyto: email,
                _template: 'table',
                _captcha: 'false',
              }),
            }
          );
          const fsData = await fsRes.json().catch(() => ({}));
          if (fsRes.ok && (fsData.success === true || fsData.success === 'true')) {
            nextStatus = 'sent';
          } else if (
            typeof fsData?.message === 'string' &&
            /activat/i.test(fsData.message)
          ) {
            nextStatus = 'needs_activation';
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            // Request left the browser cleanly; relay server is slow to flush its HTTP response
            nextStatus = 'submitted_queued';
          } else {
            nextStatus = 'fallback';
          }
        } finally {
          window.clearTimeout(fsTimer);
        }
      }
    } catch {
      nextStatus = 'fallback';
    }

    setDeliveryStatus(nextStatus);
    setFormSubmitted(true);
    setFormSubmitting(false);
    setFormState({ name: '', email: '', message: '' });
    setCustomTopic('');
    setContactFormFocused(false);
    if (nextStatus === 'sent' || nextStatus === 'submitted_queued') {
      setCameoCelebrateNonce((n) => n + 1);
    }
  };

  const handleCopyInquiry = async () => {
    if (!lastInquirySubmission) return;
    try {
      await navigator.clipboard.writeText(lastInquirySubmission.plainSummary);
      setCopiedInquiry(true);
      window.setTimeout(() => setCopiedInquiry(false), 2000);
    } catch {
      setCopiedInquiry(false);
    }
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
      <div className="min-h-screen bg-[#F7F3EB] text-[#111111] font-sans selection:bg-[#E59A38] selection:text-[#111111] overflow-x-clip">
        {/* 1. FIXED 3-ZONE EDITORIAL TOP BAR */}
        <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#F7F3EB]/92 backdrop-blur-md border-b border-[#111111]/10">
          <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 h-full flex items-center justify-between gap-6 lg:gap-8">
            {/* Zone 1: Brand Wordmark + Terracotta Star */}
            <a
              href="#home"
              id="header-brand-link"
              className="inline-flex items-baseline gap-2 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] rounded-sm"
            >
              <span className="inline-flex items-baseline gap-1.5 leading-none">
                <span className="font-wordmark font-extrabold text-[1.4rem] sm:text-[1.48rem] tracking-[-0.03em] text-[#111111]">
                  {firstName}
                </span>
                <span className="font-fraunces italic font-medium text-[1.48rem] sm:text-[1.56rem] tracking-[-0.02em] text-[#D95D39]">
                  {titleCaseLastName}
                </span>
              </span>
              <EditorialAsterisk className="w-3.5 h-3.5 self-center text-[#D95D39] transition-transform duration-500 group-hover:rotate-90" />
            </a>

            {/* Zone 2: Clean JetBrains Mono Navigation Links (lg+ avoids tablet squeeze) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-7 xl:gap-9"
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

            {/* Zone 3: Primary Golden-Amber Pill CTA (+ Mobile/Tablet Toggle) */}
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
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-[#111111] hover:bg-[#111111]/6 transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                className="lg:hidden bg-[#F7F3EB] border-b border-[#111111]/12 px-5 sm:px-8 pt-2 pb-6 space-y-1 shadow-lg"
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
                <div className="pt-4 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="sm:hidden inline-flex items-center gap-2 bg-[#E59A38] text-[#111111] font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full"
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
                    className="text-xs font-semibold underline underline-offset-4 text-[#111111]/75 cursor-pointer"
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
            <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 xl:gap-8 items-center relative z-10">
              {/* LEFT COLUMN (4 cols): Role Positioning + Mixed Display/Cursive Headline + CTAs + Social Strip */}
              <div className="lg:col-span-4 text-center lg:text-left flex flex-col items-center lg:items-start">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                  className="mb-3 font-sans text-xs font-semibold tracking-[0.08em] uppercase text-[#D95D39]"
                >
                  AI Engineer &amp; Systems Architect
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.46, ease: EASE_EDITORIAL }}
                  className="mb-4 sm:mb-5 text-[#111111]"
                >
                  <span className="block font-wordmark font-extrabold uppercase text-[clamp(3rem,8.2vw,5.1rem)] lg:text-[clamp(3.35rem,4.35vw,5.1rem)] leading-[0.94] tracking-[-0.035em]">
                    {firstName}
                  </span>
                  <span className="mt-1 inline-block">
                    <span className="font-cursive font-bold text-[#D95D39] text-[clamp(3.65rem,9.8vw,6.2rem)] lg:text-[clamp(4.2rem,5.3vw,6.2rem)] leading-[0.85] -rotate-[2deg] inline-block origin-center select-none">
                      {titleCaseLastName}
                    </span>
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.46, delay: 0.08, ease: EASE_EDITORIAL }}
                  className="mb-6 max-w-md font-sans text-[15px] sm:text-[15.5px] text-[#111111]/75 leading-[1.6]"
                >
                  I architect production RAG &amp; agentic systems that scale with{' '}
                  <span className="font-cursive font-semibold text-[23px] sm:text-[26px] leading-none text-[#111111] inline-block align-baseline">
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
                    className="group inline-flex items-center gap-2 bg-[#E59A38] hover:bg-[#d88c28] text-[#111111] font-sans font-semibold text-xs tracking-[0.08em] uppercase px-4.5 py-2.5 sm:px-5 sm:py-3 xl:px-6 xl:py-3.5 rounded-full whitespace-nowrap transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] shadow-xs"
                  >
                    <span>Explore Work</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </a>

                  <a
                    href="#contact"
                    id="hero-btn-contact"
                    className="inline-flex items-center gap-2 border border-[#111111]/25 hover:border-[#111111] bg-transparent hover:bg-[#111111] text-[#111111] hover:text-[#F7F3EB] font-sans font-semibold text-xs tracking-[0.08em] uppercase px-4.5 py-2.5 sm:px-5 sm:py-3 xl:px-6 xl:py-3.5 rounded-full whitespace-nowrap transition-all duration-150"
                  >
                    <span>Get In Touch</span>
                  </a>
                </motion.div>

                {/* Minimal Unboxed Secondary Links + CV Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.2, ease: EASE_EDITORIAL }}
                  className="w-full pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs font-medium text-[#111111]/75"
                >
                  <button
                    type="button"
                    onClick={() => setResumeModalOpen(true)}
                    id="hero-btn-cv"
                    className="inline-flex items-center gap-1 hover:text-[#D95D39] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>View CV</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-65" />
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadResumePdf(initialCertifications)}
                    id="hero-btn-cv-pdf"
                    aria-label="Download Resume PDF"
                    className="inline-flex items-center gap-1 hover:text-[#D95D39] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 opacity-75" />
                    <span>PDF</span>
                  </button>
                  <span aria-hidden="true" className="text-[#111111]/20 select-none">
                    ·
                  </span>
                  {profile.socialLinks.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-github"
                      className="inline-flex items-center gap-1.5 hover:text-[#111111] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {profile.socialLinks.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-linkedin"
                      className="inline-flex items-center gap-1.5 hover:text-[#111111] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {profile.socialLinks.twitter && (
                    <a
                      href={profile.socialLinks.twitter}
                      target="_blank"
                      rel="noreferrer"
                      id="hero-social-x"
                      aria-label="X (Twitter)"
                      className="inline-flex items-center gap-1 hover:text-[#111111] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                    >
                      <XIcon className="w-3 h-3" />
                      <span className="sr-only">X</span>
                    </a>
                  )}
                  <a
                    href={`mailto:${profile.email}`}
                    id="hero-social-email"
                    className="inline-flex items-center gap-1.5 hover:text-[#111111] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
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

              {/* RIGHT COLUMN (4 cols): Layered Editorial Studio Portrait + Warm Rim Halo + 3D Depth */}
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
                  className="group relative w-full max-w-[290px] sm:max-w-[330px] lg:max-w-[330px] xl:max-w-[365px] will-change-transform"
                >
                  {/* Editorial Studio Portrait Card */}
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: portraitY }}
                    className="relative rounded-[28px] bg-gradient-to-b from-[#E5EAE6] via-[#D8E0DC] to-[#C8D3CD] overflow-hidden border border-[#111111]/12 ring-1 ring-inset ring-white/50 shadow-[0_26px_58px_-20px_rgba(17,17,17,0.22)] aspect-[3/4] flex items-end justify-center will-change-transform"
                  >
                    {/* Warm Studio Rim Backlight Halo behind Head & Shoulders */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,rgba(255,248,235,0.84)_0%,rgba(229,154,56,0.16)_38%,transparent_70%)] pointer-events-none"
                    />

                    {/* Cursor-Reactive Studio Softbox Spotlight */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        style={{ background: portraitSpotlightBg }}
                        className="absolute inset-0 opacity-85 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      />
                    )}

                    {/* Subtle Architectural Studio Concentric Arcs & Center Axis */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <div className="w-[74%] aspect-square -translate-y-[12%] rounded-full border border-[#111111]/[0.06]" />
                      <div className="absolute w-[52%] aspect-square -translate-y-[12%] rounded-full border border-[#D95D39]/[0.11]" />
                      <div className="absolute inset-y-6 w-px bg-gradient-to-b from-transparent via-[#111111]/[0.06] to-transparent" />
                    </div>

                    {/* Cutout Blazer Portrait with Layered Parallax & Studio Contact Shadow */}
                    <motion.img
                      src="/ranjith.png"
                      alt={`${profile.name} — ${profile.title}`}
                      style={
                        prefersReducedMotion
                          ? undefined
                          : { x: portraitImgX, y: portraitImgY }
                      }
                      onError={(e) => {
                        if (e.currentTarget.src !== profile.avatar) {
                          e.currentTarget.src = profile.avatar;
                        }
                      }}
                      className="relative z-10 w-full h-full object-cover object-top scale-[1.03] origin-bottom contrast-[1.03] saturate-[1.04] drop-shadow-[0_18px_30px_rgba(17,17,17,0.2)] transition-transform duration-700 ease-out group-hover:scale-[1.05] select-none"
                    />

                    {/* Subtle Bottom Studio Vignette */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-[#0D1014]/38 via-[#0D1014]/10 to-transparent z-20 pointer-events-none"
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
                      <span aria-hidden="true" className="text-[#E59A38]/75 text-xl leading-none px-1">
                        ·
                      </span>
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
              <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#D95D39]">
                <span className="font-mono text-[11px] font-medium text-[#111111]/40 tabular-nums">
                  01
                </span>
                <span>About</span>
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

              {/* Right Column (7 cols): Display + Editorial Serif Headline, 4-Paragraph Bio & Signature Row */}
              <MotionReveal delay={0.06} className="lg:col-span-7 space-y-6">
                <h2 className="font-sans font-bold text-[clamp(2.2rem,3.7vw,3.15rem)] leading-[1.08] tracking-[-0.025em] text-[#111111]">
                  Engineering with purpose
                  <br />
                  Systems built for{' '}
                  <span className="font-serif-editorial italic font-normal text-[#D95D39]">
                    precision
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

                {/* Bottom Row: Handwritten Cursive Signature */}
                <div className="pt-4 border-t border-[#111111]/10 max-w-2xl">
                  <span className="block font-cursive font-bold text-3xl sm:text-[2.15rem] leading-none text-[#D95D39]">
                    {profile.name}
                  </span>
                  <span className="block text-xs font-mono text-[#111111]/60 mt-1.5">
                    {profile.location} · Open to AI Engineering Roles
                  </span>
                </div>
              </MotionReveal>
            </div>
          </section>

          {/* 5. EXPERIENCE SECTION (Asymmetric Sticky Rail + Multi-Format Role Cards) */}
          <EditorialExperienceSection />

          {/* 6. PROJECTS (Wired to Real Projects & ProjectModal) */}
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
          <section id="credentials" className="bg-[#D95D39] text-[#FAF7F2] py-20 md:py-24">
            <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 space-y-14">
              <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2.5">
                  <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#FFF5E1]">
                    <span className="font-mono text-[11px] font-medium text-[#FAF7F2]/75 tabular-nums">
                      06
                    </span>
                    <span>Verified Credentials</span>
                  </div>
                  <h2 className="text-[#FAF7F2]">
                    <span className="font-poster font-extrabold uppercase text-[clamp(3rem,4.5vw,4.2rem)] leading-[0.92] tracking-[-0.02em]">
                      MEASURABLE{' '}
                    </span>
                    <span className="font-cursive font-bold text-[#111111] text-[clamp(3.4rem,5vw,4.6rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
                      precision
                    </span>
                  </h2>
                </div>
                <p className="text-sm text-[#FAF7F2]/92 max-w-sm leading-relaxed">
                  Concrete benchmarks, shipped open-source repositories, and accredited industry credentials backing every system.
                </p>
              </MotionReveal>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {VERIFIED_HIGHLIGHTS.map((card, idx) => (
                  <MotionReveal key={card.index} delay={idx * 0.06} className="h-full">
                    <div className="h-full p-7 rounded-2xl bg-[#111111]/14 border border-[#FAF7F2]/22 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <span className="font-mono text-xs text-[#FFF5E1] tabular-nums">
                          {card.index}
                        </span>
                        <h3 className="font-poster text-2xl tracking-wide uppercase">
                          {card.title}
                        </h3>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#FAF7F2]/94">
                          {card.body}
                        </p>
                      </div>
                      <p className="pt-4 border-t border-[#FAF7F2]/18 text-xs font-mono text-[#FAF7F2]/85">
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
                    <p className="font-sans font-semibold text-xs tracking-[0.06em] text-[#FFF5E1]">
                      Accredited Certifications
                    </p>
                    <h3 className="text-[#FAF7F2] mt-1">
                      <span className="font-poster font-extrabold uppercase text-[clamp(1.9rem,3vw,2.6rem)] leading-[0.95] tracking-[-0.02em]">
                        INDUSTRY{' '}
                      </span>
                      <span className="font-cursive font-bold text-[#111111] text-[clamp(2.2rem,3.4vw,3rem)] leading-[0.88] -rotate-[1.5deg] inline-block">
                        credentials
                      </span>
                    </h3>
                  </div>
                  <p className="text-xs font-mono text-[#FAF7F2]/82">
                    4 Accredited Credentials · Verified Archival PDFs
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                  {initialCertifications.map((cert, idx) => {
                    return (
                      <MotionReveal key={cert.id} delay={idx * 0.05} className="h-full">
                        <article className="group h-full rounded-2xl bg-[#FAF7F2] text-[#111111] border border-[#111111]/12 p-3 flex flex-col shadow-[0_20px_42px_-20px_rgba(17,17,17,0.38)] hover:border-[#111111]/25 hover:shadow-[0_26px_48px_-18px_rgba(17,17,17,0.46)] transition-all duration-300 hover:-translate-y-1">
                          {/* Uniform Museum-Matted Certificate Frame */}
                          <button
                            type="button"
                            onClick={() => setSelectedCertificate(cert)}
                            className="relative w-full aspect-[4/3] rounded-xl bg-[#EFE8DA] p-2 border border-[#111111]/8 shadow-[inset_0_1px_2px_rgba(17,17,17,0.05)] overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                            aria-label={`Open ${cert.title} certificate preview`}
                          >
                            <div className="relative w-full h-full rounded-lg bg-white border border-[#111111]/8 overflow-hidden flex items-center justify-center">
                              {cert.imageUrl && (
                                <img
                                  src={cert.imageUrl}
                                  alt={`${cert.title} — ${cert.issuer}`}
                                  loading="lazy"
                                  className="w-full h-full object-contain p-1 transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              )}
                            </div>
                          </button>

                          {/* Compact Archival Card Copy */}
                          <div className="pt-3 px-0.5 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#B94624] truncate">
                                {cert.issuer}
                              </span>
                              {cert.credentialUrl ? (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 font-mono text-[10.5px] font-semibold text-[#111111]/65 hover:text-[#D95D39] transition-colors shrink-0"
                                >
                                  <span>Verify</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </a>
                              ) : cert.issueDate ? (
                                <span className="font-mono text-[10.5px] text-[#111111]/55 tabular-nums shrink-0">
                                  {cert.issueDate}
                                </span>
                              ) : null}
                            </div>
                            <h4
                              title={cert.title}
                              onClick={() => setSelectedCertificate(cert)}
                              className="font-sans font-bold text-[14px] leading-[1.35] text-[#111111] line-clamp-2 cursor-pointer"
                            >
                              {cert.title}
                            </h4>
                          </div>
                        </article>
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
            className="bg-[#111111] text-[#FAF7F2] border-t-4 border-[#D95D39] pt-20 sm:pt-24 pb-12"
          >
            <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Left Column (5 Cols — Editorial Close, Availability & Direct Channels) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#E59A38]">
                  <span className="font-mono text-[11px] font-medium text-[#FAF7F2]/45 tabular-nums">
                    07
                  </span>
                  <span>Contact</span>
                </div>

                <h2 className="font-sans font-bold text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.06] tracking-[-0.025em] text-[#FAF7F2]">
                  Let&apos;s build something{' '}
                  <span className="font-serif-editorial italic font-normal text-[#E59A38]">
                    reliable
                  </span>
                </h2>

                <p className="font-sans text-[15.5px] leading-[1.68] text-[#FAF7F2]/76 max-w-md">
                  Hiring for an AI/ML Engineer, Software Engineer, or Full-Stack Developer role, or partnering on a production system? Let&apos;s connect.
                </p>

                {/* Structured Target Roles & Availability */}
                <div className="pt-5 border-t border-[#FAF7F2]/12 space-y-3 max-w-md">
                  <div className="space-y-1">
                    <span className="block font-sans text-xs font-medium text-[#E59A38]">
                      Open to roles
                    </span>
                    <p className="font-sans text-[14px] font-medium text-[#FAF7F2]/92 leading-snug">
                      AI / ML Engineer · Software Engineer · Full-Stack Developer
                    </p>
                  </div>
                  <p className="font-sans text-[13px] text-[#FAF7F2]/62">
                    Hyderabad, India (IST) · Remote &amp; Onsite
                  </p>
                </div>

                {/* Direct Email + Interactive Copy Micro-Interaction */}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm sm:text-[16px] text-[#FAF7F2] underline decoration-[#E59A38] underline-offset-8 hover:text-[#E59A38] transition-colors break-all"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    id="btn-copy-email"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-sans text-xs font-medium transition-all duration-200 cursor-pointer ${
                      copiedEmail
                        ? 'bg-white/[0.08] border-[#E59A38] text-[#E59A38]'
                        : 'bg-white/[0.05] border-white/15 text-[#FAF7F2]/85 hover:border-[#E59A38]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E59A38]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Clean Single-Row Social Links */}
                <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-[13px] font-medium text-[#FAF7F2]/75">
                  {profile.socialLinks.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors whitespace-nowrap"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-65 transition-transform duration-200 group-hover:text-[#E59A38] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  {profile.socialLinks.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors whitespace-nowrap"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-65 transition-transform duration-200 group-hover:text-[#E59A38] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  {profile.socialLinks.twitter && (
                    <a
                      href={profile.socialLinks.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 hover:text-[#E59A38] hover:underline underline-offset-4 decoration-[#E59A38]/60 transition-colors whitespace-nowrap"
                    >
                      <span>X (@RanjithJunnu)</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-65 transition-transform duration-200 group-hover:text-[#E59A38] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column (7 Cols — Architectural Inquiry Console) */}
              <div
                className="lg:col-span-7"
                onFocusCapture={() => setContactFormFocused(true)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setContactFormFocused(false);
                  }
                }}
              >
                <div className="relative rounded-2xl bg-[#171717] border border-[#FAF7F2]/14 p-7 sm:p-8">
                  {formSubmitted ? (
                    <div className="py-10 px-4 text-center space-y-5">
                      {deliveryStatus === 'sent' ? (
                        <>
                          <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#34D399]">
                            <Check className="w-4 h-4" />
                            <span>Message Sent Directly</span>
                          </div>
                          <p className="font-sans text-base text-[#FAF7F2]/88 max-w-md mx-auto leading-relaxed">
                            Your inquiry was delivered straight to {profile.email}. Thanks for reaching out — I&apos;ll reply soon.
                          </p>
                        </>
                      ) : deliveryStatus === 'submitted_queued' ? (
                        <>
                          <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#34D399]">
                            <Check className="w-4 h-4" />
                            <span>Inquiry Submitted</span>
                          </div>
                          <p className="font-sans text-base text-[#FAF7F2]/88 max-w-md mx-auto leading-relaxed">
                            Your message has been submitted to {profile.email} and is on its way. Thanks for reaching out — I&apos;ll reply soon.
                          </p>
                        </>
                      ) : deliveryStatus === 'needs_activation' ? (
                        <>
                          <p className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#E59A38]">
                            One-Time Inbox Activation Sent
                          </p>
                          <p className="font-sans text-base text-[#FAF7F2]/85 max-w-md mx-auto leading-relaxed">
                            Check {profile.email} and click the FormSubmit activation link so all future form submissions arrive straight in your inbox. You can also send this first message via your email app below.
                          </p>
                        </>
                      ) : deliveryStatus === 'auth_failed' ? (
                        <>
                          <p className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#F87171]">
                            Email Server Rejected Login
                          </p>
                          <p className="font-sans text-base text-[#FAF7F2]/85 max-w-md mx-auto leading-relaxed">
                            The mail server rejected the configured email password. Double-check your Gmail App Password, or open your email app below to send to {profile.email}.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#E59A38]">
                            Inquiry Draft Ready
                          </p>
                          <p className="font-sans text-base text-[#FAF7F2]/85 max-w-md mx-auto leading-relaxed">
                            Direct email delivery isn&apos;t reachable from this network. Open your email app below to send to {profile.email}, or copy the formatted message.
                          </p>
                        </>
                      )}
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                        {(deliveryStatus === 'needs_activation' ||
                          deliveryStatus === 'auth_failed' ||
                          deliveryStatus === 'fallback') &&
                          lastInquirySubmission && (
                          <a
                            href={lastInquirySubmission.mailtoHref}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E59A38] hover:bg-[#d88d2c] text-[#111111] font-sans font-semibold text-xs transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Open in Email App</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={handleCopyInquiry}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#FAF7F2]/20 hover:border-[#E59A38] text-[#FAF7F2] hover:text-[#E59A38] font-sans font-medium text-xs transition-colors cursor-pointer"
                        >
                          {copiedInquiry ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#E59A38]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Message</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFormSubmitted(false);
                            setFormError(null);
                          }}
                          className="inline-flex items-center px-4 py-2.5 rounded-full border border-[#FAF7F2]/14 hover:border-[#FAF7F2]/40 text-[#FAF7F2]/75 hover:text-[#FAF7F2] font-sans font-medium text-xs transition-colors cursor-pointer"
                        >
                          Send Another
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-6">
                      <div className="space-y-2.5">
                        <label className="block font-sans text-xs font-medium text-[#FAF7F2]/75">
                          Role or topic (select one or more)
                        </label>
                        <div
                          role="group"
                          aria-label="Inquiry topics"
                          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
                        >
                          {INQUIRY_TOPICS.map((topic) => {
                            const isSelected = selectedTopics.includes(topic);
                            return (
                              <button
                                key={topic}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggleInquiryTopic(topic)}
                                className={`px-3.5 py-2.5 rounded-xl border font-sans text-xs text-left flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#E59A38] text-[#111111] border-[#E59A38] font-semibold'
                                    : 'bg-[#121212] text-[#FAF7F2]/78 border-[#FAF7F2]/12 hover:border-[#FAF7F2]/35 hover:text-[#FAF7F2]'
                                }`}
                              >
                                <span className="truncate">{topic}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-pressed={isCustomTopicSelected}
                            onClick={() => toggleInquiryTopic(CUSTOM_TOPIC_OPTION)}
                            className={`sm:col-span-2 lg:col-span-3 px-3.5 py-2.5 rounded-xl border font-sans text-xs text-left flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                              isCustomTopicSelected
                                ? 'bg-[#E59A38] text-[#111111] border-[#E59A38] font-semibold'
                                : 'bg-[#121212] text-[#FAF7F2]/78 border-dashed border-[#FAF7F2]/22 hover:border-[#E59A38]/60 hover:text-[#FAF7F2]'
                            }`}
                          >
                            <span>Custom Work / Other (specify your own project or request)</span>
                            {isCustomTopicSelected ? (
                              <Check className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 shrink-0 opacity-70" />
                            )}
                          </button>
                        </div>

                        {isCustomTopicSelected && (
                          <div className="pt-1">
                            <input
                              type="text"
                              maxLength={85}
                              value={customTopic}
                              onChange={(e) => {
                                setCustomTopic(e.target.value);
                                pulseCameoSignal();
                              }}
                              aria-label="Custom work or topic"
                              placeholder="Specify custom work (e.g., AI workflow automation, MVP build, freelance sprint...)"
                              className="dark-autofill w-full bg-[#121212] border border-[#E59A38]/45 rounded-xl px-4 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/38 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors"
                            />
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-2">
                          <span className="block font-sans text-xs font-medium text-[#FAF7F2]/75">
                            Name
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={formState.name}
                            onChange={(e) => {
                              setFormState({ ...formState, name: e.target.value });
                              pulseCameoSignal();
                            }}
                            placeholder="Your name"
                            className="dark-autofill w-full bg-[#121212] border border-[#FAF7F2]/14 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors"
                          />
                        </label>
                        <label className="block space-y-2">
                          <span className="block font-sans text-xs font-medium text-[#FAF7F2]/75">
                            Email address
                          </span>
                          <input
                            type="email"
                            required
                            maxLength={254}
                            value={formState.email}
                            onChange={(e) => {
                              setFormState({ ...formState, email: e.target.value });
                              pulseCameoSignal();
                            }}
                            placeholder="you@company.com"
                            className="dark-autofill w-full bg-[#121212] border border-[#FAF7F2]/14 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors"
                          />
                        </label>
                      </div>

                      <label className="block space-y-2">
                        <span className="block font-sans text-xs font-medium text-[#FAF7F2]/75">
                          Role or project details
                        </span>
                        <textarea
                          rows={4}
                          required
                          maxLength={5000}
                          value={formState.message}
                          onChange={(e) => {
                            setFormState({ ...formState, message: e.target.value });
                            pulseCameoSignal();
                          }}
                          placeholder={activeMessagePlaceholder}
                          className="w-full bg-[#121212] border border-[#FAF7F2]/14 rounded-xl px-4 py-3 text-sm text-[#FAF7F2] placeholder:text-[#FAF7F2]/35 focus:border-[#E59A38] focus:ring-1 focus:ring-[#E59A38] outline-none transition-colors resize-none"
                        />
                      </label>

                      {formError && (
                        <p
                          role="alert"
                          className="text-xs font-sans text-[#FF8C7A] bg-[#FF8C7A]/10 border border-[#FF8C7A]/30 rounded-xl px-3.5 py-2.5"
                        >
                          {formError}
                        </p>
                      )}

                      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <button
                          type="submit"
                          id="btn-submit-inquiry"
                          disabled={formSubmitting}
                          className="w-full sm:w-auto bg-[#E59A38] hover:bg-[#d88d2c] disabled:opacity-65 disabled:pointer-events-none text-[#111111] font-sans font-semibold text-xs tracking-[0.03em] px-7 py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                        >
                          <span>{formSubmitting ? 'Sending...' : 'Send message'}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                        <span className="font-sans text-xs text-[#FAF7F2]/50">
                          Delivers directly to {profile.email}
                        </span>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width EVE Flight Runway Skimming Right Above the Footer Divider */}
            <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 mt-6 -mb-1">
              <ContactCompanionCameo
                signalPulse={cameoSignalPulse}
                celebrateNonce={cameoCelebrateNonce}
                isFormFocused={contactFormFocused}
                isSubmitting={formSubmitting}
                isDelivered={
                  formSubmitted &&
                  (deliveryStatus === 'sent' || deliveryStatus === 'submitted_queued')
                }
              />
            </div>

            {/* Bottom Architectural Colophon Strip */}
            <footer className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 pt-5 border-t border-[#FAF7F2]/10 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-[11px] text-[#FAF7F2]/60 text-center sm:text-left">
              <p>© 2026 Ranjith Junnu · All rights reserved</p>
              <p>AI / ML Engineer · Software &amp; Full-Stack Developer</p>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 hover:text-[#E59A38] transition-colors cursor-pointer"
              >
                Back to top ↑
              </button>
            </footer>
          </section>
        </main>

        {/* Interactive Case Study, Article Reader & Resume Modals */}
        <ProjectModal
          project={selectedProject}
          projects={orderedShowcaseProjects}
          darkMode={false}
          onSelectProject={(project) => setSelectedProject(project)}
          onClose={() => setSelectedProject(null)}
        />

        <BlogReaderModal
          post={selectedBlogPost}
          posts={blogPosts}
          darkMode={false}
          onSelectPost={(post) => setSelectedBlogPost(post)}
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
                    <p className="font-mono text-xs text-[#D95D39] font-medium">
                      {selectedCertificate.issuer}
                      {selectedCertificate.issueDate ? ` · ${selectedCertificate.issueDate}` : ''}
                    </p>
                    <h4 className="font-sans font-bold text-base sm:text-lg text-[#111111] truncate">
                      {selectedCertificate.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {initialCertifications.length > 1 && (
                      <div className="inline-flex items-center gap-1 mr-1">
                        <button
                          type="button"
                          onClick={() => stepCertificate(-1)}
                          aria-label="Previous certificate"
                          className="p-2 rounded-full border border-[#111111]/15 bg-white text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-[11px] text-[#111111]/65 tabular-nums px-1.5">
                          {String(selectedCertIndex + 1).padStart(2, '0')} /{' '}
                          {String(initialCertifications.length).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => stepCertificate(1)}
                          aria-label="Next certificate"
                          className="p-2 rounded-full border border-[#111111]/15 bg-white text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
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
                  {selectedCertificate.imageUrl && (
                    <img
                      src={selectedCertificate.imageUrl}
                      alt={`${selectedCertificate.title} · ${selectedCertificate.issuer}`}
                      className="max-h-[68vh] w-full object-contain rounded-lg"
                    />
                  )}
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
                        download
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-[#FAF7F2] font-mono text-xs font-medium hover:bg-[#D95D39] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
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