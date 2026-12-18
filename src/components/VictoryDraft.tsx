import React from 'react';
import { ArrowRight, Coins, Heart } from 'lucide-react';
import { UpgradeSticker } from '../game/types';
import { StickerIcon } from './CardArt';

interface VictoryDraftProps {
  heading?: string;
  subheading?: string;
  goldEarned: number;
  healAmount: number;
  choices: UpgradeSticker[];
  onPickSticker: (sticker: UpgradeSticker) => void;
  onSkip: () => void;
}

export const VictoryDraft: React.FC<VictoryDraftProps> = ({
  heading = 'Room Cleared!',
  subheading = 'Choose 1 passive upgrade sticker to attach to your deck',
  goldEarned,
  healAmount,
  choices,
  onPickSticker,
  onSkip,
}) => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center gap-4 sm:gap-6 px-3 pt-12 pb-5 sm:px-4 sm:py-6 overflow-y-auto">
      {/* Header Plaque */}
      <div className="tac-panel-dark relative flex max-w-full flex-col items-center rounded-[5px] border border-[#263547] px-5 sm:px-8 py-3.5 sm:py-4 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#f4b942]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#38bdf8]"
        />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#f4f7fa]">
          {heading}
        </h1>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-sm font-bold font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#f4b942]">
            <Coins className="h-4 w-4" />+{goldEarned} Gold
          </span>
          <span aria-hidden="true" className="text-[#4b5c6e]">·</span>
          <span className="inline-flex items-center gap-1.5 text-[#34d399]">
            <Heart className="h-4 w-4 fill-[#10b981] text-[#10b981]" />+{healAmount} HP recovered
          </span>
        </div>
        <p className="mt-2 text-xs sm:text-sm font-medium text-[#9bb0c4]">
          {subheading}
        </p>
      </div>

      {/* 3 Passive Sticker Cards */}
      <div className="grid w-full max-w-[840px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5 items-stretch">
        {choices.map((sticker) => {
          const isRare = sticker.rarity === 'RARE';
          return (
            <button
              key={sticker.id}
              type="button"
              onClick={() => onPickSticker(sticker)}
              className={`tac-btn tac-panel-light relative flex flex-col items-center justify-between rounded-[5px] border p-5 text-center text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                isRare
                  ? 'border-[#f4b942] ring-2 ring-[#f4b942]/75'
                  : 'border-[#c5d1de] hover:border-[#38bdf8]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] ${
                  isRare ? 'bg-[#f4b942]' : 'bg-[#38bdf8]'
                }`}
              />

              <div className="flex flex-col items-center">
                <div
                  className="tac-shadow-sm flex h-14 w-14 items-center justify-center rounded-[6px] border border-[#0f1722] text-[#f8fafc]"
                  style={{ backgroundColor: sticker.tint }}
                >
                  <StickerIcon icon={sticker.icon} className="h-7 w-7" />
                </div>

                <div
                  className={`mt-3 font-mono text-[10px] font-extrabold tracking-widest ${
                    isRare ? 'text-[#d98218]' : 'text-[#0ea5e9]'
                  }`}
                >
                  {isRare ? 'RARE STICKER' : 'STICKER'}
                </div>

                <h2 className="mt-1 font-display text-lg font-extrabold leading-tight text-[#0f1722]">
                  {sticker.name}
                </h2>

                <p className="mt-2 text-xs sm:text-sm font-medium leading-snug text-[#4b5c6e]">
                  {sticker.summary}
                </p>
              </div>

              <div className="mt-5 w-full border-t border-[#c5d1de] pt-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
                Select Sticker
              </div>
            </button>
          );
        })}
      </div>

      {/* Skip Option */}
      <button
        type="button"
        onClick={onSkip}
        className="tac-btn tac-panel-dark inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#263547] hover:border-[#f4b942] px-5 py-2 text-xs font-bold text-[#dce5ef] hover:text-[#f4b942] cursor-pointer"
      >
        <span>Skip Sticker & Take +25 Gold</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
      </button>
    </div>
  );
};
