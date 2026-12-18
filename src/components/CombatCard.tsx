import React from 'react';
import { Anchor, Flame, Shield, Skull, Snowflake, Star, Sword } from 'lucide-react';
import { ELEMENT_META, getEnemyBreakMax } from '../game/data';
import { getActiveStatusEntries, getChilledDamage, getStatusStacks } from '../game/statuses';
import { DamagePopup, EnemyInstance, HeroDefinition, StatusId } from '../game/types';
import { ElementIcon, EnemyIllustration, hasRasterEnemyArt, HeroPortrait } from './CardArt';
import { StatusIcon } from './StatusBadge';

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
            className="animate-damage-float pointer-events-none absolute top-2 z-40 flex flex-col items-center"
            style={{ left: `calc(50% + ${p.offsetX}px)` }}
          >
            {/* Spiky paper sunburst badge */}
            <div className="relative flex flex-col items-center justify-center px-3.5 py-2">
              <svg
                viewBox="0 0 160 110"
                className="absolute inset-0 h-full w-full drop-shadow-[0_3px_0_rgba(42,31,24,0.45)]"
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
              <span className="relative font-display text-lg sm:text-xl font-extrabold leading-none text-[#7c1d15] tabular-nums drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                {p.text}
              </span>
              {p.subtext && (
                <span className="relative mt-0.5 text-[8px] sm:text-[9px] font-extrabold tracking-wider text-[#2a1f18]">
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
            className="animate-ribbon-pop pointer-events-none absolute -top-8 z-50 whitespace-nowrap"
            style={{ left: `calc(50% + ${p.offsetX}px)` }}
          >
            <div className="paper-shadow-md border-2 border-[#2a1f18] bg-[#f4cb58] px-3 py-0.5 text-xs font-extrabold tracking-wide text-[#2a1f18] -rotate-2">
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
          className="animate-damage-float pointer-events-none absolute top-6 z-40"
          style={{ left: `calc(50% + ${p.offsetX}px)` }}
        >
          <div
            className={`paper-shadow-sm border-2 px-2.5 py-0.5 font-mono text-sm sm:text-base font-bold tabular-nums leading-none ${colorMap[p.variant]}`}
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
  retaliate?: number;
  burnRetaliate?: number;
  energy: number;
  maxEnergy: number;
  lungeKey: number;
  hitKey: number;
  guardKey: number;
  lastAnim: 'idle' | 'lunge' | 'hit' | 'guard';
  oneMoreActive: boolean;
  compactMobile?: boolean;
  popups: DamagePopup[];
}

export const HeroCombatCard: React.FC<HeroCombatCardProps> = ({
  hero,
  hp,
  maxHp,
  block,
  retaliate = 0,
  burnRetaliate = 0,
  energy,
  maxEnergy,
  lungeKey,
  hitKey,
  guardKey,
  lastAnim,
  oneMoreActive,
  compactMobile = false,
  popups,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));

  return (
    <div className="relative flex flex-row-reverse sm:flex-col items-center gap-2.5 sm:gap-0">
      {/* Compact Hero HP & EP bar (beside card on phones, above card on desktop) */}
      <div className="sm:mb-1.5 flex items-center">
        <div className="flex flex-col items-start paper-shadow-sm bg-[#f5ecd7] border-[1.5px] sm:border-2 border-[#2a1f18] px-2 py-1 min-w-[112px] sm:w-[116px] md:w-[144px]">
          <div className="flex w-full items-center justify-between gap-2 text-[9px] sm:text-[10px] font-bold text-[#2a1f18] leading-none">
            <span>HP</span>
            <span className="font-mono tabular-nums">
              {hp}/{maxHp}
            </span>
          </div>
          <div className="mt-1 h-1.5 sm:h-2 w-full overflow-hidden border border-[#2a1f18] bg-[#40342b]">
            <div
              className="h-full bg-[#629659] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
          <div className="mt-1 flex w-full items-center justify-between gap-1">
            <div
              className="flex items-center gap-0.5 sm:gap-1"
              aria-label={`Energy ${energy} of ${maxEnergy}`}
            >
              <span className="mr-0.5 text-[8px] sm:text-[9px] font-bold text-[#594638]">
                EP
              </span>
              {Array.from({ length: Math.max(maxEnergy, energy) }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border border-[#2a1f18] transition-colors ${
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
              <span className="inline-flex items-center gap-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-[#2c4f69] tabular-nums leading-none">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#d3e2ec]" />
                {block}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Upright grounded tarot hero card */}
      <div
        key={`hero-${lastAnim}-${lungeKey}-${hitKey}-${guardKey}`}
        className="relative"
      >
        {/* Soft oval shadow directly beneath bottom edge */}
        <div
          aria-hidden="true"
          className="card-ground-shadow pointer-events-none absolute left-1/2 -bottom-1.5 sm:-bottom-2 -translate-x-1/2 z-0 h-2.5 sm:h-3.5 w-[110%] opacity-85"
        />

        <div
          className={`relative z-10 ${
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
            className={`card-paper-hero paper-shadow-lg relative w-auto aspect-[3/4] rounded-[5px] sm:rounded-[6px] border-[2px] sm:border-[2.5px] border-[#2a1f18] p-1 sm:p-1.5 ${
              compactMobile
                ? 'h-[clamp(76px,12.2dvh,106px)] sm:h-[clamp(138px,24dvh,188px)]'
                : 'h-[clamp(92px,14.8dvh,122px)] sm:h-[clamp(138px,24dvh,188px)]'
            } ${
              oneMoreActive ? 'ring-3 sm:ring-4 ring-[#f4cb58]' : ''
            }`}
          >
            {/* Double tarot inner border */}
            <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border-[1.5px] border-[#597d94] bg-[#f4ebd3]">
              <div className="relative flex-1 overflow-hidden">
                <HeroPortrait
                  heroId={hero.id}
                  fit="contain"
                  className="h-full w-full"
                />
                <span className="absolute left-1 top-0.5 text-[7px] sm:text-[9px] font-bold text-[#3f6a86]">
                  ✦
                </span>
                <span className="absolute right-1 top-0.5 text-[7px] sm:text-[9px] font-bold text-[#3f6a86]">
                  ✦
                </span>
              </div>
              <div className="border-t-[1.5px] border-[#597d94] bg-[#f7eed8] px-1 py-0.5 text-center">
                <div className="font-display text-[8.5px] sm:text-xs font-bold leading-tight text-[#2a1f18] truncate">
                  {hero.name}
                </div>
                <div className="hidden sm:block text-[8.5px] font-medium text-[#594638] leading-tight truncate">
                  {hero.title}
                </div>
              </div>
            </div>

            {/* Active ONE MORE ribbon on hero card */}
            {oneMoreActive && (
              <div className="paper-shadow-sm absolute -right-2 sm:-right-3 -top-1.5 sm:top-2 z-30 border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#f4cb58] px-1 sm:px-2 py-0.5 text-[7.5px] sm:text-[9px] font-extrabold tracking-wide text-[#2a1f18] rotate-6 whitespace-nowrap">
                ONE MORE!
              </div>
            )}

            {/* Shield / Counter overlay crests when defending */}
            {block > 0 && (
              <div className="paper-shadow-sm absolute -left-2 sm:-left-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#3f6a86] px-1 sm:px-1.5 py-0.5 text-[8.5px] sm:text-[10px] font-bold text-[#f7f2e4] font-mono tabular-nums -rotate-6">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {block}
              </div>
            )}
            {retaliate > 0 && (
              <div className="paper-shadow-sm absolute -right-2 sm:-right-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#b83b32] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#fff4e3] font-mono tabular-nums rotate-6 whitespace-nowrap">
                <Sword className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                +{retaliate}
              </div>
            )}
            {burnRetaliate > 0 && (
              <div
                title={`Enemies that attack you before your next turn get +${burnRetaliate} Burn (once per attacking enemy).`}
                className={`paper-shadow-sm absolute -right-2 sm:-right-3 z-30 flex items-center gap-0.5 border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#c94b28] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#fff4e3] font-mono tabular-nums rotate-6 whitespace-nowrap ${
                  retaliate > 0 ? 'bottom-8 sm:bottom-11' : 'bottom-3 sm:bottom-5'
                }`}
              >
                <Flame className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                +{burnRetaliate}
              </div>
            )}
          </div>
        </div>
      </div>

      <FloatingPopups popups={popups} />
    </div>
  );
};

function getDepthVars(index: number, total: number): {
  mobY: string;
  mobScale: string;
  deskY: string;
  deskScale: string;
  zIndex: number;
} {
  if (total <= 1) {
    return {
      mobY: '0px',
      mobScale: '1',
      deskY: '-16px',
      deskScale: '0.96',
      zIndex: 4,
    };
  }
  if (total === 2) {
    return index === 0
      ? { mobY: '0px', mobScale: '1', deskY: '0px', deskScale: '1', zIndex: 5 }
      : {
          mobY: '-10px',
          mobScale: '0.92',
          deskY: '-34px',
          deskScale: '0.90',
          zIndex: 3,
        };
  }
  if (total === 3) {
    const slots = [
      { mobY: '-2px', mobScale: '0.91', deskY: '0px', deskScale: '1', zIndex: 6 },
      {
        mobY: '-8px',
        mobScale: '0.89',
        deskY: '-40px',
        deskScale: '0.88',
        zIndex: 3,
      },
      { mobY: '0px', mobScale: '1', deskY: '-18px', deskScale: '0.95', zIndex: 5 },
    ];
    return slots[index % slots.length];
  }

  // 4+ enemies: alternating foreground/background stagger on desktop; flat & safe on phone 2x2 grid
  const slots = [
    { mobY: '0px', mobScale: '0.96', deskY: '0px', deskScale: '1', zIndex: 6 },
    {
      mobY: '-2px',
      mobScale: '0.94',
      deskY: '-42px',
      deskScale: '0.87',
      zIndex: 3,
    },
    { mobY: '0px', mobScale: '1', deskY: '-16px', deskScale: '0.95', zIndex: 5 },
    {
      mobY: '-1px',
      mobScale: '0.97',
      deskY: '-48px',
      deskScale: '0.85',
      zIndex: 2,
    },
  ];
  return slots[index % slots.length];
}

interface EnemyCombatCardProps {
  enemy: EnemyInstance;
  index: number;
  totalEnemies: number;
  selected: boolean;
  canTarget: boolean;
  onSelect: () => void;
  popups: DamagePopup[];
  className?: string;
  inspectedStatus?: { enemyUid: string; statusId: StatusId } | null;
  onInspectStatus?: (
    enemyUid: string,
    enemyName: string,
    statusId: StatusId,
    stacks: number,
    mode: 'hover' | 'tap'
  ) => void;
  onLeaveStatus?: (enemyUid: string, statusId: StatusId) => void;
}

export const EnemyCombatCard: React.FC<EnemyCombatCardProps> = ({
  enemy,
  index,
  totalEnemies,
  selected,
  canTarget,
  onSelect,
  popups,
  className = '',
  inspectedStatus,
  onInspectStatus,
  onLeaveStatus,
}) => {
  const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
  const intent = enemy.intents[enemy.intentIndex % enemy.intents.length];
  const weakMeta = ELEMENT_META[enemy.weakness];
  const breakMax = getEnemyBreakMax(enemy);
  const breakCount = Math.max(0, Math.min(breakMax, enemy.breakCount ?? 0));
  const activeStatuses = getActiveStatusEntries(enemy.statuses);
  const chillStacks = getStatusStacks(enemy.statuses, 'chill');
  const isFrozen = Boolean(enemy.frozen);

  const hasDamage = Boolean(intent.damage);
  const hasBlock = Boolean(intent.block);
  const chilledDamage =
    intent.damage !== undefined ? getChilledDamage(intent.damage, enemy.statuses) : undefined;
  const isChilled = Boolean(hasDamage && chillStacks > 0 && chilledDamage !== intent.damage);
  const damageText =
    intent.kind === 'MULTI' && chilledDamage !== undefined && intent.hits
      ? `${chilledDamage}×${intent.hits}`
      : `${chilledDamage ?? 0}`;
  const intentNumber = hasDamage ? damageText : `+${intent.block ?? 0}`;

  const isBoss = enemy.tier === 'BOSS';
  const depth = getDepthVars(index, totalEnemies);

  return (
    <div
      style={
        {
          '--mob-y': depth.mobY,
          '--mob-scale': depth.mobScale,
          '--desk-y': depth.deskY,
          '--desk-scale': depth.deskScale,
          zIndex: selected ? 15 : depth.zIndex,
        } as React.CSSProperties
      }
      className={`enemy-depth-slot relative flex flex-col items-center transition-opacity duration-200 ${
        enemy.defeated ? 'pointer-events-none animate-card-defeat' : ''
      } ${className}`}
    >
      {/* Target selection chevron above HP bar */}
      {selected && !enemy.defeated && (
        <div className="pointer-events-none absolute -top-3.5 sm:-top-5 left-1/2 z-30 -translate-x-1/2">
          <div className="paper-shadow-sm border-[1.5px] border-[#2a1f18] bg-[#f4cb58] px-1 sm:px-1.5 py-[1px] text-[7px] sm:text-[8.5px] font-extrabold text-[#2a1f18] whitespace-nowrap leading-none">
            TARGET ▼
          </div>
        </div>
      )}

      {/* Scaled Enemy HP Bar + Break Pips */}
      <div
        className={`flex flex-col items-center w-full ${
          totalEnemies >= 4 ? 'mb-0.5 sm:mb-1.5' : 'mb-1 sm:mb-1.5'
        }`}
      >
        <div
          className={`paper-shadow-sm border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#f4ece0] px-1.5 py-0.5 w-fit ${
            isBoss
              ? 'min-w-[94px] sm:min-w-[122px] md:min-w-[152px]'
              : totalEnemies >= 4
              ? 'min-w-[82px] sm:min-w-[104px] md:min-w-[126px]'
              : 'min-w-[84px] sm:min-w-[110px] md:min-w-[136px]'
          }`}
        >
          <div className="text-center text-[8px] sm:text-[9.5px] font-bold text-[#2a1f18] leading-tight whitespace-nowrap">
            {enemy.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <div className="h-1.5 flex-1 min-w-[38px] overflow-hidden border border-[#2a1f18] bg-[#3f343c]">
              <div
                className="h-full bg-[#b83b32] transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${hpPct / 100})` }}
              />
            </div>
            <span className="font-mono tabular-nums text-[7.5px] sm:text-[9px] font-bold text-[#2a1f18] shrink-0 leading-none">
              {enemy.hp}/{enemy.maxHp}
            </span>
          </div>
          {/* Break meter pips */}
          <div
            className="mt-0.5 flex items-center justify-center gap-1"
            aria-label={`Break ${breakCount} of ${breakMax}${enemy.steady ? ' (Steady)' : ''}`}
            title={
              enemy.steady
                ? `Break ${breakCount}/${breakMax} (Steady: gains no Break this turn)`
                : `Break ${breakCount}/${breakMax}: Weakness hits add 1 Break; full meter triggers Down!`
            }
          >
            <span className="text-[6.5px] sm:text-[7.5px] font-extrabold tracking-wider uppercase text-[#6e5847] leading-none">
              BRK
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1">
              {Array.from({ length: breakMax }).map((_, pipIdx) => {
                const filled = pipIdx < breakCount;
                return (
                  <span
                    key={pipIdx}
                    className={`h-1.5 w-2.5 sm:h-2 sm:w-3 border border-[#2a1f18] transition-colors ${
                      enemy.steady
                        ? 'bg-[#b6c3cd] opacity-65'
                        : filled
                        ? 'bg-[#e89c28]'
                        : 'bg-[#d9cbb2]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Status Badges Strip (sibling of card button so badges tap/hover cleanly) */}
      {(activeStatuses.length > 0 || isFrozen) && !enemy.defeated && (
        <div
          role="list"
          aria-label={`${enemy.name} active statuses`}
          className={`mb-0.5 sm:mb-1 flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 z-20 ${
            totalEnemies >= 4
              ? 'max-w-[94px] sm:max-w-[136px]'
              : 'max-w-[110px] sm:max-w-[148px]'
          }`}
        >
          {isFrozen && (
            <span
              role="listitem"
              title="Frozen: skips its next attack and cannot gain Chill until it acts."
              className="paper-shadow-sm inline-flex items-center gap-0.5 border-[1.5px] border-[#1d5582] bg-[#d6eefc] px-1 sm:px-1.5 py-[1px] font-mono text-[7.5px] sm:text-[9.5px] font-extrabold leading-none text-[#1d5582] whitespace-nowrap"
            >
              <Snowflake className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
              <span>FROZEN</span>
            </span>
          )}
          {activeStatuses.map(({ def, stacks }) => {
            const isInspected =
              inspectedStatus?.enemyUid === enemy.uid &&
              inspectedStatus.statusId === def.id;
            return (
              <button
                key={def.id}
                type="button"
                role="listitem"
                aria-label={`${def.name} ${stacks}/${def.maxStacks}. ${def.description}`}
                aria-pressed={isInspected}
                title={`${def.name} (${stacks}/${def.maxStacks}): ${def.description}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectStatus?.(enemy.uid, enemy.name, def.id, stacks, 'tap');
                }}
                onMouseEnter={() =>
                  onInspectStatus?.(enemy.uid, enemy.name, def.id, stacks, 'hover')
                }
                onMouseLeave={() => onLeaveStatus?.(enemy.uid, def.id)}
                onFocus={() =>
                  onInspectStatus?.(enemy.uid, enemy.name, def.id, stacks, 'hover')
                }
                onBlur={() => onLeaveStatus?.(enemy.uid, def.id)}
                className={`paper-shadow-sm inline-flex items-center gap-0.5 border-[1.5px] px-1 sm:px-1.5 py-[1px] font-mono text-[7.5px] sm:text-[10px] font-extrabold leading-none tabular-nums cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4cb58] ${
                  isInspected ? 'ring-2 ring-[#f4cb58] scale-105' : 'hover:scale-105'
                }`}
                style={{
                  backgroundColor: def.bg,
                  color: def.color,
                  borderColor: '#2a1f18',
                }}
              >
                <StatusIcon
                  icon={def.icon}
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0"
                />
                <span>{stacks}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Clickable Upright Enemy Card Container */}
      <button
        type="button"
        onClick={onSelect}
        disabled={!canTarget || enemy.defeated}
        aria-label={`Target ${enemy.name}, ${enemy.hp} HP, Break ${breakCount} of ${breakMax}, weak to ${enemy.weakness}${
          enemy.steady ? ', steady' : ''
        }${isFrozen ? ', frozen' : ''}`}
        className={`group relative text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] rounded-[5px] sm:rounded-[6px] ${
          canTarget && !enemy.defeated ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Soft oval shadow directly beneath card's bottom edge */}
        <div
          aria-hidden="true"
          className={`card-ground-shadow pointer-events-none absolute left-1/2 -bottom-1.5 sm:-bottom-2 -translate-x-1/2 z-0 h-2 sm:h-3 transition-all duration-300 ${
            enemy.defeated
              ? 'w-[40%] opacity-0'
              : enemy.downed
              ? 'w-[116%] opacity-75 scale-y-110'
              : 'w-[108%] opacity-85'
          }`}
        />

        {/* Outer animation wrapper for lunge / shake */}
        <div
          key={`en-${enemy.lastAnim ?? 'idle'}-${enemy.lungeAnimKey}-${enemy.hitAnimKey}-${enemy.guardAnimKey}`}
          className={`relative z-10 ${
            enemy.lastAnim === 'lunge'
              ? 'animate-lunge-enemy'
              : enemy.lastAnim === 'hit'
              ? 'animate-hit-shake'
              : enemy.lastAnim === 'guard'
              ? 'animate-guard-pop'
              : ''
          }`}
        >
          {/* Upright card body (no floating/bobbing) */}
          <div
            className={`card-paper-enemy paper-shadow-lg relative w-auto aspect-[3/4] rounded-[5px] sm:rounded-[6px] border-[2px] sm:border-[2.5px] p-1 sm:p-1.5 transition-all duration-150 ${
              isBoss
                ? 'h-[clamp(92px,14.6dvh,120px)] sm:h-[clamp(138px,24dvh,188px)]'
                : totalEnemies >= 4
                ? 'h-[clamp(62px,9.8dvh,88px)] sm:h-[clamp(124px,22dvh,172px)]'
                : 'h-[clamp(80px,12.8dvh,108px)] sm:h-[clamp(124px,22dvh,172px)]'
            } ${
              enemy.downed
                ? 'card-down-state border-[#594638]'
                : isFrozen
                ? selected
                  ? 'border-[#256b9c] ring-2 sm:ring-3 ring-[#f4cb58]/80'
                  : 'border-[#256b9c] ring-2 ring-[#7ec8f2]/75'
                : selected
                ? 'border-[#e3a73b] ring-2 sm:ring-3 ring-[#f4cb58]/70'
                : 'border-[#2a1f18] hover:border-[#d99d3b]'
            }`}
          >
            {/* Inner decorative tarot frame */}
            <div
              className={`relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border-[1.5px] ${
                isFrozen
                  ? 'border-[#3a7ca8] bg-[#d6eefc]'
                  : hasRasterEnemyArt(enemy.artId)
                  ? 'border-[#826491] bg-[#e7dfec]'
                  : 'border-[#826491] bg-[#ede4ef]'
              }`}
            >
              <div
                className={`relative flex-1 flex items-center justify-center overflow-hidden ${
                  hasRasterEnemyArt(enemy.artId) ? 'p-0' : 'p-0.5'
                }`}
              >
                <EnemyIllustration
                  artId={enemy.artId}
                  className="h-full w-full object-contain"
                />
                {isFrozen && !enemy.defeated && (
                  <div className="pointer-events-none absolute inset-0 bg-[#9bd6f7]/25" />
                )}
                {enemy.defeated && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1e1522]/45">
                    <Skull className="h-6 w-6 sm:h-9 sm:w-9 text-[#f3e9d4]" />
                  </div>
                )}
              </div>

              {/* Weakness strip anchored at bottom of card */}
              <div
                className="flex items-center justify-center gap-0.5 border-t-[1.5px] border-[#2a1f18] px-0.5 sm:px-1 py-0.5 text-[7px] sm:text-[9px] font-extrabold tracking-tight whitespace-nowrap leading-none"
                style={{
                  backgroundColor: weakMeta.bg,
                  color: weakMeta.color,
                }}
              >
                <ElementIcon
                  element={enemy.weakness}
                  className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0"
                />
                <span>
                  <span className="hidden sm:inline">WEAK: </span>
                  {weakMeta.label}
                </span>
              </div>
            </div>

            {/* Scaled Intent Pennant badge at top-left (only when standing) */}
            {!enemy.downed && !enemy.defeated && (
              <div
                className={`paper-shadow-sm absolute -left-1.5 -top-1.5 sm:-left-2 sm:-top-2 z-20 flex flex-col items-center border-[1.5px] border-[#2a1f18] px-1 sm:px-1.5 py-0.5 leading-none ${
                  isFrozen
                    ? 'bg-[#d6eefc] text-[#1d5582]'
                    : intent.kind === 'DEFEND_BUFF'
                    ? 'bg-[#3f6a86] text-[#f5f0e2]'
                    : intent.kind === 'HEAVY'
                    ? 'bg-[#942620] text-[#fff2d9]'
                    : 'bg-[#b83b32] text-[#fff4e3]'
                }`}
              >
                {isFrozen ? (
                  <>
                    <span className="flex items-center gap-0.5 text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
                      <Snowflake className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      ICE
                    </span>
                    <span className="mt-0.5 font-mono text-[8.5px] sm:text-[10.5px] font-extrabold">
                      SKIP
                    </span>
                  </>
                ) : hasBlock && hasDamage ? (
                  <div className="flex flex-col items-center gap-0.5 font-mono text-[8px] sm:text-[10px] font-extrabold tabular-nums">
                    <span className="flex items-center gap-0.5 whitespace-nowrap">
                      <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                      +{intent.block}
                    </span>
                    <span
                      className={`flex items-center gap-0.5 whitespace-nowrap ${
                        isChilled ? 'text-[#b5e6ff]' : ''
                      }`}
                    >
                      <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                      {damageText}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="flex items-center gap-0.5 text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
                      {hasBlock ? (
                        <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      ) : (
                        <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      )}
                      {hasBlock ? 'GUARD' : 'ATK'}
                    </span>
                    <span
                      className={`mt-0.5 font-mono text-[9.5px] sm:text-xs font-extrabold tabular-nums ${
                        isChilled ? 'text-[#b5e6ff]' : ''
                      }`}
                    >
                      {intentNumber}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Enemy block badge */}
            {enemy.block > 0 && !enemy.defeated && (
              <div className="paper-shadow-sm absolute -right-1.5 -top-1.5 z-20 flex items-center gap-0.5 border-[1.5px] border-[#2a1f18] bg-[#3f6a86] px-1 py-0.5 font-mono text-[8px] sm:text-[10px] font-bold text-[#f7f2e4] tabular-nums leading-none">
                <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                {enemy.block}
              </div>
            )}

            {/* Tier ribbon for Elite / Boss */}
            {enemy.tier !== 'NORMAL' && (
              <div
                className={`paper-shadow-sm absolute -right-1 bottom-4 sm:bottom-6 z-20 border-[1.5px] border-[#2a1f18] px-1 py-0.5 text-[6.5px] sm:text-[8px] font-extrabold tracking-wider leading-none ${
                  isBoss
                    ? 'bg-[#d99b38] text-[#2a1f18]'
                    : 'bg-[#6b4275] text-[#f7edf9]'
                }`}
              >
                {enemy.tier}
              </div>
            )}

            {/* Steady badge during post-knockdown immunity turn */}
            {enemy.steady && !enemy.downed && !enemy.defeated && (
              <div
                title="Steady: takes weakness damage, but cannot be knocked down or trigger One More this turn."
                className="paper-shadow-sm absolute -left-1 bottom-4 sm:bottom-6 z-20 flex items-center gap-0.5 border-[1.5px] border-[#2a1f18] bg-[#dce5ec] px-1 py-0.5 text-[6.5px] sm:text-[8px] font-extrabold tracking-wider uppercase text-[#20384a] leading-none whitespace-nowrap"
              >
                <Anchor className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                <span>STEADY</span>
              </div>
            )}
          </div>
        </div>

        {/* Knocked Down spinning stars & DOWN! paper ribbon */}
        {enemy.downed && !enemy.defeated && (
          <>
            <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2">
              <div className="animate-dizzy-orbit relative h-7 w-7 sm:h-9 sm:w-9">
                <Star className="absolute left-0 top-1 h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#f5c84c] text-[#2a1f18]" />
                <Star className="absolute right-0 top-1.5 h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#f5e396] text-[#2a1f18]" />
                <Star className="absolute bottom-0 left-2.5 h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#f5c84c] text-[#2a1f18]" />
              </div>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 -rotate-6">
              <div className="paper-shadow-md border-[1.5px] sm:border-2 border-[#2a1f18] bg-[#f4cb58] px-1.5 sm:px-2.5 py-0.5 font-display text-[10px] sm:text-sm font-extrabold tracking-wide text-[#2a1f18] whitespace-nowrap">
                DOWN!
              </div>
            </div>
          </>
        )}
      </button>

      <FloatingPopups popups={popups} />
    </div>
  );
};
