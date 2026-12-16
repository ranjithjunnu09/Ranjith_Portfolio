import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BlogPost } from '../types';
import { FourPointStar } from './EditorialAsterisk';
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
            <div className="inline-flex items-center gap-2 font-sans font-semibold text-[11px] uppercase tracking-[0.14em] text-[#D95D39]">
              <FourPointStar className="w-3 h-3 text-[#D95D39] shrink-0" />
              <span>06 • ENGINEERING BLOGS</span>
            </div>
            <h2 className="text-[#111111]">
              <span className="font-poster font-extrabold uppercase text-[clamp(3rem,4.5vw,4.2rem)] leading-[0.92] tracking-[-0.02em]">
                ENGINEERING{' '}
              </span>
              <span className="font-cursive font-bold text-[#D95D39] text-[clamp(3.4rem,5vw,4.6rem)] leading-[0.85] -rotate-[1.5deg] inline-block">
                blogs.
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
