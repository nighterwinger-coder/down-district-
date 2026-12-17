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
      <div className="paper-shadow-lg flex max-w-full flex-col items-center border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-5 sm:px-8 py-3.5 sm:py-4 text-center -rotate-[0.4deg]">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-[#8c5a18]">
          <Gem className="h-3.5 w-3.5 text-[#b8861e]" />
          <span>RELIC REWARD</span>
        </div>
        <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-[#2a1f18]">
          {heading}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#594638]">
          {subheading}
        </p>
      </div>

      {choices.length === 0 ? (
        <div className="paper-grain paper-shadow-lg flex max-w-[440px] flex-col items-center rounded-[6px] border-[3px] border-[#2a1f18] bg-[#f3e9d4] p-6 text-center">
          <p className="text-sm font-bold text-[#4d3c30]">
            You already own every artifact in the district!
          </p>
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="cutout-btn mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 border-[2.5px] border-[#2a1f18] bg-[#f4cb58] px-6 py-2.5 font-display text-base font-extrabold text-[#2a1f18] cursor-pointer"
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
              ? 'sm:max-w-[580px] sm:grid-cols-2 sm:gap-6'
              : 'sm:grid-cols-3 sm:gap-6'
          }`}
        >
          {choices.map((artifact, idx) => {
            const tilt =
              choices.length === 3
                ? idx === 0
                  ? 'sm:-rotate-2'
                  : idx === 2
                  ? 'sm:rotate-2'
                  : 'sm:rotate-0'
                : 'sm:rotate-0';
            return (
              <button
                key={artifact.id}
                type="button"
                onClick={() => onPickArtifact(artifact.id)}
                className={`cutout-btn paper-grain card-paper-hero flex flex-col items-center justify-between rounded-[6px] border-[3px] border-[#b8861e] ring-2 ring-[#f4cb58] p-5 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${tilt}`}
              >
                <div className="flex flex-col items-center">
                  <div
                    className="paper-shadow-sm flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-[#2a1f18] text-[#fbf4e4]"
                    style={{ backgroundColor: artifact.tint }}
                  >
                    <ArtifactIcon icon={artifact.icon} className="h-7 w-7" />
                  </div>

                  <div className="mt-3 text-[10px] font-extrabold tracking-widest text-[#8c5a18]">
                    ARTIFACT
                  </div>

                  <h2 className="mt-1 font-display text-lg font-extrabold leading-tight text-[#2a1f18]">
                    {artifact.name}
                  </h2>

                  <p className="mt-2 text-xs sm:text-sm font-medium leading-snug text-[#4d3c30]">
                    {artifact.summary}
                  </p>
                </div>

                <div className="mt-5 w-full border-t border-dashed border-[#a69274] pt-2.5 text-xs font-extrabold text-[#8c3d19]">
                  Take Artifact
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
