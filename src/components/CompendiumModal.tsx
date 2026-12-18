import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Flame,
  Gem,
  Heart,
  HelpCircle,
  Lock,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  buildCompendiumCatalog,
  CompendiumProgress,
} from '../game/compendium';
import { defaultBreakMaxForTier, ELEMENT_META } from '../game/data';
import { EnemyIntent } from '../game/types';
import { ArtifactIcon } from './ArtifactBar';
import { ElementIcon, EnemyIllustration, hasRasterEnemyArt, HeroPortrait, StickerIcon } from './CardArt';
import { SkillBadgeRow } from './SkillReplaceModal';
import { StatusIcon } from './StatusBadge';

export type CompendiumTab =
  | 'ENEMIES'
  | 'HEROES'
  | 'STICKERS'
  | 'ARTIFACTS'
  | 'SKILLS'
  | 'STATUSES'
  | 'ELEMENTS';

interface CompendiumModalProps {
  progress: CompendiumProgress;
  onClose: () => void;
  initialTab?: CompendiumTab;
}

function formatIntentDamage(intent: EnemyIntent): string | null {
  if (intent.damage === undefined) return null;
  return intent.hits && intent.hits > 1
    ? `${intent.damage}×${intent.hits}`
    : `${intent.damage}`;
}

function formatBaseDamageRange(intents: EnemyIntent[]): string {
  const dmgStrings = intents
    .map((intent) => formatIntentDamage(intent))
    .filter((v): v is string => v !== null);
  return dmgStrings.length > 0 ? dmgStrings.join(' / ') : '0';
}

export const CompendiumModal: React.FC<CompendiumModalProps> = ({
  progress,
  onClose,
  initialTab = 'ENEMIES',
}) => {
  const [tab, setTab] = useState<CompendiumTab>(initialTab);
  const catalog = useMemo(() => buildCompendiumCatalog(), []);

  const enemySet = useMemo(() => new Set(progress.enemies), [progress.enemies]);
  const stickerSet = useMemo(() => new Set(progress.stickers), [progress.stickers]);
  const artifactSet = useMemo(() => new Set(progress.artifacts), [progress.artifacts]);
  const heroSet = useMemo(() => new Set(progress.heroes), [progress.heroes]);

  const unlockedEnemyCount = catalog.enemies.filter((e) =>
    enemySet.has(e.template.id)
  ).length;
  const unlockedStickerCount = catalog.stickers.filter((s) =>
    stickerSet.has(s.id)
  ).length;
  const unlockedArtifactCount = catalog.artifacts.filter((a) =>
    artifactSet.has(a.id)
  ).length;
  const unlockedSkillCount = catalog.skills.filter((sk) =>
    sk.hero ? heroSet.has(sk.hero.id) : progress.heroes.length > 0
  ).length;

  const totalEntries =
    catalog.enemies.length +
    catalog.stickers.length +
    catalog.artifacts.length +
    catalog.skills.length;
  const totalUnlocked =
    unlockedEnemyCount +
    unlockedStickerCount +
    unlockedArtifactCount +
    unlockedSkillCount;

  const tabs: Array<{
    id: CompendiumTab;
    label: string;
    countText: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'ENEMIES',
      label: 'Enemies',
      countText: `${unlockedEnemyCount}/${catalog.enemies.length}`,
      icon: <Skull className="h-3.5 w-3.5" />,
    },
    {
      id: 'HEROES',
      label: 'Heroes',
      countText: `${catalog.heroes.length}`,
      icon: <Users className="h-3.5 w-3.5" />,
    },
    {
      id: 'STICKERS',
      label: 'Stickers',
      countText: `${unlockedStickerCount}/${catalog.stickers.length}`,
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    {
      id: 'ARTIFACTS',
      label: 'Artifacts',
      countText: `${unlockedArtifactCount}/${catalog.artifacts.length}`,
      icon: <Gem className="h-3.5 w-3.5" />,
    },
    {
      id: 'SKILLS',
      label: 'Skills',
      countText: `${unlockedSkillCount}/${catalog.skills.length}`,
      icon: <Swords className="h-3.5 w-3.5" />,
    },
    {
      id: 'STATUSES',
      label: 'Statuses',
      countText: `${catalog.statuses.length}`,
      icon: <Flame className="h-3.5 w-3.5" />,
    },
    {
      id: 'ELEMENTS',
      label: 'Elements',
      countText: `${catalog.elements.length}`,
      icon: <ElementIcon element="LIGHTNING" className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="District Compendium"
      className="absolute inset-0 z-[70] flex items-center justify-center bg-[#1b120d]/75 p-2 sm:p-4"
    >
      <div className="paper-grain paper-shadow-lg relative flex max-h-full w-full max-w-[940px] flex-col overflow-hidden rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[#2a1f18] bg-[#e9dcc2] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#2a1f18] bg-[#f4cb58] text-[#2a1f18]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-2xl font-extrabold leading-none text-[#2a1f18]">
                Compendium
              </h2>
              <div className="mt-0.5 text-[11px] sm:text-xs font-bold font-mono tabular-nums text-[#594638]">
                Discovered: {totalUnlocked}/{totalEntries}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close compendium"
            className="cutout-btn flex h-11 w-11 shrink-0 items-center justify-center border-[2.5px] border-[#2a1f18] bg-[#fbf4e4] text-[#2a1f18] hover:bg-[#f4cb58] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Compendium categories"
          className="flex flex-wrap sm:grid sm:grid-cols-7 gap-1.5 sm:gap-1.5 border-b-2 border-dashed border-[#a69274] bg-[#efe3c8] px-3 py-2 sm:px-5"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`flex min-h-[44px] flex-1 basis-[calc(50%-0.25rem)] sm:basis-auto items-center justify-center gap-1 border-2 px-1.5 py-1.5 text-xs sm:text-[13px] font-extrabold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4cb58] ${
                  active
                    ? 'paper-shadow-sm border-[#2a1f18] bg-[#f4cb58] text-[#2a1f18]'
                    : 'border-[#9e896b] bg-[#fbf4e4] text-[#4d3c30] hover:bg-[#f5ebd2]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                <span className="font-mono text-[10px] sm:text-[11px] opacity-80 tabular-nums">
                  {item.countText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {tab === 'ENEMIES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.enemies.map(({ template, areas }) => {
                const unlocked = enemySet.has(template.id);
                if (!unlocked) {
                  return (
                    <div
                      key={template.id}
                      className="flex items-center gap-3 rounded-[5px] border-2 border-dashed border-[#9e896b] bg-[#e9dec4]/75 p-3 text-[#6e5a4a]"
                    >
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#9e896b] bg-[#dfd2b5]">
                        <HelpCircle className="h-7 w-7 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#4d3c30]">
                          ???
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>Encounter in battle to unlock</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                const weakMeta = ELEMENT_META[template.weakness];
                const baseDmgSummary = formatBaseDamageRange(template.intents);

                return (
                  <div
                    key={template.id}
                    className="paper-shadow-sm flex flex-col justify-between gap-2.5 rounded-[5px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-24 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border-2 border-[#2a1f18] ${
                          hasRasterEnemyArt(template.artId) ? 'bg-[#e7dfec] p-0' : 'bg-[#ede4ef] p-1'
                        }`}
                      >
                        <EnemyIllustration
                          artId={template.artId}
                          className="h-full w-full"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="border border-[#2a1f18] bg-[#e6d7b8] px-1.5 py-[1px] text-[9px] font-extrabold tracking-wider text-[#4d3729]">
                            {template.tier}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 border px-1.5 py-[1px] text-[9px] font-extrabold"
                            style={{
                              backgroundColor: weakMeta.bg,
                              color: weakMeta.color,
                              borderColor: weakMeta.border,
                            }}
                          >
                            <ElementIcon
                              element={template.weakness}
                              className="h-2.5 w-2.5"
                            />
                            WEAK: {weakMeta.label}
                          </span>
                        </div>

                        <h3 className="mt-1 font-display text-base font-extrabold leading-tight text-[#2a1f18]">
                          {template.name}
                        </h3>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#634e3e]">
                          {areas.join(', ')}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#8f2d24]">
                            <Heart className="h-3 w-3 fill-[#c94e42]" />
                            Base HP {template.maxHp}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#7a311e]">
                            <Swords className="h-3 w-3" />
                            Dmg {baseDmgSummary}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#8a5514]">
                            Break {template.breakMax ?? defaultBreakMaxForTier(template.tier)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Attack Pattern */}
                    <div className="border-t border-dashed border-[#c2ae8c] pt-2">
                      <div className="text-[10px] font-extrabold tracking-wider text-[#6e5847]">
                        ATTACK PATTERN (BASE)
                      </div>
                      <div className="mt-1 flex flex-col gap-1">
                        {template.intents.map((intent, idx) => {
                          const dmgText = formatIntentDamage(intent);
                          return (
                            <div
                              key={`${template.id}-intent-${idx}`}
                              className="flex items-center justify-between gap-2 rounded-[3px] border border-[#dfd1b5] bg-[#f3ead5] px-2 py-1 text-[11px]"
                            >
                              <span className="font-bold text-[#2a1f18] truncate">
                                {idx + 1}. {intent.label}
                              </span>
                              <span className="flex shrink-0 items-center gap-2 font-mono font-extrabold tabular-nums">
                                {dmgText && (
                                  <span className="inline-flex items-center gap-0.5 text-[#9c2d17]">
                                    <Swords className="h-3 w-3" />
                                    {dmgText}
                                  </span>
                                )}
                                {intent.block !== undefined && (
                                  <span className="inline-flex items-center gap-0.5 text-[#2e5438]">
                                    <Shield className="h-3 w-3" />
                                    +{intent.block}
                                  </span>
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'HEROES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.heroes.map((hero) => {
                const heroElements = Array.from(
                  new Set(hero.abilities.map((a) => a.element))
                );
                return (
                  <div
                    key={hero.id}
                    className="paper-shadow-sm flex flex-col justify-between gap-2.5 rounded-[5px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-3"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <div className="h-24 w-[76px] shrink-0 overflow-hidden rounded-[4px] border-2 border-[#2a1f18] bg-[#f4ebd3]">
                          <HeroPortrait
                            heroId={hero.id}
                            fit="contain"
                            className="h-full w-full"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="border border-[#2a1f18] bg-[#e6d7b8] px-1.5 py-[1px] text-[9px] font-extrabold tracking-wider uppercase text-[#4d3729]">
                              {hero.title}
                            </span>
                            <div className="flex items-center gap-1">
                              {heroElements.map((el) => {
                                const meta = ELEMENT_META[el];
                                return (
                                  <span
                                    key={el}
                                    title={meta.label}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border"
                                    style={{
                                      backgroundColor: meta.bg,
                                      color: meta.color,
                                      borderColor: meta.border,
                                    }}
                                  >
                                    <ElementIcon element={el} className="h-3 w-3" />
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <h3 className="mt-1 font-display text-base font-extrabold leading-tight text-[#2a1f18]">
                            {hero.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#634e3e]">
                            {hero.tagline}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-[#8f2d24]">
                              <Heart className="h-3 w-3 fill-[#c94e42]" />
                              {hero.maxHp}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#2c5e78]">
                              <Zap className="h-3 w-3 fill-[#5ca3c7]" />
                              {hero.maxEnergy} EP
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#3f5945]">
                              <Shield className="h-3 w-3 fill-[#9dc4a6]" />
                              +{hero.guardBlock}
                            </span>
                          </div>
                        </div>
                      </div>

                      {hero.passive && (
                        <div className="mt-2.5 rounded-[3px] border border-[#c9a34e] bg-[#f7ecd2] px-2.5 py-1.5 text-[11px] leading-snug text-[#3d2d20]">
                          <span className="font-extrabold uppercase tracking-wider text-[#8a5514]">
                            Passive · {hero.passive.name}:{' '}
                          </span>
                          <span className="font-medium">{hero.passive.description}</span>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-dashed border-[#c2ae8c] pt-2">
                      <div className="text-[10px] font-extrabold tracking-wider text-[#6e5847]">
                        STARTING SKILLS
                      </div>
                      <div className="mt-1 flex flex-col gap-1">
                        {hero.abilities.map((ab) => {
                          const meta = ELEMENT_META[ab.element];
                          return (
                            <div
                              key={ab.id}
                              className="flex items-start justify-between gap-2 rounded-[3px] border border-[#dfd1b5] bg-[#f3ead5] px-2 py-1 text-[11px]"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1 font-bold text-[#2a1f18]">
                                  <span
                                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border"
                                    style={{
                                      backgroundColor: meta.bg,
                                      color: meta.color,
                                      borderColor: meta.border,
                                    }}
                                  >
                                    <ElementIcon element={ab.element} className="h-2.5 w-2.5" />
                                  </span>
                                  <span className="truncate">{ab.name}</span>
                                </div>
                                <div className="mt-0.5 text-[10px] font-medium leading-snug text-[#594638]">
                                  {ab.description}
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] font-extrabold text-[#2c5e78] tabular-nums">
                                {ab.cost} EP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'STICKERS' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.stickers.map((sticker) => {
                const unlocked = stickerSet.has(sticker.id);
                if (!unlocked) {
                  return (
                    <div
                      key={sticker.id}
                      className="flex items-center gap-3 rounded-[5px] border-2 border-dashed border-[#9e896b] bg-[#e9dec4]/75 p-3 text-[#6e5a4a]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#9e896b] bg-[#dfd2b5]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#4d3c30]">
                          ???
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>Obtain sticker to unlock</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={sticker.id}
                    className={`paper-shadow-sm flex items-start gap-3 rounded-[5px] border-2 bg-[#fbf4e4] p-3 ${
                      sticker.rarity === 'RARE'
                        ? 'border-[#b8861e] ring-1 ring-[#f4cb58]'
                        : 'border-[#2a1f18]'
                    }`}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] text-[#fbf4e4]"
                      style={{ backgroundColor: sticker.tint }}
                    >
                      <StickerIcon icon={sticker.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-extrabold tracking-widest text-[#7d6550]">
                          {sticker.rarity} STICKER
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#8a601b] tabular-nums">
                          {sticker.cost}g
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-[#2a1f18]">
                        {sticker.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium leading-snug text-[#4d3c30]">
                        {sticker.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'ARTIFACTS' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.artifacts.map((artifact) => {
                const unlocked = artifactSet.has(artifact.id);
                if (!unlocked) {
                  return (
                    <div
                      key={artifact.id}
                      className="flex items-center gap-3 rounded-[5px] border-2 border-dashed border-[#9e896b] bg-[#e9dec4]/75 p-3 text-[#6e5a4a]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#9e896b] bg-[#dfd2b5]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#4d3c30]">
                          ???
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>Claim from Elite or Mini Boss</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={artifact.id}
                    className="paper-shadow-sm flex items-start gap-3 rounded-[5px] border-2 border-[#b8861e] ring-1 ring-[#f4cb58] bg-[#fbf4e4] p-3"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] text-[#fbf4e4]"
                      style={{ backgroundColor: artifact.tint }}
                    >
                      <ArtifactIcon icon={artifact.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9px] font-extrabold tracking-widest text-[#8c5a18]">
                        ARTIFACT
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-[#2a1f18]">
                        {artifact.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium leading-snug text-[#4d3c30]">
                        {artifact.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'SKILLS' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.skills.map(({ hero, ability }) => {
                const unlocked = hero
                  ? heroSet.has(hero.id)
                  : progress.heroes.length > 0;
                if (!unlocked) {
                  return (
                    <div
                      key={ability.id}
                      className="flex items-center gap-3 rounded-[5px] border-2 border-dashed border-[#9e896b] bg-[#e9dec4]/75 p-3 text-[#6e5a4a]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#9e896b] bg-[#dfd2b5]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#4d3c30]">
                          ???
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>
                            {hero
                              ? 'Play a run with this hero to unlock'
                              : 'Start any run to unlock'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={ability.id}
                    className="paper-shadow-sm flex flex-col justify-between gap-2 rounded-[5px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {hero ? (
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-[3px] border border-[#2a1f18] bg-[#efe3ca]">
                            <HeroPortrait
                              heroId={hero.id}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#2a1f18] bg-[#f4cb58]/35 text-[#2a1f18]">
                            <ElementIcon
                              element={ability.element}
                              className="h-5 w-5"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold text-[#6e5847] truncate">
                            {hero ? hero.name : 'All Heroes (General)'} · {ability.slot}
                          </div>
                          <h3 className="font-display text-base font-extrabold leading-tight text-[#2a1f18]">
                            {ability.name}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <SkillBadgeRow ability={ability} />

                    <p className="text-xs font-medium leading-snug text-[#4d3c30]">
                      {ability.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'STATUSES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.statuses.map((status) => (
                <div
                  key={status.id}
                  className="paper-shadow-sm flex flex-col justify-between gap-2.5 rounded-[5px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border-2 border-[#2a1f18]"
                          style={{
                            backgroundColor: status.bg,
                            color: status.color,
                          }}
                        >
                          <StatusIcon icon={status.icon} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[9px] font-extrabold tracking-widest uppercase text-[#7d6550]">
                            STATUS EFFECT
                          </div>
                          <h3 className="font-display text-lg font-extrabold leading-tight text-[#2a1f18]">
                            {status.name}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 border border-[#2a1f18] bg-[#f3ead5] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#4a392d] tabular-nums">
                        Max {status.maxStacks}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#4d3c30]">
                      {status.description}
                    </p>
                  </div>

                  <div className="space-y-1 border-t border-dashed border-[#c2ae8c] pt-2 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#6e5847]">Trigger</span>
                      <span className="font-extrabold text-[#2a1f18] text-right">
                        {status.triggerLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#6e5847]">Decay</span>
                      <span className="font-extrabold text-[#2a1f18] text-right">
                        {status.decayLabel}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'ELEMENTS' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.elements.map((entry) => (
                <div
                  key={entry.element}
                  className="paper-shadow-sm flex flex-col justify-between gap-2.5 rounded-[5px] border-2 border-[#2a1f18] bg-[#fbf4e4] p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border-2 border-[#2a1f18]"
                          style={{
                            backgroundColor: entry.bg,
                            color: entry.color,
                          }}
                        >
                          <ElementIcon element={entry.element} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[9px] font-extrabold tracking-widest uppercase text-[#7d6550]">
                            ELEMENT
                          </div>
                          <h3 className="font-display text-lg font-extrabold leading-tight text-[#2a1f18]">
                            {entry.label}
                          </h3>
                        </div>
                      </div>
                      <span
                        className="inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-extrabold"
                        style={{
                          backgroundColor: entry.pairedStatus.bg,
                          color: entry.pairedStatus.color,
                          borderColor: entry.pairedStatus.border,
                        }}
                      >
                        <StatusIcon
                          icon={entry.pairedStatus.icon}
                          className="h-3 w-3 shrink-0"
                        />
                        {entry.pairedStatus.name}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#4d3c30]">
                      {entry.pairedStatus.description}
                    </p>
                  </div>

                  <div className="border-t border-dashed border-[#c2ae8c] pt-2 text-[11px] font-bold text-[#6e5847]">
                    {entry.areaNote}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
