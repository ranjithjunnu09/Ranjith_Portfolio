import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { UserProfile } from '../types';
import { EASE_EDITORIAL, SPRING_TAB, ScrollProgressHairline } from './MotionReveal';

interface HeaderProps {
  profile: UserProfile;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenResume: () => void;
  onOpenCustomizer: () => void;
  onOpenGitHub?: () => void;
  onOpenCommandPalette?: () => void;
  isGitHubConnected?: boolean;
  gitHubUsername?: string;
  activeSection: string;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  darkMode,
  setDarkMode,
  onOpenResume,
  onOpenCustomizer,
  onOpenGitHub,
  onOpenCommandPalette,
  isGitHubConnected,
  gitHubUsername,
  activeSection,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 14);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Work', href: '#projects', id: 'projects' },
    { label: 'Architecture', href: '#architecture', id: 'architecture' },
    { label: 'Experience', href: '#experience', id: 'experience' },
    { label: 'Writing', href: '#blog', id: 'blog' },
    { label: 'Contact', href: '#contact', id: 'contact' },
  ];

  return (
    <header
      id="main-header"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'glass-nav'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line editorial serif wordmark */}
        <a
          href="#top"
          id="header-brand-link"
          className={`font-serif-editorial text-xl font-medium tracking-[-0.02em] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#60A5FA] rounded-sm ${
            darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
          }`}
        >
          {profile.name}
        </a>

        {/* Zone 2: Clean typographic navigation links with gliding layoutId active underline */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                id={`nav-link-${item.id}`}
                className={`relative py-1.5 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#60A5FA] rounded-sm ${
                  isActive
                    ? darkMode
                      ? 'text-zinc-100 font-semibold'
                      : 'text-[#0F1117] font-semibold'
                    : darkMode
                    ? 'text-zinc-400 hover:text-zinc-100 font-medium'
                    : 'text-slate-600 hover:text-[#0F1117] font-medium'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-nav-indicator"
                    transition={SPRING_TAB}
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      darkMode ? 'bg-[#60A5FA]' : 'bg-[#2563EB]'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + single primary Resume CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            id="btn-theme-toggle"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`p-2 rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#60A5FA] ${
              darkMode
                ? 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.07]'
                : 'text-slate-500 hover:text-[#0F1117] hover:bg-slate-900/[0.06]'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={darkMode ? 'sun' : 'moon'}
                initial={{ opacity: 0, rotate: -25, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 25, scale: 0.85 }}
                transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                className="block"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            id="btn-header-resume"
            className={`hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 shadow-cta transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#60A5FA] ${
              darkMode
                ? 'bg-zinc-100 text-[#07080B] hover:bg-white'
                : 'bg-[#0F1117] text-white hover:bg-slate-800'
            }`}
          >
            Resume
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            id="btn-mobile-menu"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center p-2 rounded-lg transition-colors duration-150 ${
              darkMode
                ? 'text-zinc-200 hover:bg-white/[0.08]'
                : 'text-[#0F1117] hover:bg-slate-900/[0.06]'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Subtle reading progress hairline */}
      <ScrollProgressHairline darkMode={darkMode} />

      {/* Mobile Frosted Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
            className={`md:hidden border-b px-5 pt-3 pb-6 space-y-1 backdrop-blur-2xl ${
              darkMode
                ? 'bg-[#090B10]/95 border-white/10 text-zinc-100'
                : 'bg-white/95 border-slate-900/10 text-[#0F1117]'
            }`}
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  id={`mobile-nav-link-${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-2.5 text-sm border-b last:border-b-0 transition-colors ${
                    darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
                  } ${
                    isActive
                      ? 'font-semibold text-[#2563EB] dark:text-[#60A5FA]'
                      : darkMode
                      ? 'text-zinc-300'
                      : 'text-slate-700'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <div className="pt-4 flex flex-wrap items-center gap-3 text-xs font-mono">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenResume();
                }}
                className={`px-4 py-2 rounded-lg font-sans font-semibold shadow-cta ${
                  darkMode ? 'bg-zinc-100 text-[#07080B]' : 'bg-[#0F1117] text-white'
                }`}
              >
                Resume
              </button>
              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCommandPalette();
                  }}
                  className="underline underline-offset-4 text-zinc-500 hover:text-[#0F1117] dark:hover:text-zinc-100"
                >
                  Search (⌘K)
                </button>
              )}
              {onOpenGitHub && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenGitHub();
                  }}
                  className="underline underline-offset-4 text-zinc-500 hover:text-[#0F1117] dark:hover:text-zinc-100"
                >
                  {isGitHubConnected ? `@${gitHubUsername}` : 'GitHub Sync'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCustomizer();
                }}
                className="underline underline-offset-4 text-zinc-500 hover:text-[#0F1117] dark:hover:text-zinc-100"
              >
                Edit Content
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
