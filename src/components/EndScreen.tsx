import React from 'react';
import { RotateCcw, Trophy, Skull } from 'lucide-react';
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
      <div className="paper-grain paper-shadow-lg flex w-full max-w-[520px] flex-col items-center rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4] p-5 sm:p-7 text-center my-auto">
        <div
          className={`paper-shadow-sm flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#2a1f18] ${
            victory ? 'bg-[#f4cb58] text-[#2a1f18]' : 'bg-[#a8382c] text-[#f5ecd7]'
          }`}
        >
          {victory ? <Trophy className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold text-[#2a1f18]">
          {victory ? 'District Saved!' : 'Knocked Out'}
        </h1>
        <div className="mt-1.5 text-xs font-extrabold tracking-wide text-[#8c3d19] font-mono">
          Area {visitStep} · {areaName}
        </div>
        {routeText && (
          <div className="mt-0.5 text-[11px] font-bold text-[#6e5a47]">
            Route: {routeText}
          </div>
        )}
        <p className="mt-1 text-sm font-medium text-[#594638]">
          {victory
            ? `${hero.name} toppled the ${bossName} and cleared all ${visitStep} areas.`
            : `${hero.name} fell in Area ${visitStep}: ${areaName}. Try another route or hero.`}
        </p>

        {/* Mini portrait & run stats */}
        <div className="mt-5 flex w-full items-center gap-4 border-y border-dashed border-[#a69274] py-4">
          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-y-2 gap-x-4 text-left text-xs font-bold text-[#3f3127]">
            <div>
              <span className="block text-[10px] font-semibold text-[#755f4c]">
                Rooms Cleared
              </span>
              <span className="font-mono text-base tabular-nums text-[#2a1f18]">
                {stats.roomsCleared}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold text-[#755f4c]">
                Enemies Downed
              </span>
              <span className="font-mono text-base tabular-nums text-[#2a1f18]">
                {stats.knockdowns}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold text-[#755f4c]">
                One Mores
              </span>
              <span className="font-mono text-base tabular-nums text-[#2a1f18]">
                {stats.oneMores}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold text-[#755f4c]">
                Gold Earned
              </span>
              <span className="font-mono text-sm sm:text-base tabular-nums text-[#8a601b] leading-snug">
                {stats.totalGoldEarned}g · {stickerCount} Stickers
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onPlayAgain}
          className="cutout-btn mt-5 sm:mt-6 inline-flex min-h-[48px] items-center justify-center gap-2.5 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-8 py-3 font-display text-lg font-extrabold text-[#2a1f18] cursor-pointer"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Play Again</span>
        </button>
      </div>
    </div>
  );
};
