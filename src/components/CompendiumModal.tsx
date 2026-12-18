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
import { useWorkshopState } from '../game/workshop';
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
  const workshop = useWorkshopState();
  const catalog = useMemo(() => buildCompendiumCatalog(), [workshop]);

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
      className="absolute inset-0 z-[70] flex items-center justify-center bg-[#090e15]/82 p-2 sm:p-4"
    >
      <div className="tac-panel-light relative flex max-h-full w-full max-w-[960px] flex-col overflow-hidden rounded-[5px] text-[#0f1722]">
        {/* Obsidian Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#263547] bg-[#0f1722] px-3 py-2.5 sm:px-5 sm:py-3 text-[#f4f7fa]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#f4b942] bg-[#f4b942] text-[#0f1722]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-2xl font-extrabold leading-none">
                Compendium
              </h2>
              <div className="mt-1 text-[11px] sm:text-xs font-bold font-mono tabular-nums text-[#38bdf8]">
                Discovered: {totalUnlocked}/{totalEntries}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close compendium"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#263547] bg-[#16212e] text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Compendium categories"
          className="flex flex-wrap sm:grid sm:grid-cols-7 gap-1.5 border-b border-[#c5d1de] bg-[#16212e] px-3 py-2 sm:px-5"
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
                className={`flex min-h-[42px] flex-1 basis-[calc(50%-0.25rem)] sm:basis-auto items-center justify-center gap-1 rounded-[3px] border px-1.5 py-1.5 text-xs sm:text-[13px] font-extrabold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                  active
                    ? 'border-[#f4b942] bg-[#f4b942] text-[#0f1722] tac-shadow-sm'
                    : 'border-[#263547] bg-[#101822] text-[#dce5ef] hover:border-[#38bdf8] hover:text-[#f4f7fa]'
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
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#e6ecf2]">
          {tab === 'ENEMIES' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.enemies.map(({ template, areas }) => {
                const unlocked = enemySet.has(template.id);
                if (!unlocked) {
                  return (
                    <div
                      key={template.id}
                      className="flex items-center gap-3 rounded-[4px] border border-dashed border-[#9bb0c4] bg-[#f4f7fa]/75 p-3 text-[#4b5c6e]"
                    >
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[4px] border border-[#c5d1de] bg-[#dce5ef]">
                        <HelpCircle className="h-7 w-7 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#0f1722]">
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
                    className="tac-shadow-sm flex flex-col justify-between gap-2.5 rounded-[4px] border border-[#c5d1de] bg-white p-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-24 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#263547] ${
                          hasRasterEnemyArt(template.artId) ? 'bg-[#16212e] p-0' : 'bg-[#1a2534] p-1'
                        }`}
                      >
                        <EnemyIllustration
                          artId={template.artId}
                          className="h-full w-full"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="rounded-[2px] bg-[#0f1722] px-1.5 py-[1px] font-mono text-[9px] font-extrabold tracking-wider text-[#f4f7fa]">
                            {template.tier}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-[1px] font-mono text-[9px] font-extrabold"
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

                        <h3 className="mt-1 font-display text-base font-extrabold leading-tight text-[#0f1722]">
                          {template.name}
                        </h3>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#4b5c6e]">
                          {areas.join(', ')}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#dc3545]">
                            <Heart className="h-3 w-3 fill-[#dc3545]" />
                            Base HP {template.maxHp}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#0f1722]">
                            <Swords className="h-3 w-3 text-[#0ea5e9]" />
                            Dmg {baseDmgSummary}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#d98218]">
                            Break {template.breakMax ?? defaultBreakMaxForTier(template.tier)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Attack Pattern */}
                    <div className="border-t border-[#e6ecf2] pt-2">
                      <div className="font-mono text-[10px] font-extrabold tracking-wider text-[#4b5c6e]">
                        ATTACK PATTERN (BASE)
                      </div>
                      <div className="mt-1 flex flex-col gap-1">
                        {template.intents.map((intent, idx) => {
                          const dmgText = formatIntentDamage(intent);
                          return (
                            <div
                              key={`${template.id}-intent-${idx}`}
                              className="flex items-center justify-between gap-2 rounded-[3px] border border-[#e6ecf2] bg-[#f4f7fa] px-2 py-1 text-[11px]"
                            >
                              <span className="font-bold text-[#0f1722] truncate">
                                {idx + 1}. {intent.label}
                              </span>
                              <span className="flex shrink-0 items-center gap-2 font-mono font-extrabold tabular-nums">
                                {dmgText && (
                                  <span className="inline-flex items-center gap-0.5 text-[#dc3545]">
                                    <Swords className="h-3 w-3" />
                                    {dmgText}
                                  </span>
                                )}
                                {intent.block !== undefined && (
                                  <span className="inline-flex items-center gap-0.5 text-[#047857]">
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
                    className="tac-shadow-sm flex flex-col justify-between gap-2.5 rounded-[4px] border border-[#c5d1de] bg-white p-3"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <div className="h-24 w-[76px] shrink-0 overflow-hidden rounded-[4px] border border-[#0f1722] bg-[#e6ecf2]">
                          <HeroPortrait
                            heroId={hero.id}
                            fit="contain"
                            className="h-full w-full"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="rounded-[2px] bg-[#0f1722] px-1.5 py-[1px] font-mono text-[9px] font-extrabold tracking-wider uppercase text-[#38bdf8]">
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

                          <h3 className="mt-1 font-display text-base font-extrabold leading-tight text-[#0f1722]">
                            {hero.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] font-semibold leading-snug text-[#4b5c6e]">
                            {hero.tagline}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-[#dc3545]">
                              <Heart className="h-3 w-3 fill-[#dc3545]" />
                              {hero.maxHp}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#0ea5e9]">
                              <Zap className="h-3 w-3 fill-[#0ea5e9]" />
                              {hero.maxEnergy} EP
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#047857]">
                              <Shield className="h-3 w-3 fill-[#10b981]/30" />
                              +{hero.guardBlock}
                            </span>
                          </div>
                        </div>
                      </div>

                      {hero.passive && (
                        <div className="mt-2.5 rounded-[3px] border border-[#d98218]/45 bg-[#fef6e4] px-2.5 py-1.5 text-[11px] leading-snug text-[#2d1e07]">
                          <span className="font-extrabold uppercase tracking-wider text-[#b45309]">
                            Passive · {hero.passive.name}:{' '}
                          </span>
                          <span className="font-medium">{hero.passive.description}</span>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#e6ecf2] pt-2">
                      <div className="font-mono text-[10px] font-extrabold tracking-wider text-[#4b5c6e]">
                        STARTING SKILLS
                      </div>
                      <div className="mt-1 flex flex-col gap-1">
                        {hero.abilities.map((ab) => {
                          const meta = ELEMENT_META[ab.element];
                          return (
                            <div
                              key={ab.id}
                              className="flex items-start justify-between gap-2 rounded-[3px] border border-[#e6ecf2] bg-[#f4f7fa] px-2 py-1 text-[11px]"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1 font-bold text-[#0f1722]">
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
                                <div className="mt-0.5 text-[10px] font-medium leading-snug text-[#4b5c6e]">
                                  {ab.description}
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] font-extrabold text-[#0ea5e9] tabular-nums">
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
                      className="flex items-center gap-3 rounded-[4px] border border-dashed border-[#9bb0c4] bg-[#f4f7fa]/75 p-3 text-[#4b5c6e]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#c5d1de] bg-[#dce5ef]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#0f1722]">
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
                    className={`tac-shadow-sm flex items-start gap-3 rounded-[4px] border bg-white p-3 ${
                      sticker.rarity === 'RARE'
                        ? 'border-[#f4b942] ring-1 ring-[#f4b942]/65'
                        : 'border-[#c5d1de]'
                    }`}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[#0f1722] text-[#f8fafc]"
                      style={{ backgroundColor: sticker.tint }}
                    >
                      <StickerIcon icon={sticker.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[9px] font-extrabold tracking-widest ${
                            sticker.rarity === 'RARE' ? 'text-[#d98218]' : 'text-[#0ea5e9]'
                          }`}
                        >
                          {sticker.rarity} STICKER
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#d98218] tabular-nums">
                          {sticker.cost}g
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-[#0f1722]">
                        {sticker.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium leading-snug text-[#4b5c6e]">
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
                      className="flex items-center gap-3 rounded-[4px] border border-dashed border-[#9bb0c4] bg-[#f4f7fa]/75 p-3 text-[#4b5c6e]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#c5d1de] bg-[#dce5ef]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#0f1722]">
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
                    className="tac-shadow-sm flex items-start gap-3 rounded-[4px] border border-[#f4b942] ring-1 ring-[#f4b942]/50 bg-white p-3"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[#0f1722] text-[#f8fafc]"
                      style={{ backgroundColor: artifact.tint }}
                    >
                      <ArtifactIcon icon={artifact.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[9px] font-extrabold tracking-widest text-[#d98218]">
                        ARTIFACT
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-[#0f1722]">
                        {artifact.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium leading-snug text-[#4b5c6e]">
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
                      className="flex items-center gap-3 rounded-[4px] border border-dashed border-[#9bb0c4] bg-[#f4f7fa]/75 p-3 text-[#4b5c6e]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#c5d1de] bg-[#dce5ef]">
                        <HelpCircle className="h-5 w-5 opacity-65" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-extrabold text-[#0f1722]">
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
                    className="tac-shadow-sm flex flex-col justify-between gap-2 rounded-[4px] border border-[#c5d1de] bg-white p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {hero ? (
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-[3px] border border-[#0f1722] bg-[#e6ecf2]">
                            <HeroPortrait
                              heroId={hero.id}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#0f1722] bg-[#0f1722] text-[#f4b942]">
                            <ElementIcon
                              element={ability.element}
                              className="h-5 w-5"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] font-bold text-[#0ea5e9] truncate">
                            {hero ? hero.name : 'All Heroes (General)'} · {ability.slot}
                          </div>
                          <h3 className="font-display text-base font-extrabold leading-tight text-[#0f1722]">
                            {ability.name}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <SkillBadgeRow ability={ability} />

                    <p className="text-xs font-medium leading-snug text-[#4b5c6e]">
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
                  className="tac-shadow-sm flex flex-col justify-between gap-2.5 rounded-[4px] border border-[#c5d1de] bg-white p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[#0f1722]"
                          style={{
                            backgroundColor: status.bg,
                            color: status.color,
                          }}
                        >
                          <StatusIcon icon={status.icon} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono text-[9px] font-extrabold tracking-widest uppercase text-[#0ea5e9]">
                            STATUS EFFECT
                          </div>
                          <h3 className="font-display text-lg font-extrabold leading-tight text-[#0f1722]">
                            {status.name}
                          </h3>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-[2px] bg-[#0f1722] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#f4b942] tabular-nums">
                        Max {status.maxStacks}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#4b5c6e]">
                      {status.description}
                    </p>
                  </div>

                  <div className="space-y-1 border-t border-[#e6ecf2] pt-2 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#4b5c6e]">Trigger</span>
                      <span className="font-extrabold text-[#0f1722] text-right">
                        {status.triggerLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#4b5c6e]">Decay</span>
                      <span className="font-extrabold text-[#0f1722] text-right">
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
                  className="tac-shadow-sm flex flex-col justify-between gap-2.5 rounded-[4px] border border-[#c5d1de] bg-white p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] border border-[#0f1722]"
                          style={{
                            backgroundColor: entry.bg,
                            color: entry.color,
                          }}
                        >
                          <ElementIcon element={entry.element} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono text-[9px] font-extrabold tracking-widest uppercase text-[#0ea5e9]">
                            ELEMENT
                          </div>
                          <h3 className="font-display text-lg font-extrabold leading-tight text-[#0f1722]">
                            {entry.label}
                          </h3>
                        </div>
                      </div>
                      <span
                        className="inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-extrabold"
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

                    <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#4b5c6e]">
                      {entry.pairedStatus.description}
                    </p>
                  </div>

                  <div className="border-t border-[#e6ecf2] pt-2 text-[11px] font-bold text-[#4b5c6e]">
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
