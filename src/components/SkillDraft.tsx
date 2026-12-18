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
      <div className="tac-panel-dark relative flex max-w-full flex-col items-center rounded-[5px] border border-[#38bdf8]/40 px-5 sm:px-8 py-3.5 sm:py-4 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#38bdf8]"
        />
        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-xs font-extrabold tracking-widest uppercase text-[#38bdf8]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{hero.name} Technique</span>
        </div>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#f4f7fa]">
          Boss Skill Reward
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#9bb0c4]">
          Choose 1 of 3 skills to learn, replacing one of your 3 equipped skills.
        </p>
      </div>

      {/* 3 Skill Cards */}
      <div className="grid w-full max-w-[880px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5 items-stretch">
        {choices.map((skill) => (
          <button
            key={skill.id}
            type="button"
            onClick={() => setPendingSkill(skill)}
            className="tac-btn tac-panel-light relative flex flex-col items-start justify-between gap-3 rounded-[5px] border border-[#c5d1de] hover:border-[#38bdf8] p-4 sm:p-5 text-left text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] bg-[#0ea5e9]"
            />
            <div className="w-full space-y-2">
              <div className="font-mono text-[10px] font-extrabold tracking-widest uppercase text-[#0ea5e9]">
                {skill.slot} SKILL
              </div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-[#0f1722]">
                {skill.name}
              </h2>
              <SkillBadgeRow ability={skill} />
              <p className="pt-1 text-xs sm:text-sm font-medium leading-snug text-[#4b5c6e]">
                {skill.description}
              </p>
            </div>

            <div className="mt-2 w-full border-t border-[#c5d1de] pt-2.5 text-center font-display text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
              Inspect &amp; Equip
            </div>
          </button>
        ))}
      </div>

      {/* Current Loadout Preview Strip */}
      <div className="tac-panel-dark w-full max-w-[880px] rounded-[5px] border border-[#263547] px-3.5 py-2.5">
        <div className="font-mono text-[10px] font-extrabold tracking-wider uppercase text-[#38bdf8]">
          Currently Equipped Skills
        </div>
        <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {equippedSkills.map((eq, i) => (
            <div
              key={`${eq.id}-${i}`}
              className="rounded-[4px] border border-[#263547] bg-[#16212e] px-2.5 py-1.5 text-xs"
            >
              <div className="font-display font-extrabold text-[#f4f7fa]">
                [{i + 1}] {eq.name}{' '}
                <span className="font-mono text-[#38bdf8]">({eq.cost} EP)</span>
              </div>
              <div className="text-[11px] text-[#9bb0c4] leading-snug">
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
        className="tac-btn tac-panel-dark inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#263547] hover:border-[#f4b942] px-5 py-2 text-xs font-bold text-[#dce5ef] hover:text-[#f4b942] cursor-pointer"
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
