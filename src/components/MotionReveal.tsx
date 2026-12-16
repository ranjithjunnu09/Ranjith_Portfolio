import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';

export const EASE_EDITORIAL: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  id?: string;
}

/**
 * Compositor-only (transform + opacity) viewport reveal primitive.
 * Respects global <MotionConfig reducedMotion="user">.
 */
export const MotionReveal: React.FC<MotionRevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 18,
  id,
}) => {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className = '',
  staggerDelay = 0.06,
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.48,
            ease: EASE_EDITORIAL,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollParallaxProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Scroll-scrubbed compositor-only vertical parallax wrapper.
 * Gently shifts content by [-offset, +offset] px across its scroll lifecycle.
 */
export const ScrollParallax: React.FC<ScrollParallaxProps> = ({
  children,
  className = '',
  offset = 24,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.4,
  });

  const y = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [offset, -offset]
  );

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};

interface ParallaxMediaProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

/**
 * Scroll-scrubbed media container that pans slightly inside an overflow-hidden frame
 * for tactile editorial depth without altering layout geometry.
 */
export const ParallaxMedia: React.FC<ParallaxMediaProps> = ({
  children,
  className = '',
  intensity = 22,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-intensity, intensity]
  );

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale: prefersReducedMotion ? 1 : 1.09 }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Razor-thin 1.5px scroll reading hairline embedded cleanly along the bottom of the glass header.
 */
export const ScrollProgressHairline: React.FC<{ darkMode: boolean }> = ({ darkMode }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`absolute bottom-0 left-0 right-0 h-[1.5px] pointer-events-none ${
        darkMode
          ? 'bg-gradient-to-r from-[#60A5FA]/40 via-[#60A5FA] to-[#93C5FD]'
          : 'bg-gradient-to-r from-[#2563EB]/30 via-[#2563EB] to-[#1D4ED8]'
      }`}
    />
  );
};

const RIBBON_ITEMS = [
  { text: 'Selected Systems', serif: true },
  { text: 'Production RAG Pipelines', serif: false },
  { text: 'QLoRA Fine-Tuning', serif: true },
  { text: 'Multi-Agent Orchestration', serif: false },
  { text: 'Model Context Protocol', serif: true },
  { text: 'FastAPI & Qdrant Architecture', serif: false },
];

/**
 * Subtle frosted-glass editorial ribbon divider pairing Fraunces italic and Plus Jakarta Sans,
 * enhanced with scroll-scrubbed horizontal drift for physical scroll coupling.
 */
export const EditorialRibbon: React.FC<{ darkMode: boolean }> = ({ darkMode }) => {
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ribbonRef,
    offset: ['start end', 'end start'],
  });
  const scrollShiftX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [28, -48]
  );

  const repeated = [...RIBBON_ITEMS, ...RIBBON_ITEMS, ...RIBBON_ITEMS, ...RIBBON_ITEMS];

  return (
    <div
      ref={ribbonRef}
      aria-hidden="true"
      className={`editorial-ribbon relative overflow-hidden border-y py-4 select-none ${
        darkMode
          ? 'bg-[#0E1016]/75 border-white/[0.07] text-zinc-400'
          : 'bg-white/75 border-slate-900/[0.07] text-slate-600'
      }`}
    >
      <motion.div style={{ x: scrollShiftX }} className="will-change-transform">
        <div className="editorial-ribbon-track items-center">
          {repeated.map((item, idx) => (
            <div key={idx} className="flex items-center shrink-0">
              <span
                className={`px-6 text-sm sm:text-[15px] tracking-tight whitespace-nowrap ${
                  item.serif
                    ? 'font-serif-editorial italic text-base sm:text-[17px] text-[#0F1117] dark:text-zinc-200'
                    : 'font-sans font-medium'
                }`}
              >
                {item.text}
              </span>
              <span
                className={`text-xs ${
                  darkMode ? 'text-[#60A5FA]/60' : 'text-[#2563EB]/60'
                }`}
              >
                ·
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
