import React from 'react';
import { RotateCcw, Skull, Trophy } from 'lucide-react';
import { getArea } from '../game/areas';
import { HeroDefinition, RunStats } from '../game/types';
import { HeroPortrait } from './CardArt';

interface EndScreenProps {
  victory: boolean;
  areaNumber: number;
  areaName: string;
  bossName: string;
  visitOrder?: number[];
  hero: HeroDefinition;
  stats: RunStats;
  stickerCount: number;
  onPlayAgain: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({
  victory,
  areaNumber,
  areaName,
  bossName,
  visitOrder,
  hero,
  stats,
  stickerCount,
  onPlayAgain,
}) => {
  const visitStep = visitOrder && visitOrder.length > 0 ? visitOrder.length : areaNumber;
  const routeText =
    visitOrder && visitOrder.length > 1
      ? visitOrder.map((n) => getArea(n).name).join(' → ')
      : null;

  return (
    <div className="flex h-full w-full items-start sm:items-center justify-center overflow-y-auto px-3 pt-12 pb-5 sm:p-6">
      <div className="tac-panel-light relative flex w-full max-w-[520px] flex-col items-center rounded-[5px] p-5 sm:p-7 text-center text-[#0f1722] my-auto">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 right-0 h-[4px] rounded-t-[4px] ${
            victory ? 'bg-[#f4b942]' : 'bg-[#dc3545]'
          }`}
        />

        <div
          className={`tac-shadow-sm flex h-16 w-16 items-center justify-center rounded-[6px] border-2 border-[#0f1722] ${
            victory ? 'bg-[#f4b942] text-[#0f1722]' : 'bg-[#dc3545] text-[#f8fafc]'
          }`}
        >
          {victory ? <Trophy className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold text-[#0f1722]">
          {victory ? 'District Saved!' : 'Knocked Out'}
        </h1>
        <div className="mt-1.5 font-mono text-xs font-extrabold tracking-wide text-[#0ea5e9]">
          Area {visitStep} · {areaName}
        </div>
        {routeText && (
          <div className="mt-0.5 text-[11px] font-bold text-[#4b5c6e]">
            Route: {routeText}
          </div>
        )}
        <p className="mt-1.5 text-sm font-medium text-[#4b5c6e]">
          {victory
            ? `${hero.name} toppled the ${bossName} and cleared all ${visitStep} areas.`
            : `${hero.name} fell in Area ${visitStep}: ${areaName}. Try another route or hero.`}
        </p>

        {/* Portrait & Tabular Run Metrics */}
        <div className="mt-5 flex w-full items-center gap-4 rounded-[4px] border border-[#263547] bg-[#0f1722] p-4 text-[#f4f7fa]">
          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[3px] border border-[#38bdf8]/50 bg-[#e6ecf2]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-y-2.5 gap-x-4 text-left text-xs font-bold">
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                Rooms Cleared
              </span>
              <span className="font-mono text-base tabular-nums text-[#f4f7fa]">
                {stats.roomsCleared}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                Enemies Downed
              </span>
              <span className="font-mono text-base tabular-nums text-[#38bdf8]">
                {stats.knockdowns}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                One Mores
              </span>
              <span className="font-mono text-base tabular-nums text-[#34d399]">
                {stats.oneMores}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                Gold Earned
              </span>
              <span className="font-mono text-sm sm:text-base tabular-nums text-[#f4b942] leading-snug">
                {stats.totalGoldEarned}g · {stickerCount} Stickers
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onPlayAgain}
          className="tac-btn mt-5 sm:mt-6 inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-8 py-2.5 font-display text-lg font-extrabold text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9]"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Play Again</span>
        </button>
      </div>
    </div>
  );
};
