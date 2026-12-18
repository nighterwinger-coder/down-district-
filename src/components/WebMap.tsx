import React, { useState } from 'react';
import {
  Check,
  Coins,
  Flag,
  Heart,
  HelpCircle,
  Skull,
  Store,
  Swords,
  Zap,
} from 'lucide-react';
import { AreaTheme } from '../game/areas';
import { ENEMY_TEMPLATES } from '../game/data';
import {
  ArtifactId,
  HeroDefinition,
  MapNode,
  NodeType,
  UpgradeSticker,
} from '../game/types';
import { ArtifactBar } from './ArtifactBar';
import { HeroPortrait, StickerIcon } from './CardArt';

interface WebMapProps {
  areaNumber: number;
  areaName: string;
  areaTheme?: AreaTheme;
  visitStep?: number;
  totalAreas?: number;
  mapHint: string;
  hero: HeroDefinition;
  hp: number;
  maxHp: number;
  gold: number;
  nodes: MapNode[];
  currentNodeId: string;
  stickers: UpgradeSticker[];
  artifacts?: ArtifactId[];
  onEnterNode: (nodeId: string) => void;
}

const MAP_THEME_STYLE: Record<
  AreaTheme,
  {
    parchmentBg: string;
    tapeBg: string;
    tapeBorder: string;
    gridLine: string;
    pathTaken: string;
    pathNext: string;
    pathIdle: string;
    labelText: string;
  }
> = {
  CITY_STREET: {
    parchmentBg: '#efe4cb',
    tapeBg: 'rgba(217, 199, 160, 0.85)',
    tapeBorder: '#b09a72',
    gridLine: '#8c7658',
    pathTaken: '#496b50',
    pathNext: '#b8502e',
    pathIdle: '#857054',
    labelText: '#3c2f25',
  },
  CANAL_DOCKS: {
    parchmentBg: '#dfe7e6',
    tapeBg: 'rgba(176, 196, 198, 0.88)',
    tapeBorder: '#6f878a',
    gridLine: '#4c6d75',
    pathTaken: '#2f5b69',
    pathNext: '#b84a32',
    pathIdle: '#617a80',
    labelText: '#22353d',
  },
  ROOFTOP_GARDENS: {
    parchmentBg: '#e9f0df',
    tapeBg: 'rgba(202, 212, 174, 0.88)',
    tapeBorder: '#829463',
    gridLine: '#5c7848',
    pathTaken: '#4b6e40',
    pathNext: '#9c5634',
    pathIdle: '#71855b',
    labelText: '#293822',
  },
};

const NODE_STYLE: Record<
  NodeType,
  { bg: string; iconColor: string; label: string }
> = {
  START: { bg: '#d9cbb2', iconColor: '#2a1f18', label: 'Start' },
  BATTLE: { bg: '#f2e4ca', iconColor: '#8c3329', label: 'Battle' },
  ELITE: { bg: '#e3cfe6', iconColor: '#5c2d6e', label: 'Elite' },
  SHOP: { bg: '#dce6d5', iconColor: '#2e5938', label: 'Rest / Shop' },
  EVENT: { bg: '#f5dfc0', iconColor: '#8f4716', label: 'Event' },
  BOSS: { bg: '#f2cb68', iconColor: '#691b14', label: 'Boss' },
};

const COL_X_PERCENT = [7, 24, 42, 60, 77, 92];

const NodeIcon: React.FC<{ type: NodeType; className?: string }> = ({
  type,
  className = 'h-5 w-5',
}) => {
  switch (type) {
    case 'START':
      return <Flag className={className} />;
    case 'BATTLE':
      return <Swords className={className} />;
    case 'ELITE':
      return <Skull className={className} />;
    case 'SHOP':
      return <Store className={className} />;
    case 'EVENT':
      return <HelpCircle className={className} strokeWidth={2.5} />;
    case 'BOSS':
      return <Skull className={className} strokeWidth={2.5} />;
  }
};

export const WebMap: React.FC<WebMapProps> = ({
  areaNumber,
  areaName,
  areaTheme = 'CITY_STREET',
  visitStep,
  totalAreas,
  mapHint,
  hero,
  hp,
  maxHp,
  gold,
  nodes,
  currentNodeId,
  stickers,
  artifacts = [],
  onEnterNode,
}) => {
  const [previewNodeId, setPreviewNodeId] = useState<string | null>(null);
  const currentNode = nodes.find((n) => n.id === currentNodeId);
  const availableIds = new Set(currentNode?.nextIds ?? []);
  const themeStyle = MAP_THEME_STYLE[areaTheme];
  const headingLabel =
    visitStep && totalAreas
      ? `Area ${visitStep} of ${totalAreas} · ${areaName}`
      : `Area ${areaNumber} · ${areaName}`;

  const getNodeEnemyNames = (node: MapNode): string[] => {
    if (node.enemyNames && node.enemyNames.length > 0) {
      return node.enemyNames;
    }
    if (node.enemyIds && node.enemyIds.length > 0) {
      return node.enemyIds
        .map((id) => ENEMY_TEMPLATES[id]?.name)
        .filter((name): name is string => Boolean(name));
    }
    return [];
  };

  const previewNode = previewNodeId
    ? nodes.find((n) => n.id === previewNodeId) ?? null
    : null;
  const previewEnemyNames = previewNode ? getNodeEnemyNames(previewNode) : [];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5 sm:gap-3 px-2.5 py-2 sm:px-7 sm:py-5">
      {/* Top Status Plaque */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Compact Hero card badge */}
        <div className="paper-shadow-md flex items-center gap-2 sm:gap-3 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-2 sm:px-3 py-1 sm:py-1.5">
          <div className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-[3px] border-2 border-[#2a1f18]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="font-display text-xs sm:text-sm font-extrabold leading-tight text-[#2a1f18]">
              {hero.name}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold font-mono tabular-nums text-[#2a1f18]">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#8f2d24]">
                <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#c94e42]" />
                {hp}/{maxHp}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#2c5e78]">
                <Zap className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#4f8eb0]" />
                {hero.maxEnergy}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#8a601b]">
                <Coins className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#e5b95c]" />
                {gold}g
              </span>
            </div>
          </div>
        </div>

        {/* Reserved top-right slot for floating Pause & Mute buttons on small phones */}
        <div aria-hidden="true" className="h-9 w-[82px] shrink-0 sm:hidden" />

        {/* Map Title Banner */}
        <div className="paper-shadow-md order-3 w-full sm:order-none sm:w-auto sm:mr-[92px] lg:mr-0 border-[3px] border-[#2a1f18] bg-[#f3e9d4] px-3 sm:px-5 py-1.5 sm:py-2 text-center">
          <div className="font-display text-base sm:text-xl font-extrabold text-[#2a1f18] leading-none">
            {headingLabel}
          </div>
          <div className="mt-0.5 text-[10px] sm:text-[11px] font-medium text-[#594638]">
            {mapHint}
          </div>
        </div>

        {/* Quiet Legend */}
        <div className="paper-shadow-sm hidden lg:flex items-center gap-3 border-2 border-[#2a1f18] bg-[#efe3c8] px-3 py-1.5 text-[11px] font-bold text-[#3f3127] mr-24">
          <span className="inline-flex items-center gap-1">
            <Swords className="h-3.5 w-3.5 text-[#8c3329]" /> Battle
          </span>
          <span className="inline-flex items-center gap-1">
            <Store className="h-3.5 w-3.5 text-[#2e5938]" /> Shop
          </span>
          <span className="inline-flex items-center gap-1">
            <HelpCircle className="h-3.5 w-3.5 text-[#8f4716]" /> Event
          </span>
          <span className="inline-flex items-center gap-1">
            <Skull className="h-3.5 w-3.5 text-[#5c2d6e]" /> Elite
          </span>
          <span className="inline-flex items-center gap-1">
            <Skull className="h-3.5 w-3.5 text-[#9c2d17]" /> Boss
          </span>
        </div>
      </div>

      {/* Main Tactile Blueprint Parchment Web Map */}
      <div
        className="paper-grain paper-shadow-lg relative flex-1 min-h-[250px] sm:min-h-[280px] w-full overflow-x-auto overflow-y-hidden rounded-[6px] border-[3px] border-[#2a1f18] p-2.5 sm:p-5"
        style={{ backgroundColor: themeStyle.parchmentBg }}
      >
        <div className="relative h-full min-w-[580px] w-full sm:min-w-0">
          {/* Corner masking tape strips */}
          <div
            className="pointer-events-none absolute left-4 top-2 h-5 w-16 -rotate-12 border"
            style={{
              backgroundColor: themeStyle.tapeBg,
              borderColor: themeStyle.tapeBorder,
            }}
          />
          <div
            className="pointer-events-none absolute right-4 top-2 h-5 w-16 rotate-12 border"
            style={{
              backgroundColor: themeStyle.tapeBg,
              borderColor: themeStyle.tapeBorder,
            }}
          />

          {/* Subtle grid drafting lines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: `linear-gradient(to right, ${themeStyle.gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${themeStyle.gridLine} 1px, transparent 1px)`,
              backgroundSize: '44px 44px',
            }}
          />

          {/* SVG Branching Path Lines */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {nodes.map((node) => {
              const x1 = COL_X_PERCENT[node.col] * 10;
              const y1 = node.yPercent * 5;
              return node.nextIds.map((nextId) => {
                const target = nodes.find((n) => n.id === nextId);
                if (!target) return null;
                const x2 = COL_X_PERCENT[target.col] * 10;
                const y2 = target.yPercent * 5;
                const isNextChoice = node.id === currentNodeId && availableIds.has(nextId);
                const isTaken = node.visited && target.visited;
                const midX = (x1 + x2) / 2;

                return (
                  <path
                    key={`${node.id}-${nextId}`}
                    d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke={
                      isTaken
                        ? themeStyle.pathTaken
                        : isNextChoice
                        ? themeStyle.pathNext
                        : themeStyle.pathIdle
                    }
                    strokeWidth={isNextChoice ? 5 : isTaken ? 4 : 2.5}
                    strokeDasharray={isTaken ? undefined : '9 7'}
                    opacity={isTaken || isNextChoice ? 0.95 : 0.55}
                  />
                );
              });
            })}
          </svg>

          {/* Interactive Paper-Cutout Map Nodes */}
          <div className="relative h-full w-full">
            {nodes.map((node) => {
              const isCurrent = node.id === currentNodeId;
              const isAvailable = availableIds.has(node.id);
              const style = NODE_STYLE[node.type];
              const isBoss = node.type === 'BOSS';
              const nodeEnemies = getNodeEnemyNames(node);
              const enemySummary =
                nodeEnemies.length > 0 ? ` — Enemies: ${nodeEnemies.join(', ')}` : '';
              const fourEnemySummary = node.fourEnemyFight ? ' (4-Enemy Brawl)' : '';
              const nodeTooltip = `${node.label} (${style.label})${fourEnemySummary}${enemySummary}`;

              return (
                <div
                  key={node.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{
                    left: `${COL_X_PERCENT[node.col]}%`,
                    top: `${node.yPercent}%`,
                  }}
                >
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onEnterNode(node.id)}
                    onMouseEnter={() => setPreviewNodeId(node.id)}
                    onMouseLeave={() =>
                      setPreviewNodeId((cur) => (cur === node.id ? null : cur))
                    }
                    onFocus={() => setPreviewNodeId(node.id)}
                    onBlur={() =>
                      setPreviewNodeId((cur) => (cur === node.id ? null : cur))
                    }
                    title={nodeTooltip}
                    aria-label={`${nodeTooltip}${isAvailable ? ' — available' : ''}`}
                    className={`relative flex items-center justify-center border-[3px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58] ${
                      isBoss ? 'h-16 w-16 sm:h-[74px] sm:w-[74px] rounded-[10px] rotate-45' : 'h-12 w-12 sm:h-14 sm:w-14 rounded-full'
                    } ${
                      isAvailable
                        ? 'paper-shadow-lg cursor-pointer border-[#b83b32] ring-4 ring-[#f4cb58] scale-110 hover:scale-125'
                        : isCurrent
                        ? 'paper-shadow-md border-[#2a1f18] ring-4 ring-[#496b50]/70 cursor-default'
                        : node.cleared
                        ? 'border-[#496b50] opacity-75 cursor-default'
                        : 'border-[#5c4a3a] opacity-65 cursor-not-allowed'
                    }`}
                    style={{ backgroundColor: style.bg, color: style.iconColor }}
                  >
                    <span className={isBoss ? '-rotate-45 flex items-center justify-center' : ''}>
                      {node.cleared && node.type !== 'START' ? (
                        <Check className="h-6 w-6 text-[#2f5b38]" strokeWidth={3} />
                      ) : (
                        <NodeIcon
                          type={node.type}
                          className={isBoss ? 'h-7 w-7' : 'h-5 w-5 sm:h-6 sm:w-6'}
                        />
                      )}
                    </span>

                    {/* "YOU" pin marker above current node */}
                    {isCurrent && (
                      <span
                        className={`paper-shadow-sm absolute -top-7 left-1/2 -translate-x-1/2 border-2 border-[#2a1f18] bg-[#496b50] px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-[#f5efe2] whitespace-nowrap ${
                          isBoss ? '-rotate-45' : ''
                        }`}
                      >
                        HERE
                      </span>
                    )}
                  </button>

                  <div
                    className={`mt-1.5 px-1.5 py-0.5 text-center text-[10px] sm:text-[11px] font-bold leading-tight whitespace-nowrap ${
                      isAvailable
                        ? 'bg-[#f4cb58] border border-[#2a1f18] text-[#2a1f18] paper-shadow-sm'
                        : ''
                    }`}
                    style={isAvailable ? undefined : { color: themeStyle.labelText }}
                  >
                    {node.label}
                  </div>
                </div>
              );
            })}
          </div>

          {previewNode && (
            <div
              role="status"
              className="pointer-events-none paper-shadow-sm absolute bottom-2 left-1/2 z-30 -translate-x-1/2 max-w-[92%] border-2 border-[#2a1f18] bg-[#fbf4e4] px-3 py-1 text-center text-[11px] font-bold text-[#2a1f18]"
            >
              <span>
                {previewNode.label} · {NODE_STYLE[previewNode.type].label}
                {previewNode.fourEnemyFight ? ' · 4-Enemy Brawl' : ''}
              </span>
              {previewEnemyNames.length > 0 && (
                <span className="ml-1.5 font-semibold text-[#7a2920]">
                  ({previewEnemyNames.join(', ')})
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Owned Artifacts & Passive Stickers Trays */}
      <div className="flex flex-col gap-1.5 min-w-0">
        <ArtifactBar artifactIds={artifacts} />

        <div className="paper-shadow-sm flex items-center gap-3 border-2 border-[#2a1f18] bg-[#efe3c8] px-3 py-1.5 overflow-x-auto">
          <span className="shrink-0 text-[11px] font-extrabold tracking-wide text-[#594638]">
            Stickers ({stickers.length}):
          </span>
          {stickers.length === 0 ? (
            <span className="text-[11px] text-[#786352]">
              Win battles or visit shops to collect passive upgrade stickers.
            </span>
          ) : (
            <div className="flex items-center gap-2">
              {stickers.map((s) => (
                <div
                  key={s.id}
                  title={`${s.name}: ${s.summary}`}
                  className="flex shrink-0 items-center gap-1.5 border-[1.5px] border-[#2a1f18] bg-[#fbf4e4] px-2 py-0.5 text-[11px] font-bold text-[#2a1f18]"
                >
                  <span style={{ color: s.tint }}>
                    <StickerIcon icon={s.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="whitespace-nowrap">{s.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
