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
        <div className="tac-panel-dark relative order-3 flex w-full sm:order-none sm:w-auto items-center gap-3 rounded-[4px] border border-[#263547] px-3.5 sm:px-5 py-2 sm:py-2.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#10b981]"
          />
          <Store className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#34d399]" />
          <div>
            <h1 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-[#f4f7fa]">
              {roomTitle}
            </h1>
            <div className="text-[11px] sm:text-xs font-medium text-[#9bb0c4]">
              Rest on the bench or spend Gold on upgrades
            </div>
          </div>
        </div>

        <div className="tac-panel-dark flex items-center gap-3 sm:gap-4 rounded-[4px] border border-[#263547] px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-xs sm:text-sm font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[#f87171]">
            <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#dc3545] text-[#dc3545]" />
            {hp}/{maxHp}
          </span>
          <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[#f4b942]">
            <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {gold}g
          </span>
        </div>

        {/* Reserved top-right slot for floating Pause & Mute buttons on small phones */}
        <div aria-hidden="true" className="h-9 w-[82px] shrink-0 sm:hidden" />
      </div>

      {/* Main Two-Panel Layout */}
      <div className="grid w-full max-w-[920px] grid-cols-1 gap-4 sm:gap-5 md:grid-cols-5 items-stretch">
        {/* Corner Bench Recovery Panel */}
        <div className="tac-panel-dark relative md:col-span-2 flex flex-col justify-between rounded-[5px] border border-[#10b981]/40 p-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] bg-[#10b981]"
          />
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-extrabold text-[#f4f7fa]">
              <Coffee className="h-5 w-5 text-[#34d399]" />
              <span>Corner Bench</span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-[#c5d1de] leading-relaxed">
              Take a breather beneath the warm streetlamp. Restore{' '}
              <strong className="font-mono text-[#34d399]">{healAmount} HP</strong> (35% of max HP) for free.
            </p>
          </div>
          <button
            type="button"
            disabled={rested || hp >= maxHp}
            onClick={() => {
              setRested(true);
              onRestHeal();
            }}
            className="tac-btn mt-4 sm:mt-5 min-h-[44px] w-full rounded-[4px] border border-[#0f1722] bg-[#10b981] hover:bg-[#34d399] px-4 py-2.5 font-display text-sm font-extrabold text-[#0f1722] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {rested ? 'Rested (+HP)' : hp >= maxHp ? 'HP Already Full' : `Rest & Heal +${healAmount} HP`}
          </button>
        </div>

        {/* Shop Inventory */}
        <div className="tac-panel-light relative md:col-span-3 flex flex-col gap-3 rounded-[5px] p-5 text-[#0f1722]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] bg-[#38bdf8]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#0f1722]">
              District Supply & Stickers
            </h2>
            {hasDiscount && (
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#0f1722]">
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
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-[#c5d1de] bg-white p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722] text-[#f8fafc]"
                      style={{ backgroundColor: sticker.tint }}
                    >
                      <StickerIcon icon={sticker.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-extrabold leading-tight text-[#0f1722]">
                        {sticker.name}
                      </div>
                      <div className="text-xs leading-snug text-[#4b5c6e]">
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
                    className="tac-btn min-h-[42px] min-w-[66px] shrink-0 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-3 py-1.5 font-mono text-xs font-extrabold text-[#0f1722] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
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

            {/* Skill Manual For Sale */}
            {shopSkill && equippedSkills && onBuySkill && (
              <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[#0ea5e9]/45 bg-[#eef7fc] p-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722] bg-[#0ea5e9] text-[#f8fafc]">
                    <Swords className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="font-display text-sm font-extrabold leading-tight text-[#0f1722]">
                      Skill Manual: {shopSkill.name}
                    </div>
                    <SkillBadgeRow ability={shopSkill} />
                    <div className="text-xs leading-snug text-[#4b5c6e]">
                      {shopSkill.description}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={skillBought || gold < skillPrice}
                  onClick={() => setInspectingSkill(true)}
                  className="tac-btn min-h-[42px] min-w-[66px] shrink-0 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-3 py-1.5 font-mono text-xs font-extrabold text-[#0f1722] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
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

            {/* Warm Cider Tonic */}
            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[#10b981]/40 bg-[#ecfdf5] p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722] bg-[#10b981] text-[#0f1722]">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-extrabold leading-tight text-[#0f1722]">
                    Warm Cider Tonic
                  </div>
                  <div className="text-xs leading-snug text-[#4b5c6e]">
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
                className="tac-btn min-h-[42px] min-w-[66px] shrink-0 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-3 py-1.5 font-mono text-xs font-extrabold text-[#0f1722] tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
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
        className="tac-btn inline-flex min-h-[46px] max-w-full items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-6 sm:px-8 py-2.5 font-display text-base sm:text-lg font-extrabold text-[#0f1722] cursor-pointer"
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
