import React from 'react';
import { ArrowUp } from 'lucide-react';
import { UserProfile } from '../types';

interface FooterProps {
  profile: UserProfile;
  darkMode: boolean;
  onOpenCommandPalette?: () => void;
  onOpenGitHub?: () => void;
  onOpenCustomizer?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  profile,
  darkMode,
  onOpenCommandPalette,
  onOpenGitHub,
  onOpenCustomizer,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className={`border-t backdrop-blur-md transition-colors duration-200 ${
        darkMode
          ? 'bg-[#090B10]/70 border-white/[0.08] text-zinc-400'
          : 'bg-white/65 border-slate-900/[0.08] text-slate-600'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p
              className={`font-serif-editorial text-lg font-medium tracking-tight ${
                darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
              }`}
            >
              {profile.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              {profile.title} · {profile.location}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a
              href="#projects"
              className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
            >
              Work
            </a>
            <a
              href="#experience"
              className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
            >
              Experience
            </a>
            <a
              href="#blog"
              className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
            >
              Writing
            </a>
            <a
              href="#skills"
              className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
            >
              Stack
            </a>
            <a
              href="#contact"
              className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            id="btn-scroll-top"
            className={`glass-panel inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              darkMode
                ? 'text-zinc-300 hover:text-white'
                : 'text-slate-600 hover:text-[#0F1117]'
            }`}
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          className={`pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-slate-500 dark:text-zinc-500 ${
            darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
          }`}
        >
          <p className="tabular-nums">
            &copy; {new Date().getFullYear()} {profile.name}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
              >
                Command Palette (⌘K)
              </button>
            )}
            {onOpenGitHub && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenGitHub}
                  className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
                >
                  GitHub Sync
                </button>
              </>
            )}
            {onOpenCustomizer && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenCustomizer}
                  className="hover:text-[#0F1117] dark:hover:text-zinc-100 transition-colors"
                >
                  Edit Content
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
