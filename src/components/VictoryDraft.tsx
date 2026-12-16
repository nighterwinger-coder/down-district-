import React from 'react';
import { Coins, Heart, ArrowRight } from 'lucide-react';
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
  subheading = 'Choose 1 passive upgrade sticker to paste onto your deck',
  goldEarned,
  healAmount,
  choices,
  onPickSticker,
  onSkip,
}) => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center gap-4 sm:gap-6 px-3 pt-12 pb-5 sm:px-4 sm:py-6 overflow-y-auto">
      {/* Header Plaque */}
      <div className="paper-shadow-lg flex max-w-full flex-col items-center border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-5 sm:px-8 py-3.5 sm:py-4 text-center -rotate-[0.5deg]">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2a1f18]">
          {heading}
        </h1>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-sm font-bold font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#8a601b]">
            <Coins className="h-4 w-4 fill-[#e5b95c]" />+{goldEarned} Gold
          </span>
          <span aria-hidden="true" className="text-[#b09a78]">·</span>
          <span className="inline-flex items-center gap-1.5 text-[#36643f]">
            <Heart className="h-4 w-4 fill-[#5c9455]" />+{healAmount} HP recovered
          </span>
        </div>
        <p className="mt-2 text-xs sm:text-sm font-medium text-[#594638]">
          {subheading}
        </p>
      </div>

      {/* 3 Passive Sticker Cards */}
      <div className="grid w-full max-w-[840px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 items-stretch">
        {choices.map((sticker, idx) => {
          const tilt = idx === 0 ? 'sm:-rotate-2' : idx === 2 ? 'sm:rotate-2' : 'sm:rotate-0';
          return (
            <button
              key={sticker.id}
              type="button"
              onClick={() => onPickSticker(sticker)}
              className={`cutout-btn paper-grain card-paper-hero flex flex-col items-center justify-between rounded-[6px] border-[3px] p-5 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${tilt} ${
                sticker.rarity === 'RARE'
                  ? 'border-[#b8861e] ring-2 ring-[#f4cb58]'
                  : 'border-[#2a1f18]'
              }`}
            >
              <div className="flex flex-col items-center">
                <div
                  className="paper-shadow-sm flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-[#2a1f18] text-[#fbf4e4]"
                  style={{ backgroundColor: sticker.tint }}
                >
                  <StickerIcon icon={sticker.icon} className="h-7 w-7" />
                </div>

                <div className="mt-3 text-[10px] font-extrabold tracking-widest text-[#7d6550]">
                  {sticker.rarity === 'RARE' ? 'RARE STICKER' : 'STICKER'}
                </div>

                <h2 className="mt-1 font-display text-lg font-extrabold leading-tight text-[#2a1f18]">
                  {sticker.name}
                </h2>

                <p className="mt-2 text-xs sm:text-sm font-medium leading-snug text-[#4d3c30]">
                  {sticker.summary}
                </p>
              </div>

              <div className="mt-5 w-full border-t border-dashed border-[#a69274] pt-2.5 text-xs font-extrabold text-[#8c3d19]">
                Pick Sticker
              </div>
            </button>
          );
        })}
      </div>

      {/* Skip Option */}
      <button
        type="button"
        onClick={onSkip}
        className="paper-shadow-sm inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-[#2a1f18] bg-[#dfd1b5] px-5 py-2 text-xs font-bold text-[#2a1f18] hover:bg-[#e9dcc2] cursor-pointer"
      >
        <span>Skip Sticker & Take +25 Gold</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
      </button>
    </div>
  );
};
