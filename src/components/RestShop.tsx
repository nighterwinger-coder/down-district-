import React, { useEffect, useState } from 'react';
import { ArrowRight, Coins, Coffee, Heart, Store } from 'lucide-react';
import { ShopSnapshot, UpgradeSticker } from '../game/types';
import { StickerIcon } from './CardArt';

interface RestShopProps {
  roomTitle: string;
  hp: number;
  maxHp: number;
  gold: number;
  shopStickers: UpgradeSticker[];
  initialSnapshot?: ShopSnapshot;
  onSnapshotChange: (snapshot: ShopSnapshot) => void;
  onRestHeal: () => void;
  onBuySticker: (sticker: UpgradeSticker) => void;
  onBuyTonic: () => void;
  onLeave: () => void;
}

const TONIC_COST = 40;

export const RestShop: React.FC<RestShopProps> = ({
  roomTitle,
  hp,
  maxHp,
  gold,
  shopStickers,
  initialSnapshot,
  onSnapshotChange,
  onRestHeal,
  onBuySticker,
  onBuyTonic,
  onLeave,
}) => {
  const [rested, setRested] = useState(initialSnapshot?.rested ?? false);
  const [boughtIds, setBoughtIds] = useState<string[]>(initialSnapshot?.boughtIds ?? []);
  const [tonicBought, setTonicBought] = useState(initialSnapshot?.tonicBought ?? false);

  useEffect(() => {
    onSnapshotChange({ rested, boughtIds, tonicBought });
  }, [boughtIds, onSnapshotChange, rested, tonicBought]);

  const healAmount = Math.round(maxHp * 0.35);

  return (
    <div className="flex h-full w-full flex-col items-center justify-between gap-4 px-4 py-5 sm:px-8 sm:py-6 overflow-y-auto">
      {/* Header Banner */}
      <div className="flex w-full max-w-[920px] flex-wrap items-center justify-between gap-3">
        <div className="paper-shadow-md flex items-center gap-3 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-5 py-2.5">
          <Store className="h-6 w-6 text-[#97692e]" />
          <div>
            <h1 className="font-display text-xl font-extrabold leading-tight text-[#2a1f18]">
              {roomTitle}
            </h1>
            <div className="text-xs font-medium text-[#594638]">
              Rest on the bench or spend Gold on stickers
            </div>
          </div>
        </div>

        <div className="paper-shadow-md flex items-center gap-4 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-4 py-2 font-mono text-sm font-bold tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#8f2d24]">
            <Heart className="h-4 w-4 fill-[#c94e42]" />
            {hp}/{maxHp}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8a601b]">
            <Coins className="h-4 w-4 fill-[#e5b95c]" />
            {gold}g
          </span>
        </div>
      </div>

      {/* Main Two-Panel Cardstock Layout */}
      <div className="grid w-full max-w-[920px] grid-cols-1 gap-5 md:grid-cols-5 items-stretch">
        {/* Rest Bench Option */}
        <div className="paper-grain paper-shadow-lg md:col-span-2 flex flex-col justify-between rounded-[6px] border-[3px] border-[#2a1f18] bg-[#e9e6d8] p-5">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-extrabold text-[#2a1f18]">
              <Coffee className="h-5 w-5 text-[#496b50]" />
              <span>Corner Bench</span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-[#4a3e33] leading-relaxed">
              Take a breather beneath the warm streetlamp. Restore{' '}
              <strong className="font-mono">{healAmount} HP</strong> (35% of max HP) for free.
            </p>
          </div>
          <button
            type="button"
            disabled={rested || hp >= maxHp}
            onClick={() => {
              setRested(true);
              onRestHeal();
            }}
            className="cutout-btn mt-5 w-full border-[2.5px] border-[#2a1f18] bg-[#496b50] px-4 py-2.5 text-sm font-extrabold text-[#f7f2e4] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {rested ? 'Rested (+HP)' : hp >= maxHp ? 'HP Already Full' : `Rest & Heal +${healAmount} HP`}
          </button>
        </div>

        {/* Sticker Shop Inventory */}
        <div className="paper-grain paper-shadow-lg md:col-span-3 flex flex-col gap-3 rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f4ebd6] p-5">
          <h2 className="font-display text-lg font-extrabold text-[#2a1f18]">
            Paper Merchant Stickers
          </h2>

          <div className="flex flex-col gap-2.5">
            {shopStickers.map((sticker) => {
              const sold = boughtIds.includes(sticker.id);
              const canBuy = !sold && gold >= sticker.cost;
              return (
                <div
                  key={sticker.id}
                  className="flex items-center justify-between gap-3 rounded-[4px] border-2 border-[#c2ae8c] bg-[#fbf4e4] p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] text-[#fbf4e4]"
                      style={{ backgroundColor: sticker.tint }}
                    >
                      <StickerIcon icon={sticker.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-extrabold text-[#2a1f18]">
                        {sticker.name}
                      </div>
                      <div className="truncate text-xs text-[#594638]">
                        {sticker.summary}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => {
                      setBoughtIds((prev) => [...prev, sticker.id]);
                      onBuySticker(sticker);
                    }}
                    className="cutout-btn shrink-0 border-2 border-[#2a1f18] bg-[#f4cb58] px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#2a1f18] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {sold ? 'SOLD' : `${sticker.cost}g`}
                  </button>
                </div>
              );
            })}

            {/* Full Repair Tonic */}
            <div className="flex items-center justify-between gap-3 rounded-[4px] border-2 border-[#b4c4b2] bg-[#edf3ec] p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] bg-[#496b50] text-[#fbf4e4]">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-extrabold text-[#2a1f18]">
                    Warm Cider Tonic
                  </div>
                  <div className="truncate text-xs text-[#4b5c4d]">
                    Restore 50% HP immediately.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={tonicBought || gold < TONIC_COST || hp >= maxHp}
                onClick={() => {
                  setTonicBought(true);
                  onBuyTonic();
                }}
                className="cutout-btn shrink-0 border-2 border-[#2a1f18] bg-[#f4cb58] px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#2a1f18] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {tonicBought ? 'USED' : `${TONIC_COST}g`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Shop Button */}
      <button
        type="button"
        onClick={onLeave}
        className="cutout-btn inline-flex items-center gap-2 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-8 py-3 font-display text-lg font-extrabold text-[#2a1f18] cursor-pointer"
      >
        <span>Return to District Map</span>
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
};
