import React from 'react';
import { ArrowRight, Heart, Shield, Sparkles, Zap } from 'lucide-react';
import { ELEMENT_META, HEROES } from '../game/data';
import { HeroDefinition } from '../game/types';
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
  const activeHero = HEROES.find((h) => h.id === selectedHeroId) ?? HEROES[0];

  return (
    <div className="flex h-full w-full flex-col items-center justify-between px-3 pt-12 pb-4 sm:px-6 sm:py-4 overflow-y-auto">
      {/* Top kraft-paper banner */}
      <div className="paper-shadow-md flex max-w-full shrink-0 items-center gap-3 sm:gap-4 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-4 sm:px-6 py-1.5 sm:py-2">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-[#594638] hover:text-[#2a1f18] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
        >
          Back
        </button>
        <span aria-hidden="true" className="text-[#a89578]">·</span>
        <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#2a1f18] whitespace-nowrap">
          Choose Your Hero
        </h1>
      </div>

      {/* Six illustrated tarot hero cards (Mina, Cole, Bram, Pyromancer, Frostwarden, Marksman) */}
      <div className="my-3 grid w-full max-w-[1160px] grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 items-stretch">
        {HEROES.map((hero, idx) => {
          const isSelected = hero.id === selectedHeroId;
          const tiltClass =
            idx % 3 === 0 ? 'lg:-rotate-[0.6deg]' : idx % 3 === 2 ? 'lg:rotate-[0.6deg]' : '';
          const heroElements = Array.from(
            new Set(hero.abilities.map((ab) => ab.element))
          );

          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => onSelectHero(hero.id)}
              aria-pressed={isSelected}
              className={`paper-grain card-paper-hero flex flex-col text-left rounded-[6px] border-[3px] p-2.5 sm:p-3 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${tiltClass} ${
                isSelected
                  ? 'paper-shadow-lg -translate-y-1 border-[#f4cb58] ring-4 ring-[#f4cb58]/60 scale-[1.01]'
                  : 'paper-shadow-md border-[#2a1f18] hover:-translate-y-0.5 opacity-92 hover:opacity-100'
              }`}
            >
              {/* Card inner portrait & header */}
              <div className="flex gap-2.5 items-stretch">
                <div className="relative h-[104px] w-[80px] sm:h-[112px] sm:w-[86px] shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18] bg-[#f4ebd3]">
                  <HeroPortrait heroId={hero.id} fit="contain" className="h-full w-full" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <h2 className="font-display text-base sm:text-lg font-extrabold leading-tight text-[#2a1f18] truncate">
                        {hero.name}
                      </h2>
                      <div className="flex shrink-0 items-center gap-1">
                        {heroElements.map((el) => {
                          const elMeta = ELEMENT_META[el];
                          return (
                            <span
                              key={el}
                              title={elMeta.label}
                              className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border border-[#2a1f18]"
                              style={{ backgroundColor: elMeta.bg, color: elMeta.color }}
                            >
                              <ElementIcon element={el} className="h-3 w-3" />
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="text-[11px] font-semibold text-[#594638]">
                      {hero.title}
                    </div>
                  </div>

                  {/* HP, EP & Guard stats */}
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-[#2a1f18] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#8f2d24]">
                      <Heart className="h-3 w-3 fill-[#c94e42]" />
                      {hero.maxHp}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2c5e78]">
                      <Zap className="h-3 w-3 fill-[#4f8eb0]" />
                      {hero.maxEnergy} EP
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2e5438]">
                      <Shield className="h-3 w-3 fill-[#cddccf]" />
                      {hero.guardBlock}
                    </span>
                  </div>

                  <p className="text-[11px] leading-snug text-[#4d3c30] line-clamp-2">
                    {hero.tagline}
                  </p>
                </div>
              </div>

              {/* Passive strip (if hero has a passive) */}
              {hero.passive && (
                <div className="mt-2 rounded-[3px] border border-[#c7a762] bg-[#f8ebc9] px-2 py-1 text-[10.5px] leading-snug text-[#3d2b16]">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#7d4912]">
                    <Sparkles className="h-2.5 w-2.5 shrink-0" />
                    {hero.passive.name}:
                  </span>{' '}
                  <span className="font-medium">{hero.passive.description}</span>
                </div>
              )}

              {/* Divider */}
              <div className="my-2 border-t border-dashed border-[#a69274]" />

              {/* 3 Signature Abilities */}
              <div className="flex flex-1 flex-col gap-1">
                {hero.abilities.map((ab) => {
                  const meta = ELEMENT_META[ab.element];
                  return (
                    <div
                      key={ab.id}
                      className="flex items-center justify-between gap-2 rounded-[3px] border border-[#b9a585] bg-[#fbf4e4]/80 px-2 py-1"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border border-[#2a1f18]"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          <ElementIcon element={ab.element} className="h-3 w-3" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-bold text-[#2a1f18]">
                            {ab.name}
                          </div>
                          <div className="truncate text-[9.5px] text-[#594638]">
                            {ab.damage} {meta.label}
                            {ab.aoe ? ' · All' : ''}
                            {ab.bonusBlock ? ` · +${ab.bonusBlock} Blk` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10.5px] font-bold text-[#2c5e78] tabular-nums">
                        {ab.cost} EP
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Selection footer indicator */}
              <div
                className={`mt-2 pt-1 text-center text-[10.5px] font-extrabold tracking-wide border-t border-[#c7b28f] ${
                  isSelected ? 'text-[#8c3d19]' : 'text-[#705b4b]'
                }`}
              >
                {isSelected ? 'SELECTED' : 'CLICK TO SELECT'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirm CTA */}
      <button
        type="button"
        onClick={onConfirm}
        className="cutout-btn shrink-0 inline-flex min-h-[46px] max-w-full items-center justify-center gap-2 sm:gap-2.5 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-5 sm:px-8 py-2 sm:py-2.5 font-display text-base sm:text-lg font-extrabold text-[#2a1f18] text-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
      >
        <span className="sm:whitespace-nowrap">Enter District as {activeHero.name.split(' ')[0]}</span>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </button>
    </div>
  );
};
