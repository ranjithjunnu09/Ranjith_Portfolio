import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search, ArrowUpRight, X } from 'lucide-react';
import { BlogPost } from '../types';
import { MediaFrame } from './MediaFrame';
import {
  SPRING_TAB,
  MotionReveal,
  StaggerGroup,
  StaggerItem,
} from './MotionReveal';

interface BlogSectionProps {
  posts: BlogPost[];
  darkMode: boolean;
  onSelectPost: (post: BlogPost) => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({
  posts,
  darkMode,
  onSelectPost,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = new Set<string>(['All']);
    posts.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return Array.from(unique);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = post.title.toLowerCase().includes(q);
        const matchExcerpt = post.excerpt.toLowerCase().includes(q);
        const matchTag = post.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchExcerpt && !matchTag) return false;
      }
      return true;
    });
  }, [posts, selectedCategory, searchQuery]);

  const showLeadSpread =
    selectedCategory === 'All' && searchQuery.trim() === '' && filteredPosts.length > 0;
  const leadPost = showLeadSpread ? filteredPosts[0] : null;
  const secondaryPosts = showLeadSpread ? filteredPosts.slice(1) : filteredPosts;

  return (
    <section
      id="blog"
      className={`py-20 sm:py-28 border-t ${
        darkMode ? 'border-white/[0.07]' : 'border-slate-900/[0.07]'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <MotionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
              Engineering{' '}
              <span
                className={`font-serif-editorial italic font-normal ${
                  darkMode ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                }`}
              >
                Writing
              </span>
            </h2>
            <p className={`text-sm sm:text-[15px] leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Field notes on QLoRA fine-tuning, Corrective RAG pipelines, LangGraph orchestration, and production engineering trade-offs.
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search essays..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="input-search-blog"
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
                aria-label="Clear essay search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </MotionReveal>

        {/* Animated Segmented Category Filter */}
        <MotionReveal delay={0.05} className="mb-12">
          <div className="glass-panel inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto scrollbar-none max-w-full">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  id={`btn-blog-cat-${cat.toLowerCase().replace(/[^a-z0-9]/g, '')}`}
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
                      layoutId="blog-category-active"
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
        </MotionReveal>

        {/* Articles Body */}
        {filteredPosts.length === 0 ? (
          <div className="glass-panel py-14 px-6 rounded-2xl text-center space-y-2.5">
            <p className="font-serif-editorial text-xl">No matching articles</p>
            <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Clear your search or category filter to view all notes.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className={`mt-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-cta ${
                darkMode ? 'bg-zinc-100 text-[#07080B]' : 'bg-[#0F1117] text-white'
              }`}
            >
              Show all articles
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Lead Featured Essay Glass Spread */}
            {leadPost && (
              <MotionReveal>
                <article
                  id={`blog-card-${leadPost.id}`}
                  onClick={() => onSelectPost(leadPost)}
                  className="group cursor-pointer glass-panel-elevated glass-panel-hover rounded-2xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
                >
                  <div className="lg:col-span-6 aspect-16/10 lg:aspect-auto rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-900">
                    <MediaFrame
                      src={leadPost.coverImage}
                      alt={leadPost.title}
                      darkMode={darkMode}
                      fallbackVariant="oppora-finetuning"
                      className="w-full h-full"
                    />
                  </div>

                  <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-1 sm:py-2">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        <span className={darkMode ? 'text-[#60A5FA]' : 'text-[#2563EB]'}>
                          Featured Essay
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{leadPost.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{leadPost.publishDate}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{leadPost.readTime}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <h3
                          className={`font-serif-editorial text-2xl sm:text-[28px] font-normal tracking-tight leading-snug transition-colors ${
                            darkMode
                              ? 'group-hover:text-[#93C5FD]'
                              : 'group-hover:text-[#2563EB]'
                          }`}
                        >
                          {leadPost.title}
                        </h3>
                        <ArrowUpRight className="w-5 h-5 text-slate-400 dark:text-zinc-500 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
                      </div>

                      <p
                        className={`text-sm sm:text-[15px] leading-[1.7] ${
                          darkMode ? 'text-zinc-400' : 'text-slate-600'
                        }`}
                      >
                        {leadPost.excerpt}
                      </p>
                    </div>

                    <div
                      className={`pt-5 border-t flex items-center justify-between gap-4 text-xs font-mono ${
                        darkMode
                          ? 'border-white/[0.08] text-zinc-400'
                          : 'border-slate-900/[0.08] text-slate-500'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {leadPost.tags.slice(0, 4).map((tag, idx) => (
                          <React.Fragment key={tag}>
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <span>{tag}</span>
                          </React.Fragment>
                        ))}
                      </div>

                      <span
                        className={`shrink-0 font-sans font-semibold underline underline-offset-4 ${
                          darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
                        }`}
                      >
                        Read essay
                      </span>
                    </div>
                  </div>
                </article>
              </MotionReveal>
            )}

            {/* Secondary Essays Glass Grid */}
            {secondaryPosts.length > 0 && (
              <StaggerGroup
                staggerDelay={0.07}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {secondaryPosts.map((post) => (
                  <StaggerItem key={post.id} className="h-full">
                    <article
                      id={`blog-card-${post.id}`}
                      onClick={() => onSelectPost(post)}
                      className="group cursor-pointer h-full glass-panel glass-panel-hover rounded-2xl p-4 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-4">
                        <div className="aspect-16/10 rounded-xl overflow-hidden bg-slate-200 dark:bg-zinc-900">
                          <MediaFrame
                            src={post.coverImage}
                            alt={post.title}
                            darkMode={darkMode}
                            className="w-full h-full"
                          />
                        </div>

                        <div className="space-y-2 px-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-zinc-400">
                            <span>{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{post.readTime}</span>
                          </div>

                          <h3
                            className={`font-serif-editorial text-xl font-normal tracking-tight leading-snug transition-colors ${
                              darkMode
                                ? 'group-hover:text-[#93C5FD]'
                                : 'group-hover:text-[#2563EB]'
                            }`}
                          >
                            {post.title}
                          </h3>

                          <p
                            className={`text-sm line-clamp-2 leading-relaxed ${
                              darkMode ? 'text-zinc-400' : 'text-slate-600'
                            }`}
                          >
                            {post.excerpt}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`mx-1 pt-3.5 border-t flex items-center justify-between text-xs font-mono text-slate-500 dark:text-zinc-400 ${
                          darkMode ? 'border-white/[0.08]' : 'border-slate-900/[0.08]'
                        }`}
                      >
                        <span className="tabular-nums">{post.publishDate}</span>
                        <span className="inline-flex items-center gap-1 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                          <span>Read</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
