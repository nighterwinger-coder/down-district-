import React from 'react';
import { Shield, Skull, Star, Sword } from 'lucide-react';
import { ELEMENT_META } from '../game/data';
import { DamagePopup, EnemyInstance, HeroDefinition } from '../game/types';
import { ElementIcon, EnemyIllustration, HeroPortrait } from './CardArt';

interface FloatingPopupsProps {
  popups: DamagePopup[];
}

const FloatingPopups: React.FC<FloatingPopupsProps> = ({ popups }) => (
  <>
    {popups.map((p) => {
      if (p.variant === 'weak') {
        return (
          <div
            key={p.id}
            className="animate-damage-float pointer-events-none absolute top-4 z-40 flex flex-col items-center"
            style={{ left: `calc(50% + ${p.offsetX}px)` }}
          >
            {/* Spiky paper sunburst badge */}
            <div className="relative flex flex-col items-center justify-center px-5 py-2.5">
              <svg
                viewBox="0 0 160 110"
                className="absolute inset-0 h-full w-full drop-shadow-[0_4px_0_rgba(42,31,24,0.45)]"
                aria-hidden="true"
              >
                <polygon
                  points="80,2 96,28 134,12 122,42 158,52 126,68 144,98 104,84 82,108 64,84 22,96 38,68 4,50 40,40 28,12 64,28"
                  fill="#f3b63a"
                  stroke="#a33327"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="relative font-display text-2xl font-extrabold leading-none text-[#7c1d15] tabular-nums drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                {p.text}
              </span>
              {p.subtext && (
                <span className="relative mt-0.5 text-[10px] font-extrabold tracking-wider text-[#2a1f18]">
                  {p.subtext}
                </span>
              )}
            </div>
          </div>
        );
      }

      if (p.variant === 'one-more') {
        return (
          <div
            key={p.id}
            className="animate-ribbon-pop pointer-events-none absolute -top-10 z-50 whitespace-nowrap"
            style={{ left: `calc(50% + ${p.offsetX}px)` }}
          >
            <div className="paper-shadow-md border-2 border-[#2a1f18] bg-[#f4cb58] px-4 py-1 text-sm font-extrabold tracking-wide text-[#2a1f18] -rotate-2">
              {p.text}
            </div>
          </div>
        );
      }

      const colorMap = {
        damage: 'text-[#fff5e4] bg-[#a8382c] border-[#2a1f18]',
        block: 'text-[#eef6fa] bg-[#3f6a86] border-[#2a1f18]',
        heal: 'text-[#f2faef] bg-[#496b50] border-[#2a1f18]',
        energy: 'text-[#2a1f18] bg-[#f5cb66] border-[#2a1f18]',
      };

      return (
        <div
          key={p.id}
          className="animate-damage-float pointer-events-none absolute top-10 z-40"
          style={{ left: `calc(50% + ${p.offsetX}px)` }}
        >
          <div
            className={`paper-shadow-sm border-2 px-3 py-1 font-mono text-lg font-bold tabular-nums leading-none ${colorMap[p.variant]}`}
          >
            {p.text}
          </div>
        </div>
      );
    })}
  </>
);

interface HeroCombatCardProps {
  hero: HeroDefinition;
  hp: number;
  maxHp: number;
  block: number;
  energy: number;
  maxEnergy: number;
  lungeKey: number;
  hitKey: number;
  guardKey: number;
  lastAnim: 'idle' | 'lunge' | 'hit' | 'guard';
  oneMoreActive: boolean;
  popups: DamagePopup[];
}

export const HeroCombatCard: React.FC<HeroCombatCardProps> = ({
  hero,
  hp,
  maxHp,
  block,
  energy,
  maxEnergy,
  lungeKey,
  hitKey,
  guardKey,
  lastAnim,
  oneMoreActive,
  popups,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));

  return (
    <div className="relative flex flex-row-reverse sm:flex-col items-center gap-3 sm:gap-0">
      {/* Turn indicator / HP & EP bar (beside card on phones, above card on desktop) */}
      <div className="sm:mb-2 flex items-center gap-2">
        <div className="flex flex-col items-start paper-shadow-sm bg-[#f5ecd7] border-2 border-[#2a1f18] px-2.5 py-1.5 sm:px-3 min-w-[132px] sm:min-w-[168px]">
          <div className="flex w-full items-center justify-between gap-2 sm:gap-3 text-[11px] font-bold text-[#2a1f18]">
            <span>HP</span>
            <span className="font-mono tabular-nums">
              {hp}/{maxHp}
            </span>
          </div>
          <div className="mt-1 h-2 sm:h-2.5 w-full overflow-hidden border border-[#2a1f18] bg-[#40342b]">
            <div
              className="h-full bg-[#629659] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
          <div className="mt-1.5 flex w-full items-center justify-between gap-1.5">
            <div className="flex items-center gap-1" aria-label={`Energy ${energy} of ${maxEnergy}`}>
              <span className="mr-0.5 sm:mr-1 text-[10px] font-bold text-[#594638]">EP</span>
              {Array.from({ length: Math.max(maxEnergy, energy) }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full border-[1.5px] border-[#2a1f18] transition-colors ${
                    i < energy
                      ? oneMoreActive
                        ? 'bg-[#f4cb58]'
                        : 'bg-[#4f8eb0]'
                      : 'bg-[#cbbba0]'
                  }`}
                />
              ))}
            </div>
            {block > 0 && (
              <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-bold text-[#2c4f69] tabular-nums">
                <Shield className="h-3.5 w-3.5 fill-[#d3e2ec]" />
                {block}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Floating tarot hero card */}
      <div
        key={`hero-${lastAnim}-${lungeKey}-${hitKey}-${guardKey}`}
        className="relative"
      >
        <div
          className={`relative ${
            lastAnim === 'lunge'
              ? 'animate-lunge-hero'
              : lastAnim === 'hit'
              ? 'animate-hit-shake'
              : lastAnim === 'guard'
              ? 'animate-guard-pop'
              : ''
          }`}
        >
          <div
            className={`animate-float-hero card-paper-hero paper-shadow-lg relative w-[104px] sm:w-[196px] md:w-[212px] aspect-[3/3.8] sm:aspect-[3/4.1] rounded-[6px] border-[2.5px] sm:border-[3px] border-[#2a1f18] p-1.5 sm:p-2.5 ${
              oneMoreActive ? 'ring-4 ring-[#f4cb58]' : ''
            }`}
          >
            {/* Double tarot inner border */}
            <div className={`relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border-[1.5px] border-[#597d94] ${hero.id === 'mina' ? 'bg-[#f4ebd3]' : 'bg-[#efe3ca]'}`}>
              <div className="relative flex-1 overflow-hidden">
                <HeroPortrait
                  heroId={hero.id}
                  fit={hero.id === 'mina' ? 'contain' : 'cover'}
                  className="h-full w-full"
                />
                {/* Subtle corner star emblems */}
                <span className="absolute left-1 top-1 sm:left-1.5 sm:top-1.5 text-[9px] sm:text-[11px] font-bold text-[#3f6a86]">
                  ✦
                </span>
                <span className="absolute right-1 top-1 sm:right-1.5 sm:top-1.5 text-[9px] sm:text-[11px] font-bold text-[#3f6a86]">
                  ✦
                </span>
              </div>
              <div className="border-t-[1.5px] border-[#597d94] bg-[#f7eed8] px-1 sm:px-2 py-0.5 sm:py-1 text-center">
                <div className="font-display text-[10px] sm:text-sm font-bold leading-tight text-[#2a1f18] truncate">
                  {hero.name}
                </div>
                <div className="hidden sm:block text-[10px] font-medium text-[#594638] leading-tight">
                  {hero.title}
                </div>
              </div>
            </div>

            {/* Active ONE MORE ribbon on hero card */}
            {oneMoreActive && (
              <div className="paper-shadow-sm absolute -right-3 sm:-right-5 top-2 sm:top-5 z-30 border-2 border-[#2a1f18] bg-[#f4cb58] px-1.5 sm:px-2.5 py-0.5 text-[9px] sm:text-[11px] font-extrabold tracking-wide text-[#2a1f18] rotate-6 whitespace-nowrap">
                ONE MORE!
              </div>
            )}

            {/* Shield overlay crest when defending */}
            {block > 0 && (
              <div className="paper-shadow-sm absolute -left-2.5 sm:-left-4 bottom-5 sm:bottom-8 z-30 flex items-center gap-0.5 sm:gap-1 border-2 border-[#2a1f18] bg-[#3f6a86] px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs font-bold text-[#f7f2e4] font-mono tabular-nums -rotate-6">
                <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {block}
              </div>
            )}
          </div>
        </div>

        {/* Soft ground shadow beneath floating hero card */}
        <div
          aria-hidden="true"
          className="card-ground-shadow animate-shadow-hero pointer-events-none mx-auto mt-1 sm:mt-2.5 h-2.5 sm:h-4 w-[78%] sm:w-[82%]"
        />
      </div>

      <FloatingPopups popups={popups} />
    </div>
  );
};

interface EnemyCombatCardProps {
  enemy: EnemyInstance;
  index: number;
  selected: boolean;
  canTarget: boolean;
  onSelect: () => void;
  popups: DamagePopup[];
}

export const EnemyCombatCard: React.FC<EnemyCombatCardProps> = ({
  enemy,
  index,
  selected,
  canTarget,
  onSelect,
  popups,
}) => {
  const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
  const intent = enemy.intents[enemy.intentIndex % enemy.intents.length];
  const weakMeta = ELEMENT_META[enemy.weakness];

  const hasDamage = Boolean(intent.damage);
  const hasBlock = Boolean(intent.block);
  const damageText =
    intent.kind === 'MULTI' && intent.damage && intent.hits
      ? `${intent.damage}×${intent.hits}`
      : `${intent.damage ?? 0}`;
  const intentNumber = hasDamage ? damageText : `+${intent.block ?? 0}`;

  const isBoss = enemy.tier === 'BOSS';

  return (
    <div
      className={`relative flex flex-col items-center transition-opacity duration-200 ${
        enemy.defeated ? 'pointer-events-none animate-card-defeat' : ''
      }`}
    >
      {/* Enemy HP Bar */}
      <div className="mb-1.5 sm:mb-2 flex flex-col items-center w-full">
        <div
          className={`paper-shadow-sm border-2 border-[#2a1f18] bg-[#f4ece0] px-1.5 sm:px-2.5 py-0.5 sm:py-1 ${
            isBoss ? 'w-[106px] sm:w-auto sm:min-w-[178px]' : 'w-[92px] sm:w-auto sm:min-w-[138px]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 sm:gap-2 text-[9px] sm:text-[11px] font-bold text-[#2a1f18]">
            <span className="truncate max-w-[54px] sm:max-w-[100px]">{enemy.name}</span>
            <span className="font-mono tabular-nums text-[8px] sm:text-[10px] shrink-0">
              {enemy.hp}/{enemy.maxHp}
            </span>
          </div>
          <div className="mt-0.5 sm:mt-1 h-1.5 sm:h-2 w-full overflow-hidden border border-[#2a1f18] bg-[#3f343c]">
            <div
              className="h-full bg-[#b83b32] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Clickable Enemy Card Container */}
      <button
        type="button"
        onClick={onSelect}
        disabled={!canTarget || enemy.defeated}
        aria-label={`Target ${enemy.name}, ${enemy.hp} HP, weak to ${enemy.weakness}`}
        className={`group relative text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] rounded-[6px] ${
          canTarget && !enemy.defeated ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Target selection chevron */}
        {selected && !enemy.defeated && (
          <div className="pointer-events-none absolute -top-6 sm:-top-9 left-1/2 z-30 -translate-x-1/2">
            <div className="paper-shadow-sm border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#f4cb58] px-1.5 sm:px-2 py-[1px] sm:py-0.5 text-[8px] sm:text-[10px] font-extrabold text-[#2a1f18] whitespace-nowrap">
              TARGET ▼
            </div>
          </div>
        )}

        {/* Outer animation wrapper for lunge / shake */}
        <div
          key={`en-${enemy.lastAnim ?? 'idle'}-${enemy.lungeAnimKey}-${enemy.hitAnimKey}-${enemy.guardAnimKey}`}
          className={`${
            enemy.lastAnim === 'lunge'
              ? 'animate-lunge-enemy'
              : enemy.lastAnim === 'hit'
              ? 'animate-hit-shake'
              : enemy.lastAnim === 'guard'
              ? 'animate-guard-pop'
              : ''
          }`}
        >
          {/* Card body with idle float OR knocked-down flat tilt */}
          <div
            className={`card-paper-enemy paper-shadow-lg relative rounded-[6px] border-[2.5px] sm:border-[3px] p-1 sm:p-2 transition-all duration-150 ${
              isBoss
                ? 'w-[106px] sm:w-[196px] md:w-[214px] aspect-[3/3.7] sm:aspect-[3/4.05]'
                : 'w-[92px] sm:w-[162px] md:w-[176px] aspect-[3/3.7] sm:aspect-[3/4.05]'
            } ${
              enemy.downed
                ? 'card-down-state border-[#594638]'
                : selected
                ? 'border-[#e3a73b] ring-2 sm:ring-4 ring-[#f4cb58]/60 ' +
                  (index % 2 === 0 ? 'animate-float-enemy' : 'animate-float-enemy-alt')
                : 'border-[#2a1f18] hover:border-[#d99d3b] ' +
                  (index % 2 === 0 ? 'animate-float-enemy' : 'animate-float-enemy-alt')
            }`}
          >
            {/* Inner decorative tarot frame */}
            <div
              className={`relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border-[1.5px] border-[#826491] ${
                enemy.artId === 'alley_imp' ? 'bg-[#e7dfec]' : 'bg-[#ede4ef]'
              }`}
            >
              <div
                className={`relative flex-1 flex items-center justify-center overflow-hidden ${
                  enemy.artId === 'alley_imp' ? 'p-0' : 'p-0.5 sm:p-1'
                }`}
              >
                <EnemyIllustration artId={enemy.artId} className="h-full w-full object-contain" />
                {enemy.defeated && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1e1522]/45">
                    <Skull className="h-8 w-8 sm:h-12 sm:w-12 text-[#f3e9d4]" />
                  </div>
                )}
              </div>

              {/* Weakness strip anchored at bottom of card */}
              <div
                className="flex items-center justify-center gap-0.5 sm:gap-1 border-t-[1.5px] border-[#2a1f18] px-0.5 sm:px-1.5 py-0.5 sm:py-1 text-[8px] sm:text-[10px] md:text-[11px] font-extrabold tracking-tight sm:tracking-wide whitespace-nowrap"
                style={{
                  backgroundColor: weakMeta.bg,
                  color: weakMeta.color,
                }}
              >
                <ElementIcon element={enemy.weakness} className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span>
                  <span className="hidden sm:inline">WEAK: </span>
                  {weakMeta.label}
                </span>
              </div>
            </div>

            {/* Intent Pennant badge at top-left (only when standing) */}
            {!enemy.downed && !enemy.defeated && (
              <div
                className={`paper-shadow-sm absolute -left-2 -top-2 sm:-left-3 sm:-top-3 z-20 flex flex-col items-center border-[1.5px] sm:border-2 border-[#2a1f18] px-1 sm:px-2 py-0.5 sm:py-1 leading-none ${
                  intent.kind === 'DEFEND_BUFF'
                    ? 'bg-[#3f6a86] text-[#f5f0e2]'
                    : intent.kind === 'HEAVY'
                    ? 'bg-[#942620] text-[#fff2d9]'
                    : 'bg-[#b83b32] text-[#fff4e3]'
                }`}
              >
                {hasBlock && hasDamage ? (
                  <div className="flex flex-col items-center gap-0.5 font-mono text-[9px] sm:text-xs font-extrabold tabular-nums">
                    <span className="flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                      <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />+{intent.block}
                    </span>
                    <span className="flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                      <Sword className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                      {damageText}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="flex items-center gap-0.5 sm:gap-1 text-[7px] sm:text-[9px] font-bold tracking-wider uppercase">
                      {hasBlock ? (
                        <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      ) : (
                        <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      )}
                      {hasBlock ? 'GUARD' : 'ATK'}
                    </span>
                    <span className="mt-0.5 font-mono text-[11px] sm:text-sm font-extrabold tabular-nums">
                      {intentNumber}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Enemy block badge */}
            {enemy.block > 0 && !enemy.defeated && (
              <div className="paper-shadow-sm absolute -right-1.5 -top-2 sm:-right-2.5 sm:-top-2.5 z-20 flex items-center gap-0.5 border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#3f6a86] px-1 sm:px-1.5 py-0.5 font-mono text-[9px] sm:text-[11px] font-bold text-[#f7f2e4] tabular-nums">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {enemy.block}
              </div>
            )}

            {/* Tier ribbon for Elite / Boss */}
            {enemy.tier !== 'NORMAL' && (
              <div
                className={`paper-shadow-sm absolute -right-1 sm:-right-2 bottom-6 sm:bottom-9 z-20 border-[1.5px] sm:border-2 border-[#2a1f18] px-1 sm:px-1.5 py-0.5 text-[7px] sm:text-[9px] font-extrabold tracking-wider ${
                  isBoss ? 'bg-[#d99b38] text-[#2a1f18]' : 'bg-[#6b4275] text-[#f7edf9]'
                }`}
              >
                {enemy.tier}
              </div>
            )}
          </div>
        </div>

        {/* Knocked Down spinning stars & DOWN! paper ribbon */}
        {enemy.downed && !enemy.defeated && (
          <>
            <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2">
              <div className="animate-dizzy-orbit relative h-9 w-9 sm:h-12 sm:w-12">
                <Star className="absolute left-0 top-1 h-3 w-3 sm:h-4 sm:w-4 fill-[#f5c84c] text-[#2a1f18]" />
                <Star className="absolute right-0 top-2 h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 fill-[#f5e396] text-[#2a1f18]" />
                <Star className="absolute bottom-0 left-3 h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 fill-[#f5c84c] text-[#2a1f18]" />
              </div>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 -rotate-6">
              <div className="paper-shadow-md border-2 border-[#2a1f18] bg-[#f4cb58] px-2 sm:px-3 py-0.5 sm:py-1 font-display text-xs sm:text-base font-extrabold tracking-wide text-[#2a1f18] whitespace-nowrap">
                DOWN!
              </div>
            </div>
          </>
        )}
        {/* Soft ground shadow beneath floating enemy card */}
        <div
          aria-hidden="true"
          className={`card-ground-shadow pointer-events-none mx-auto mt-1 sm:mt-2.5 h-2.5 sm:h-4 transition-all duration-300 ${
            enemy.defeated
              ? 'w-[40%] opacity-0'
              : enemy.downed
              ? 'w-[96%] opacity-70 scale-y-110'
              : index % 2 === 0
              ? 'w-[80%] animate-shadow-enemy'
              : 'w-[80%] animate-shadow-enemy-alt'
          }`}
        />
      </button>

      <FloatingPopups popups={popups} />
    </div>
  );
};
