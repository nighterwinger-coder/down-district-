import React, { useState } from 'react';
import {
  Clock,
  Flame,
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
  artifactsList?: ArtifactDefinition[];
  compact?: boolean;
  statusBadges?: Partial<Record<ArtifactId, string>>;
}

export const ArtifactBar: React.FC<ArtifactBarProps> = ({
  artifactIds,
  artifactsList,
  compact = false,
  statusBadges,
}) => {
  const [selectedId, setSelectedId] = useState<ArtifactId | null>(null);

  const activeId =
    selectedId && artifactIds.includes(selectedId) ? selectedId : null;
  const activeArtifact = activeId ? getArtifactById(activeId, artifactsList) : null;

  if (artifactIds.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full min-w-0 z-30">
      <div
        role="list"
        aria-label="Owned artifacts"
        className={`flex flex-nowrap items-center gap-1.5 overflow-x-auto max-w-full ${
          compact
            ? 'py-0.5'
            : 'tac-panel-dark rounded-[4px] px-2.5 py-1.5'
        }`}
      >
        {artifactIds.map((id) => {
          const art = getArtifactById(id, artifactsList);
          const isSelected = activeId === id;
          return (
            <button
              key={id}
              type="button"
              role="listitem"
              aria-label={art.name}
              aria-pressed={isSelected}
              title={art.name}
              onClick={() => setSelectedId((cur) => (cur === id ? null : id))}
              className={`relative flex shrink-0 items-center justify-center rounded-[4px] border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                compact ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8'
              } ${
                isSelected
                  ? 'border-[#38bdf8] ring-2 ring-[#f4b942] scale-105'
                  : 'border-[#f4f7fa]/40 hover:border-[#38bdf8] hover:scale-105'
              }`}
              style={{ backgroundColor: art.tint }}
            >
              <ArtifactIcon
                icon={art.icon}
                className={`${compact ? 'h-3.5 w-3.5 sm:h-4 sm:w-4' : 'h-4 w-4'} text-[#f8fafc]`}
              />
            </button>
          );
        })}
      </div>

      {activeArtifact && (
        <div
          role="dialog"
          aria-label={activeArtifact.name}
          className={`tac-panel-light absolute left-0 z-50 w-[min(320px,calc(100vw-2rem))] rounded-[4px] p-3 text-left text-[#0f1722] ${
            compact ? 'top-full mt-1.5' : 'bottom-full mb-2'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#0f1722] text-[#f8fafc]"
                style={{ backgroundColor: activeArtifact.tint }}
              >
                <ArtifactIcon icon={activeArtifact.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#0ea5e9]">
                  Artifact
                </div>
                <div className="font-display text-sm font-extrabold leading-tight text-[#0f1722]">
                  {activeArtifact.name}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close artifact details"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#c5d1de] bg-[#e6ecf2] text-[#0f1722] hover:bg-[#f4b942] hover:border-[#0f1722] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs font-medium leading-snug text-[#4b5c6e]">
            {activeArtifact.summary}
          </p>
          <div className="mt-2 inline-block rounded-[3px] bg-[#0f1722] px-2 py-0.5 font-mono text-[10px] font-bold text-[#38bdf8]">
            Status: {statusBadges?.[activeArtifact.id] ?? 'Active'}
          </div>
        </div>
      )}
    </div>
  );
};
