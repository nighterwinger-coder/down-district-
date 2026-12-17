import React, { useEffect, useState } from 'react';
import { ArrowRight, Coins, Coffee, Heart, Stamp, Store, Swords } from 'lucide-react';
import { getDiscountedShopPrice, hasArtifact } from '../game/artifacts';
import { getSkillShopCost } from '../game/data';
import { Ability, ArtifactId, ShopSnapshot, UpgradeSticker } from '../game/types';
import { StickerIcon } from './CardArt';
import { SkillBadgeRow, SkillReplaceModal } from './SkillReplaceModal';

interface RestShopProps {
  roomTitle: string;
  hp: number;
  maxHp: number;
  gold: number;
  shopStickers: UpgradeSticker[];
  shopSkill?: Ability | null;
  equippedSkills?: [Ability, Ability, Ability];
  artifacts?: ArtifactId[];
  initialSnapshot?: ShopSnapshot;
  onSnapshotChange: (snapshot: ShopSnapshot) => void;
  onRestHeal: () => void;
  onBuySticker: (sticker: UpgradeSticker) => void;
  onBuySkill?: (skill: Ability, replaceIndex: number, cost: number) => void;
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
  shopSkill = null,
  equippedSkills,
  artifacts = [],
  initialSnapshot,
  onSnapshotChange,
  onRestHeal,
  onBuySticker,
  onBuySkill,
  onBuyTonic,
  onLeave,
}) => {
  const [rested, setRested] = useState(initialSnapshot?.rested ?? false);
  const [boughtIds, setBoughtIds] = useState<string[]>(initialSnapshot?.boughtIds ?? []);
  const [tonicBought, setTonicBought] = useState(initialSnapshot?.tonicBought ?? false);
  const [skillBought, setSkillBought] = useState(initialSnapshot?.skillBought ?? false);
  const [inspectingSkill, setInspectingSkill] = useState(false);

  useEffect(() => {
    onSnapshotChange({ rested, boughtIds, tonicBought, skillBought });
  }, [boughtIds, onSnapshotChange, rested, skillBought, tonicBought]);

  const healAmount = Math.round(maxHp * 0.35);
  const hasDiscount = hasArtifact(artifacts, 'shop_discount');
  const tonicPrice = getDiscountedShopPrice(TONIC_COST, artifacts);
  const rawSkillCost = shopSkill ? getSkillShopCost(shopSkill) : 0;
  const skillPrice = shopSkill ? getDiscountedShopPrice(rawSkillCost, artifacts) : 0;

  return (
    <div className="flex h-full w-full flex-col items-center justify-between gap-3 sm:gap-4 px-3 pt-2 pb-4 sm:px-8 sm:py-6 overflow-y-auto">
      {/* Header Banner */}
      <div className="flex w-full max-w-[920px] flex-wrap items-center justify-between gap-2 sm:gap-3 sm:pr-[92px] xl:pr-0">
        <div className="paper-shadow-md order-3 flex w-full sm:order-none sm:w-auto items-center gap-3 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-3.5 sm:px-5 py-2 sm:py-2.5">
          <Store className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#97692e]" />
          <div>
            <h1 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-[#2a1f18]">
              {roomTitle}
            </h1>
            <div className="text-[11px] sm:text-xs font-medium text-[#594638]">
              Rest on the bench or spend Gold on stickers
            </div>
          </div>
        </div>

        <div className="paper-shadow-md flex items-center gap-3 sm:gap-4 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-xs sm:text-sm font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[#8f2d24]">
            <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#c94e42]" />
            {hp}/{maxHp}
          </span>
          <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[#8a601b]">
            <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#e5b95c]" />
            {gold}g
          </span>
        </div>

        {/* Reserved top-right slot for floating Pause & Mute buttons on small phones */}
        <div aria-hidden="true" className="h-9 w-[82px] shrink-0 sm:hidden" />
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
            className="cutout-btn mt-4 sm:mt-5 min-h-[44px] w-full border-[2.5px] border-[#2a1f18] bg-[#496b50] px-4 py-2.5 text-sm font-extrabold text-[#f7f2e4] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {rested ? 'Rested (+HP)' : hp >= maxHp ? 'HP Already Full' : `Rest & Heal +${healAmount} HP`}
          </button>
        </div>

        {/* Sticker Shop Inventory */}
        <div className="paper-grain paper-shadow-lg md:col-span-3 flex flex-col gap-3 rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f4ebd6] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#2a1f18]">
              Paper Merchant Stickers
            </h2>
            {hasDiscount && (
              <span className="inline-flex items-center gap-1 border border-[#2a1f18] bg-[#f4cb58] px-2 py-0.5 text-[11px] font-extrabold text-[#2a1f18]">
                <Stamp className="h-3 w-3" />
                25% Off (Guild Stamp)
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {shopStickers.map((sticker) => {
              const sold = boughtIds.includes(sticker.id);
              const price = getDiscountedShopPrice(sticker.cost, artifacts);
              const canBuy = !sold && gold >= price;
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
                      <div className="font-display text-sm font-extrabold leading-tight text-[#2a1f18]">
                        {sticker.name}
                      </div>
                      <div className="text-xs leading-snug text-[#594638]">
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
                    className="cutout-btn min-h-[44px] min-w-[64px] shrink-0 border-2 border-[#2a1f18] bg-[#f4cb58] px-3 py-1.5 font-mono text-xs font-extrabold text-[#2a1f18] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {sold ? (
                      'SOLD'
                    ) : hasDiscount && price < sticker.cost ? (
                      <span>
                        <span className="mr-1 line-through opacity-55">{sticker.cost}g</span>
                        {price}g
                      </span>
                    ) : (
                      `${price}g`
                    )}
                  </button>
                </div>
              );
            })}

            {/* Skill Scroll For Sale */}
            {shopSkill && equippedSkills && onBuySkill && (
              <div className="flex items-center justify-between gap-3 rounded-[4px] border-2 border-[#7b9ab0] bg-[#e9f0f5] p-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] bg-[#3f6a86] text-[#fbf4e4]">
                    <Swords className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="font-display text-sm font-extrabold leading-tight text-[#2a1f18]">
                      Skill Manual: {shopSkill.name}
                    </div>
                    <SkillBadgeRow ability={shopSkill} />
                    <div className="text-xs leading-snug text-[#3d4f5c]">
                      {shopSkill.description}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={skillBought || gold < skillPrice}
                  onClick={() => setInspectingSkill(true)}
                  className="cutout-btn min-h-[44px] min-w-[64px] shrink-0 border-2 border-[#2a1f18] bg-[#f4cb58] px-3 py-1.5 font-mono text-xs font-extrabold text-[#2a1f18] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {skillBought ? (
                    'SOLD'
                  ) : hasDiscount && skillPrice < rawSkillCost ? (
                    <span>
                      <span className="mr-1 line-through opacity-55">{rawSkillCost}g</span>
                      {skillPrice}g
                    </span>
                  ) : (
                    `${skillPrice}g`
                  )}
                </button>
              </div>
            )}

            {/* Full Repair Tonic */}
            <div className="flex items-center justify-between gap-3 rounded-[4px] border-2 border-[#b4c4b2] bg-[#edf3ec] p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] bg-[#496b50] text-[#fbf4e4]">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-extrabold leading-tight text-[#2a1f18]">
                    Warm Cider Tonic
                  </div>
                  <div className="text-xs leading-snug text-[#4b5c4d]">
                    Restore 50% HP immediately.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={tonicBought || gold < tonicPrice || hp >= maxHp}
                onClick={() => {
                  setTonicBought(true);
                  onBuyTonic();
                }}
                className="cutout-btn min-h-[44px] min-w-[64px] shrink-0 border-2 border-[#2a1f18] bg-[#f4cb58] px-3 py-1.5 font-mono text-xs font-extrabold text-[#2a1f18] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {tonicBought ? (
                  'USED'
                ) : hasDiscount && tonicPrice < TONIC_COST ? (
                  <span>
                    <span className="mr-1 line-through opacity-55">{TONIC_COST}g</span>
                    {tonicPrice}g
                  </span>
                ) : (
                  `${tonicPrice}g`
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Shop Button */}
      <button
        type="button"
        onClick={onLeave}
        className="cutout-btn inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-6 sm:px-8 py-2.5 sm:py-3 font-display text-base sm:text-lg font-extrabold text-[#2a1f18] cursor-pointer"
      >
        <span>Return to District Map</span>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </button>

      {inspectingSkill && shopSkill && equippedSkills && onBuySkill && (
        <SkillReplaceModal
          newSkill={shopSkill}
          equippedSkills={equippedSkills}
          confirmLabel={`Buy & Replace (${skillPrice}g)`}
          onConfirm={(replaceIndex) => {
            setInspectingSkill(false);
            setSkillBought(true);
            onBuySkill(shopSkill, replaceIndex, skillPrice);
          }}
          onCancel={() => setInspectingSkill(false)}
        />
      )}
    </div>
  );
};
