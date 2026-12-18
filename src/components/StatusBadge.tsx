import React from 'react';
import { Crosshair, Droplet, Flame, Snowflake, Wind, X, Zap } from 'lucide-react';
import { getStatusDefinition } from '../game/statuses';
import { StatusDefinition, StatusId } from '../game/types';

export const StatusIcon: React.FC<{
  icon: StatusDefinition['icon'];
  className?: string;
}> = ({ icon, className = 'h-3 w-3' }) => {
  switch (icon) {
    case 'flame':
      return <Flame className={className} />;
    case 'droplet':
      return <Droplet className={className} />;
    case 'crosshair':
      return <Crosshair className={className} />;
    case 'snowflake':
      return <Snowflake className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'wind':
      return <Wind className={className} />;
  }
};

interface StatusTooltipCardProps {
  enemyName: string;
  statusId: StatusId;
  stacks: number;
  pinned?: boolean;
  onClose: () => void;
}

export const StatusTooltipCard: React.FC<StatusTooltipCardProps> = ({
  enemyName,
  statusId,
  stacks,
  pinned = false,
  onClose,
}) => {
  const def = getStatusDefinition(statusId);
  return (
    <div
      role="dialog"
      aria-label={`${def.name} status details`}
      className="tac-panel-light pointer-events-auto w-[min(320px,calc(100vw-1.5rem))] rounded-[4px] p-2.5 sm:p-3 text-left text-[#0f1722]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722]"
            style={{
              backgroundColor: def.bg,
              color: def.color,
            }}
          >
            <StatusIcon icon={def.icon} className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="font-mono text-[9px] font-bold tracking-widest uppercase text-[#0ea5e9] truncate">
              {enemyName}
            </div>
            <div className="flex items-center gap-1.5 font-display text-sm font-extrabold leading-tight text-[#0f1722]">
              <span>{def.name}</span>
              <span className="font-mono text-xs tabular-nums text-[#4b5c6e]">
                {stacks}/{def.maxStacks}
              </span>
            </div>
          </div>
        </div>
        {pinned && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close status details"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#c5d1de] bg-[#e6ecf2] text-[#0f1722] hover:bg-[#f4b942] hover:border-[#0f1722] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <p className="mt-1.5 text-[11px] sm:text-xs font-medium leading-snug text-[#4b5c6e]">
        {def.description}
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[9.5px] font-bold">
        <span className="rounded-[2px] border border-[#c5d1de] bg-[#e6ecf2] px-1.5 py-0.5 text-[#0f1722]">
          Trigger: {def.triggerLabel}
        </span>
        <span className="rounded-[2px] border border-[#c5d1de] bg-[#e6ecf2] px-1.5 py-0.5 text-[#0f1722]">
          Decay: {def.decayLabel}
        </span>
      </div>
    </div>
  );
};
