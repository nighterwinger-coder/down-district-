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
      <span className="rounded-[2px] bg-[#0f1722] px-1.5 py-0.5 font-mono text-[#38bdf8] tabular-nums">
        {ability.cost} EP
      </span>
      <span
        className="inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5"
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
          className="inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5"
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
        <span className="rounded-[2px] border border-[#c5d1de] bg-[#f4f7fa] px-1.5 py-0.5 font-mono text-[#0f1722]">
          Dmg = Block
        </span>
      ) : (
        <span className="rounded-[2px] border border-[#c5d1de] bg-[#f4f7fa] px-1.5 py-0.5 font-mono text-[#0f1722] tabular-nums">
          {ability.damage} Dmg
        </span>
      )}
      {ability.damagePerActionThisTurn ? (
        <span className="rounded-[2px] border border-[#d98218]/45 bg-[#fef6e4] px-1.5 py-0.5 font-mono text-[#b45309] tabular-nums">
          +{ability.damagePerActionThisTurn}/act
        </span>
      ) : null}
      {ability.bonusDmgPerBurnHalf ? (
        <span className="rounded-[2px] border border-[#dc3545]/45 bg-[#fef2f2] px-1.5 py-0.5 font-mono text-[#b91c1c]">
          +Burn/2
        </span>
      ) : null}
      {ability.bonusDmgPerChill ? (
        <span className="rounded-[2px] border border-[#0ea5e9]/45 bg-[#eef7fc] px-1.5 py-0.5 font-mono text-[#0369a1] tabular-nums">
          +{ability.bonusDmgPerChill}/Chill
        </span>
      ) : null}
      {ability.ignoresBlock ? (
        <span className="rounded-[2px] border border-[#7c3aed]/40 bg-[#f5f3ff] px-1.5 py-0.5 text-[#6d28d9]">
          Ignores Block
        </span>
      ) : null}
      {ability.aoe && (
        <span className="rounded-[2px] border border-[#c5d1de] bg-[#e6ecf2] px-1.5 py-0.5 text-[#4b5c6e]">
          Hits All
        </span>
      )}
      {ability.bonusBlock ? (
        <span className="rounded-[2px] border border-[#10b981]/45 bg-[#ecfdf5] px-1.5 py-0.5 font-mono text-[#047857] tabular-nums">
          +{ability.bonusBlock} Block
        </span>
      ) : null}
      {ability.retaliateDamage ? (
        <span className="rounded-[2px] border border-[#dc3545]/45 bg-[#fef2f2] px-1.5 py-0.5 font-mono text-[#b91c1c] tabular-nums">
          Counter {ability.retaliateDamage}
        </span>
      ) : null}
      {ability.retaliateBurn ? (
        <span className="rounded-[2px] border border-[#d98218]/45 bg-[#fef6e4] px-1.5 py-0.5 font-mono text-[#b45309] tabular-nums">
          Hit → +{ability.retaliateBurn} Burn
        </span>
      ) : null}
      {ability.markHighestAttackEnemy ? (
        <span className="rounded-[2px] border border-[#7c3aed]/40 bg-[#f5f3ff] px-1.5 py-0.5 font-mono text-[#6d28d9] tabular-nums">
          +{ability.markHighestAttackEnemy} Mark (Top Atk)
        </span>
      ) : null}
      {ability.setWeakness && (
        <span className="rounded-[2px] border border-[#7c3aed]/40 bg-[#f5f3ff] px-1.5 py-0.5 text-[#6d28d9]">
          Weak → {ELEMENT_META[ability.setWeakness].label}
        </span>
      )}
      {statusEntries.map(({ def, stacks }) => (
        <span
          key={def.id}
          className="inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 font-mono tabular-nums"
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
          className="inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 font-mono tabular-nums"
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
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#090e15]/80 p-2 sm:p-4"
    >
      <div className="tac-panel-light relative flex max-h-full w-full max-w-[820px] flex-col overflow-hidden rounded-[5px] text-[#0f1722]">
        {/* Obsidian Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#263547] bg-[#0f1722] px-3.5 py-2.5 sm:px-5 sm:py-3 text-[#f4f7fa]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[4px] border border-[#f4b942] bg-[#f4b942] text-[#0f1722]">
              <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-extrabold leading-tight">
                Replace an Equipped Skill
              </h2>
              <p className="text-[11px] sm:text-xs font-medium text-[#9bb0c4]">
                Pick a slot below and compare both descriptions before confirming.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel skill replacement"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#263547] bg-[#16212e] text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 sm:space-y-4">
          {/* Choose Equipped Slot */}
          <div>
            <div className="mb-1.5 font-mono text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase text-[#4b5c6e]">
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
                    className={`flex flex-col justify-between gap-2 rounded-[4px] border p-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0ea5e9] ${
                      isSelected
                        ? 'tac-shadow-sm border-[#dc3545] bg-[#fef2f2] ring-2 ring-[#dc3545]/50'
                        : 'border-[#c5d1de] bg-white hover:border-[#0ea5e9]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-extrabold text-[#4b5c6e]">
                          SLOT [{idx + 1}]
                        </span>
                        {isSelected && (
                          <span className="rounded-[2px] bg-[#dc3545] px-1.5 py-[1px] font-mono text-[9px] font-extrabold text-[#f8fafc]">
                            REPLACING
                          </span>
                        )}
                      </div>
                      <div className="mt-1 font-display text-sm sm:text-base font-extrabold leading-tight text-[#0f1722]">
                        {eq.name}
                      </div>
                      <div className="mt-1.5">
                        <SkillBadgeRow ability={eq} />
                      </div>
                    </div>
                    <p className="text-[11px] sm:text-xs font-medium leading-snug text-[#4b5c6e]">
                      {eq.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side-by-side comparison */}
          <div>
            <div className="mb-1.5 font-mono text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase text-[#4b5c6e]">
              2. Compare Before Confirming
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-3 items-stretch">
              {/* Old Skill */}
              <div className="rounded-[4px] border border-[#dc3545]/50 bg-[#fef2f2] p-3 flex flex-col justify-between gap-1.5">
                <div>
                  <div className="font-mono text-[10px] font-extrabold tracking-wider uppercase text-[#b91c1c]">
                    Leaving Slot [{selectedIndex + 1}]
                  </div>
                  <div className="mt-0.5 font-display text-base font-extrabold text-[#0f1722]">
                    {targetSkill.name}
                  </div>
                  <div className="mt-1">
                    <SkillBadgeRow ability={targetSkill} />
                  </div>
                </div>
                <p className="text-xs font-medium leading-snug text-[#7f1d1d]">
                  {targetSkill.description}
                </p>
              </div>

              <div className="flex items-center justify-center text-[#0ea5e9]">
                <ArrowRight className="h-5 w-5 rotate-90 sm:rotate-0" />
              </div>

              {/* New Skill */}
              <div className="rounded-[4px] border border-[#10b981]/50 bg-[#ecfdf5] p-3 flex flex-col justify-between gap-1.5">
                <div>
                  <div className="inline-flex items-center gap-1 font-mono text-[10px] font-extrabold tracking-wider uppercase text-[#047857]">
                    <Sparkles className="h-3 w-3" />
                    New Skill Learned
                  </div>
                  <div className="mt-0.5 font-display text-base font-extrabold text-[#0f1722]">
                    {newSkill.name}
                  </div>
                  <div className="mt-1">
                    <SkillBadgeRow ability={newSkill} />
                  </div>
                </div>
                <p className="text-xs font-medium leading-snug text-[#065f46]">
                  {newSkill.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c5d1de] bg-[#e6ecf2] px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4b5c6e]">
            <Shield className="h-3.5 w-3.5 shrink-0 text-[#0ea5e9]" />
            <span>Slot [4] Guard always stays equipped.</span>
          </div>
          <div className="flex w-full sm:w-auto items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="tac-btn min-h-[42px] rounded-[4px] border border-[#c5d1de] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#0f1722] hover:border-[#0f1722] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(selectedIndex)}
              className="tac-btn inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-5 py-2 font-display text-sm sm:text-base font-extrabold text-[#0f1722] cursor-pointer"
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
