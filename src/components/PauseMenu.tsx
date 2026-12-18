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
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#090e15]/78 p-3 sm:p-4"
    >
      <div className="tac-panel-light relative my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[420px] flex-col items-center overflow-y-auto rounded-[5px] p-5 sm:p-6 text-center text-[#0f1722]">
        {/* Crisp top tactical accent & corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] bg-[#38bdf8]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-[#0ea5e9]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[#f4b942]"
        />

        <h2 className="font-display text-3xl font-extrabold text-[#0f1722]">
          Paused
        </h2>
        <div className="mt-1 font-mono text-xs font-bold tracking-wide text-[#0ea5e9]">
          {stageLabel} · {roomTitle}
        </div>

        {/* Compact run summary plaque */}
        <div className="mt-4 flex w-full items-center gap-3.5 rounded-[4px] border border-[#263547] bg-[#0f1722] p-3 text-[#f4f7fa]">
          <div className="h-14 w-12 shrink-0 overflow-hidden rounded-[3px] border border-[#38bdf8]/50 bg-[#e6ecf2]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="truncate font-display text-base font-extrabold text-[#f4f7fa]">
              {hero.name}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-bold font-mono tabular-nums text-[#dce5ef]">
              <span className="inline-flex items-center gap-1 text-[#f87171]">
                <Heart className="h-3.5 w-3.5 fill-[#dc3545] text-[#dc3545]" />
                {hp}/{maxHp}
              </span>
              <span className="inline-flex items-center gap-1 text-[#f4b942]">
                <Coins className="h-3.5 w-3.5" />
                {gold}g
              </span>
              <span className="inline-flex items-center gap-1 text-[#38bdf8]">
                <Sparkles className="h-3.5 w-3.5" />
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
            className="tac-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-5 py-2.5 font-display text-base font-extrabold text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9]"
          >
            <Play className="h-4 w-4 fill-[#0f1722]" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompendium}
            className="tac-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#263547] bg-[#0f1722] hover:border-[#38bdf8] px-5 py-2.5 font-display text-base font-extrabold text-[#f4f7fa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <BookOpen className="h-4 w-4 text-[#38bdf8]" />
            <span>Compendium</span>
          </button>

          <button
            type="button"
            onClick={onSaveAndQuit}
            className="tac-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#10b981] hover:bg-[#34d399] px-5 py-2.5 font-display text-base font-extrabold text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <Save className="h-4 w-4" />
            <span>Save Run &amp; Quit</span>
          </button>

          <button
            type="button"
            onClick={onQuitWithoutSaving}
            className="tac-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#c5d1de] bg-white hover:border-[#dc3545] hover:text-[#dc3545] px-5 py-2 text-sm font-bold text-[#4b5c6e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <LogOut className="h-4 w-4" />
            <span>Quit to Title</span>
          </button>
        </div>

        <p className="mt-3 font-mono text-[11px] font-medium text-[#4b5c6e]">
          Press Esc to resume
        </p>
      </div>
    </div>
  );
};
