import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BlogPost } from '../types';
import { MotionReveal } from './MotionReveal';

interface EditorialInsightsSectionProps {
  blogPosts: BlogPost[];
  onSelectBlogPost: (post: BlogPost) => void;
}

export const EditorialInsightsSection: React.FC<EditorialInsightsSectionProps> = ({
  blogPosts,
  onSelectBlogPost,
}) => {
  const featuredPosts = blogPosts.slice(0, 3);

  return (
    <section
      id="blogs"
      className="py-20 md:py-28 border-t border-[#111111]/10 max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10"
    >
      {/* Engineering Writing / Blogs */}
      <div className="space-y-8">
        <MotionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-baseline gap-2.5 font-sans text-xs font-semibold tracking-[0.04em] text-[#D95D39]">
              <span className="font-mono text-[11px] font-medium text-[#111111]/40 tabular-nums">
                05
              </span>
              <span>Engineering Blogs</span>
            </div>
            <h2 className="font-sans font-bold text-[clamp(2.25rem,3.6vw,3.1rem)] leading-[1.06] tracking-[-0.025em] text-[#111111]">
              Engineering{' '}
              <span className="font-serif-editorial italic font-normal text-[#D95D39]">
                Notes &amp; Blogs
              </span>
            </h2>
          </div>
          <span className="text-xs font-mono text-[#111111]/55 tabular-nums">
            {featuredPosts.length} published essays
          </span>
        </MotionReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPosts.map((post, idx) => (
            <MotionReveal key={post.id} delay={idx * 0.06} className="h-full">
              <article
                onClick={() => onSelectBlogPost(post)}
                className="group cursor-pointer h-full editorial-card rounded-2xl p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#111111]/55 tabular-nums">
                    <span className="text-[#D95D39] font-medium">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="font-serif-editorial text-xl font-normal leading-snug text-[#111111] group-hover:text-[#D95D39] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[#111111]/70 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#111111]/10 flex items-center justify-between text-xs font-semibold text-[#111111]">
                  <span>Read full essay</span>
                  <ArrowUpRight className="w-4 h-4 text-[#D95D39] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
