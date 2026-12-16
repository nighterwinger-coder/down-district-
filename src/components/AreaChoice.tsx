import React from 'react';
import { ArrowRight, Compass, Skull } from 'lucide-react';
import {
  AreaDefinition,
  AreaTheme,
  getTierForVisitStep,
  TOTAL_AREAS_PER_RUN,
} from '../game/areas';
import { ELEMENT_META } from '../game/data';
import { ElementIcon, EnemyIllustration } from './CardArt';

interface AreaChoiceProps {
  areaOptions: AreaDefinition[];
  visitStep: number;
  onSelectArea: (areaNumber: number) => void;
}

const AreaMiniPreview: React.FC<{ theme: AreaTheme }> = ({ theme }) => {
  if (theme === 'CANAL_DOCKS') {
    return (
      <svg
        viewBox="0 0 360 150"
        className="h-full w-full object-cover"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="previewCanalSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f2b47" />
            <stop offset="55%" stopColor="#5d4259" />
            <stop offset="100%" stopColor="#c78358" />
          </linearGradient>
          <linearGradient id="previewCanalWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b5a69" />
            <stop offset="100%" stopColor="#162936" />
          </linearGradient>
        </defs>
        <rect width="360" height="104" fill="url(#previewCanalSky)" />
        {/* Moon */}
        <circle cx="286" cy="30" r="14" fill="#f5dfb3" />
        <circle cx="292" cy="26" r="12" fill="#2c304a" />
        {/* Crane silhouette */}
        <g stroke="#212836" strokeWidth="2.5" fill="none">
          <path d="M84 94 L92 32 L106 32 L114 94" />
          <path d="M52 34 L154 16 L155 21 L54 40 Z" fill="#283142" />
          <line x1="146" y1="22" x2="146" y2="62" strokeDasharray="3 2" strokeWidth="1.5" />
          <rect x="136" y="62" width="20" height="11" fill="#8f4a37" stroke="#1d1412" strokeWidth="1.2" />
        </g>
        {/* Warehouses */}
        <rect x="12" y="64" width="66" height="38" fill="#6f4638" />
        <rect x="86" y="70" width="76" height="32" fill="#4b5a55" />
        <rect x="174" y="60" width="84" height="42" fill="#5b4340" />
        <rect x="268" y="54" width="82" height="48" fill="#38495c" />
        <rect x="26" y="76" width="12" height="10" fill="#f5c46b" opacity="0.85" />
        <rect x="194" y="72" width="14" height="11" fill="#f5c46b" opacity="0.85" />
        <rect x="290" y="68" width="14" height="12" fill="#f5c46b" opacity="0.8" />
        {/* Water */}
        <rect y="102" width="360" height="32" fill="url(#previewCanalWater)" />
        <path d="M0 112 Q90 108 180 112 T360 112 L360 134 L0 134 Z" fill="#2a4a59" opacity="0.7" />
        <rect x="194" y="108" width="14" height="3" rx="1.5" fill="#f2bd63" opacity="0.45" />
        <rect x="288" y="114" width="18" height="3" rx="1.5" fill="#f2bd63" opacity="0.4" />
        {/* Wooden pier edge */}
        <rect y="132" width="360" height="18" fill="#5e4635" />
        <rect y="132" width="360" height="4" fill="#7c5d45" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 150"
      className="h-full w-full object-cover"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="previewGardenSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3e6b6b" />
          <stop offset="58%" stopColor="#8ca67c" />
          <stop offset="100%" stopColor="#df9d66" />
        </linearGradient>
        <linearGradient id="previewGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8efe2" />
          <stop offset="100%" stopColor="#f0ca86" />
        </linearGradient>
      </defs>
      <rect width="360" height="132" fill="url(#previewGardenSky)" />
      {/* Warm sun */}
      <circle cx="76" cy="36" r="20" fill="#f7dc96" opacity="0.88" />
      {/* Pergolas */}
      <rect x="10" y="64" width="76" height="8" fill="#8c5b37" />
      <rect x="18" y="72" width="8" height="58" fill="#70472a" />
      <rect x="70" y="72" width="8" height="58" fill="#70472a" />
      <rect x="274" y="64" width="76" height="8" fill="#8c5b37" />
      <rect x="282" y="72" width="8" height="58" fill="#70472a" />
      <rect x="334" y="72" width="8" height="58" fill="#70472a" />
      {/* Central glasshouse */}
      <rect x="104" y="68" width="152" height="46" fill="url(#previewGlass)" stroke="#384f40" strokeWidth="2.5" />
      <polygon points="96,68 180,30 264,68" fill="url(#previewGlass)" stroke="#384f40" strokeWidth="2.5" />
      <line x1="180" y1="24" x2="180" y2="114" stroke="#384f40" strokeWidth="2" />
      <line x1="138" y1="68" x2="138" y2="114" stroke="#384f40" strokeWidth="1.5" />
      <line x1="222" y1="68" x2="222" y2="114" stroke="#384f40" strokeWidth="1.5" />
      <path d="M166 116 L166 90 A14 14 0 0 1 194 90 L194 116 Z" fill="#e8ba62" stroke="#2f4536" strokeWidth="2" />
      {/* String lights */}
      <path d="M76 74 Q92 92 108 78" fill="none" stroke="#2c241c" strokeWidth="1.4" />
      <path d="M252 78 Q268 92 284 74" fill="none" stroke="#2c241c" strokeWidth="1.4" />
      <circle cx="92" cy="85" r="3" fill="#fff1bd" />
      <circle cx="268" cy="85" r="3" fill="#fff1bd" />
      {/* Terracotta planters & shrubs */}
      <path d="M22 108 Q36 86 52 100 Q64 88 78 108 Z" fill="#4f7d42" />
      <rect x="18" y="106" width="62" height="24" fill="#ad5a3b" stroke="#3b1d12" strokeWidth="1.5" />
      <path d="M282 108 Q296 86 312 100 Q324 88 338 108 Z" fill="#4f7d42" />
      <rect x="280" y="106" width="62" height="24" fill="#ad5a3b" stroke="#3b1d12" strokeWidth="1.5" />
      {/* Rooftop stone & cedar deck */}
      <rect y="114" width="360" height="18" fill="#c7bc9f" />
      <rect y="132" width="360" height="18" fill="#7c5b3e" />
      <rect y="132" width="360" height="4" fill="#9c7552" />
    </svg>
  );
};

export const AreaChoice: React.FC<AreaChoiceProps> = ({
  areaOptions,
  visitStep,
  onSelectArea,
}) => {
  const tier = getTierForVisitStep(visitStep);

  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center overflow-y-auto px-3 pt-12 pb-6 sm:px-8 sm:py-6">
      <div className="my-auto flex w-full max-w-[920px] flex-col items-center gap-4 sm:gap-5">
        {/* Header Plaque */}
        <div className="paper-shadow-md flex flex-col items-center rounded-[4px] border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-5 sm:px-7 py-2.5 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#8c3d19] font-mono">
            <Compass className="h-4 w-4" />
            <span>
              Area {visitStep} of {TOTAL_AREAS_PER_RUN}
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-[#2a1f18]">
            Choose Your Next Area
          </h1>
          <p className="mt-1 text-xs font-bold text-[#594638] font-mono tabular-nums">
            Scaling: HP ×{tier.hpMultiplier.toFixed(1)} · DMG ×{tier.damageMultiplier} · Gold ×{tier.goldMultiplier.toFixed(1)}
          </p>
        </div>

        {/* Area Option Cards */}
        <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {areaOptions.map((area) => {
            const weakMeta = ELEMENT_META[area.bossWeakness];
            const accentBg =
              area.theme === 'CANAL_DOCKS' ? '#dfe7e6' : '#e9f0df';
            const borderAccent =
              area.theme === 'CANAL_DOCKS' ? '#2f5b69' : '#4b6e40';

            return (
              <div
                key={area.id}
                className="paper-grain paper-shadow-lg flex flex-col overflow-hidden rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4]"
              >
                {/* Diorama Mini Preview */}
                <div className="relative h-36 sm:h-44 w-full border-b-[3px] border-[#2a1f18] overflow-hidden">
                  <AreaMiniPreview theme={area.theme} />
                  <div
                    className="paper-shadow-sm absolute left-3 top-3 border-2 border-[#2a1f18] px-2.5 py-0.5 font-display text-sm font-extrabold text-[#2a1f18]"
                    style={{ backgroundColor: accentBg }}
                  >
                    {area.name}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-[#4a3a2d] leading-snug">
                      {area.tagline}
                    </p>

                    {/* Boss Preview Strip */}
                    <div
                      className="mt-3 flex items-center gap-3 rounded-[4px] border-2 border-[#2a1f18] p-2.5"
                      style={{ backgroundColor: accentBg }}
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-0.5">
                        <EnemyIllustration
                          artId={area.bossArtId}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6e241b]">
                          <Skull className="h-3.5 w-3.5" />
                          <span>Area Boss</span>
                        </div>
                        <div className="font-display text-base font-extrabold leading-tight text-[#2a1f18] truncate">
                          {area.bossName}
                        </div>
                        <div
                          className="mt-1 inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-extrabold"
                          style={{
                            color: weakMeta.color,
                            backgroundColor: weakMeta.bg,
                            borderColor: weakMeta.border,
                          }}
                        >
                          <ElementIcon
                            element={area.bossWeakness}
                            className="h-3 w-3"
                          />
                          <span>Weak: {weakMeta.label}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectArea(area.number)}
                    className="cutout-btn flex min-h-[46px] w-full items-center justify-center gap-2 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-4 py-2.5 font-display text-base font-extrabold text-[#2a1f18] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
                    style={{ boxShadow: `0 4px 0 ${borderAccent}` }}
                  >
                    <span>Enter {area.name}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2.8} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
