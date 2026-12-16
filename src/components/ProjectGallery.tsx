import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  LayoutGrid,
  List,
  ArrowUpRight,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Project, ProjectCategory } from '../types';
import { MediaFrame } from './MediaFrame';
import {
  EASE_EDITORIAL,
  SPRING_TAB,
  MotionReveal,
  ParallaxMedia,
  StaggerGroup,
  StaggerItem,
} from './MotionReveal';

interface ProjectGalleryProps {
  projects: Project[];
  darkMode: boolean;
  onSelectProject: (project: Project) => void;
}

const categories: ProjectCategory[] = [
  'All',
  'Creative AI & Tools',
  'Full Stack Web',
  'UI/UX & Design',
  'Mobile Apps',
];

export const ProjectGallery: React.FC<ProjectGalleryProps> = ({
  projects,
  darkMode,
  onSelectProject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'title'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFullArchive, setShowFullArchive] = useState(false);

  const availableCategories = useMemo(() => {
    const presentCats = new Set<string>(['All']);
    projects.forEach((p) => presentCats.add(p.category));
    return categories.filter((c) => presentCats.has(c));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        if (selectedCategory !== 'All' && project.category !== selectedCategory) {
          return false;
        }
        if (selectedTag && !project.tags.includes(selectedTag)) {
          return false;
        }
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchTitle = project.title.toLowerCase().includes(q);
          const matchDesc = project.description.toLowerCase().includes(q);
          const matchSubtitle = project.subtitle.toLowerCase().includes(q);
          const matchTag = project.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchDesc && !matchSubtitle && !matchTag) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.year - a.year;
        }
        if (sortBy === 'newest') {
          return b.year - a.year;
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [projects, selectedCategory, selectedTag, searchQuery, sortBy]);

  const isFiltered =
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '' ||
    selectedTag !== null ||
    sortBy !== 'featured';

  const useEditorialShowcase = viewMode === 'grid' && !isFiltered && filteredProjects.length >= 5;
  const leadProject = useEditorialShowcase ? filteredProjects[0] : null;
  const featuredPhotoGrid = useEditorialShowcase ? filteredProjects.slice(1, 5) : [];
  const archiveProjects = useEditorialShowcase ? filteredProjects.slice(5) : [];
  const visibleArchive = showFullArchive ? archiveProjects : archiveProjects.slice(0, 5);
  const hiddenArchiveCount = Math.max(0, archiveProjects.length - visibleArchive.length);

  return (
    <section
      id="projects"
      className="py-20 sm:py-28"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
              Selected{' '}
              <span
                className={`font-serif-editorial italic font-normal ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                Work
              </span>
            </h2>
            <p className={`text-sm sm:text-[15px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Production retrieval pipelines, autonomous multi-agent systems, and open-source engineering tools. Select any case study to inspect architecture and outcomes.
            </p>
          </div>

          {/* Animated View Mode Switch */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="glass-panel inline-flex items-center p-1 rounded-xl">
              {(['grid', 'list'] as const).map((mode) => {
                const active = viewMode === mode;
                const Icon = mode === 'grid' ? LayoutGrid : List;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    id={`btn-view-${mode}`}
                    aria-label={mode === 'grid' ? 'Grid view' : 'List view'}
                    title={mode === 'grid' ? 'Grid view' : 'List view'}
                    className={`relative p-2 rounded-lg transition-colors duration-150 ${
                      active
                        ? darkMode
                          ? 'text-zinc-100'
                          : 'text-[#0F1117]'
                        : darkMode
                        ? 'text-zinc-500 hover:text-zinc-200'
                        : 'text-slate-500 hover:text-[#0F1117]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="project-view-active"
                        transition={SPRING_TAB}
                        className={`absolute inset-0 rounded-lg ${
                          darkMode ? 'bg-white/10' : 'bg-white shadow-xs'
                        }`}
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </MotionReveal>

        {/* Glassmorphic Filter & Search Toolbar */}
        <MotionReveal delay={0.05} className="mb-12 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Segmented Category Filter with gliding layoutId indicator */}
            <div className="glass-panel inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none max-w-full">
              {availableCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    id={`btn-category-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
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
                        layoutId="project-category-active"
                        transition={SPRING_TAB}
                        className={`absolute inset-0 rounded-lg shadow-xs ${
                          darkMode ? 'bg-zinc-100' : 'bg-[#0F1117]'
                        }`}
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                <input
                  type="text"
                  placeholder="Filter by title or stack..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  id="input-search-projects"
                  className={`glass-panel w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm transition-colors focus:outline-none focus:ring-2 ${
                    darkMode
                      ? 'text-zinc-100 placeholder-zinc-500 focus:ring-[#60A5FA]/35'
                      : 'text-[#0F1117] placeholder-slate-400 focus:ring-[#2563EB]/25'
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                id="select-sort-projects"
                aria-label="Sort projects"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'newest' | 'title')}
                className={`glass-panel px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors focus:outline-none focus:ring-2 ${
                  darkMode
                    ? 'text-zinc-200 focus:ring-[#60A5FA]/35'
                    : 'text-slate-700 focus:ring-[#2563EB]/25'
                }`}
              >
                <option value="featured" className="bg-white dark:bg-[#121417]">Featured First</option>
                <option value="newest" className="bg-white dark:bg-[#121417]">Newest First</option>
                <option value="title" className="bg-white dark:bg-[#121417]">Alphabetical</option>
              </select>
            </div>
          </div>

          {selectedTag && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-500 dark:text-zinc-500">Filtered by stack:</span>
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className={`inline-flex items-center gap-1 underline underline-offset-4 ${
                  darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'
                }`}
              >
                <span>{selectedTag}</span>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </MotionReveal>

        {/* Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="glass-panel py-16 px-6 rounded-2xl text-center space-y-3">
            <p className="font-serif-editorial text-xl">No matching projects</p>
            <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Adjust your search terms or clear active filters to view all work.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setSelectedTag(null);
              }}
              className={`mt-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-cta ${
                darkMode ? 'bg-zinc-100 text-[#07080B]' : 'bg-[#0F1117] text-white'
              }`}
            >
              Reset filters
            </button>
          </div>
        ) : useEditorialShowcase && leadProject ? (
          <div className="space-y-12">
            {/* Lead Flagship Glassmorphic Case Study Spread */}
            <MotionReveal>
              <article
                id={`project-card-${leadProject.id}`}
                onClick={() => onSelectProject(leadProject)}
                className="group cursor-pointer glass-panel-elevated glass-panel-hover rounded-2xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
              >
                <ParallaxMedia
                  intensity={20}
                  className="lg:col-span-7 aspect-4/3 lg:aspect-auto rounded-xl bg-slate-200 dark:bg-zinc-900"
                >
                  <MediaFrame
                    src={leadProject.thumbnail}
                    alt={leadProject.title}
                    darkMode={darkMode}
                    className="w-full h-full"
                  />
                </ParallaxMedia>

                <div className="lg:col-span-5 flex flex-col justify-between space-y-6 py-1 sm:py-2">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-zinc-400">
                      <span className={darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'}>01</span>
                      <span aria-hidden="true">/</span>
                      <span>{leadProject.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{leadProject.year}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3
                        className={`font-serif-editorial text-2xl sm:text-3xl font-normal tracking-tight leading-snug transition-colors ${
                          darkMode
                            ? 'group-hover:text-[#93C5FD]'
                            : 'group-hover:text-[#2563EB]'
                        }`}
                      >
                        {leadProject.title}
                      </h3>
                      <ArrowUpRight className="w-5 h-5 text-slate-400 dark:text-zinc-500 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                    </div>

                    <p className={`text-sm sm:text-[15px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                      {leadProject.longDescription || leadProject.description}
                    </p>
                  </div>

                  <div className="space-y-5">
                    {leadProject.metrics && leadProject.metrics.length > 0 && (
                      <div
                        className={`grid grid-cols-3 gap-4 pt-5 border-t ${
                          darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                        }`}
                      >
                        {leadProject.metrics.slice(0, 3).map((m, idx) => (
                          <div key={idx}>
                            <span className="block font-display text-sm font-bold tabular-nums">
                              {m.value}
                            </span>
                            <span className="block text-[11px] text-slate-500 dark:text-zinc-500 truncate mt-0.5">
                              {m.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400">
                      {leadProject.tags.map((tag, idx) => (
                        <React.Fragment key={tag}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTag(tag === selectedTag ? null : tag);
                            }}
                            className={`transition-colors ${
                              darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                            }`}
                          >
                            {tag}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </MotionReveal>

            {/* 2x2 Elevated Glass Photographic Bento Grid */}
            <StaggerGroup
              staggerDelay={0.07}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            >
              {featuredPhotoGrid.map((project, idx) => (
                <StaggerItem key={project.id} className="h-full">
                  <article
                    id={`project-card-${project.id}`}
                    onClick={() => onSelectProject(project)}
                    className="group cursor-pointer h-full glass-panel glass-panel-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="aspect-4/3 rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-900">
                        <MediaFrame
                          src={project.thumbnail}
                          alt={project.title}
                          darkMode={darkMode}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="space-y-2 px-1">
                        <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-zinc-400">
                          <span>
                            0{idx + 2} / {project.category}
                          </span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <h3
                            className={`font-serif-editorial text-xl sm:text-2xl font-normal tracking-tight leading-snug transition-colors ${
                              darkMode
                                ? 'group-hover:text-[#93C5FD]'
                                : 'group-hover:text-[#2563EB]'
                            }`}
                          >
                            {project.title}
                          </h3>
                          <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1.5" />
                        </div>

                        <p
                          className={`text-sm leading-relaxed line-clamp-2 ${
                            darkMode ? 'text-zinc-400' : 'text-slate-600'
                          }`}
                        >
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mx-1 pt-3.5 border-t flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400 ${
                        darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                      }`}
                    >
                      {project.tags.slice(0, 4).map((tag, tIdx) => (
                        <React.Fragment key={tag}>
                          {tIdx > 0 && <span aria-hidden="true">·</span>}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTag(tag === selectedTag ? null : tag);
                            }}
                            className={`transition-colors ${
                              darkMode ? 'hover:text-zinc-100' : 'hover:text-[#0F1117]'
                            }`}
                          >
                            {tag}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>

            {/* Secondary Repositories & Archive Index (Single Frosted Glass Ledger) */}
            {archiveProjects.length > 0 && (
              <MotionReveal className="pt-6 space-y-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                    Repository{' '}
                    <span className="font-serif-editorial italic font-normal">Archive</span>
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-zinc-500 tabular-nums">
                    {archiveProjects.length} additional projects
                  </span>
                </div>

                <div
                  className={`glass-panel rounded-2xl overflow-hidden divide-y ${
                    darkMode ? 'divide-white/[0.07]' : 'divide-slate-900/[0.07]'
                  }`}
                >
                  <AnimatePresence initial={false}>
                    {visibleArchive.map((project) => (
                      <motion.article
                        key={project.id}
                        id={`project-card-${project.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                        onClick={() => onSelectProject(project)}
                        className={`group cursor-pointer px-5 sm:px-6 py-4 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline transition-colors ${
                          darkMode ? 'hover:bg-white/[0.035]' : 'hover:bg-slate-900/[0.025]'
                        }`}
                      >
                        <span className="md:col-span-1 text-xs font-mono text-slate-500 dark:text-zinc-500 tabular-nums">
                          {project.year}
                        </span>

                        <div className="md:col-span-6 space-y-1">
                          <h4
                            className={`font-semibold text-base tracking-tight transition-colors ${
                              darkMode
                                ? 'text-zinc-100 group-hover:text-[#93C5FD]'
                                : 'text-[#0F1117] group-hover:text-[#2563EB]'
                            }`}
                          >
                            {project.title}
                          </h4>
                          <p
                            className={`text-sm line-clamp-1 ${
                              darkMode ? 'text-zinc-400' : 'text-slate-600'
                            }`}
                          >
                            {project.description}
                          </p>
                        </div>

                        <div className="md:col-span-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400">
                          {project.tags.slice(0, 3).map((tag, tIdx) => (
                            <React.Fragment key={tag}>
                              {tIdx > 0 && <span aria-hidden="true">·</span>}
                              <span>{tag}</span>
                            </React.Fragment>
                          ))}
                        </div>

                        <div className="md:col-span-1 hidden md:flex justify-end">
                          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>

                {archiveProjects.length > 5 && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowFullArchive((prev) => !prev)}
                      id="btn-toggle-project-archive"
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 decoration-1 transition-colors ${
                        darkMode
                          ? 'text-zinc-300 decoration-zinc-700 hover:text-[#60A5FA]'
                          : 'text-slate-700 decoration-slate-300 hover:text-[#2563EB]'
                      }`}
                    >
                      {showFullArchive ? (
                        <>
                          <span>Show fewer archive entries</span>
                          <ChevronUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>Show all archive entries (+{hiddenArchiveCount})</span>
                          <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </MotionReveal>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          /* Filtered Glass Grid Results */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                id={`project-card-${project.id}`}
                onClick={() => onSelectProject(project)}
                className="group cursor-pointer glass-panel glass-panel-hover rounded-2xl p-4 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="aspect-4/3 rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-900">
                    <MediaFrame
                      src={project.thumbnail}
                      alt={project.title}
                      darkMode={darkMode}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-zinc-400">
                    <span>{project.category}</span>
                    <span className="tabular-nums">{project.year}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`font-serif-editorial text-xl font-normal tracking-tight leading-snug transition-colors ${
                        darkMode
                          ? 'group-hover:text-[#93C5FD]'
                          : 'group-hover:text-[#2563EB]'
                      }`}
                    >
                      {project.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 mt-1" />
                  </div>
                  <p className={`text-sm line-clamp-2 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    {project.description}
                  </p>
                </div>

                <div
                  className={`pt-3 border-t flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400 ${
                    darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                  }`}
                >
                  {project.tags.slice(0, 4).map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTag(tag === selectedTag ? null : tag);
                        }}
                        className={
                          selectedTag === tag
                            ? 'text-[#2563EB] dark:text-[#60A5FA] font-medium underline underline-offset-4'
                            : 'hover:text-[#0F1117] dark:hover:text-zinc-100'
                        }
                      >
                        {tag}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Clean Glass Index List View */
          <div
            className={`glass-panel rounded-2xl overflow-hidden divide-y ${
              darkMode ? 'divide-white/[0.07]' : 'divide-slate-900/[0.07]'
            }`}
          >
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                id={`project-list-card-${project.id}`}
                onClick={() => onSelectProject(project)}
                className={`group cursor-pointer px-5 sm:px-6 py-5 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-baseline transition-colors ${
                  darkMode ? 'hover:bg-white/[0.035]' : 'hover:bg-slate-900/[0.025]'
                }`}
              >
                <div className="md:col-span-2 text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  <span>{project.year}</span>
                  <span className="block text-[11px] mt-0.5">{project.category}</span>
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <h3
                    className={`font-serif-editorial text-xl font-normal tracking-tight transition-colors ${
                      darkMode
                        ? 'text-zinc-100 group-hover:text-[#93C5FD]'
                        : 'text-[#0F1117] group-hover:text-[#2563EB]'
                    }`}
                  >
                    {project.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    {project.description}
                  </p>
                </div>

                <div className="md:col-span-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400">
                  {project.tags.slice(0, 4).map((tag, i) => (
                    <React.Fragment key={tag}>
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="md:col-span-1 hidden md:flex justify-end">
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
