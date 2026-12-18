import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Heart, Share2, X } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BlogPost, Comment } from '../types';
import { MediaFrame } from './MediaFrame';
import { EASE_EDITORIAL } from './MotionReveal';

interface BlogReaderModalProps {
  post: BlogPost | null;
  posts?: BlogPost[];
  darkMode?: boolean;
  onSelectPost?: (post: BlogPost) => void;
  onClose: () => void;
  onLikePost: (postId: string) => void;
}

export const BlogReaderModal: React.FC<BlogReaderModalProps> = ({
  post,
  posts = [],
  darkMode = false,
  onSelectPost,
  onClose,
  onLikePost,
}) => {
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [hasLiked, setHasLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post?.likes || 0);
  const [copiedLink, setCopiedLink] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentText, setNewCommentText] = useState('');

  const { currentIndex, canStep, prevPost, nextPost } = useMemo(() => {
    if (!post || posts.length <= 1 || !onSelectPost) {
      return { currentIndex: -1, canStep: false, prevPost: null, nextPost: null };
    }
    const idx = posts.findIndex((p) => p.id === post.id);
    if (idx === -1) {
      return { currentIndex: -1, canStep: false, prevPost: null, nextPost: null };
    }
    const prev = posts[(idx - 1 + posts.length) % posts.length];
    const next = posts[(idx + 1) % posts.length];
    return { currentIndex: idx, canStep: true, prevPost: prev, nextPost: next };
  }, [post, posts, onSelectPost]);

  const stepPost = (delta: -1 | 1) => {
    if (!canStep || !onSelectPost || posts.length <= 1) return;
    const nextIndex = (currentIndex + delta + posts.length) % posts.length;
    onSelectPost(posts[nextIndex]);
  };

  useEffect(() => {
    if (!post) return;
    setHasLiked(false);
    setLikesCount(post.likes);
    setComments([]);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && canStep) {
        stepPost(1);
      } else if (e.key === 'ArrowLeft' && canStep) {
        stepPost(-1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [post, canStep, currentIndex, posts, onClose]);

  const handleLike = () => {
    if (post && !hasLiked) {
      setHasLiked(true);
      setLikesCount((prev) => prev + 1);
      onLikePost(post.id);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !newCommentText.trim()) return;

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      postId: post.id,
      authorName: newCommentName.trim() || 'Reader',
      content: newCommentText.trim(),
      timestamp: 'Just now',
    };

    setComments([newComment, ...comments]);
    setNewCommentText('');
    setNewCommentName('');
  };

  return (
    <AnimatePresence>
      {post && (
        <motion.div
          id="blog-reader-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#0D0D0D]/72 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            id="blog-reader-content"
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="glass-modal relative w-full max-w-3xl rounded-2xl overflow-hidden my-8 text-[#111111] border border-[#111111]/12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="px-6 py-4 border-b border-[#111111]/10 bg-[#F7F3EB]/94 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs font-mono text-[#111111]/60">
                {canStep && (
                  <>
                    <span className="font-bold text-[#111111] tabular-nums">
                      {String(currentIndex + 1).padStart(2, '0')} /{' '}
                      {String(posts.length).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="font-semibold text-[#D95D39]">{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {canStep && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepPost(-1)}
                      id="btn-prev-article"
                      aria-label="Previous essay"
                      title="Previous essay"
                      className="p-2 rounded-lg border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/75 hover:border-[#111111] hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPost(1)}
                      id="btn-next-article"
                      aria-label="Next essay"
                      title="Next essay"
                      className="p-2 rounded-lg border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/75 hover:border-[#111111] hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleLike}
                  id="btn-like-article"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                    hasLiked
                      ? 'bg-[#D95D39]/12 text-[#D95D39] border-[#D95D39]/40'
                      : 'bg-[#FFFDF9] border-[#111111]/14 text-[#111111]/75 hover:border-[#D95D39]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-current' : ''}`} />
                  <span>{likesCount}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  id="btn-share-article"
                  className="p-2 rounded-lg border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/70 hover:border-[#D95D39] hover:text-[#D95D39] transition-colors cursor-pointer"
                  title="Copy article link"
                  aria-label="Copy article link"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-[#D95D39]" /> : <Share2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  id="btn-close-blog-reader"
                  aria-label="Close article"
                  className="p-2 rounded-lg border border-[#111111]/14 bg-[#FFFDF9] text-[#111111]/65 hover:text-[#111111] hover:border-[#111111]/30 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Article Body */}
            <div
              ref={scrollBodyRef}
              className="p-6 sm:p-10 max-h-[78vh] overflow-y-auto space-y-8 bg-[#FFFDF9]/96"
            >
              <div className="space-y-4">
                <h1 className="font-serif-editorial text-3xl sm:text-4xl font-normal tracking-tight leading-[1.12] text-[#111111]">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#111111]/10 py-3.5 text-xs text-[#111111]/60">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="w-8 h-8 rounded-full object-cover object-top bg-[#C6D0CC]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="font-semibold text-[#111111]">{post.author.name}</p>
                      <p className="text-[11px]">{post.author.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span>{post.publishDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </div>

              {/* Cover Media */}
              <div className="aspect-16/9 rounded-xl overflow-hidden border border-[#111111]/12 bg-[#141414]">
                <MediaFrame
                  src={post.coverImage}
                  alt={post.title}
                  darkMode={darkMode}
                  fallbackVariant="oppora-finetuning"
                  interactiveZoom={false}
                  className="w-full h-full"
                />
              </div>

              {/* Markdown Body */}
              <div className="max-w-none leading-relaxed text-[#111111]/84">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ ...props }) => (
                      <h1
                        className="font-display text-2xl sm:text-3xl font-bold mt-8 mb-4 tracking-tight text-[#111111]"
                        {...props}
                      />
                    ),
                    h2: ({ ...props }) => (
                      <h2
                        className="font-display text-xl sm:text-2xl font-bold mt-8 mb-3 tracking-tight border-b pb-2 border-[#111111]/10 text-[#111111]"
                        {...props}
                      />
                    ),
                    h3: ({ ...props }) => (
                      <h3
                        className="font-display text-base sm:text-lg font-semibold mt-6 mb-2 text-[#111111]"
                        {...props}
                      />
                    ),
                    p: ({ ...props }) => (
                      <p className="mb-4 text-sm sm:text-[15px] leading-[1.78]" {...props} />
                    ),
                    ul: ({ ...props }) => (
                      <ul
                        className="list-disc list-inside space-y-1.5 mb-4 pl-2 text-sm sm:text-[15px]"
                        {...props}
                      />
                    ),
                    ol: ({ ...props }) => (
                      <ol
                        className="list-decimal list-inside space-y-1.5 mb-4 pl-2 text-sm sm:text-[15px]"
                        {...props}
                      />
                    ),
                    blockquote: ({ ...props }) => (
                      <blockquote
                        className="border-l-2 border-[#D95D39] bg-[#F7F3EB] px-5 py-4 my-6 italic rounded-r-lg text-[#111111]/80"
                        {...props}
                      />
                    ),
                    table: ({ ...props }) => (
                      <div className="overflow-x-auto my-6 border border-[#111111]/12 rounded-xl">
                        <table
                          className="w-full text-left text-xs sm:text-sm border-collapse tabular-nums"
                          {...props}
                        />
                      </div>
                    ),
                    th: ({ ...props }) => (
                      <th
                        className="p-3 bg-[#F7F3EB] font-semibold border-b border-[#111111]/10 text-[#111111]"
                        {...props}
                      />
                    ),
                    td: ({ ...props }) => (
                      <td className="p-3 border-b border-[#111111]/8" {...props} />
                    ),
                    code: ({ className, children, ...props }: any) => {
                      const isBlock =
                        className ||
                        (typeof children === 'string' && children.includes('\n'));
                      if (!isBlock) {
                        return (
                          <code
                            className="px-1.5 py-0.5 rounded font-mono text-xs bg-[#F7F3EB] border border-[#111111]/10 text-[#111111]"
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      }
                      return (
                        <div className="my-5 rounded-xl overflow-hidden border border-[#111111]/15">
                          <pre
                            className="p-4 sm:p-5 text-xs sm:text-sm font-mono overflow-x-auto bg-[#0D0D0D] text-[#F7F3EB] leading-relaxed"
                            {...props}
                          >
                            <code>{children}</code>
                          </pre>
                        </div>
                      );
                    },
                    a: ({ ...props }) => (
                      <a
                        className="text-[#D95D39] font-medium underline underline-offset-4 hover:text-[#111111] transition-colors"
                        target="_blank"
                        rel="noreferrer"
                        {...props}
                      />
                    ),
                    hr: () => <hr className="my-8 border-[#111111]/10" />,
                  }}
                >
                  {post.content}
                </Markdown>
              </div>

              {/* Tags */}
              <div className="pt-6 border-t border-[#111111]/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#111111]/55">
                {post.tags.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    {idx > 0 && <span aria-hidden="true" className="text-[#D95D39]">·</span>}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>

              {/* Previous / Next Essay Switcher */}
              {canStep && prevPost && nextPost && (
                <div className="pt-6 border-t border-[#111111]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => stepPost(-1)}
                    className="group text-left p-4 rounded-xl border border-[#111111]/10 bg-[#F7F3EB]/65 hover:border-[#D95D39]/50 hover:bg-[#F7F3EB] transition-colors cursor-pointer space-y-1"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#111111]/55 group-hover:text-[#D95D39] transition-colors">
                      <ArrowLeft className="w-3 h-3" />
                      <span>Previous essay</span>
                    </span>
                    <p className="font-serif-editorial text-base text-[#111111] line-clamp-1">
                      {prevPost.title}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => stepPost(1)}
                    className="group text-left sm:text-right p-4 rounded-xl border border-[#111111]/10 bg-[#F7F3EB]/65 hover:border-[#D95D39]/50 hover:bg-[#F7F3EB] transition-colors cursor-pointer space-y-1"
                  >
                    <span className="inline-flex items-center sm:justify-end gap-1.5 font-mono text-[11px] text-[#111111]/55 group-hover:text-[#D95D39] transition-colors w-full">
                      <span>Next essay</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                    <p className="font-serif-editorial text-base text-[#111111] line-clamp-1">
                      {nextPost.title}
                    </p>
                  </button>
                </div>
              )}

              {/* Reader Notes */}
              <div className="pt-8 border-t border-[#111111]/10 space-y-6">
                <h3 className="font-display text-xl font-bold tabular-nums text-[#111111]">
                  Reader Notes ({comments.length})
                </h3>

                <form onSubmit={handleAddComment} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Your name (optional)"
                      value={newCommentName}
                      onChange={(e) => setNewCommentName(e.target.value)}
                      id="input-comment-name"
                      className="px-3.5 py-2.5 rounded-xl text-sm border border-[#111111]/14 bg-[#F7F3EB]/70 text-[#111111] placeholder-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#D95D39]/25 focus:border-[#D95D39]"
                    />
                  </div>
                  <textarea
                    placeholder="Add a technical note or question..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    id="textarea-comment-content"
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-[#111111]/14 bg-[#F7F3EB]/70 text-[#111111] placeholder-[#111111]/40 focus:outline-none focus:ring-2 focus:ring-[#D95D39]/25 focus:border-[#D95D39]"
                  />
                  <button
                    type="submit"
                    id="btn-submit-comment"
                    className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.1em] bg-[#111111] hover:bg-[#D95D39] text-[#F7F3EB] transition-colors"
                  >
                    Post Note
                  </button>
                </form>

                {comments.length === 0 ? (
                  <p className="text-xs font-mono text-[#111111]/50 pt-1">
                    No notes yet. Share a technical question or takeaway above.
                  </p>
                ) : (
                  <div className="divide-y divide-[#111111]/10 pt-2">
                    {comments.map((comm) => (
                      <div key={comm.id} className="py-4 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#111111]">{comm.authorName}</span>
                          <span className="font-mono text-[#111111]/50">{comm.timestamp}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#111111]/78">
                          {comm.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
