import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Inbox, X, Check, Copy } from 'lucide-react';
import { UserProfile, ContactMessage } from '../types';
import { saveContactMessage, loadContactMessages } from '../data/portfolioData';
import { EASE_EDITORIAL, MotionReveal } from './MotionReveal';

interface ContactSectionProps {
  profile: UserProfile;
  darkMode: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ profile, darkMode }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    projectType: 'Full-Time AI Engineering Role',
    budget: 'N/A - Salary/Full-Time',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showInboxModal, setShowInboxModal] = useState(false);
  const [inboxMessages, setInboxMessages] = useState<ContactMessage[]>([]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      return;
    }

    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim() || 'Portfolio Inquiry',
      projectType: formData.projectType,
      budget: formData.budget,
      message: formData.message.trim(),
      timestamp: new Date().toLocaleString(),
    };

    saveContactMessage(newMessage);
    setSubmitted(true);
  };

  const handleOpenInbox = () => {
    setInboxMessages(loadContactMessages());
    setShowInboxModal(true);
  };

  const inputBaseClass = `w-full px-3.5 py-2.5 rounded-xl text-sm border transition-colors duration-150 focus:outline-none focus:ring-2 ${
    darkMode
      ? 'bg-[#0B0D12]/80 border-white/10 text-zinc-100 placeholder-zinc-500 focus:ring-[#60A5FA]/35 focus:border-[#60A5FA]'
      : 'bg-white/85 border-slate-900/12 text-[#0F1117] placeholder-slate-400 focus:ring-[#2563EB]/25 focus:border-[#2563EB]'
  }`;

  const labelBaseClass = `text-xs font-semibold block ${
    darkMode ? 'text-zinc-300' : 'text-slate-700'
  }`;

  return (
    <section
      id="contact"
      className={`py-20 sm:py-28 border-t relative ${
        darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Direct Channels Glass Panel */}
          <MotionReveal className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
                Start a{' '}
                <span
                  className={`font-serif-editorial italic font-normal ${
                    darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                  }`}
                >
                  Conversation
                </span>
              </h2>
              <p
                className={`text-sm sm:text-[15px] leading-relaxed ${
                  darkMode ? 'text-zinc-400' : 'text-slate-600'
                }`}
              >
                Open to full-time AI engineering roles and select architecture engagements in RAG, fine-tuning, and multi-agent systems.
              </p>
            </div>

            <dl
              className={`border-t divide-y ${
                darkMode
                  ? 'border-white/[0.08] divide-white/[0.07]'
                  : 'border-slate-900/[0.08] divide-slate-900/[0.07]'
              }`}
            >
              <div className="py-4 flex flex-col gap-1.5">
                <dt className="text-xs font-mono text-slate-500 dark:text-zinc-500">Email</dt>
                <dd className="flex items-center justify-between gap-2 flex-wrap">
                  <a
                    href={`mailto:${profile.email}`}
                    className={`text-sm font-semibold underline underline-offset-4 decoration-1 transition-colors break-all ${
                      darkMode
                        ? 'text-zinc-100 decoration-zinc-700 hover:text-[#60A5FA]'
                        : 'text-[#0F1117] decoration-slate-300 hover:text-[#2563EB]'
                    }`}
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    id="btn-copy-contact-email"
                    className={`inline-flex items-center gap-1 text-xs font-mono transition-colors ${
                      copiedEmail
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : darkMode
                        ? 'text-zinc-400 hover:text-zinc-100'
                        : 'text-slate-500 hover:text-[#0F1117]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>

              {profile.socialLinks.linkedin && (
                <div className="py-4 flex flex-col gap-1">
                  <dt className="text-xs font-mono text-slate-500 dark:text-zinc-500">LinkedIn</dt>
                  <dd>
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      id="contact-direct-linkedin"
                      className={`inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4 decoration-1 transition-colors ${
                        darkMode
                          ? 'text-zinc-100 decoration-zinc-700 hover:text-[#60A5FA]'
                          : 'text-[#0F1117] decoration-slate-300 hover:text-[#2563EB]'
                      }`}
                    >
                      <span>linkedin.com/in/ranjith-junnu</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </dd>
                </div>
              )}

              <div className="py-4 flex flex-col gap-1">
                <dt className="text-xs font-mono text-slate-500 dark:text-zinc-500">Location</dt>
                <dd className="text-sm font-medium">{profile.location}</dd>
              </div>

              <div className="py-4 flex flex-col gap-1">
                <dt className="text-xs font-mono text-slate-500 dark:text-zinc-500">Response time</dt>
                <dd className={`text-sm ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Usually within 24 hours
                </dd>
              </div>
            </dl>

            <div>
              <button
                type="button"
                onClick={handleOpenInbox}
                id="btn-open-sent-inbox"
                className={`inline-flex items-center gap-2 text-xs font-mono underline underline-offset-4 transition-colors ${
                  darkMode
                    ? 'text-zinc-400 hover:text-zinc-100'
                    : 'text-slate-500 hover:text-[#0F1117]'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                <span>View submitted messages</span>
              </button>
            </div>
          </MotionReveal>

          {/* Right Column: Elevated Glassmorphic Intake Form */}
          <MotionReveal delay={0.08} className="lg:col-span-7">
            <div className="glass-panel-elevated rounded-2xl p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 space-y-4 animate-fadeIn">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      darkMode
                        ? 'bg-[#60A5FA]/15 text-[#60A5FA]'
                        : 'bg-[#2563EB]/10 text-[#2563EB]'
                    }`}
                  >
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif-editorial text-2xl font-normal">
                    Message received
                  </h3>
                  <p className={`text-sm leading-relaxed max-w-md ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    Thanks for writing, {formData.name}. Your note has been logged locally and I&apos;ll follow up directly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        subject: '',
                        projectType: 'Full-Time AI Engineering Role',
                        budget: 'N/A - Salary/Full-Time',
                        message: '',
                      });
                    }}
                    className={`mt-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      darkMode
                        ? 'border-white/15 text-zinc-200 hover:bg-white/[0.06]'
                        : 'border-slate-900/15 text-[#0F1117] hover:bg-slate-900/[0.04]'
                    }`}
                  >
                    Send another note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="input-contact-name" className={labelBaseClass}>
                        Name
                      </label>
                      <input
                        id="input-contact-name"
                        type="text"
                        required
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className={inputBaseClass}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="input-contact-email" className={labelBaseClass}>
                        Email
                      </label>
                      <input
                        id="input-contact-email"
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className={inputBaseClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="select-contact-type" className={labelBaseClass}>
                        Topic
                      </label>
                      <select
                        id="select-contact-type"
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData({ ...formData, projectType: e.target.value })
                        }
                        className={inputBaseClass}
                      >
                        <option value="Full-Time AI Engineering Role">
                          Full-Time AI Engineering Role
                        </option>
                        <option value="Agentic AI & Multi-Agent Workflows">
                          Agentic AI &amp; Multi-Agent Workflows
                        </option>
                        <option value="RAG Pipeline & Semantic Retrieval">
                          RAG Pipeline &amp; Semantic Retrieval
                        </option>
                        <option value="LLM Fine-Tuning & Serving">
                          LLM Fine-Tuning &amp; Serving (vLLM)
                        </option>
                        <option value="FastAPI / Python AI Backend">
                          FastAPI / Python AI Backend
                        </option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="input-contact-subject" className={labelBaseClass}>
                        Subject
                      </label>
                      <input
                        id="input-contact-subject"
                        type="text"
                        placeholder="Brief subject line"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className={inputBaseClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="textarea-contact-message" className={labelBaseClass}>
                      Message
                    </label>
                    <textarea
                      id="textarea-contact-message"
                      required
                      rows={4}
                      placeholder="Share details about the role, project scope, or technical challenge..."
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      className={inputBaseClass}
                    />
                  </div>

                  <button
                    type="submit"
                    id="btn-submit-contact-form"
                    className={`px-6 py-2.5 rounded-lg font-semibold text-sm shadow-cta transition-all duration-150 active:scale-[0.985] ${
                      darkMode
                        ? 'bg-zinc-100 hover:bg-white text-[#07080B]'
                        : 'bg-[#0F1117] hover:bg-slate-800 text-white'
                    }`}
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>
          </MotionReveal>
        </div>
      </div>

      {/* Glassmorphic Submitted Messages Modal */}
      <AnimatePresence>
        {showInboxModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowInboxModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className={`glass-modal w-full max-w-2xl rounded-2xl p-6 sm:p-7 space-y-5 max-h-[80vh] overflow-y-auto ${
                darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  darkMode ? 'border-white/10' : 'border-slate-900/10'
                }`}
              >
                <h3 className="font-serif-editorial text-xl font-normal">
                  Submitted Messages
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInboxModal(false)}
                  aria-label="Close inbox"
                  className={`p-1.5 rounded-lg transition-colors ${
                    darkMode
                      ? 'hover:bg-white/10 text-zinc-400 hover:text-zinc-100'
                      : 'hover:bg-slate-900/5 text-slate-500 hover:text-[#0F1117]'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {inboxMessages.length === 0 ? (
                <p className="text-center py-8 text-sm text-slate-500 dark:text-zinc-400">
                  No submitted messages yet.
                </p>
              ) : (
                <div
                  className={`divide-y ${
                    darkMode ? 'divide-white/[0.08]' : 'divide-slate-900/[0.08]'
                  }`}
                >
                  {inboxMessages.map((msg) => (
                    <div key={msg.id} className="py-4 space-y-1.5">
                      <div className="flex justify-between items-baseline gap-2">
                        <p className="font-semibold text-sm">
                          {msg.name}{' '}
                          <span className="font-normal text-slate-500 dark:text-zinc-400">
                            ({msg.email})
                          </span>
                        </p>
                        <span className="text-xs font-mono text-slate-500 dark:text-zinc-500 tabular-nums shrink-0">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                        {msg.subject} · {msg.projectType}
                      </p>
                      <p className={`text-sm leading-relaxed pt-1 ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
