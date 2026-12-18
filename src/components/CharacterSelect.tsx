import React from 'react';
import { ArrowRight, Heart, Zap } from 'lucide-react';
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
    <div className="flex h-full w-full flex-col items-center justify-between px-3 pt-12 pb-5 sm:px-8 sm:py-6 overflow-y-auto">
      {/* Top kraft-paper banner */}
      <div className="paper-shadow-md flex max-w-full items-center gap-3 sm:gap-4 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-4 sm:px-6 py-2 sm:py-2.5">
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

      {/* Three illustrated tarot hero cards */}
      <div className="my-4 grid w-full max-w-[1060px] grid-cols-1 gap-4 md:grid-cols-3 md:gap-6 items-stretch">
        {HEROES.map((hero, idx) => {
          const isSelected = hero.id === selectedHeroId;
          const tiltClass =
            idx === 0 ? 'md:-rotate-1' : idx === 2 ? 'md:rotate-1' : 'md:rotate-0';

          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => onSelectHero(hero.id)}
              aria-pressed={isSelected}
              className={`paper-grain card-paper-hero flex flex-col text-left rounded-[6px] border-[3px] p-3 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${tiltClass} ${
                isSelected
                  ? 'paper-shadow-lg -translate-y-2 border-[#f4cb58] ring-4 ring-[#f4cb58]/60 scale-[1.01]'
                  : 'paper-shadow-md border-[#2a1f18] hover:-translate-y-1 opacity-92 hover:opacity-100'
              }`}
            >
              {/* Card inner portrait & header */}
              <div className="flex gap-3 items-stretch">
                <div className="relative h-[126px] w-[96px] shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18] bg-[#f4ebd3]">
                  <HeroPortrait heroId={hero.id} fit="contain" className="h-full w-full" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <h2 className="font-display text-lg font-extrabold leading-tight text-[#2a1f18]">
                      {hero.name}
                    </h2>
                    <div className="text-xs font-semibold text-[#594638]">
                      {hero.title}
                    </div>
                  </div>

                  {/* HP & Energy stats */}
                  <div className="flex items-center gap-3 text-xs font-bold text-[#2a1f18] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#8f2d24]">
                      <Heart className="h-3.5 w-3.5 fill-[#c94e42]" />
                      {hero.maxHp}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2c5e78]">
                      <Zap className="h-3.5 w-3.5 fill-[#4f8eb0]" />
                      {hero.maxEnergy} EP
                    </span>
                  </div>

                  <p className="text-[11px] leading-snug text-[#4d3c30]">
                    {hero.tagline}
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className="my-2.5 border-t border-dashed border-[#a69274]" />

              {/* 3 Signature Abilities */}
              <div className="flex flex-1 flex-col gap-1.5">
                {hero.abilities.map((ab) => {
                  const meta = ELEMENT_META[ab.element];
                  return (
                    <div
                      key={ab.id}
                      className="flex items-center justify-between gap-2 rounded-[3px] border border-[#b9a585] bg-[#fbf4e4]/80 px-2.5 py-1.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-[#2a1f18]"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          <ElementIcon element={ab.element} className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#2a1f18]">
                            {ab.name}
                          </div>
                          <div className="truncate text-[10px] text-[#594638]">
                            {ab.damage} {meta.label}
                            {ab.aoe ? ' · All' : ''}
                            {ab.bonusBlock ? ` · +${ab.bonusBlock} Blk` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-[#2c5e78] tabular-nums">
                        {ab.cost} EP
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Selection footer indicator */}
              <div
                className={`mt-2.5 py-1 text-center text-[11px] font-extrabold tracking-wide border-t border-[#c7b28f] ${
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
        className="cutout-btn inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 sm:gap-2.5 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-5 sm:px-8 py-2.5 sm:py-3 font-display text-base sm:text-lg font-extrabold text-[#2a1f18] text-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
      >
        <span className="sm:whitespace-nowrap">Enter District as {activeHero.name.split(' ')[0]}</span>
        <ArrowRight className="h-5 w-5 shrink-0" />
      </button>
    </div>
  );
};
