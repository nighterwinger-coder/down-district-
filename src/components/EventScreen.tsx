import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Coins,
  Coffee,
  Heart,
  HelpCircle,
  Lamp,
  Scale,
  Scissors,
  Ticket,
} from 'lucide-react';
import {
  canAffordEventChoice,
  DecisionEventChoice,
  DecisionEventDefinition,
  formatEventCost,
  formatEventReward,
  getChoiceDisableReason,
} from '../game/events';
import { Ability, EventSnapshot } from '../game/types';
import { SkillBadgeRow, SkillReplaceModal } from './SkillReplaceModal';

interface EventScreenProps {
  eventDef: DecisionEventDefinition;
  snapshot: EventSnapshot;
  hp: number;
  maxHp: number;
  gold: number;
  stickerCount: number;
  offeredSkill?: Ability | null;
  equippedSkills?: [Ability, Ability, Ability];
  onChoose: (choiceId: string) => void;
  onConfirmSkillChoice?: (choiceId: string, skill: Ability, replaceIndex: number) => void;
  onContinue: () => void;
}

const EventArtIcon: React.FC<{
  icon: DecisionEventDefinition['icon'];
  className?: string;
}> = ({ icon, className = 'h-7 w-7' }) => {
  switch (icon) {
    case 'lantern':
      return <Lamp className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'ticket':
      return <Ticket className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'tea':
      return <Coffee className={className} />;
    case 'book':
      return <BookOpen className={className} />;
  }
};

export const EventScreen: React.FC<EventScreenProps> = ({
  eventDef,
  snapshot,
  hp,
  maxHp,
  gold,
  stickerCount,
  offeredSkill = null,
  equippedSkills,
  onChoose,
  onConfirmSkillChoice,
  onContinue,
}) => {
  const [pendingSkillChoice, setPendingSkillChoice] = useState<DecisionEventChoice | null>(null);
  const resources = { hp, maxHp, gold, stickerCount };
  const isResolved = Boolean(snapshot.resolved);
  const chosenChoice = isResolved
    ? eventDef.choices.find((c) => c.id === snapshot.chosenChoiceId)
    : undefined;

  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center gap-3 sm:gap-5 px-3 pt-12 pb-6 sm:px-6 sm:py-6 overflow-y-auto">
      {/* Top Status Strip */}
      <div className="paper-shadow-md flex items-center gap-3 sm:gap-5 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-4 py-1.5 font-mono text-xs sm:text-sm font-bold tabular-nums">
        <span className="inline-flex items-center gap-1 text-[#8f2d24]">
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#c94e42]" />
          {hp}/{maxHp}
        </span>
        <span className="inline-flex items-center gap-1 text-[#8a601b]">
          <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#e5b95c]" />
          {gold}g
        </span>
        <span className="text-[#594638]">Stickers: {stickerCount}</span>
      </div>

      {/* Main Decision Card */}
      <div className="paper-grain paper-shadow-lg flex w-full max-w-[760px] flex-col gap-4 rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f4ebd6] p-4 sm:p-6">
        <div className="flex items-start gap-3 sm:gap-4 border-b border-dashed border-[#a69274] pb-4">
          <div className="paper-shadow-sm flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full border-[3px] border-[#2a1f18] bg-[#e8b85c] text-[#2a1f18]">
            <EventArtIcon icon={eventDef.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-widest text-[#8c3d19]">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>STREET EVENT</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight text-[#2a1f18]">
              {eventDef.title}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm font-medium leading-relaxed text-[#4a3b2e]">
              {eventDef.prompt}
            </p>
          </div>
        </div>

        {isResolved ? (
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            {chosenChoice && (
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#6e5a47]">
                Chose: {chosenChoice.label}
              </div>
            )}
            <p className="max-w-[540px] text-sm sm:text-base font-medium leading-relaxed text-[#2a1f18]">
              {snapshot.resultText ?? chosenChoice?.resultText ?? 'The moment passes.'}
            </p>
            {snapshot.resultSummary && (
              <div className="paper-shadow-sm border-2 border-[#2a1f18] bg-[#fbf4e4] px-4 py-2 font-mono text-xs sm:text-sm font-extrabold text-[#3b2d22]">
                {snapshot.resultSummary}
              </div>
            )}
            <button
              type="button"
              onClick={onContinue}
              className="cutout-btn mt-1 inline-flex min-h-[48px] items-center justify-center gap-2 border-[3px] border-[#2a1f18] bg-[#f4cb58] px-7 py-2.5 font-display text-base sm:text-lg font-extrabold text-[#2a1f18] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fff4d4]"
            >
              <span>Return to District Map</span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {eventDef.choices.map((choice) => {
              const affordable = canAffordEventChoice(choice, resources);
              const reason = getChoiceDisableReason(choice, resources);
              const costLabel = formatEventCost(choice.cost);
              const rewardLabel = formatEventReward(choice.reward);
              const hasCost = Boolean(
                choice.cost &&
                  (choice.cost.hp ||
                    choice.cost.gold ||
                    choice.cost.maxHp ||
                    choice.cost.loseSticker)
              );

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!affordable}
                  onClick={() => {
                    if (choice.reward?.gainSkill && offeredSkill && equippedSkills && onConfirmSkillChoice) {
                      setPendingSkillChoice(choice);
                    } else {
                      onChoose(choice.id);
                    }
                  }}
                  className={`flex min-h-[64px] w-full flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[5px] border-[2.5px] p-3.5 text-left transition-all ${
                    affordable
                      ? 'paper-shadow-sm border-[#2a1f18] bg-[#fbf4e4] hover:bg-[#fff9ea] hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]'
                      : 'border-[#9e8d74] bg-[#e5dcc8] opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-extrabold text-[#2a1f18]">
                        {choice.label}
                      </span>
                      {reason && (
                        <span className="rounded-[3px] border border-[#8f2d24] bg-[#f7d8d2] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#8f2d24]">
                          {reason}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#594638]">
                      {choice.description}
                    </p>
                    {choice.reward?.gainSkill && offeredSkill && (
                      <div className="mt-2 rounded-[4px] border border-[#7b9ab0] bg-[#e9f0f5] p-2 space-y-1">
                        <div className="font-display text-xs font-extrabold text-[#2a1f18]">
                          Teaches: {offeredSkill.name}
                        </div>
                        <SkillBadgeRow ability={offeredSkill} />
                        <div className="text-[11px] font-medium text-[#3d4f5c]">
                          {offeredSkill.description}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Cost & Reward tags */}
                  <div className="flex flex-wrap sm:flex-nowrap shrink-0 items-center gap-2 font-mono text-[11px] font-extrabold">
                    <span
                      className={`rounded-[3px] border px-2 py-1 whitespace-nowrap ${
                        hasCost
                          ? 'border-[#b0503b] bg-[#f8dbd2] text-[#8c2c1b]'
                          : 'border-[#a89a82] bg-[#ece3cf] text-[#594638]'
                      }`}
                    >
                      Cost: {costLabel}
                    </span>
                    <span className="rounded-[3px] border border-[#496b50] bg-[#dce8da] px-2 py-1 text-[#294d30] whitespace-nowrap">
                      Get: {rewardLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {pendingSkillChoice && offeredSkill && equippedSkills && onConfirmSkillChoice && (
        <SkillReplaceModal
          newSkill={offeredSkill}
          equippedSkills={equippedSkills}
          confirmLabel="Drill & Equip"
          onConfirm={(replaceIndex) => {
            const cId = pendingSkillChoice.id;
            setPendingSkillChoice(null);
            onConfirmSkillChoice(cId, offeredSkill, replaceIndex);
          }}
          onCancel={() => setPendingSkillChoice(null)}
        />
      )}
    </div>
  );
};
