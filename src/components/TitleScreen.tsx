import React from 'react';
import { BookOpen, Play, RotateCcw } from 'lucide-react';
import { getArea, TOTAL_AREAS_PER_RUN } from '../game/areas';
import { HEROES } from '../game/data';
import { SavedRun } from '../game/types';
import { EnemyIllustration, HeroPortrait } from './CardArt';

interface TitleScreenProps {
  onStart: () => void;
  onContinueRun: () => void;
  onOpenCompendium: () => void;
  savedRun: SavedRun | null;
  bestWins: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onContinueRun,
  onOpenCompendium,
  savedRun,
  bestWins,
}) => {
  const savedHero = savedRun
    ? HEROES.find((h) => h.id === savedRun.selectedHeroId)
    : null;
  const savedArea = savedRun ? getArea(savedRun.areaNumber) : null;
  const savedStep =
    savedRun?.visitOrder && savedRun.visitOrder.length > 0
      ? savedRun.visitOrder.length
      : savedArea?.number ?? 1;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between gap-4 overflow-y-auto px-4 pt-12 pb-5 sm:px-6 sm:py-10">
      {/* Peeking live diorama cards flanking the street */}
      <div className="pointer-events-none hidden md:block absolute left-[11%] bottom-[13%] z-0">
        <div className="animate-float-hero card-paper-hero paper-shadow-lg w-[158px] aspect-[3/4] rounded-[6px] border-[3px] border-[#2a1f18] p-2 -rotate-6 opacity-95">
          <div className="h-full w-full overflow-hidden rounded-[3px] border-[1.5px] border-[#597d94] bg-[#f4ebd3]">
            <HeroPortrait heroId={savedHero?.id ?? 'mina'} fit="contain" />
          </div>
        </div>
      </div>

      <div className="pointer-events-none hidden md:block absolute right-[11%] bottom-[14%] z-0">
        <div className="animate-float-enemy card-paper-enemy paper-shadow-lg w-[156px] aspect-[3/4] rounded-[6px] border-[3px] border-[#2a1f18] p-2 rotate-6 opacity-95">
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[3px] border-[1.5px] border-[#826491] bg-[#e7dfec]">
            <EnemyIllustration artId="lampblack_sovereign" />
          </div>
        </div>
      </div>

      {/* Upper calm sky title lockup */}
      <div className="relative z-10 mt-2 sm:mt-4 flex flex-col items-center text-center">
        {/* Bespoke inline SVG woodcut/paper-cutout title lockup */}
        <svg
          viewBox="0 0 640 165"
          className="w-[min(580px,90vw)] h-auto drop-shadow-[0_6px_0_rgba(26,18,12,0.55)]"
          role="img"
          aria-label="Down District"
        >
          {/* Layered folded parchment ribbon */}
          <polygon
            points="44,32 596,24 612,92 586,136 52,144 26,86"
            fill="#c7b28f"
            stroke="#2a1f18"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polygon
            points="36,22 604,16 594,126 42,134"
            fill="#f4ebd6"
            stroke="#2a1f18"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Corner brass brads */}
          <circle cx="56" cy="40" r="6" fill="#c38c46" stroke="#2a1f18" strokeWidth="2.5" />
          <circle cx="584" cy="34" r="6" fill="#c38c46" stroke="#2a1f18" strokeWidth="2.5" />
          <circle cx="60" cy="116" r="6" fill="#c38c46" stroke="#2a1f18" strokeWidth="2.5" />
          <circle cx="578" cy="108" r="6" fill="#c38c46" stroke="#2a1f18" strokeWidth="2.5" />
          {/* Inner hairline border */}
          <polygon
            points="48,32 592,26 584,116 54,122"
            fill="none"
            stroke="#a2553f"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text
            x="320"
            y="76"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="54"
            fill="#2a1f18"
            letterSpacing="2"
          >
            Down
          </text>
          <text
            x="320"
            y="112"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque, system-ui, sans-serif"
            fontWeight="800"
            fontSize="26"
            fill="#a2553f"
            letterSpacing="9"
          >
            DISTRICT
          </text>
        </svg>

        {bestWins > 0 && (
          <div className="mt-3 text-xs font-semibold tracking-wide text-[#f6e8c8] drop-shadow-[0_2px_2px_rgba(0,0,0,0.65)] font-mono tabular-nums">
            Districts Cleared: {bestWins}
          </div>
        )}
      </div>

      {/* Primary Center-Lower Paper-Cutout CTA(s) */}
      <div className="relative z-10 flex w-full max-w-full flex-col items-center gap-3 mb-1 sm:mb-4">
        {savedRun && savedHero ? (
          <>
            <button
              type="button"
              onClick={onContinueRun}
              className="cutout-btn group inline-flex min-h-[48px] items-center justify-center gap-2.5 sm:gap-3 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-7 sm:px-9 py-3 sm:py-3.5 font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#2a1f18] -rotate-1 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
            >
              <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-[#2a1f18] transition-transform duration-150 group-hover:translate-x-0.5" />
              <span className="whitespace-nowrap">CONTINUE RUN</span>
            </button>

            <div className="paper-shadow-sm max-w-full border-2 border-[#2a1f18] bg-[#f3e9d4]/95 px-3 sm:px-3.5 py-1 text-center text-[11px] sm:text-xs font-bold text-[#3f3127] font-mono tabular-nums">
              {savedHero.name} · Area {savedStep}/{TOTAL_AREAS_PER_RUN} ({savedArea?.name ?? 'District Alley'}) · HP {savedRun.battleSnapshot?.heroHp ?? savedRun.hp}/{savedRun.maxHp} · {savedRun.gold}g
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onStart}
                className="cutout-btn inline-flex min-h-[44px] items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#e6d7ba] px-5 py-2 font-display text-base font-extrabold text-[#2a1f18] rotate-[0.6deg] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="whitespace-nowrap">NEW RUN</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompendium}
                className="cutout-btn inline-flex min-h-[44px] items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#efe3c8] px-5 py-2 font-display text-base font-extrabold text-[#2a1f18] -rotate-[0.6deg] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
              >
                <BookOpen className="h-4 w-4" />
                <span className="whitespace-nowrap">COMPENDIUM</span>
              </button>
            </div>
            <p className="max-w-full text-center text-[11px] font-semibold text-[#f5ebd4] drop-shadow-[0_2px_3px_rgba(14,10,6,0.9)] sm:whitespace-nowrap">
              Starting a new run overwrites your saved run
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="cutout-btn group inline-flex min-h-[52px] items-center justify-center gap-3 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-8 sm:px-10 py-3.5 sm:py-4 font-display text-2xl font-extrabold tracking-wide text-[#2a1f18] -rotate-1 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
              >
                <Play className="h-6 w-6 fill-[#2a1f18] transition-transform duration-150 group-hover:translate-x-0.5" />
                <span className="whitespace-nowrap">START</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompendium}
                className="cutout-btn inline-flex min-h-[48px] items-center justify-center gap-2 border-[3px] border-[#2a1f18] bg-[#efe3c8] px-6 py-3 font-display text-lg font-extrabold text-[#2a1f18] rotate-[0.8deg] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
              >
                <BookOpen className="h-5 w-5" />
                <span className="whitespace-nowrap">COMPENDIUM</span>
              </button>
            </div>

            {/* Single flat control-hint line on wider screens, wraps cleanly on phones */}
            <p className="max-w-full text-center text-xs sm:text-sm font-medium text-[#f5ebd4] drop-shadow-[0_2px_3px_rgba(14,10,6,0.9)] sm:whitespace-nowrap">
              Click or Enter to start · Keys 1–4 in battle · E ends turn · Esc pauses
            </p>
          </>
        )}
      </div>
    </div>
  );
};
