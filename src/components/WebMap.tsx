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
  ArtifactDefinition,
  ArtifactId,
  EnemyTemplate,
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
  artifactsList?: ArtifactDefinition[];
  enemyTemplates?: Record<string, EnemyTemplate>;
  onEnterNode: (nodeId: string) => void;
}

const MAP_THEME_STYLE: Record<
  AreaTheme,
  {
    boardBg: string;
    borderAccent: string;
    gridLine: string;
    pathTaken: string;
    pathNext: string;
    pathIdle: string;
    labelText: string;
  }
> = {
  CITY_STREET: {
    boardBg: '#0e151f',
    borderAccent: 'rgba(244, 185, 66, 0.35)',
    gridLine: '#38bdf8',
    pathTaken: '#34d399',
    pathNext: '#38bdf8',
    pathIdle: '#334155',
    labelText: '#dce5ef',
  },
  CANAL_DOCKS: {
    boardBg: '#0c1622',
    borderAccent: 'rgba(56, 189, 248, 0.42)',
    gridLine: '#38bdf8',
    pathTaken: '#34d399',
    pathNext: '#38bdf8',
    pathIdle: '#2c4154',
    labelText: '#dce5ef',
  },
  ROOFTOP_GARDENS: {
    boardBg: '#0e181d',
    borderAccent: 'rgba(52, 211, 153, 0.38)',
    gridLine: '#34d399',
    pathTaken: '#34d399',
    pathNext: '#f4b942',
    pathIdle: '#2f453e',
    labelText: '#dce5ef',
  },
};

const NODE_STYLE: Record<
  NodeType,
  { bg: string; border: string; iconColor: string; label: string }
> = {
  START: { bg: '#16212e', border: '#64748b', iconColor: '#f4f7fa', label: 'Start' },
  BATTLE: { bg: '#1e1b26', border: '#dc3545', iconColor: '#f87171', label: 'Battle' },
  ELITE: { bg: '#221830', border: '#a855f7', iconColor: '#e9d5ff', label: 'Elite' },
  SHOP: { bg: '#112520', border: '#10b981', iconColor: '#34d399', label: 'Rest / Shop' },
  EVENT: { bg: '#261e14', border: '#f4b942', iconColor: '#f4b942', label: 'Event' },
  BOSS: { bg: '#f4b942', border: '#f8fafc', iconColor: '#0f1722', label: 'Boss' },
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
  artifactsList,
  enemyTemplates = ENEMY_TEMPLATES,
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
        .map((id) => enemyTemplates[id]?.name)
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
        {/* Compact Obsidian Hero Status */}
        <div className="tac-panel-dark flex items-center gap-2 sm:gap-3 rounded-[4px] border border-[#38bdf8]/40 px-2 sm:px-3 py-1 sm:py-1.5">
          <div className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-[3px] border border-[#38bdf8]/50 bg-[#e6ecf2]">
            <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="font-display text-xs sm:text-sm font-extrabold leading-tight text-[#f4f7fa]">
              {hero.name}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold font-mono tabular-nums text-[#dce5ef]">
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#f87171]">
                <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#dc3545] text-[#dc3545]" />
                {hp}/{maxHp}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#38bdf8]">
                <Zap className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#38bdf8]" />
                {hero.maxEnergy}
              </span>
              <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[#f4b942]">
                <Coins className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {gold}g
              </span>
            </div>
          </div>
        </div>

        {/* Reserved top-right slot for floating Pause & Mute buttons on small phones */}
        <div aria-hidden="true" className="h-9 w-[82px] shrink-0 sm:hidden" />

        {/* Map Title Header */}
        <div className="tac-panel-dark relative order-3 w-full sm:order-none sm:w-auto sm:mr-[92px] lg:mr-0 rounded-[4px] border border-[#263547] px-3 sm:px-5 py-1.5 sm:py-2 text-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#38bdf8]"
          />
          <div className="font-display text-base sm:text-xl font-extrabold text-[#f4f7fa] leading-none">
            {headingLabel}
          </div>
          <div className="mt-1 text-[10px] sm:text-[11px] font-medium text-[#9bb0c4]">
            {mapHint}
          </div>
        </div>

        {/* Quiet Legend */}
        <div className="tac-panel-dark hidden lg:flex items-center gap-3 rounded-[4px] border border-[#263547] px-3 py-1.5 text-[11px] font-bold text-[#dce5ef] mr-24">
          <span className="inline-flex items-center gap-1">
            <Swords className="h-3.5 w-3.5 text-[#f87171]" /> Battle
          </span>
          <span className="inline-flex items-center gap-1">
            <Store className="h-3.5 w-3.5 text-[#34d399]" /> Shop
          </span>
          <span className="inline-flex items-center gap-1">
            <HelpCircle className="h-3.5 w-3.5 text-[#f4b942]" /> Event
          </span>
          <span className="inline-flex items-center gap-1">
            <Skull className="h-3.5 w-3.5 text-[#c084fc]" /> Elite
          </span>
          <span className="inline-flex items-center gap-1">
            <Skull className="h-3.5 w-3.5 text-[#f4b942]" /> Boss
          </span>
        </div>
      </div>

      {/* Main Obsidian Tactical Schematic Map */}
      <div
        className="tac-shadow-lg relative flex-1 min-h-[250px] sm:min-h-[280px] w-full overflow-x-auto overflow-y-hidden rounded-[6px] border p-2.5 sm:p-5"
        style={{
          backgroundColor: themeStyle.boardBg,
          borderColor: themeStyle.borderAccent,
        }}
      >
        {/* Subtle Corner Tactical Brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-[#38bdf8]/50"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#f4b942]/50"
        />

        <div className="relative h-full min-w-[580px] w-full sm:min-w-0">
          {/* Subtle technical grid lines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-12"
            style={{
              backgroundImage: `linear-gradient(to right, ${themeStyle.gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${themeStyle.gridLine} 1px, transparent 1px)`,
              backgroundSize: '44px 44px',
            }}
          />

          {/* SVG Branching Route Paths */}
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
                    strokeWidth={isNextChoice ? 4.5 : isTaken ? 3.5 : 2}
                    strokeDasharray={isTaken ? undefined : '8 6'}
                    opacity={isTaken || isNextChoice ? 0.95 : 0.5}
                  />
                );
              });
            })}
          </svg>

          {/* Interactive Tactical Map Nodes */}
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
                    className={`relative flex items-center justify-center border-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4b942] ${
                      isBoss
                        ? 'h-15 w-15 sm:h-[70px] sm:w-[70px] rounded-[8px] rotate-45'
                        : 'h-12 w-12 sm:h-14 sm:w-14 rounded-full'
                    } ${
                      isAvailable
                        ? 'tac-shadow-lg cursor-pointer ring-3 ring-[#38bdf8] scale-110 hover:scale-120'
                        : isCurrent
                        ? 'tac-shadow-lg ring-3 ring-[#10b981] cursor-default'
                        : node.cleared
                        ? 'opacity-80 cursor-default'
                        : 'opacity-55 cursor-not-allowed'
                    }`}
                    style={{
                      backgroundColor: style.bg,
                      color: style.iconColor,
                      borderColor: isAvailable
                        ? '#f4b942'
                        : isCurrent
                        ? '#34d399'
                        : style.border,
                    }}
                  >
                    <span className={isBoss ? '-rotate-45 flex items-center justify-center' : ''}>
                      {node.cleared && node.type !== 'START' ? (
                        <Check className="h-6 w-6 text-[#34d399]" strokeWidth={3} />
                      ) : (
                        <NodeIcon
                          type={node.type}
                          className={isBoss ? 'h-7 w-7' : 'h-5 w-5 sm:h-6 sm:w-6'}
                        />
                      )}
                    </span>

                    {/* Current location marker */}
                    {isCurrent && (
                      <span
                        className={`tac-shadow-sm absolute -top-7 left-1/2 -translate-x-1/2 rounded-[2px] border border-[#0f1722] bg-[#10b981] px-1.5 py-0.5 font-mono text-[9px] font-extrabold tracking-wider text-[#0f1722] whitespace-nowrap ${
                          isBoss ? '-rotate-45' : ''
                        }`}
                      >
                        HERE
                      </span>
                    )}
                  </button>

                  <div
                    className={`mt-1.5 rounded-[2px] px-1.5 py-0.5 text-center font-display text-[10px] sm:text-[11px] font-bold leading-tight whitespace-nowrap ${
                      isAvailable
                        ? 'bg-[#f4b942] border border-[#0f1722] text-[#0f1722] tac-shadow-sm'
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
              className="pointer-events-none tac-panel-light absolute bottom-2 left-1/2 z-30 -translate-x-1/2 max-w-[92%] rounded-[4px] px-3 py-1 text-center text-[11px] font-bold text-[#0f1722]"
            >
              <span>
                {previewNode.label} · {NODE_STYLE[previewNode.type].label}
                {previewNode.fourEnemyFight ? ' · 4-Enemy Brawl' : ''}
              </span>
              {previewEnemyNames.length > 0 && (
                <span className="ml-1.5 font-semibold text-[#dc3545]">
                  ({previewEnemyNames.join(', ')})
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Owned Artifacts & Passive Stickers Trays */}
      <div className="flex flex-col gap-1.5 min-w-0">
        <ArtifactBar artifactIds={artifacts} artifactsList={artifactsList} />

        <div className="tac-panel-dark flex items-center gap-3 rounded-[4px] px-3 py-1.5 overflow-x-auto">
          <span className="shrink-0 font-mono text-[11px] font-extrabold tracking-wide text-[#38bdf8]">
            Stickers ({stickers.length}):
          </span>
          {stickers.length === 0 ? (
            <span className="text-[11px] text-[#9bb0c4]">
              Win battles or visit shops to collect passive upgrade stickers.
            </span>
          ) : (
            <div className="flex items-center gap-2">
              {stickers.map((s) => (
                <div
                  key={s.id}
                  title={`${s.name}: ${s.summary}`}
                  className="flex shrink-0 items-center gap-1.5 rounded-[3px] border border-[#263547] bg-[#16212e] px-2 py-0.5 text-[11px] font-bold text-[#f4f7fa]"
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
