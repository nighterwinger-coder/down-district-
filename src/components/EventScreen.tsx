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
      <div className="tac-panel-dark flex items-center gap-3 sm:gap-5 rounded-[4px] border border-[#263547] px-4 py-1.5 font-mono text-xs sm:text-sm font-bold tabular-nums">
        <span className="inline-flex items-center gap-1 text-[#f87171]">
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#dc3545] text-[#dc3545]" />
          {hp}/{maxHp}
        </span>
        <span className="inline-flex items-center gap-1 text-[#f4b942]">
          <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          {gold}g
        </span>
        <span className="text-[#38bdf8]">Stickers: {stickerCount}</span>
      </div>

      {/* Main Decision Dossier */}
      <div className="tac-panel-light relative flex w-full max-w-[760px] flex-col gap-4 rounded-[5px] p-4 sm:p-6 text-[#0f1722]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#0ea5e9]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#f4b942]"
        />

        <div className="flex items-start gap-3 sm:gap-4 border-b border-[#c5d1de] pb-4">
          <div className="tac-shadow-sm flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[5px] border border-[#38bdf8]/50 bg-[#0f1722] text-[#f4b942]">
            <EventArtIcon icon={eventDef.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-extrabold tracking-widest text-[#0ea5e9]">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>STREET EVENT</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight text-[#0f1722]">
              {eventDef.title}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm font-medium leading-relaxed text-[#4b5c6e]">
              {eventDef.prompt}
            </p>
          </div>
        </div>

        {isResolved ? (
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            {chosenChoice && (
              <div className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#0ea5e9]">
                Chose: {chosenChoice.label}
              </div>
            )}
            <p className="max-w-[540px] text-sm sm:text-base font-medium leading-relaxed text-[#0f1722]">
              {snapshot.resultText ?? chosenChoice?.resultText ?? 'The moment passes.'}
            </p>
            {snapshot.resultSummary && (
              <div className="rounded-[4px] border border-[#263547] bg-[#0f1722] px-4 py-2 font-mono text-xs sm:text-sm font-extrabold text-[#f4b942]">
                {snapshot.resultSummary}
              </div>
            )}
            <button
              type="button"
              onClick={onContinue}
              className="tac-btn mt-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-7 py-2.5 font-display text-base sm:text-lg font-extrabold text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9]"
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
                  className={`flex min-h-[64px] w-full flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-[4px] border p-3.5 text-left transition-all ${
                    affordable
                      ? 'tac-btn border-[#c5d1de] bg-white hover:border-[#0ea5e9] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9]'
                      : 'border-[#c5d1de] bg-[#e6ecf2] opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-extrabold text-[#0f1722]">
                        {choice.label}
                      </span>
                      {reason && (
                        <span className="rounded-[3px] border border-[#dc3545]/40 bg-[#fee2e2] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#b91c1c]">
                          {reason}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#4b5c6e]">
                      {choice.description}
                    </p>
                    {choice.reward?.gainSkill && offeredSkill && (
                      <div className="mt-2 rounded-[4px] border border-[#0ea5e9]/45 bg-[#eef7fc] p-2 space-y-1">
                        <div className="font-display text-xs font-extrabold text-[#0f1722]">
                          Teaches: {offeredSkill.name}
                        </div>
                        <SkillBadgeRow ability={offeredSkill} />
                        <div className="text-[11px] font-medium text-[#4b5c6e]">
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
                          ? 'border-[#dc3545]/45 bg-[#fef2f2] text-[#b91c1c]'
                          : 'border-[#c5d1de] bg-[#f4f7fa] text-[#4b5c6e]'
                      }`}
                    >
                      Cost: {costLabel}
                    </span>
                    <span className="rounded-[3px] border border-[#10b981]/50 bg-[#ecfdf5] px-2 py-1 text-[#047857] whitespace-nowrap">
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
