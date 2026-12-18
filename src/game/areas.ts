import { ElementType, EnemyArtId, EnemyRole, MapNode } from './types';

export type AreaTheme = 'CITY_STREET' | 'CANAL_DOCKS' | 'ROOFTOP_GARDENS';

export interface AreaEnemyPoolEntry {
  id: string;
  threat: number;
  role: EnemyRole;
}

export interface BossEncounterEntry {
  title: string;
  ids: string[];
  hpScales?: number[];
}

export interface ThreatBudget {
  min: number;
  max: number;
}

export interface VisitTierMultipliers {
  step: number;
  hpMultiplier: number;
  damageMultiplier: number;
  goldMultiplier: number;
  bonusGold: {
    normal: number;
    elite: number;
    boss: number;
  };
}

export const VISIT_TIER_MULTIPLIERS: VisitTierMultipliers[] = [
  {
    step: 1,
    hpMultiplier: 1.2,
    damageMultiplier: 1.3,
    goldMultiplier: 1,
    bonusGold: { normal: 18, elite: 35, boss: 80 },
  },
  {
    step: 2,
    hpMultiplier: 1.7,
    damageMultiplier: 1.55,
    goldMultiplier: 1.2,
    bonusGold: { normal: 24, elite: 45, boss: 110 },
  },
  {
    step: 3,
    hpMultiplier: 2.3,
    damageMultiplier: 2.05,
    goldMultiplier: 1.4,
    bonusGold: { normal: 30, elite: 58, boss: 145 },
  },
];

export const BRANCH_AREA_NUMBERS = [2, 3];
export const TOTAL_AREAS_PER_RUN = 3;

export const AREA_1_ALLOWED_WEAKNESSES: ElementType[] = ['FIRE', 'SLASH', 'PIERCE'];

export function getNormalThreatBudget(
  col: number,
  fourEnemyFight = false
): ThreatBudget {
  if (fourEnemyFight) {
    if (col <= 1) return { min: 3000, max: 3460 };
    if (col === 2) return { min: 3150, max: 3560 };
    return { min: 3250, max: 3750 };
  }
  if (col <= 1) return { min: 900, max: 1950 };
  if (col === 2) return { min: 1500, max: 2550 };
  return { min: 1750, max: 3100 };
}

export function getEliteThreatBudget(): ThreatBudget {
  return { min: 2200, max: 3500 };
}

export interface AreaDefinition {
  number: number;
  id: string;
  name: string;
  theme: AreaTheme;
  mapHint: string;
  tagline: string;
  hpMultiplier: number;
  damageMultiplier: number;
  goldMultiplier: number;
  bonusGold: {
    normal: number;
    elite: number;
    boss: number;
  };
  startLabel: string;
  bossName: string;
  bossArtId: EnemyArtId;
  bossWeakness: ElementType;
  nodeLabels: {
    col1: [string, string, string];
    col2Battle: [string, string, string];
    col2Shop: [string, string, string];
    col3Elite: [string, string];
    col3MidBattle: string;
    col3MidShop: string;
    col3LowShop: string;
    col4Shop: [string, string];
    col4Elite: [string, string];
    boss: string;
  };
  enemyPool: AreaEnemyPoolEntry[];
  elitePool: AreaEnemyPoolEntry[];
  bossEncounter: BossEncounterEntry;
}

export const AREAS: AreaDefinition[] = [
  {
    number: 1,
    id: 'district_alley',
    name: 'District Alley',
    theme: 'CITY_STREET',
    mapHint: 'Pick a highlighted street node to advance',
    tagline: 'Cardboard brownstones, warm streetlamps, and lurking shadows.',
    hpMultiplier: 1,
    damageMultiplier: 1,
    goldMultiplier: 1,
    bonusGold: {
      normal: 18,
      elite: 35,
      boss: 80,
    },
    startLabel: 'Alley Gate',
    bossName: 'Lampblack Sovereign',
    bossArtId: 'lampblack_sovereign',
    bossWeakness: 'SLASH',
    nodeLabels: {
      col1: ['North Stoop', 'Main Alley', 'Drain Walk'],
      col2Battle: ['Brick Row', 'Tram Corner', 'Green Flat'],
      col2Shop: ['Deli Bench', 'Paper Shop', 'Corner Bench'],
      col3Elite: ['Ironworks', 'Arcade Row'],
      col3MidBattle: 'Crosswalk',
      col3MidShop: 'Corner Cafe',
      col3LowShop: 'Newsstand',
      col4Shop: ['Rest Stop', 'Lamp Shop'],
      col4Elite: ['Gaslamp Row', 'Watch Yard'],
      boss: 'Lampblack Plaza',
    },
    enemyPool: [
      { id: 'cinder_moth', threat: 650, role: 'support' },
      { id: 'alley_imp', threat: 760, role: 'support' },
      { id: 'tin_hound', threat: 1100, role: 'striker' },
      { id: 'slate_stalker', threat: 1150, role: 'tank' },
    ],
    elitePool: [
      { id: 'gutter_brute', threat: 2600, role: 'tank' },
      { id: 'neon_phantom', threat: 2200, role: 'striker' },
    ],
    bossEncounter: {
      title: 'Crossroads Plaza',
      ids: ['cinder_moth', 'lampblack_sovereign'],
      hpScales: [1.1, 1],
    },
  },
  {
    number: 2,
    id: 'canal_docks',
    name: 'Canal Docks',
    theme: 'CANAL_DOCKS',
    mapHint: 'Pick a highlighted pier node to advance',
    tagline: 'Evening water, iron cranes, corrugated warehouses, and harbor mist.',
    hpMultiplier: 1.6,
    damageMultiplier: 1.5,
    goldMultiplier: 1.2,
    bonusGold: {
      normal: 24,
      elite: 45,
      boss: 110,
    },
    startLabel: 'Pier Gate',
    bossName: 'Canal Leviathan',
    bossArtId: 'harbor_leviathan',
    bossWeakness: 'FIRE',
    nodeLabels: {
      col1: ['North Wharf', 'Canal Walk', 'Timber Slip'],
      col2Battle: ['Salt Berth', 'Tug Mooring', 'Lock Yard'],
      col2Shop: ['Tea Shed', 'Chart Stall', 'Dock Bench'],
      col3Elite: ['Crane Yard', 'Gantry Row'],
      col3MidBattle: 'Drawbridge',
      col3MidShop: 'Lantern Hut',
      col3LowShop: 'Rope Shop',
      col4Shop: ['Boathouse', 'Beacon Stall'],
      col4Elite: ['Sluice Gate', 'Dredge Pier'],
      boss: 'Harbor Basin',
    },
    enemyPool: [
      { id: 'fog_eel', threat: 750, role: 'support' },
      { id: 'tar_gull', threat: 820, role: 'striker' },
      { id: 'sleet_heron', threat: 900, role: 'support' },
      { id: 'dock_crab', threat: 950, role: 'tank' },
    ],
    elitePool: [
      { id: 'crane_warden', threat: 2550, role: 'tank' },
      { id: 'squall_sentinel', threat: 2500, role: 'striker' },
    ],
    bossEncounter: {
      title: 'Harbor Basin',
      ids: ['tar_gull', 'harbor_leviathan'],
      hpScales: [1.05, 1],
    },
  },
  {
    number: 3,
    id: 'rooftop_gardens',
    name: 'Rooftop Gardens',
    theme: 'ROOFTOP_GARDENS',
    mapHint: 'Pick a highlighted terrace node to advance',
    tagline: 'Golden-hour greenhouses, cedar pergolas, string lights, and wild vines.',
    hpMultiplier: 1.6,
    damageMultiplier: 1.5,
    goldMultiplier: 1.2,
    bonusGold: {
      normal: 24,
      elite: 45,
      boss: 110,
    },
    startLabel: 'Stairwell Gate',
    bossName: 'Glasshouse Monarch',
    bossArtId: 'greenhouse_monarch',
    bossWeakness: 'PIERCE',
    nodeLabels: {
      col1: ['East Planter', 'Ivy Walk', 'Cedar Deck'],
      col2Battle: ['Herb Bed', 'Sun Arbor', 'Moss Terrace'],
      col2Shop: ['Seed Stall', 'Tea Pergola', 'Garden Bench'],
      col3Elite: ['Trellis Arch', 'Clockwork Shed'],
      col3MidBattle: 'Pollen Bridge',
      col3MidShop: 'Flower Cart',
      col3LowShop: 'Clay Kiosk',
      col4Shop: ['Potting Shed', 'Sun Gazebo'],
      col4Elite: ['Briar Roof', 'Skylight Rim'],
      boss: 'Grand Glasshouse',
    },
    enemyPool: [
      { id: 'hedge_sprite', threat: 780, role: 'support' },
      { id: 'spark_mantis', threat: 830, role: 'support' },
      { id: 'terracotta_potter', threat: 850, role: 'tank' },
      { id: 'wind_beetle', threat: 940, role: 'striker' },
    ],
    elitePool: [
      { id: 'trellis_knight', threat: 2600, role: 'tank' },
      { id: 'squall_sentinel', threat: 2500, role: 'striker' },
    ],
    bossEncounter: {
      title: 'Grand Glasshouse',
      ids: ['hedge_sprite', 'greenhouse_monarch'],
      hpScales: [1.05, 1],
    },
  },
];

export function getArea(areaNumber?: number): AreaDefinition {
  if (typeof areaNumber !== 'number' || Number.isNaN(areaNumber)) {
    return AREAS[0];
  }
  return AREAS.find((a) => a.number === areaNumber) ?? AREAS[0];
}

export function getTierForVisitStep(visitStep: number): VisitTierMultipliers {
  const clamped = Math.max(1, Math.min(VISIT_TIER_MULTIPLIERS.length, Math.round(visitStep)));
  return VISIT_TIER_MULTIPLIERS[clamped - 1];
}

export function getUnvisitedBranchAreas(visitOrder: number[]): number[] {
  return BRANCH_AREA_NUMBERS.filter((num) => !visitOrder.includes(num));
}

export function generateAreaMap(
  areaNumber = 1,
  visitStep = 1,
  rng: () => number = Math.random
): MapNode[] {
  const area = getArea(areaNumber);
  const L = area.nodeLabels;
  const midSwap = rng() > 0.5;
  const col3Swap = rng() > 0.5;
  const col4Swap = rng() > 0.5;

  const nodes: MapNode[] = [
    {
      id: 'n-0-0',
      col: 0,
      row: 0,
      yPercent: 50,
      type: 'START',
      label: area.startLabel,
      nextIds: ['n-1-0', 'n-1-1', 'n-1-2'],
      visited: true,
      cleared: true,
    },
    {
      id: 'n-1-0',
      col: 1,
      row: 0,
      yPercent: 22,
      type: 'BATTLE',
      label: L.col1[0],
      nextIds: ['n-2-0', 'n-2-1'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-1-1',
      col: 1,
      row: 1,
      yPercent: 50,
      type: 'BATTLE',
      label: L.col1[1],
      nextIds: ['n-2-0', 'n-2-1', 'n-2-2'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-1-2',
      col: 1,
      row: 2,
      yPercent: 78,
      type: 'BATTLE',
      label: L.col1[2],
      nextIds: ['n-2-1', 'n-2-2'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-2-0',
      col: 2,
      row: 0,
      yPercent: 24,
      type: midSwap ? 'SHOP' : 'BATTLE',
      label: midSwap ? L.col2Shop[0] : L.col2Battle[0],
      nextIds: ['n-3-0', 'n-3-1'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-2-1',
      col: 2,
      row: 1,
      yPercent: 52,
      type: midSwap ? 'BATTLE' : 'SHOP',
      label: midSwap ? L.col2Battle[1] : L.col2Shop[1],
      nextIds: ['n-3-0', 'n-3-1', 'n-3-2'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-2-2',
      col: 2,
      row: 2,
      yPercent: 78,
      type: 'BATTLE',
      label: L.col2Battle[2],
      nextIds: ['n-3-1', 'n-3-2'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-3-0',
      col: 3,
      row: 0,
      yPercent: 22,
      type: 'ELITE',
      label: L.col3Elite[0],
      nextIds: ['n-4-0'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-3-1',
      col: 3,
      row: 1,
      yPercent: 50,
      type: col3Swap ? 'BATTLE' : 'SHOP',
      label: col3Swap ? L.col3MidBattle : L.col3MidShop,
      nextIds: ['n-4-0', 'n-4-1'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-3-2',
      col: 3,
      row: 2,
      yPercent: 78,
      type: col3Swap ? 'SHOP' : 'ELITE',
      label: col3Swap ? L.col3LowShop : L.col3Elite[1],
      nextIds: ['n-4-1'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-4-0',
      col: 4,
      row: 0,
      yPercent: 34,
      type: col4Swap ? 'ELITE' : 'SHOP',
      label: col4Swap ? L.col4Elite[0] : L.col4Shop[0],
      nextIds: ['n-5-0'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-4-1',
      col: 4,
      row: 1,
      yPercent: 68,
      type: col4Swap ? 'SHOP' : 'ELITE',
      label: col4Swap ? L.col4Shop[1] : L.col4Elite[1],
      nextIds: ['n-5-0'],
      visited: false,
      cleared: false,
    },
    {
      id: 'n-5-0',
      col: 5,
      row: 0,
      yPercent: 50,
      type: 'BOSS',
      label: L.boss,
      nextIds: [],
      visited: false,
      cleared: false,
      enemyIds: [...area.bossEncounter.ids],
    },
  ];

  // Turn 2 non-boss nodes into EVENT nodes, never in the start (col 0) or first (col 1) column
  const eligible = nodes.filter(
    (node) => node.col >= 2 && node.type !== 'BOSS' && node.type !== 'START'
  );
  for (let i = eligible.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
  }
  for (const chosen of eligible.slice(0, 2)) {
    chosen.type = 'EVENT';
  }

  // In areas visited 2nd or 3rd, 30% of normal fights have 4 enemies (at least 1 per map)
  if (visitStep >= 2 && area.number !== 1) {
    const battleNodes = nodes.filter((node) => node.type === 'BATTLE');
    let hasFourEnemy = false;
    for (const battleNode of battleNodes) {
      if (rng() < 0.3) {
        battleNode.fourEnemyFight = true;
        hasFourEnemy = true;
      }
    }
    if (!hasFourEnemy && battleNodes.length > 0) {
      const guaranteed =
        battleNodes[Math.floor(rng() * battleNodes.length)];
      guaranteed.fourEnemyFight = true;
    }
  }

  return nodes;
}
