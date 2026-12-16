import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  FolderGit2,
  BookOpen,
  Compass,
  Sun,
  Moon,
  FileText,
  Mail,
  Github,
  SlidersHorizontal,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { Project, BlogPost, UserProfile } from '../types';
import { EASE_EDITORIAL } from './MotionReveal';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode?: boolean;
  setDarkMode?: (val: boolean) => void;
  profile: UserProfile;
  projects: Project[];
  blogPosts: BlogPost[];
  onSelectProject: (project: Project) => void;
  onSelectBlogPost: (post: BlogPost) => void;
  onOpenResume: () => void;
  onOpenGitHub?: () => void;
  onOpenCustomizer?: () => void;
}

type CommandGroup = 'Actions' | 'Navigate' | 'Projects' | 'Writing';

interface CommandItem {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  darkMode = false,
  setDarkMode,
  profile,
  projects,
  blogPosts,
  onSelectProject,
  onSelectBlogPost,
  onOpenResume,
  onOpenGitHub,
  onOpenCustomizer,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setCopiedEmail(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  const scrollToSection = (sectionId: string) => {
    onClose();
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const allItems = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: 'act-resume',
        group: 'Actions',
        title: 'Open Curriculum Vitae',
        subtitle: 'View and print full resume',
        keywords: 'resume cv pdf download experience education',
        icon: FileText,
        onSelect: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        title: copiedEmail ? 'Email copied to clipboard' : `Copy email (${profile.email})`,
        subtitle: 'Copy direct email address',
        keywords: 'email mail contact copy address',
        icon: copiedEmail ? Check : Mail,
        onSelect: () => {
          navigator.clipboard?.writeText(profile.email);
          setCopiedEmail(true);
          setTimeout(() => onClose(), 600);
        },
      },
    ];

    if (setDarkMode) {
      actions.push({
        id: 'act-theme',
        group: 'Actions',
        title: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle color appearance',
        keywords: 'theme dark light mode appearance',
        icon: darkMode ? Sun : Moon,
        onSelect: () => {
          setDarkMode(!darkMode);
          onClose();
        },
      });
    }

    if (onOpenGitHub) {
      actions.push({
        id: 'act-github',
        group: 'Actions',
        title: 'GitHub Sync & Repository Push',
        subtitle: 'Import repositories or push portfolio source',
        keywords: 'github git push sync repository',
        icon: Github,
        onSelect: () => {
          onClose();
          onOpenGitHub();
        },
      });
    }

    if (onOpenCustomizer) {
      actions.push({
        id: 'act-customizer',
        group: 'Actions',
        title: 'Edit Portfolio Content',
        subtitle: 'Update profile, projects, experience, or essays',
        keywords: 'edit customize content settings',
        icon: SlidersHorizontal,
        onSelect: () => {
          onClose();
          onOpenCustomizer();
        },
      });
    }

    const sections: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigate',
        title: 'Top / Hero',
        subtitle: 'Return to opening poster section',
        keywords: 'home top hero start',
        icon: Compass,
        onSelect: () => scrollToSection('home'),
      },
      {
        id: 'nav-about',
        group: 'Navigate',
        title: 'About & Production Focus',
        subtitle: 'Overview and Oppora.ai focus areas',
        keywords: 'about bio oppora petabytz',
        icon: Compass,
        onSelect: () => scrollToSection('about'),
      },
      {
        id: 'nav-experience',
        group: 'Navigate',
        title: 'Career Experience',
        subtitle: 'Production AI engineering roles at Petabytz and SmartnCode',
        keywords: 'experience career petabytz oppora smartncode roles',
        icon: Compass,
        onSelect: () => scrollToSection('experience'),
      },
      {
        id: 'nav-projects',
        group: 'Navigate',
        title: 'Selected Work & GitHub Archive',
        subtitle: 'Browse shipped AI systems and repositories',
        keywords: 'projects work portfolio github archive',
        icon: Compass,
        onSelect: () => scrollToSection('projects'),
      },
      {
        id: 'nav-skills',
        group: 'Navigate',
        title: 'Technical Skills Matrix',
        subtitle: '9-domain AI engineering capabilities and production telemetry',
        keywords: 'skills stack langgraph qdrant vllm lora qlora python fastapi',
        icon: Compass,
        onSelect: () => scrollToSection('skills'),
      },
      {
        id: 'nav-blogs',
        group: 'Navigate',
        title: 'Blogs & Technical Writing',
        subtitle: 'Published technical essays and architecture notes',
        keywords: 'blogs writing notes essays insights',
        icon: Compass,
        onSelect: () => scrollToSection('blogs'),
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        title: 'Contact & Collaboration',
        subtitle: 'Send a direct inquiry or copy email',
        keywords: 'contact message form inquiry hire email',
        icon: Compass,
        onSelect: () => scrollToSection('contact'),
      },
    ];

    const projectItems: CommandItem[] = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      group: 'Projects',
      title: proj.title,
      subtitle: `${proj.category} · ${proj.year}`,
      keywords: `${proj.title} ${proj.subtitle} ${proj.tags.join(' ')} ${proj.category}`,
      icon: FolderGit2,
      onSelect: () => {
        onClose();
        onSelectProject(proj);
      },
    }));

    const blogItems: CommandItem[] = blogPosts.map((post) => ({
      id: `blog-${post.id}`,
      group: 'Writing',
      title: post.title,
      subtitle: `${post.category} · ${post.readTime}`,
      keywords: `${post.title} ${post.excerpt} ${post.tags.join(' ')} ${post.category}`,
      icon: BookOpen,
      onSelect: () => {
        onClose();
        onSelectBlogPost(post);
      },
    }));

    return [...actions, ...sections, ...projectItems, ...blogItems];
  }, [
    darkMode,
    copiedEmail,
    profile.email,
    projects,
    blogPosts,
    setDarkMode,
    onClose,
    onOpenResume,
    onOpenGitHub,
    onOpenCustomizer,
    onSelectProject,
    onSelectBlogPost,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...allItems.filter((i) => i.group === 'Actions'),
        ...allItems.filter((i) => i.group === 'Projects').slice(0, 4),
        ...allItems.filter((i) => i.group === 'Writing').slice(0, 3),
        ...allItems.filter((i) => i.group === 'Navigate'),
      ];
    }
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (filteredItems.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        filteredItems[activeIndex]?.onSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, activeIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-cmd-idx="${activeIndex}"]`);
    if (activeEl && 'scrollIntoView' in activeEl) {
      (activeEl as HTMLElement).scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const grouped = useMemo(() => {
    const order: CommandGroup[] = ['Actions', 'Projects', 'Writing', 'Navigate'];
    const map = new Map<CommandGroup, Array<{ item: CommandItem; flatIndex: number }>>();
    filteredItems.forEach((item, flatIndex) => {
      const list = map.get(item.group) || [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    return order
      .map((group) => ({ group, entries: map.get(group) || [] }))
      .filter((g) => g.entries.length > 0);
  }, [filteredItems]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-50 bg-[#0D0D0D]/68 backdrop-blur-md flex items-start justify-center pt-[12vh] px-4"
          onClick={onClose}
        >
          <motion.div
            id="command-palette-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-2xl rounded-2xl overflow-hidden text-[#111111] border border-[#111111]/12"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#111111]/10 bg-[#F7F3EB]/92">
              <Search className="w-4 h-4 shrink-0 text-[#D95D39]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, notes, sections, or actions..."
                id="command-palette-input"
                className="w-full bg-transparent text-sm text-[#111111] placeholder-[#111111]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="p-1 text-[#111111]/45 hover:text-[#111111]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/55 shrink-0">
                ESC
              </kbd>
            </div>

            <div
              ref={listRef}
              className="max-h-[54vh] overflow-y-auto p-2 space-y-3 bg-[#FFFDF9]/96"
            >
              {grouped.length === 0 ? (
                <div className="py-12 text-center space-y-1">
                  <p className="text-sm font-semibold text-[#111111]">
                    No matching results for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-[#111111]/55">
                    Try searching for RAG, Qwen3, LangGraph, Experience, or Resume.
                  </p>
                </div>
              ) : (
                grouped.map(({ group, entries }) => (
                  <div key={group} className="space-y-1">
                    <p className="px-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-[#D95D39]/85">
                      {group}
                    </p>
                    <div className="space-y-0.5">
                      {entries.map(({ item, flatIndex }) => {
                        const Icon = item.icon;
                        const isActive = flatIndex === activeIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-cmd-idx={flatIndex}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={item.onSelect}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                              isActive
                                ? 'bg-[#E59A38]/20 text-[#111111]'
                                : 'text-[#111111]/78 hover:bg-[#F7F3EB]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isActive ? 'text-[#D95D39]' : 'text-[#111111]/45'
                                }`}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">{item.title}</p>
                                <p className="text-xs text-[#111111]/55 truncate">
                                  {item.subtitle}
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                isActive ? 'opacity-100 text-[#D95D39]' : 'opacity-0'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-5 py-2.5 border-t border-[#111111]/10 bg-[#F7F3EB]/92 flex items-center justify-between text-[11px] font-mono text-[#111111]/55">
              <div className="flex items-center gap-4">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>Esc Close</span>
              </div>
              <span className="tabular-nums">{filteredItems.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
