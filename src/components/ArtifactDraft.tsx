import React from 'react';
import { ArrowRight, Gem } from 'lucide-react';
import { ArtifactDefinition, ArtifactId } from '../game/types';
import { ArtifactIcon } from './ArtifactBar';

interface ArtifactDraftProps {
  heading?: string;
  subheading?: string;
  choices: ArtifactDefinition[];
  onPickArtifact: (artifactId: ArtifactId) => void;
  onSkip?: () => void;
}

export const ArtifactDraft: React.FC<ArtifactDraftProps> = ({
  heading = 'Artifact Vault Unlocked!',
  subheading = 'Choose 1 rule-changing artifact to carry for the rest of your run',
  choices,
  onPickArtifact,
  onSkip,
}) => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-start sm:justify-center gap-4 sm:gap-6 px-3 pt-12 pb-5 sm:px-4 sm:py-6 overflow-y-auto">
      {/* Header Plaque */}
      <div className="tac-panel-dark relative flex max-w-full flex-col items-center rounded-[5px] border border-[#f4b942]/45 px-5 sm:px-8 py-3.5 sm:py-4 text-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#f4b942]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#38bdf8]"
        />
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold tracking-widest text-[#f4b942]">
          <Gem className="h-3.5 w-3.5" />
          <span>RELIC REWARD</span>
        </div>
        <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-[#f4f7fa]">
          {heading}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#9bb0c4]">
          {subheading}
        </p>
      </div>

      {choices.length === 0 ? (
        <div className="tac-panel-light flex max-w-[440px] flex-col items-center rounded-[5px] p-6 text-center text-[#0f1722]">
          <p className="text-sm font-bold text-[#4b5c6e]">
            You already own every artifact in the district!
          </p>
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="tac-btn mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-6 py-2.5 font-display text-base font-extrabold text-[#0f1722] cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <div
          className={`grid w-full max-w-[860px] grid-cols-1 gap-4 items-stretch ${
            choices.length === 1
              ? 'sm:max-w-[300px] sm:grid-cols-1'
              : choices.length === 2
              ? 'sm:max-w-[580px] sm:grid-cols-2 sm:gap-5'
              : 'sm:grid-cols-3 sm:gap-5'
          }`}
        >
          {choices.map((artifact) => (
            <button
              key={artifact.id}
              type="button"
              onClick={() => onPickArtifact(artifact.id)}
              className="tac-btn tac-panel-light relative flex flex-col items-center justify-between rounded-[5px] border border-[#f4b942] ring-2 ring-[#f4b942]/60 p-5 text-center text-[#0f1722] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[4px] bg-[#f4b942]"
              />
              <div className="flex flex-col items-center">
                <div
                  className="tac-shadow-sm flex h-14 w-14 items-center justify-center rounded-[6px] border border-[#0f1722] text-[#f8fafc]"
                  style={{ backgroundColor: artifact.tint }}
                >
                  <ArtifactIcon icon={artifact.icon} className="h-7 w-7" />
                </div>

                <div className="mt-3 font-mono text-[10px] font-extrabold tracking-widest text-[#d98218]">
                  ARTIFACT
                </div>

                <h2 className="mt-1 font-display text-lg font-extrabold leading-tight text-[#0f1722]">
                  {artifact.name}
                </h2>

                <p className="mt-2 text-xs sm:text-sm font-medium leading-snug text-[#4b5c6e]">
                  {artifact.summary}
                </p>
              </div>

              <div className="mt-5 w-full border-t border-[#c5d1de] pt-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#0f1722]">
                Take Artifact
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
