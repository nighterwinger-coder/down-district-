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
            {/* Sleek tactical critical/weak burst plate */}
            <div className="tac-shadow-lg relative flex flex-col items-center justify-center rounded-[3px] border border-[#f4b942] bg-[#0f1722] px-3 py-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -left-0.5 h-2 w-2 border-t-2 border-l-2 border-[#38bdf8]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-0.5 -right-0.5 h-2 w-2 border-b-2 border-r-2 border-[#f4b942]"
              />
              <span className="font-mono text-lg sm:text-xl font-extrabold leading-none text-[#f4b942] tabular-nums">
                {p.text}
              </span>
              {p.subtext && (
                <span className="mt-0.5 font-mono text-[8px] sm:text-[9px] font-extrabold tracking-widest uppercase text-[#38bdf8]">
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
            <div className="tac-shadow-lg rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-3 py-0.5 font-display text-xs font-extrabold tracking-wider text-[#0f1722]">
              {p.text}
            </div>
          </div>
        );
      }

      const colorMap = {
        damage: 'text-[#f8fafc] bg-[#dc3545] border-[#0f1722]',
        block: 'text-[#f8fafc] bg-[#0ea5e9] border-[#0f1722]',
        heal: 'text-[#0f1722] bg-[#34d399] border-[#0f1722]',
        energy: 'text-[#0f1722] bg-[#f4b942] border-[#0f1722]',
      };

      return (
        <div
          key={p.id}
          className="animate-damage-float pointer-events-none absolute top-6 z-40"
          style={{ left: `calc(50% + ${p.offsetX}px)` }}
        >
          <div
            className={`tac-shadow-sm rounded-[3px] border px-2.5 py-0.5 font-mono text-sm sm:text-base font-bold tabular-nums leading-none ${colorMap[p.variant]}`}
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
      {/* Sleek Obsidian Hero HP & EP Plaque */}
      <div className="sm:mb-1.5 flex items-center">
        <div className="tac-panel-dark flex flex-col items-start rounded-[4px] border border-[#38bdf8]/40 px-2 py-1 min-w-[114px] sm:w-[120px] md:w-[148px]">
          <div className="flex w-full items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] font-bold text-[#dce5ef] leading-none">
            <span className="text-[#34d399]">HP</span>
            <span className="tabular-nums text-[#f4f7fa]">
              {hp}/{maxHp}
            </span>
          </div>
          <div className="mt-1 h-1.5 sm:h-2 w-full overflow-hidden rounded-[2px] border border-[#263547] bg-[#0b1017]">
            <div
              className="h-full bg-[#10b981] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
          <div className="mt-1 flex w-full items-center justify-between gap-1">
            <div
              className="flex items-center gap-0.5 sm:gap-1"
              aria-label={`Energy ${energy} of ${maxEnergy}`}
            >
              <span className="mr-0.5 font-mono text-[8px] sm:text-[9px] font-bold text-[#9bb0c4]">
                EP
              </span>
              {Array.from({ length: Math.max(maxEnergy, energy) }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-[2px] border border-[#0b1017] transition-colors ${
                    i < energy
                      ? oneMoreActive
                        ? 'bg-[#f4b942]'
                        : 'bg-[#38bdf8]'
                      : 'bg-[#263547]'
                  }`}
                />
              ))}
            </div>
            {block > 0 && (
              <span className="inline-flex items-center gap-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-[#38bdf8] tabular-nums leading-none">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#38bdf8]/25" />
                {block}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Upright grounded tactical hero card (2D fallback) */}
      <div
        key={`hero-${lastAnim}-${lungeKey}-${hitKey}-${guardKey}`}
        className="relative"
      >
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
            className={`card-tac-hero tac-shadow-lg relative w-auto aspect-[3/4] rounded-[5px] sm:rounded-[6px] border-2 p-1 sm:p-1.5 ${
              compactMobile
                ? 'h-[clamp(76px,12.2dvh,106px)] sm:h-[clamp(138px,24dvh,188px)]'
                : 'h-[clamp(92px,14.8dvh,122px)] sm:h-[clamp(138px,24dvh,188px)]'
            } ${
              oneMoreActive
                ? 'border-[#f4b942] ring-2 sm:ring-3 ring-[#f4b942]/80'
                : 'border-[#38bdf8]'
            }`}
          >
            <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border border-[#c5d1de] bg-[#e6ecf2]">
              <div className="relative flex-1 overflow-hidden">
                <HeroPortrait
                  heroId={hero.id}
                  fit="contain"
                  className="h-full w-full"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1 top-1 h-2 w-2 border-t border-l border-[#0ea5e9]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 top-1 h-2 w-2 border-t border-r border-[#0ea5e9]"
                />
              </div>
              <div className="border-t border-[#263547] bg-[#0f1722] px-1 py-0.5 text-center">
                <div className="font-display text-[8.5px] sm:text-xs font-extrabold leading-tight text-[#f4f7fa] truncate">
                  {hero.name}
                </div>
                <div className="hidden sm:block text-[8.5px] font-medium text-[#38bdf8] leading-tight truncate">
                  {hero.title}
                </div>
              </div>
            </div>

            {oneMoreActive && (
              <div className="tac-shadow-sm absolute -right-2 sm:-right-3 -top-1.5 sm:top-2 z-30 rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-1.5 sm:px-2 py-0.5 font-display text-[7.5px] sm:text-[9px] font-extrabold tracking-wide text-[#0f1722] whitespace-nowrap">
                ONE MORE!
              </div>
            )}

            {block > 0 && (
              <div className="tac-shadow-sm absolute -left-2 sm:-left-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#0ea5e9] px-1 sm:px-1.5 py-0.5 text-[8.5px] sm:text-[10px] font-bold text-[#f8fafc] font-mono tabular-nums">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                {block}
              </div>
            )}
            {retaliate > 0 && (
              <div className="tac-shadow-sm absolute -right-2 sm:-right-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#dc3545] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#f8fafc] font-mono tabular-nums whitespace-nowrap">
                <Sword className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                +{retaliate}
              </div>
            )}
            {burnRetaliate > 0 && (
              <div
                title={`Enemies that attack you before your next turn get +${burnRetaliate} Burn (once per attacking enemy).`}
                className={`tac-shadow-sm absolute -right-2 sm:-right-3 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#d98218] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#f8fafc] font-mono tabular-nums whitespace-nowrap ${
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
    (intent.kind === 'MULTI' || (intent.hits ?? 1) > 1) &&
    chilledDamage !== undefined &&
    intent.hits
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
      {/* Target selection chevron */}
      {selected && !enemy.defeated && (
        <div className="pointer-events-none absolute -top-3.5 sm:-top-5 left-1/2 z-30 -translate-x-1/2">
          <div className="tac-shadow-sm rounded-[2px] border border-[#0f1722] bg-[#f4b942] px-1.5 py-[1px] font-mono text-[7px] sm:text-[8.5px] font-extrabold text-[#0f1722] whitespace-nowrap leading-none">
            TARGET ▼
          </div>
        </div>
      )}

      {/* Sleek Obsidian Enemy Nameplate + HP Bar + Break Pips */}
      <div
        className={`flex flex-col items-center w-full ${
          totalEnemies >= 4 ? 'mb-0.5 sm:mb-1.5' : 'mb-1 sm:mb-1.5'
        }`}
      >
        <div
          className={`tac-panel-dark rounded-[4px] border px-1.5 py-0.5 w-fit ${
            selected ? 'border-[#f4b942]' : 'border-[#263547]'
          } ${
            isBoss
              ? 'min-w-[94px] sm:min-w-[122px] md:min-w-[152px]'
              : totalEnemies >= 4
              ? 'min-w-[82px] sm:min-w-[104px] md:min-w-[126px]'
              : 'min-w-[84px] sm:min-w-[110px] md:min-w-[136px]'
          }`}
        >
          <div className="text-center font-display text-[8px] sm:text-[10px] font-bold text-[#f4f7fa] leading-tight whitespace-nowrap">
            {enemy.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <div className="h-1.5 flex-1 min-w-[38px] overflow-hidden rounded-[2px] border border-[#263547] bg-[#0b1017]">
              <div
                className="h-full bg-[#dc3545] transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${hpPct / 100})` }}
              />
            </div>
            <span className="font-mono tabular-nums text-[7.5px] sm:text-[9px] font-bold text-[#dce5ef] shrink-0 leading-none">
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
            <span className="font-mono text-[6.5px] sm:text-[7.5px] font-extrabold tracking-wider uppercase text-[#9bb0c4] leading-none">
              BRK
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1">
              {Array.from({ length: breakMax }).map((_, pipIdx) => {
                const filled = pipIdx < breakCount;
                return (
                  <span
                    key={pipIdx}
                    className={`h-1.5 w-2.5 sm:h-2 sm:w-3 rounded-[1px] border border-[#0b1017] transition-colors ${
                      enemy.steady
                        ? 'bg-[#64748b] opacity-60'
                        : filled
                        ? 'bg-[#f4b942]'
                        : 'bg-[#263547]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Status Badges Strip */}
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
              className="tac-shadow-sm inline-flex items-center gap-0.5 rounded-[3px] border border-[#38bdf8] bg-[#0c4a6e] px-1 sm:px-1.5 py-[1px] font-mono text-[7.5px] sm:text-[9.5px] font-extrabold leading-none text-[#e0f2fe] whitespace-nowrap"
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
                className={`tac-shadow-sm inline-flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] px-1 sm:px-1.5 py-[1px] font-mono text-[7.5px] sm:text-[10px] font-extrabold leading-none tabular-nums cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                  isInspected ? 'ring-2 ring-[#f4b942] scale-105' : 'hover:scale-105'
                }`}
                style={{
                  backgroundColor: def.bg,
                  color: def.color,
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

      {/* Clickable Upright Enemy Card Container (2D fallback) */}
      <button
        type="button"
        onClick={onSelect}
        disabled={!canTarget || enemy.defeated}
        aria-label={`Target ${enemy.name}, ${enemy.hp} HP, Break ${breakCount} of ${breakMax}, weak to ${enemy.weakness}${
          enemy.steady ? ', steady' : ''
        }${isFrozen ? ', frozen' : ''}`}
        className={`group relative text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4b942] rounded-[5px] sm:rounded-[6px] ${
          canTarget && !enemy.defeated ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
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
          <div
            className={`card-tac-enemy tac-shadow-lg relative w-auto aspect-[3/4] rounded-[5px] sm:rounded-[6px] border-2 p-1 sm:p-1.5 transition-all duration-150 ${
              isBoss
                ? 'h-[clamp(92px,14.6dvh,120px)] sm:h-[clamp(138px,24dvh,188px)]'
                : totalEnemies >= 4
                ? 'h-[clamp(62px,9.8dvh,88px)] sm:h-[clamp(124px,22dvh,172px)]'
                : 'h-[clamp(80px,12.8dvh,108px)] sm:h-[clamp(124px,22dvh,172px)]'
            } ${
              enemy.downed
                ? 'card-down-state border-[#64748b]'
                : isFrozen
                ? selected
                  ? 'border-[#38bdf8] ring-2 ring-[#f4b942]'
                  : 'border-[#38bdf8] ring-2 ring-[#38bdf8]/60'
                : selected
                ? 'border-[#f4b942] ring-2 ring-[#f4b942]/70'
                : 'border-[#263547] hover:border-[#f4b942]/75'
            }`}
          >
            <div
              className={`relative flex h-full w-full flex-col overflow-hidden rounded-[3px] border ${
                isFrozen
                  ? 'border-[#38bdf8] bg-[#dbeafe]'
                  : hasRasterEnemyArt(enemy.artId)
                  ? 'border-[#263547] bg-[#16212e]'
                  : 'border-[#263547] bg-[#1a2534]'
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
                  <div className="pointer-events-none absolute inset-0 bg-[#38bdf8]/20" />
                )}
                {enemy.defeated && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0b1017]/65">
                    <Skull className="h-6 w-6 sm:h-9 sm:w-9 text-[#f4f7fa]" />
                  </div>
                )}
              </div>

              <div
                className="flex items-center justify-center gap-0.5 border-t border-[#0b1017] px-0.5 sm:px-1 py-0.5 font-mono text-[7px] sm:text-[9px] font-extrabold tracking-tight whitespace-nowrap leading-none"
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

            {!enemy.downed && !enemy.defeated && (
              <div
                className={`tac-shadow-sm absolute -left-1.5 -top-1.5 sm:-left-2 sm:-top-2 z-20 flex flex-col items-center rounded-[3px] border border-[#0f1722] px-1 sm:px-1.5 py-0.5 leading-none ${
                  isFrozen
                    ? 'bg-[#0c4a6e] text-[#e0f2fe]'
                    : intent.kind === 'DEFEND_BUFF'
                    ? 'bg-[#0ea5e9] text-[#f8fafc]'
                    : intent.kind === 'HEAVY'
                    ? 'bg-[#991b1b] text-[#f8fafc]'
                    : 'bg-[#dc3545] text-[#f8fafc]'
                }`}
              >
                {isFrozen ? (
                  <>
                    <span className="flex items-center gap-0.5 font-mono text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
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
                        isChilled ? 'text-[#bae6fd]' : ''
                      }`}
                    >
                      <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                      {damageText}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="flex items-center gap-0.5 font-mono text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
                      {hasBlock ? (
                        <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      ) : (
                        <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                      )}
                      {hasBlock ? 'GUARD' : 'ATK'}
                    </span>
                    <span
                      className={`mt-0.5 font-mono text-[9.5px] sm:text-xs font-extrabold tabular-nums ${
                        isChilled ? 'text-[#bae6fd]' : ''
                      }`}
                    >
                      {intentNumber}
                    </span>
                  </>
                )}
              </div>
            )}

            {enemy.block > 0 && !enemy.defeated && (
              <div className="tac-shadow-sm absolute -right-1.5 -top-1.5 z-20 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#0ea5e9] px-1 py-0.5 font-mono text-[8px] sm:text-[10px] font-bold text-[#f8fafc] tabular-nums leading-none">
                <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                {enemy.block}
              </div>
            )}

            {enemy.tier !== 'NORMAL' && (
              <div
                className={`tac-shadow-sm absolute -right-1 bottom-4 sm:bottom-6 z-20 rounded-[2px] border border-[#0f1722] px-1 py-0.5 font-mono text-[6.5px] sm:text-[8px] font-extrabold tracking-wider leading-none ${
                  isBoss
                    ? 'bg-[#f4b942] text-[#0f1722]'
                    : 'bg-[#7c3aed] text-[#f8fafc]'
                }`}
              >
                {enemy.tier}
              </div>
            )}

            {enemy.steady && !enemy.downed && !enemy.defeated && (
              <div
                title="Steady: takes weakness damage, but cannot be knocked down or trigger One More this turn."
                className="tac-shadow-sm absolute -left-1 bottom-4 sm:bottom-6 z-20 flex items-center gap-0.5 rounded-[2px] border border-[#0f1722] bg-[#e2e8f0] px-1 py-0.5 font-mono text-[6.5px] sm:text-[8px] font-extrabold tracking-wider uppercase text-[#0f1722] leading-none whitespace-nowrap"
              >
                <Anchor className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                <span>STEADY</span>
              </div>
            )}
          </div>
        </div>

        {enemy.downed && !enemy.defeated && (
          <>
            <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2">
              <div className="animate-dizzy-orbit relative h-7 w-7 sm:h-9 sm:w-9">
                <Star className="absolute left-0 top-1 h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#f4b942] text-[#0f1722]" />
                <Star className="absolute right-0 top-1.5 h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#fef08a] text-[#0f1722]" />
                <Star className="absolute bottom-0 left-2.5 h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#f4b942] text-[#0f1722]" />
              </div>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
              <div className="tac-shadow-lg rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-2 sm:px-2.5 py-0.5 font-display text-[10px] sm:text-sm font-extrabold tracking-wider text-[#0f1722] whitespace-nowrap">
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

interface HeroStageHudOverlayProps {
  hp: number;
  maxHp: number;
  block: number;
  retaliate?: number;
  burnRetaliate?: number;
  energy: number;
  maxEnergy: number;
  oneMoreActive: boolean;
  popups: DamagePopup[];
}

export const HeroStageHudOverlay: React.FC<HeroStageHudOverlayProps> = ({
  hp,
  maxHp,
  block,
  retaliate = 0,
  burnRetaliate = 0,
  energy,
  maxEnergy,
  oneMoreActive,
  popups,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));

  return (
    <div className="pointer-events-none relative h-full w-full">
      {/* Sleek Obsidian Hero HP & EP Plaque floating above 3D Hero card */}
      <div className="absolute bottom-full left-1/2 mb-1.5 sm:mb-2 -translate-x-1/2">
        <div className="tac-panel-dark flex flex-col items-start rounded-[4px] border border-[#38bdf8]/45 px-2 py-1 min-w-[108px] sm:min-w-[128px] md:min-w-[148px]">
          <div className="flex w-full items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] font-bold text-[#dce5ef] leading-none">
            <span className="text-[#34d399]">HP</span>
            <span className="tabular-nums text-[#f4f7fa]">
              {hp}/{maxHp}
            </span>
          </div>
          <div className="mt-1 h-1.5 sm:h-2 w-full overflow-hidden rounded-[2px] border border-[#263547] bg-[#0b1017]">
            <div
              className="h-full bg-[#10b981] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
          <div className="mt-1 flex w-full items-center justify-between gap-1">
            <div
              className="flex items-center gap-0.5 sm:gap-1"
              aria-label={`Energy ${energy} of ${maxEnergy}`}
            >
              <span className="mr-0.5 font-mono text-[8px] sm:text-[9px] font-bold text-[#9bb0c4]">
                EP
              </span>
              {Array.from({ length: Math.max(maxEnergy, energy) }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-[2px] border border-[#0b1017] transition-colors ${
                    i < energy
                      ? oneMoreActive
                        ? 'bg-[#f4b942]'
                        : 'bg-[#38bdf8]'
                      : 'bg-[#263547]'
                  }`}
                />
              ))}
            </div>
            {block > 0 && (
              <span className="inline-flex items-center gap-0.5 font-mono text-[9px] sm:text-[10px] font-bold text-[#38bdf8] tabular-nums leading-none">
                <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-[#38bdf8]/25" />
                {block}
              </span>
            )}
          </div>
        </div>
      </div>

      {oneMoreActive && (
        <div className="tac-shadow-sm absolute -right-2 sm:-right-3 -top-1.5 sm:top-2 z-30 rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-1.5 sm:px-2 py-0.5 font-display text-[7.5px] sm:text-[9px] font-extrabold tracking-wide text-[#0f1722] whitespace-nowrap">
          ONE MORE!
        </div>
      )}

      {block > 0 && (
        <div className="tac-shadow-sm absolute -left-2 sm:-left-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#0ea5e9] px-1 sm:px-1.5 py-0.5 text-[8.5px] sm:text-[10px] font-bold text-[#f8fafc] font-mono tabular-nums">
          <Shield className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          {block}
        </div>
      )}
      {retaliate > 0 && (
        <div className="tac-shadow-sm absolute -right-2 sm:-right-3 bottom-3 sm:bottom-5 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#dc3545] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#f8fafc] font-mono tabular-nums whitespace-nowrap">
          <Sword className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          +{retaliate}
        </div>
      )}
      {burnRetaliate > 0 && (
        <div
          data-hud-interactive="true"
          title={`Enemies that attack you before your next turn get +${burnRetaliate} Burn (once per attacking enemy).`}
          className={`pointer-events-auto tac-shadow-sm absolute -right-2 sm:-right-3 z-30 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#d98218] px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9.5px] font-bold text-[#f8fafc] font-mono tabular-nums whitespace-nowrap ${
            retaliate > 0 ? 'bottom-8 sm:bottom-11' : 'bottom-3 sm:bottom-5'
          }`}
        >
          <Flame className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          +{burnRetaliate}
        </div>
      )}

      <FloatingPopups popups={popups} />
    </div>
  );
};

interface EnemyStageHudOverlayProps {
  enemy: EnemyInstance;
  totalEnemies: number;
  selected: boolean;
  canTarget: boolean;
  onSelect: () => void;
  popups: DamagePopup[];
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

export const EnemyStageHudOverlay: React.FC<EnemyStageHudOverlayProps> = ({
  enemy,
  totalEnemies,
  selected,
  canTarget,
  onSelect,
  popups,
  inspectedStatus,
  onInspectStatus,
  onLeaveStatus,
}) => {
  const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
  const intent = enemy.intents[enemy.intentIndex % enemy.intents.length];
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
    (intent.kind === 'MULTI' || (intent.hits ?? 1) > 1) &&
    chilledDamage !== undefined &&
    intent.hits
      ? `${chilledDamage}×${intent.hits}`
      : `${chilledDamage ?? 0}`;
  const intentNumber = hasDamage ? damageText : `+${intent.block ?? 0}`;
  const isBoss = enemy.tier === 'BOSS';

  return (
    <div
      className={`pointer-events-none relative h-full w-full transition-opacity duration-300 ${
        enemy.defeated ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Above-card Obsidian Enemy Nameplate, HP, Break Pips, Target Chevron, and Status Strip */}
      <div className="absolute bottom-full left-1/2 mb-1 sm:mb-1.5 flex -translate-x-1/2 flex-col items-center">
        {selected && !enemy.defeated && (
          <div className="mb-0.5 sm:mb-1">
            <div className="tac-shadow-sm rounded-[2px] border border-[#0f1722] bg-[#f4b942] px-1.5 py-[1px] font-mono text-[7px] sm:text-[8.5px] font-extrabold text-[#0f1722] whitespace-nowrap leading-none">
              TARGET ▼
            </div>
          </div>
        )}

        <div
          className={`tac-panel-dark rounded-[4px] border px-1.5 py-0.5 w-fit ${
            selected ? 'border-[#f4b942]' : 'border-[#263547]'
          } ${
            isBoss
              ? 'min-w-[90px] sm:min-w-[122px] md:min-w-[148px]'
              : totalEnemies >= 4
              ? 'min-w-[74px] sm:min-w-[100px] md:min-w-[122px]'
              : 'min-w-[82px] sm:min-w-[108px] md:min-w-[132px]'
          }`}
        >
          <div className="text-center font-display text-[7.5px] sm:text-[10px] font-bold text-[#f4f7fa] leading-tight whitespace-nowrap">
            {enemy.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1">
            <div className="h-1.5 flex-1 min-w-[34px] overflow-hidden rounded-[2px] border border-[#263547] bg-[#0b1017]">
              <div
                className="h-full bg-[#dc3545] transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${hpPct / 100})` }}
              />
            </div>
            <span className="font-mono tabular-nums text-[7px] sm:text-[9px] font-bold text-[#dce5ef] shrink-0 leading-none">
              {enemy.hp}/{enemy.maxHp}
            </span>
          </div>
          <div
            className="mt-0.5 flex items-center justify-center gap-1"
            aria-label={`Break ${breakCount} of ${breakMax}${enemy.steady ? ' (Steady)' : ''}`}
          >
            <span className="font-mono text-[6px] sm:text-[7.5px] font-extrabold tracking-wider uppercase text-[#9bb0c4] leading-none">
              BRK
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1">
              {Array.from({ length: breakMax }).map((_, pipIdx) => {
                const filled = pipIdx < breakCount;
                return (
                  <span
                    key={pipIdx}
                    className={`h-1.5 w-2 sm:h-2 sm:w-3 rounded-[1px] border border-[#0b1017] transition-colors ${
                      enemy.steady
                        ? 'bg-[#64748b] opacity-60'
                        : filled
                        ? 'bg-[#f4b942]'
                        : 'bg-[#263547]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {(activeStatuses.length > 0 || isFrozen) && !enemy.defeated && (
          <div
            role="list"
            aria-label={`${enemy.name} active statuses`}
            className={`pointer-events-auto mt-1 flex flex-wrap items-center justify-center gap-0.5 sm:gap-1 z-20 ${
              totalEnemies >= 4
                ? 'max-w-[90px] sm:max-w-[132px]'
                : 'max-w-[104px] sm:max-w-[144px]'
            }`}
          >
            {isFrozen && (
              <span
                role="listitem"
                title="Frozen: skips its next attack and cannot gain Chill until it acts."
                className="tac-shadow-sm inline-flex items-center gap-0.5 rounded-[3px] border border-[#38bdf8] bg-[#0c4a6e] px-1 sm:px-1.5 py-[1px] font-mono text-[7px] sm:text-[9px] font-extrabold leading-none text-[#e0f2fe] whitespace-nowrap"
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
                  className={`tac-shadow-sm inline-flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] px-1 sm:px-1.5 py-[1px] font-mono text-[7.5px] sm:text-[10px] font-extrabold leading-none tabular-nums cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                    isInspected ? 'ring-2 ring-[#f4b942] scale-105' : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: def.bg,
                    color: def.color,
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
      </div>

      {/* Transparent accessible hit button matching the 3D card footprint */}
      <button
        type="button"
        onClick={onSelect}
        disabled={!canTarget || enemy.defeated}
        aria-label={`Target ${enemy.name}, ${enemy.hp} HP, Break ${breakCount} of ${breakMax}, weak to ${enemy.weakness}${
          enemy.steady ? ', steady' : ''
        }${isFrozen ? ', frozen' : ''}`}
        className={`absolute inset-0 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4b942] ${
          enemy.defeated ? 'pointer-events-none' : 'pointer-events-auto'
        } ${canTarget && !enemy.defeated ? 'cursor-pointer' : 'cursor-default'}`}
      />

      {/* Intent badge at top-left of 3D card */}
      {!enemy.downed && !enemy.defeated && (
        <div
          className={`tac-shadow-sm absolute -left-1.5 -top-1.5 sm:-left-2 sm:-top-2 z-20 flex flex-col items-center rounded-[3px] border border-[#0f1722] px-1 sm:px-1.5 py-0.5 leading-none ${
            isFrozen
              ? 'bg-[#0c4a6e] text-[#e0f2fe]'
              : intent.kind === 'DEFEND_BUFF'
              ? 'bg-[#0ea5e9] text-[#f8fafc]'
              : intent.kind === 'HEAVY'
              ? 'bg-[#991b1b] text-[#f8fafc]'
              : 'bg-[#dc3545] text-[#f8fafc]'
          }`}
        >
          {isFrozen ? (
            <>
              <span className="flex items-center gap-0.5 font-mono text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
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
                  isChilled ? 'text-[#bae6fd]' : ''
                }`}
              >
                <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
                {damageText}
              </span>
            </div>
          ) : (
            <>
              <span className="flex items-center gap-0.5 font-mono text-[6.5px] sm:text-[7.5px] font-bold tracking-wider uppercase">
                {hasBlock ? (
                  <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                ) : (
                  <Sword className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                )}
                {hasBlock ? 'GUARD' : 'ATK'}
              </span>
              <span
                className={`mt-0.5 font-mono text-[9.5px] sm:text-xs font-extrabold tabular-nums ${
                  isChilled ? 'text-[#bae6fd]' : ''
                }`}
              >
                {intentNumber}
              </span>
            </>
          )}
        </div>
      )}

      {enemy.block > 0 && !enemy.defeated && (
        <div className="tac-shadow-sm absolute -right-1.5 -top-1.5 z-20 flex items-center gap-0.5 rounded-[3px] border border-[#0f1722] bg-[#0ea5e9] px-1 py-0.5 font-mono text-[8px] sm:text-[10px] font-bold text-[#f8fafc] tabular-nums leading-none">
          <Shield className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
          {enemy.block}
        </div>
      )}

      {enemy.tier !== 'NORMAL' && !enemy.defeated && (
        <div
          className={`tac-shadow-sm absolute -right-1 bottom-4 sm:bottom-6 z-20 rounded-[2px] border border-[#0f1722] px-1 py-0.5 font-mono text-[6.5px] sm:text-[8px] font-extrabold tracking-wider leading-none ${
            isBoss
              ? 'bg-[#f4b942] text-[#0f1722]'
              : 'bg-[#7c3aed] text-[#f8fafc]'
          }`}
        >
          {enemy.tier}
        </div>
      )}

      {enemy.steady && !enemy.downed && !enemy.defeated && (
        <div
          data-hud-interactive="true"
          title="Steady: takes weakness damage, but cannot be knocked down or trigger One More this turn."
          className="pointer-events-auto tac-shadow-sm absolute -left-1 bottom-4 sm:bottom-6 z-20 flex items-center gap-0.5 rounded-[2px] border border-[#0f1722] bg-[#e2e8f0] px-1 py-0.5 font-mono text-[6.5px] sm:text-[8px] font-extrabold tracking-wider uppercase text-[#0f1722] leading-none whitespace-nowrap"
        >
          <Anchor className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" />
          <span>STEADY</span>
        </div>
      )}

      {enemy.downed && !enemy.defeated && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
          <div className="tac-shadow-lg rounded-[3px] border border-[#0f1722] bg-[#f4b942] px-2 sm:px-2.5 py-0.5 font-display text-[10px] sm:text-sm font-extrabold tracking-wider text-[#0f1722] whitespace-nowrap">
            DOWN!
          </div>
        </div>
      )}

      <FloatingPopups popups={popups} />
    </div>
  );
};
