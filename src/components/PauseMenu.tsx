import React from 'react';
import { BookOpen, Coins, Heart, LogOut, Play, Save, Sparkles } from 'lucide-react';
import { HeroDefinition } from '../game/types';
import { HeroPortrait } from './CardArt';

interface PauseMenuProps {
  hero: HeroDefinition;
  stageLabel: string;
  roomTitle: string;
  hp: number;
  maxHp: number;
  gold: number;
  stickerCount: number;
  onResume: () => void;
  onOpenCompendium: () => void;
  onSaveAndQuit: () => void;
  onQuitWithoutSaving: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  hero,
  stageLabel,
  roomTitle,
  hp,
  maxHp,
  gold,
  stickerCount,
  onResume,
  onOpenCompendium,
  onSaveAndQuit,
  onQuitWithoutSaving,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#1b120d]/65 p-3 sm:p-4"
    >
      <div className="paper-grain paper-shadow-lg relative my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[420px] flex-col items-center overflow-y-auto rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4] p-5 sm:p-6 text-center -rotate-[0.4deg]">
        {/* Decorative masking tape tab */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rotate-1 border border-[#b09a72] bg-[#d9c7a0]/90"
        />

        <h2 className="font-display text-3xl font-extrabold text-[#2a1f18]">
          Paused
        </h2>
        <div className="mt-1 text-xs font-bold tracking-wide text-[#594638]">
          {stageLabel} · {roomTitle}
        </div>

        {/* Compact run summary plaque */}
        <div className="mt-4 flex w-full items-center gap-3.5 border-y border-dashed border-[#a69274] py-3">
          <div className="h-14 w-12 shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18] bg-[#efe3ca]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="truncate font-display text-base font-extrabold text-[#2a1f18]">
              {hero.name}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-bold font-mono tabular-nums text-[#3f3127]">
              <span className="inline-flex items-center gap-1 text-[#8f2d24]">
                <Heart className="h-3.5 w-3.5 fill-[#c94e42]" />
                {hp}/{maxHp}
              </span>
              <span className="inline-flex items-center gap-1 text-[#8a601b]">
                <Coins className="h-3.5 w-3.5 fill-[#e5b95c]" />
                {gold}g
              </span>
              <span className="inline-flex items-center gap-1 text-[#4a392d]">
                <Sparkles className="h-3.5 w-3.5 text-[#a8741e]" />
                {stickerCount}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="cutout-btn flex min-h-[44px] w-full items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#f4cb58] px-5 py-2.5 font-display text-base font-extrabold text-[#2a1f18] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
          >
            <Play className="h-4 w-4 fill-[#2a1f18]" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompendium}
            className="cutout-btn flex min-h-[44px] w-full items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#efe3c8] px-5 py-2.5 font-display text-base font-extrabold text-[#2a1f18] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
          >
            <BookOpen className="h-4 w-4" />
            <span>Compendium</span>
          </button>

          <button
            type="button"
            onClick={onSaveAndQuit}
            className="cutout-btn flex min-h-[44px] w-full items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#496b50] px-5 py-2.5 font-display text-base font-extrabold text-[#f7f2e4] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
          >
            <Save className="h-4 w-4" />
            <span>Save Run &amp; Quit</span>
          </button>

          <button
            type="button"
            onClick={onQuitWithoutSaving}
            className="cutout-btn flex min-h-[44px] w-full items-center justify-center gap-2 border-2 border-[#2a1f18] bg-[#dfd1b5] px-5 py-2 text-sm font-bold text-[#4d3729] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
          >
            <LogOut className="h-4 w-4" />
            <span>Quit to Title</span>
          </button>
        </div>

        <p className="mt-3 text-[11px] font-medium text-[#6e5a4a]">
          Press Esc to resume
        </p>
      </div>
    </div>
  );
};
