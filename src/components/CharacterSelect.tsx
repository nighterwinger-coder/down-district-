import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Heart, Shield, Sparkles, Zap } from 'lucide-react';
import { ELEMENT_META } from '../game/data';
import { HeroDefinition } from '../game/types';
import { getEffectiveHeroes, useWorkshopState } from '../game/workshop';
import { ElementIcon, HeroPortrait } from './CardArt';

interface CharacterSelectProps {
  selectedHeroId: HeroDefinition['id'];
  onSelectHero: (id: HeroDefinition['id']) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({
  selectedHeroId,
  onSelectHero,
  onConfirm,
  onBack,
}) => {
  const workshop = useWorkshopState();
  const heroes = useMemo(() => getEffectiveHeroes(), [workshop]);
  const activeHero = heroes.find((h) => h.id === selectedHeroId) ?? heroes[0];
  const activeElements = Array.from(new Set(activeHero.abilities.map((ab) => ab.element)));

  return (
    <div className="flex h-full w-full flex-col items-center justify-start lg:justify-center px-3 pt-12 pb-3 sm:px-6 sm:py-4 overflow-y-auto lg:overflow-hidden">
      <div className="flex w-full max-w-[1140px] flex-col gap-3 lg:max-h-[680px]">
        {/* Compact Tactical Top Header */}
        <div className="tac-panel-dark flex shrink-0 items-center justify-between gap-3 rounded-[4px] px-3.5 py-2 mr-[82px] lg:mr-24">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#263547] bg-[#16212e] px-2.5 py-1 text-xs font-bold text-[#c5d1de] hover:border-[#38bdf8] hover:text-[#f4f7fa] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
            <h1 className="font-display text-base sm:text-xl font-extrabold tracking-tight text-[#f4f7fa] truncate">
              Choose Your Hero
            </h1>
          </div>
          <span className="hidden sm:inline-block font-mono text-[11px] font-semibold tracking-wider text-[#38bdf8] uppercase tabular-nums shrink-0">
            {heroes.length} Operatives
          </span>
        </div>

        {/* Split-Screen Content: Left 2x3 Compact Grid + Right Spotlight Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Left Pane: 2-Column x 3-Row Compact Hero Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 content-start">
            {heroes.map((hero) => {
              const isSelected = hero.id === selectedHeroId;
              const heroElements = Array.from(
                new Set(hero.abilities.map((ab) => ab.element))
              );

              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => onSelectHero(hero.id)}
                  aria-pressed={isSelected}
                  className={`relative flex flex-col justify-between text-left rounded-[4px] border p-2.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                    isSelected
                      ? 'tac-panel-light border-[#38bdf8] ring-2 ring-[#38bdf8]/45 text-[#0f1722]'
                      : 'tac-panel-dark border-[#263547] hover:border-[#38bdf8]/55 hover:bg-[#16212e] text-[#f4f7fa]'
                  }`}
                >
                  {/* Active Tactical Corner Brackets */}
                  {isSelected && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-[#f4b942]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-[#f4b942]"
                      />
                    </>
                  )}

                  <div className="flex items-start gap-2">
                    <div
                      className={`h-14 w-11 shrink-0 overflow-hidden rounded-[3px] border ${
                        isSelected
                          ? 'border-[#0f1722] bg-[#e6ecf2]'
                          : 'border-[#263547] bg-[#e8eff6]'
                      }`}
                    >
                      <HeroPortrait heroId={hero.id} fit="contain" className="h-full w-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h2
                          className={`font-display text-sm font-extrabold leading-tight truncate ${
                            isSelected ? 'text-[#0f1722]' : 'text-[#f4f7fa]'
                          }`}
                        >
                          {hero.name}
                        </h2>
                        {isSelected && (
                          <span className="shrink-0 rounded-[2px] bg-[#f4b942] px-1 py-0.5 font-mono text-[9px] font-extrabold text-[#0f1722] leading-none">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[10.5px] font-medium truncate mt-0.5 ${
                          isSelected ? 'text-[#4b5c6e]' : 'text-[#9bb0c4]'
                        }`}
                      >
                        {hero.title}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1">
                        {heroElements.map((el) => {
                          const elMeta = ELEMENT_META[el];
                          return (
                            <span
                              key={el}
                              title={elMeta.label}
                              className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border border-[#0f1722]/30"
                              style={{ backgroundColor: elMeta.bg, color: elMeta.color }}
                            >
                              <ElementIcon element={el} className="h-2.5 w-2.5" />
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Condensed Tabular Stats */}
                  <div
                    className={`mt-2 flex items-center justify-between border-t pt-1.5 font-mono text-[10.5px] font-bold tabular-nums ${
                      isSelected
                        ? 'border-[#c5d1de] text-[#0f1722]'
                        : 'border-[#263547] text-[#dce5ef]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3 text-[#dc3545] fill-[#dc3545]" />
                      {hero.maxHp}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Zap className="h-3 w-3 text-[#0ea5e9] fill-[#0ea5e9]" />
                      {hero.maxEnergy}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Shield className="h-3 w-3 text-[#10b981] fill-[#10b981]/30" />
                      {hero.guardBlock}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Pane: Selected Hero Spotlight Panel */}
          <div className="lg:col-span-7 tac-panel-light relative flex flex-col justify-between rounded-[5px] p-3.5 sm:p-4 text-[#0f1722]">
            {/* Crisp Hairline Tactical Corner Accents */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#0ea5e9]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f4b942]"
            />

            <div>
              {/* Hero Header & Key Metrics */}
              <div className="flex flex-col sm:flex-row gap-3.5 items-start sm:items-center">
                <div className="h-[104px] w-[82px] sm:h-[116px] sm:w-[92px] shrink-0 overflow-hidden rounded-[4px] border-2 border-[#0f1722] bg-[#e6ecf2] tac-shadow-sm">
                  <HeroPortrait heroId={activeHero.id} fit="contain" className="h-full w-full" />
                </div>

                <div className="min-w-0 flex-1 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-2xl sm:text-[26px] font-extrabold leading-none text-[#0f1722]">
                          {activeHero.name}
                        </h2>
                        <div className="flex items-center gap-1">
                          {activeElements.map((el) => {
                            const elMeta = ELEMENT_META[el];
                            return (
                              <span
                                key={el}
                                title={elMeta.label}
                                className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border border-[#0f1722]/30"
                                style={{ backgroundColor: elMeta.bg, color: elMeta.color }}
                              >
                                <ElementIcon element={el} className="h-3 w-3" />
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="mt-1 text-xs font-bold uppercase tracking-wider text-[#0ea5e9]">
                        {activeHero.title}
                      </div>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs sm:text-[13px] leading-snug text-[#4b5c6e]">
                    {activeHero.tagline}
                  </p>

                  {/* Prominent Stat Chips */}
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <div className="flex items-center gap-2 rounded-[3px] bg-[#0f1722] px-2.5 py-1.5 text-[#f4f7fa]">
                      <Heart className="h-3.5 w-3.5 shrink-0 text-[#f87171] fill-[#f87171]" />
                      <div className="leading-none">
                        <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                          HP
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-extrabold tabular-nums">
                          {activeHero.maxHp}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-[3px] bg-[#0f1722] px-2.5 py-1.5 text-[#f4f7fa]">
                      <Zap className="h-3.5 w-3.5 shrink-0 text-[#38bdf8] fill-[#38bdf8]" />
                      <div className="leading-none">
                        <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                          Energy
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-extrabold tabular-nums">
                          {activeHero.maxEnergy} EP
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-[3px] bg-[#0f1722] px-2.5 py-1.5 text-[#f4f7fa]">
                      <Shield className="h-3.5 w-3.5 shrink-0 text-[#34d399] fill-[#34d399]/25" />
                      <div className="leading-none">
                        <div className="text-[9px] font-semibold uppercase tracking-wider text-[#9bb0c4]">
                          Guard
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-extrabold tabular-nums">
                          +{activeHero.guardBlock}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Passive Callout */}
              {activeHero.passive && (
                <div className="mt-3 rounded-[4px] border border-[#d98218]/45 bg-[#fef7e6] px-3 py-2 text-xs leading-snug text-[#2d1e07]">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#b45309]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    {activeHero.passive.name}:
                  </span>{' '}
                  <span className="font-medium">{activeHero.passive.description}</span>
                </div>
              )}

              {/* Signature Abilities */}
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4b5c6e]">
                  <span>Signature Loadout</span>
                  <span>Keys 1–3 in Battle</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {activeHero.abilities.map((ab, idx) => {
                    const meta = ELEMENT_META[ab.element];
                    return (
                      <div
                        key={ab.id}
                        className="flex items-start justify-between gap-2.5 rounded-[4px] border border-[#c5d1de] bg-white px-2.5 py-2"
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          <span
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-[#0f1722]/30"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            <ElementIcon element={ab.element} className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[10px] font-bold text-[#4b5c6e]">
                                [{idx + 1}]
                              </span>
                              <span className="font-display text-xs sm:text-[13px] font-extrabold text-[#0f1722]">
                                {ab.name}
                              </span>
                              <span className="font-mono text-[10.5px] font-bold text-[#0ea5e9] tabular-nums">
                                {ab.damage} {meta.label}
                                {ab.aoe ? ' · All' : ''}
                                {ab.bonusBlock ? ` · +${ab.bonusBlock} Blk` : ''}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#4b5c6e]">
                              {ab.description}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-[3px] bg-[#0f1722] px-2 py-0.5 font-mono text-[11px] font-bold text-[#38bdf8] tabular-nums">
                          {ab.cost} EP
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Confirm CTA */}
            <div className="mt-3 pt-3 border-t border-[#c5d1de] flex justify-end">
              <button
                type="button"
                onClick={onConfirm}
                className="tac-btn w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-6 py-2 font-display text-sm sm:text-base font-extrabold text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9]"
              >
                <span>Enter District as {activeHero.name.split(' ')[0]}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
