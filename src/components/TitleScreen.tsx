import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { BookOpen, Play, RotateCcw } from 'lucide-react';
import { getArea, TOTAL_AREAS_PER_RUN } from '../game/areas';
import { HEROES } from '../game/data';
import { SavedRun } from '../game/types';
import { getEffectiveHeroes, useWorkshopState } from '../game/workshop';
import { EnemyIllustration, HeroPortrait } from './CardArt';
import { useDioramaStage } from './ShadowboxDiorama';

interface TitleScreenProps {
  onStart: () => void;
  onContinueRun: () => void;
  onOpenCompendium: () => void;
  onOpenWorkshop: () => void;
  disableWorkshopShortcuts?: boolean;
  savedRun: SavedRun | null;
  bestWins: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onContinueRun,
  onOpenCompendium,
  onOpenWorkshop,
  disableWorkshopShortcuts = false,
  savedRun,
  bestWins,
}) => {
  const workshop = useWorkshopState();
  const effectiveHeroes = useMemo(() => getEffectiveHeroes(), [workshop]);

  const savedHero = savedRun
    ? (savedRun.runSnapshot?.heroes ?? HEROES).find(
        (h) => h.id === savedRun.selectedHeroId
      ) ?? HEROES[0]
    : null;
  const previewHero = savedHero ?? effectiveHeroes[0];
  const savedArea = savedRun ? getArea(savedRun.areaNumber) : null;
  const savedStep =
    savedRun?.visitOrder && savedRun.visitOrder.length > 0
      ? savedRun.visitOrder.length
      : savedArea?.number ?? 1;

  const { setStageContent, resetStageContent, webglUnavailable } = useDioramaStage();

  const tapTimestampsRef = useRef<number[]>([]);
  const keyBufferRef = useRef('');
  const lastKeyTimeRef = useRef(0);

  const handleTitleTap = useCallback(() => {
    if (disableWorkshopShortcuts) return;
    const now = performance.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t <= 4000);
    recent.push(now);
    if (recent.length >= 7) {
      tapTimestampsRef.current = [];
      onOpenWorkshop();
    } else {
      tapTimestampsRef.current = recent;
    }
  }, [disableWorkshopShortcuts, onOpenWorkshop]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (disableWorkshopShortcuts) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1) return;
      const now = performance.now();
      if (now - lastKeyTimeRef.current > 4000) {
        keyBufferRef.current = '';
      }
      lastKeyTimeRef.current = now;
      const next = `${keyBufferRef.current}${e.key.toLowerCase()}`.slice(-16);
      keyBufferRef.current = next;
      if (next.endsWith('workshop')) {
        keyBufferRef.current = '';
        e.preventDefault();
        onOpenWorkshop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableWorkshopShortcuts, onOpenWorkshop]);

  useEffect(() => {
    setStageContent({
      mode: 'TITLE',
      hero: { hero: previewHero },
      enemies: [],
    });
    return () => {
      resetStageContent();
    };
  }, [previewHero, resetStageContent, setStageContent]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between gap-4 overflow-y-auto px-4 pt-12 pb-6 sm:px-8 sm:py-10">
      {/* 2D fallback peeking cards when WebGL is unavailable */}
      {webglUnavailable && (
        <>
          <div className="pointer-events-none hidden md:block absolute left-[11%] bottom-[13%] z-0">
            <div className="card-tac-hero tac-shadow-lg w-[158px] aspect-[3/4] rounded-[6px] border-2 border-[#38bdf8] p-2 opacity-95">
              <div className="h-full w-full overflow-hidden rounded-[3px] border border-[#c5d1de] bg-[#e6ecf2]">
                <HeroPortrait heroId={previewHero.id} fit="contain" />
              </div>
            </div>
          </div>

          <div className="pointer-events-none hidden md:block absolute right-[11%] bottom-[14%] z-0">
            <div className="card-tac-enemy tac-shadow-lg w-[156px] aspect-[3/4] rounded-[6px] border-2 border-[#f4b942]/70 p-2 opacity-95">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[3px] border border-[#263547] bg-[#16212e]">
                <EnemyIllustration artId="lampblack_sovereign" />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Luminous Fantasian-inspired floating Title Lockup (hidden 7-tap Workshop trigger) */}
      <div
        onClick={handleTitleTap}
        className="relative z-10 mt-4 sm:mt-8 flex flex-col items-center text-center select-none touch-manipulation"
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="h-px w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#f4b942]/80" />
          <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-[#ffdf96]">
            Tactical Card Roguelite
          </span>
          <span className="h-px w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#f4b942]/80" />
        </div>

        <h1 className="title-luminous font-display text-5xl sm:text-7xl font-black tracking-[0.06em] uppercase text-[#f8fafc] leading-none">
          DOWN
        </h1>
        <div className="mt-1 sm:mt-1.5 flex items-center gap-3">
          <span className="h-px w-6 sm:w-10 bg-[#38bdf8]/75" />
          <span className="font-display text-lg sm:text-2xl font-extrabold tracking-[0.42em] uppercase text-[#38bdf8] pl-[0.42em] drop-shadow-[0_2px_10px_rgba(6,10,16,0.9)]">
            DISTRICT
          </span>
          <span className="h-px w-6 sm:w-10 bg-[#38bdf8]/75" />
        </div>

        {bestWins > 0 && (
          <div className="tac-panel-dark mt-4 rounded-[3px] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#f4b942] tabular-nums">
            Districts Cleared: {bestWins}
          </div>
        )}
      </div>

      {/* Lower Tactical Action Bar */}
      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-3 mb-1 sm:mb-4">
        {savedRun && savedHero ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full">
              <button
                type="button"
                onClick={onContinueRun}
                className="tac-btn group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-7 sm:px-8 py-2.5 font-display text-lg sm:text-xl font-extrabold tracking-wide text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                <Play className="h-5 w-5 fill-[#0f1722] transition-transform duration-150 group-hover:translate-x-0.5" />
                <span className="whitespace-nowrap">CONTINUE RUN</span>
              </button>

              <button
                type="button"
                onClick={onStart}
                className="tac-btn tac-panel-dark inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#38bdf8]/40 hover:border-[#38bdf8] px-5 py-2.5 font-display text-sm sm:text-base font-extrabold text-[#f4f7fa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                <RotateCcw className="h-4 w-4 text-[#38bdf8]" />
                <span className="whitespace-nowrap">NEW RUN</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompendium}
                className="tac-btn tac-panel-dark inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#263547] hover:border-[#f4b942] px-5 py-2.5 font-display text-sm sm:text-base font-extrabold text-[#dce5ef] hover:text-[#f4f7fa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                <BookOpen className="h-4 w-4 text-[#f4b942]" />
                <span className="whitespace-nowrap">COMPENDIUM</span>
              </button>
            </div>

            <div className="tac-panel-dark max-w-full rounded-[4px] px-3.5 py-1.5 text-center font-mono text-[11px] sm:text-xs font-semibold text-[#dce5ef] tabular-nums">
              {savedHero.name} · Area {savedStep}/{TOTAL_AREAS_PER_RUN} ({savedArea?.name ?? 'District Alley'}) · HP{' '}
              <span className="text-[#34d399]">
                {savedRun.battleSnapshot?.heroHp ?? savedRun.hp}/{savedRun.maxHp}
              </span>{' '}
              · <span className="text-[#f4b942]">{savedRun.gold}g</span>
            </div>

            <p className="max-w-full text-center text-[11px] font-medium text-[#c5d1de] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              Starting a new run overwrites your saved run
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="tac-btn group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-8 sm:px-10 py-3 font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-[#0f1722] transition-transform duration-150 group-hover:translate-x-0.5" />
                <span className="whitespace-nowrap">START</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompendium}
                className="tac-btn tac-panel-dark inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[4px] border border-[#38bdf8]/40 hover:border-[#38bdf8] px-6 py-3 font-display text-base sm:text-lg font-extrabold text-[#f4f7fa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                <BookOpen className="h-5 w-5 text-[#38bdf8]" />
                <span className="whitespace-nowrap">COMPENDIUM</span>
              </button>
            </div>

            <p className="max-w-full text-center text-xs sm:text-sm font-medium text-[#dce5ef] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] sm:whitespace-nowrap">
              Click or Enter to start · Keys 1–4 in battle · E ends turn · Esc pauses
            </p>
          </>
        )}
      </div>
    </div>
  );
};
