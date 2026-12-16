import React, { useState } from 'react';

export type StudioArtVariant =
  | 'readfusion'
  | 'analyst'
  | 'langgraph'
  | 'market'
  | 'audio'
  | 'multimodal'
  | 'oppora-finetuning'
  | 'medical-phi'
  | 'rag-pipeline'
  | 'saas-flow';

interface MediaFrameProps {
  src?: string;
  alt: string;
  darkMode: boolean;
  className?: string;
  imgClassName?: string;
  fallbackVariant?: StudioArtVariant;
  interactiveZoom?: boolean;
}

const STUDIO_PREFIX = 'studio:';

function parseStudioVariant(src?: string, fallback?: StudioArtVariant): StudioArtVariant | null {
  if (src && src.startsWith(STUDIO_PREFIX)) {
    return src.slice(STUDIO_PREFIX.length) as StudioArtVariant;
  }
  if (!src || src.trim() === '') {
    return fallback || 'rag-pipeline';
  }
  return null;
}

const VARIANT_LABELS: Record<StudioArtVariant, { code: string; caption: string }> = {
  readfusion: { code: 'FIG. 01', caption: 'Multimodal Document Retrieval' },
  analyst: { code: 'FIG. 02', caption: 'Autonomous Analysis Pipeline' },
  langgraph: { code: 'FIG. 03', caption: 'Stateful Graph Orchestration' },
  market: { code: 'FIG. 04', caption: 'Multi-Agent Market Synthesis' },
  audio: { code: 'FIG. 05', caption: 'Acoustic Signal Processing' },
  multimodal: { code: 'FIG. 06', caption: 'Multimodal Inference Studio' },
  'oppora-finetuning': { code: 'FIG. 07', caption: 'LoRA Weight Adaptation' },
  'medical-phi': { code: 'FIG. 08', caption: 'Clinical De-identification' },
  'rag-pipeline': { code: 'FIG. 09', caption: 'Semantic Vector Pipeline' },
  'saas-flow': { code: 'FIG. 10', caption: 'Workflow Architecture' },
};

/**
 * Understated Swiss-editorial architectural plate used only when no editorial
 * photograph is assigned or if an image fails to load. Zero neon glow.
 */
const EditorialPlate: React.FC<{
  variant: StudioArtVariant;
  darkMode: boolean;
  title: string;
}> = ({ variant, darkMode, title }) => {
  const bg = darkMode ? '#14161A' : '#F4F4F5';
  const line = darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 17, 19, 0.08)';
  const stroke = darkMode ? 'rgba(255, 255, 255, 0.24)' : 'rgba(17, 17, 19, 0.24)';
  const accent = darkMode ? '#60A5FA' : '#1D4ED8';
  const meta = VARIANT_LABELS[variant] || VARIANT_LABELS['rag-pipeline'];

  return (
    <div
      role="img"
      aria-label={title}
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between p-5 ${
        darkMode ? 'bg-[#14161A] text-zinc-400' : 'bg-[#F4F4F5] text-zinc-600'
      }`}
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <rect width="400" height="260" fill={bg} />
        {/* Fine architectural rules */}
        <line x1="0" y1="65" x2="400" y2="65" stroke={line} strokeWidth="1" />
        <line x1="0" y1="130" x2="400" y2="130" stroke={line} strokeWidth="1" />
        <line x1="0" y1="195" x2="400" y2="195" stroke={line} strokeWidth="1" />
        <line x1="100" y1="0" x2="100" y2="260" stroke={line} strokeWidth="1" />
        <line x1="200" y1="0" x2="200" y2="260" stroke={line} strokeWidth="1" />
        <line x1="300" y1="0" x2="300" y2="260" stroke={line} strokeWidth="1" />

        {/* Restrained schematic figure */}
        <g stroke={stroke} strokeWidth="1" fill="none">
          <rect x="130" y="75" width="140" height="110" />
          <line x1="130" y1="130" x2="270" y2="130" />
          <circle cx="200" cy="130" r="32" />
          <circle cx="200" cy="130" r="3" fill={accent} stroke="none" />
        </g>
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono tracking-tight">
        <span>{meta.code}</span>
        <span className={darkMode ? 'text-zinc-500' : 'text-zinc-400'}>Archive</span>
      </div>

      <div className="relative z-10">
        <p className={`text-xs font-mono ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
          {meta.caption}
        </p>
      </div>
    </div>
  );
};

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  darkMode,
  className = '',
  imgClassName = '',
  fallbackVariant = 'rag-pipeline',
  interactiveZoom = true,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const studioVariant = parseStudioVariant(src, fallbackVariant);

  if (studioVariant || failed || !src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <EditorialPlate
          variant={studioVariant || fallbackVariant}
          darkMode={darkMode}
          title={alt}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${
        darkMode ? 'bg-[#14161A]' : 'bg-[#F4F4F5]'
      } ${className}`}
    >
      {!loaded && (
        <div className="absolute inset-0">
          <EditorialPlate
            variant={fallbackVariant}
            darkMode={darkMode}
            title={alt}
          />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${interactiveZoom ? 'group-hover:scale-[1.025]' : ''} ${imgClassName}`}
      />
    </div>
  );
};
