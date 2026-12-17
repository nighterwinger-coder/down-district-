import React, { useState } from 'react';
import {
  Clock,
  Flame,
  Gem,
  Heart,
  Shield,
  Stamp,
  Swords,
  Ticket,
  X,
  Zap,
} from 'lucide-react';
import { getArtifactById } from '../game/artifacts';
import { ArtifactDefinition, ArtifactId } from '../game/types';

export const ArtifactIcon: React.FC<{
  icon: ArtifactDefinition['icon'];
  className?: string;
}> = ({ icon, className = 'h-4 w-4' }) => {
  switch (icon) {
    case 'pass':
      return <Ticket className={className} />;
    case 'watch':
      return <Clock className={className} />;
    case 'fuse':
      return <Flame className={className} />;
    case 'buckle':
      return <Shield className={className} />;
    case 'salve':
      return <Heart className={className} />;
    case 'stamp':
      return <Stamp className={className} />;
    case 'flashbulb':
      return <Zap className={className} />;
    case 'chalk':
      return <Swords className={className} />;
  }
};

interface ArtifactBarProps {
  artifactIds: ArtifactId[];
  compact?: boolean;
  statusBadges?: Partial<Record<ArtifactId, string>>;
  emptyLabel?: string;
}

export const ArtifactBar: React.FC<ArtifactBarProps> = ({
  artifactIds,
  compact = false,
  statusBadges,
  emptyLabel = 'Defeat Elites or Mini Bosses to claim rule-changing artifacts.',
}) => {
  const [selectedId, setSelectedId] = useState<ArtifactId | null>(null);

  const activeId =
    selectedId && artifactIds.includes(selectedId) ? selectedId : null;
  const activeArtifact = activeId ? getArtifactById(activeId) : null;

  if (compact && artifactIds.length === 0) {
    return null;
  }

  return (
    <div
      className={`relative ${
        compact
          ? 'z-30 flex items-center gap-1.5 flex-wrap'
          : 'paper-shadow-sm flex flex-wrap items-center gap-2 border-2 border-[#2a1f18] bg-[#e9dec4] px-3 py-1.5'
      }`}
    >
      <span
        className={`inline-flex shrink-0 items-center gap-1 font-extrabold tracking-wide text-[#4f3b28] ${
          compact ? 'text-[10px] bg-[#efe3c8]/95 border border-[#2a1f18] px-1.5 py-0.5' : 'text-[11px]'
        }`}
      >
        <Gem className="h-3 w-3 text-[#b8861e]" />
        <span>
          {compact ? `Artifacts (${artifactIds.length})` : `Artifacts (${artifactIds.length}):`}
        </span>
      </span>

      {artifactIds.length === 0 ? (
        <span className="text-[11px] text-[#786352]">{emptyLabel}</span>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          {artifactIds.map((id) => {
            const art = getArtifactById(id);
            const isSelected = activeId === id;
            const status = statusBadges?.[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId((cur) => (cur === id ? null : id))}
                className={`flex shrink-0 items-center gap-1.5 border-[1.5px] px-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4cb58] ${
                  compact ? 'min-h-[28px] py-0.5 text-[10px]' : 'min-h-[30px] py-0.5 text-[11px]'
                } ${
                  isSelected
                    ? 'border-[#b83b32] bg-[#fae3a8] ring-2 ring-[#f4cb58] text-[#2a1f18]'
                    : 'border-[#2a1f18] bg-[#fbf4e4] hover:bg-[#f7ebd1] text-[#2a1f18]'
                } font-bold`}
              >
                <span
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#2a1f18] text-[#fbf4e4]"
                  style={{ backgroundColor: art.tint }}
                >
                  <ArtifactIcon icon={art.icon} className="h-2.5 w-2.5" />
                </span>
                <span className="whitespace-nowrap">{art.name}</span>
                {status && (
                  <span className="rounded-[2px] border border-[#2a1f18]/30 bg-[#e6d7b8] px-1 text-[9px] font-mono text-[#4f3a29] whitespace-nowrap">
                    {status}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {activeArtifact && (
        <div
          role="dialog"
          aria-label={activeArtifact.name}
          className={`paper-shadow-lg absolute left-0 z-50 w-[min(320px,calc(100vw-2rem))] rounded-[5px] border-[2.5px] border-[#2a1f18] bg-[#fbf4e4] p-3 text-left ${
            compact ? 'top-full mt-1.5' : 'bottom-full mb-2'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#2a1f18] text-[#fbf4e4]"
                style={{ backgroundColor: activeArtifact.tint }}
              >
                <ArtifactIcon icon={activeArtifact.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[9px] font-extrabold tracking-widest text-[#8c5a18]">
                  ARTIFACT
                </div>
                <div className="font-display text-sm font-extrabold leading-tight text-[#2a1f18]">
                  {activeArtifact.name}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close artifact details"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#2a1f18] bg-[#e9dcc2] text-[#2a1f18] hover:bg-[#f4cb58] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs font-medium leading-snug text-[#4d3c30]">
            {activeArtifact.summary}
          </p>
          {statusBadges?.[activeArtifact.id] && (
            <div className="mt-2 inline-block border border-[#2a1f18] bg-[#f4ebd6] px-2 py-0.5 text-[10px] font-mono font-bold text-[#4a392d]">
              Status: {statusBadges[activeArtifact.id]}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
