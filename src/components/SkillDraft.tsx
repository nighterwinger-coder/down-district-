import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Ability, HeroDefinition } from '../game/types';
import { SkillBadgeRow, SkillReplaceModal } from './SkillReplaceModal';

interface SkillDraftProps {
  hero: HeroDefinition;
  equippedSkills: [Ability, Ability, Ability];
  choices: Ability[];
  onLearnSkill: (newSkill: Ability, replaceIndex: number) => void;
  onSkip: () => void;
}

export const SkillDraft: React.FC<SkillDraftProps> = ({
  hero,
  equippedSkills,
  choices,
  onLearnSkill,
  onSkip,
}) => {
  const [pendingSkill, setPendingSkill] = useState<Ability | null>(null);

  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center gap-4 sm:gap-5 px-3 pt-12 pb-5 sm:px-6 sm:py-6 overflow-y-auto">
      {/* Header Plaque */}
      <div className="paper-shadow-lg flex max-w-full flex-col items-center border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-5 sm:px-8 py-3.5 sm:py-4 text-center -rotate-[0.5deg]">
        <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold tracking-widest uppercase text-[#3f6a86]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{hero.name} Technique</span>
        </div>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#2a1f18]">
          Boss Skill Reward
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#594638]">
          Choose 1 of 3 skills to learn, replacing one of your 3 equipped skills.
        </p>
      </div>

      {/* 3 Skill Cards */}
      <div className="grid w-full max-w-[880px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5 items-stretch">
        {choices.map((skill, idx) => {
          const tilt = idx === 0 ? 'sm:-rotate-1' : idx === 2 ? 'sm:rotate-1' : 'sm:rotate-0';
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => setPendingSkill(skill)}
              className={`cutout-btn paper-grain card-paper-hero flex flex-col items-start justify-between gap-3 rounded-[6px] border-[3px] border-[#2a1f18] p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${tilt}`}
            >
              <div className="w-full space-y-2">
                <div className="text-[10px] font-extrabold tracking-widest uppercase text-[#6e5847]">
                  {skill.slot} SKILL
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-[#2a1f18]">
                  {skill.name}
                </h2>
                <SkillBadgeRow ability={skill} />
                <p className="pt-1 text-xs sm:text-sm font-medium leading-snug text-[#4d3c30]">
                  {skill.description}
                </p>
              </div>

              <div className="mt-2 w-full border-t border-dashed border-[#a69274] pt-2.5 text-center text-xs font-extrabold text-[#3f6a86]">
                Inspect &amp; Equip
              </div>
            </button>
          );
        })}
      </div>

      {/* Current Loadout Preview Strip */}
      <div className="w-full max-w-[880px] rounded-[5px] border-2 border-[#2a1f18] bg-[#e9dcc2]/95 px-3.5 py-2.5">
        <div className="text-[10px] font-extrabold tracking-wider uppercase text-[#594638]">
          Currently Equipped Skills
        </div>
        <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {equippedSkills.map((eq, i) => (
            <div
              key={`${eq.id}-${i}`}
              className="rounded-[4px] border border-[#b09a78] bg-[#fbf4e4] px-2.5 py-1.5 text-xs"
            >
              <div className="font-display font-extrabold text-[#2a1f18]">
                [{i + 1}] {eq.name} ({eq.cost} EP)
              </div>
              <div className="text-[11px] text-[#594638] leading-snug">
                {eq.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skip Option */}
      <button
        type="button"
        onClick={onSkip}
        className="paper-shadow-sm inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-[#2a1f18] bg-[#dfd1b5] px-5 py-2 text-xs font-bold text-[#2a1f18] hover:bg-[#e9dcc2] cursor-pointer"
      >
        <span>Skip New Skill</span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
      </button>

      {pendingSkill && (
        <SkillReplaceModal
          newSkill={pendingSkill}
          equippedSkills={equippedSkills}
          confirmLabel="Learn & Equip"
          onConfirm={(replaceIndex) => {
            const chosen = pendingSkill;
            setPendingSkill(null);
            onLearnSkill(chosen, replaceIndex);
          }}
          onCancel={() => setPendingSkill(null)}
        />
      )}
    </div>
  );
};
