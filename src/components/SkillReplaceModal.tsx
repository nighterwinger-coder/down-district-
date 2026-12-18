import React, { useState } from 'react';
import { ArrowRight, Check, Shield, Sparkles, Swords, X } from 'lucide-react';
import { ELEMENT_META } from '../game/data';
import { getActiveStatusEntries } from '../game/statuses';
import { Ability } from '../game/types';
import { ElementIcon } from './CardArt';
import { StatusIcon } from './StatusBadge';

export const SkillBadgeRow: React.FC<{ ability: Ability }> = ({ ability }) => {
  const el1 = ELEMENT_META[ability.element];
  const el2 = ability.secondaryElement ? ELEMENT_META[ability.secondaryElement] : null;
  const statusEntries = getActiveStatusEntries(ability.applyStatuses);
  const aoeStatusEntries = getActiveStatusEntries(ability.aoeApplyStatuses);

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
      <span className="border border-[#2a1f18] bg-[#e2ecf2] px-1.5 py-0.5 font-mono text-[#2c5e78] tabular-nums">
        {ability.cost} EP
      </span>
      <span
        className="inline-flex items-center gap-1 border px-1.5 py-0.5"
        style={{
          backgroundColor: el1.bg,
          color: el1.color,
          borderColor: el1.border,
        }}
      >
        <ElementIcon element={ability.element} className="h-3 w-3" />
        {el1.label}
      </span>
      {el2 && ability.secondaryElement && (
        <span
          className="inline-flex items-center gap-1 border px-1.5 py-0.5"
          style={{
            backgroundColor: el2.bg,
            color: el2.color,
            borderColor: el2.border,
          }}
        >
          <ElementIcon element={ability.secondaryElement} className="h-3 w-3" />
          {el2.label}
        </span>
      )}
      {ability.useBlockAsDamage ? (
        <span className="border border-[#c2ae8c] bg-[#f3ead5] px-1.5 py-0.5 font-mono text-[#2a1f18]">
          Dmg = Block
        </span>
      ) : (
        <span className="border border-[#c2ae8c] bg-[#f3ead5] px-1.5 py-0.5 font-mono text-[#2a1f18] tabular-nums">
          {ability.damage} Dmg
        </span>
      )}
      {ability.damagePerActionThisTurn ? (
        <span className="border border-[#d1a46b] bg-[#f7e7cc] px-1.5 py-0.5 font-mono text-[#7c4014] tabular-nums">
          +{ability.damagePerActionThisTurn}/act
        </span>
      ) : null}
      {ability.bonusDmgPerBurnHalf ? (
        <span className="border border-[#c95a33] bg-[#f8d8c8] px-1.5 py-0.5 font-mono text-[#9c2d17]">
          +Burn/2
        </span>
      ) : null}
      {ability.bonusDmgPerChill ? (
        <span className="border border-[#498ec2] bg-[#d6eefc] px-1.5 py-0.5 font-mono text-[#1d5582] tabular-nums">
          +{ability.bonusDmgPerChill}/Chill
        </span>
      ) : null}
      {ability.ignoresBlock ? (
        <span className="border border-[#81579a] bg-[#e7d9ef] px-1.5 py-0.5 text-[#5a3a6b]">
          Ignores Block
        </span>
      ) : null}
      {ability.aoe && (
        <span className="border border-[#c2ae8c] bg-[#f3ead5] px-1.5 py-0.5 text-[#594638]">
          Hits All
        </span>
      )}
      {ability.bonusBlock ? (
        <span className="border border-[#b4c4b2] bg-[#e2e9e2] px-1.5 py-0.5 font-mono text-[#2e5438] tabular-nums">
          +{ability.bonusBlock} Block
        </span>
      ) : null}
      {ability.retaliateDamage ? (
        <span className="border border-[#cf9f96] bg-[#f8dbd5] px-1.5 py-0.5 font-mono text-[#8c2c1b] tabular-nums">
          Counter {ability.retaliateDamage}
        </span>
      ) : null}
      {ability.retaliateBurn ? (
        <span className="border border-[#c95a33] bg-[#f8d8c8] px-1.5 py-0.5 font-mono text-[#9c2d17] tabular-nums">
          Hit → +{ability.retaliateBurn} Burn
        </span>
      ) : null}
      {ability.markHighestAttackEnemy ? (
        <span className="border border-[#81579a] bg-[#e7d9ef] px-1.5 py-0.5 font-mono text-[#5a3a6b] tabular-nums">
          +{ability.markHighestAttackEnemy} Mark (Top Atk)
        </span>
      ) : null}
      {ability.setWeakness && (
        <span className="border border-[#c2a4d1] bg-[#ede1f5] px-1.5 py-0.5 text-[#5a3a6b]">
          Weak → {ELEMENT_META[ability.setWeakness].label}
        </span>
      )}
      {statusEntries.map(({ def, stacks }) => (
        <span
          key={def.id}
          className="inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono tabular-nums"
          style={{
            backgroundColor: def.bg,
            color: def.color,
            borderColor: def.border,
          }}
        >
          <StatusIcon icon={def.icon} className="h-3 w-3 shrink-0" />
          +{stacks} {def.name}
        </span>
      ))}
      {aoeStatusEntries.map(({ def, stacks }) => (
        <span
          key={`aoe-${def.id}`}
          className="inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono tabular-nums"
          style={{
            backgroundColor: def.bg,
            color: def.color,
            borderColor: def.border,
          }}
        >
          <StatusIcon icon={def.icon} className="h-3 w-3 shrink-0" />
          +{stacks} {def.name} All
        </span>
      ))}
    </div>
  );
};

interface SkillReplaceModalProps {
  newSkill: Ability;
  equippedSkills: [Ability, Ability, Ability];
  confirmLabel?: string;
  onConfirm: (replaceIndex: number) => void;
  onCancel: () => void;
}

export const SkillReplaceModal: React.FC<SkillReplaceModalProps> = ({
  newSkill,
  equippedSkills,
  confirmLabel = 'Confirm Replace',
  onConfirm,
  onCancel,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const targetSkill = equippedSkills[selectedIndex] ?? equippedSkills[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Replace Equipped Skill"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1b120d]/75 p-2 sm:p-4"
    >
      <div className="paper-grain paper-shadow-lg relative flex max-h-full w-full max-w-[820px] flex-col overflow-hidden rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[#2a1f18] bg-[#e9dcc2] px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#2a1f18] bg-[#f4cb58] text-[#2a1f18]">
              <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-extrabold leading-tight text-[#2a1f18]">
                Replace an Equipped Skill
              </h2>
              <p className="text-[11px] sm:text-xs font-medium text-[#594638]">
                Pick a slot below and compare both descriptions before confirming.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel skill replacement"
            className="cutout-btn flex h-11 w-11 shrink-0 items-center justify-center border-[2.5px] border-[#2a1f18] bg-[#fbf4e4] text-[#2a1f18] hover:bg-[#f4cb58] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 sm:space-y-4">
          {/* Choose Equipped Slot */}
          <div>
            <div className="mb-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase text-[#6e5847]">
              1. Choose Equipped Skill to Replace
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
              {equippedSkills.map((eq, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${eq.id}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex flex-col justify-between gap-2 rounded-[5px] border-[2.5px] p-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${
                      isSelected
                        ? 'paper-shadow-sm border-[#b83b32] bg-[#fff6eb] ring-2 ring-[#f4cb58]'
                        : 'border-[#9e8d74] bg-[#fbf4e4] hover:border-[#2a1f18]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-extrabold text-[#6e5847]">
                          SLOT [{idx + 1}]
                        </span>
                        {isSelected && (
                          <span className="rounded-[2px] border border-[#8f2d24] bg-[#f8dbd2] px-1.5 py-[1px] text-[9px] font-extrabold text-[#8f2d24]">
                            REPLACING
                          </span>
                        )}
                      </div>
                      <div className="mt-1 font-display text-sm sm:text-base font-extrabold leading-tight text-[#2a1f18]">
                        {eq.name}
                      </div>
                      <div className="mt-1.5">
                        <SkillBadgeRow ability={eq} />
                      </div>
                    </div>
                    <p className="text-[11px] sm:text-xs font-medium leading-snug text-[#4d3c30]">
                      {eq.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side-by-side comparison of BOTH descriptions before confirming */}
          <div>
            <div className="mb-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase text-[#6e5847]">
              2. Compare Before Confirming
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-3 items-stretch">
              {/* Old Skill */}
              <div className="rounded-[5px] border-2 border-[#b0503b] bg-[#fae8e2] p-3 flex flex-col justify-between gap-1.5">
                <div>
                  <div className="text-[10px] font-extrabold tracking-wider uppercase text-[#8c2c1b]">
                    Leaving Slot [{selectedIndex + 1}]
                  </div>
                  <div className="mt-0.5 font-display text-base font-extrabold text-[#2a1f18]">
                    {targetSkill.name}
                  </div>
                  <div className="mt-1">
                    <SkillBadgeRow ability={targetSkill} />
                  </div>
                </div>
                <p className="text-xs font-medium leading-snug text-[#4d2f28]">
                  {targetSkill.description}
                </p>
              </div>

              <div className="flex items-center justify-center text-[#594638]">
                <ArrowRight className="h-5 w-5 rotate-90 sm:rotate-0" />
              </div>

              {/* New Skill */}
              <div className="rounded-[5px] border-2 border-[#496b50] bg-[#e6f0e4] p-3 flex flex-col justify-between gap-1.5">
                <div>
                  <div className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider uppercase text-[#2e5438]">
                    <Sparkles className="h-3 w-3" />
                    New Skill Learned
                  </div>
                  <div className="mt-0.5 font-display text-base font-extrabold text-[#2a1f18]">
                    {newSkill.name}
                  </div>
                  <div className="mt-1">
                    <SkillBadgeRow ability={newSkill} />
                  </div>
                </div>
                <p className="text-xs font-medium leading-snug text-[#273d2b]">
                  {newSkill.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-[2.5px] border-[#2a1f18] bg-[#e9dcc2] px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#594638]">
            <Shield className="h-3.5 w-3.5 shrink-0 text-[#3f6a86]" />
            <span>Slot [4] Guard always stays equipped.</span>
          </div>
          <div className="flex w-full sm:w-auto items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="cutout-btn min-h-[44px] border-2 border-[#2a1f18] bg-[#dfd1b5] px-4 py-2 text-xs sm:text-sm font-bold text-[#2a1f18] hover:bg-[#ebe0c8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(selectedIndex)}
              className="cutout-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 border-[2.5px] border-[#2a1f18] bg-[#f4cb58] px-5 py-2 font-display text-sm sm:text-base font-extrabold text-[#2a1f18] hover:bg-[#f9d770] cursor-pointer"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
