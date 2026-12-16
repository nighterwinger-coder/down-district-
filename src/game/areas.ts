import { MapNode } from './types';

export type AreaTheme = 'CITY_STREET' | 'CANAL_DOCKS';

export interface EncounterPoolEntry {
  title: string;
  ids: string[];
  hpScales?: number[];
}

export interface AreaDefinition {
  number: number;
  id: string;
  name: string;
  theme: AreaTheme;
  mapHint: string;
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
  enemyPools: {
    normalEarly: EncounterPoolEntry[];
    normalMid: EncounterPoolEntry[];
    elite: EncounterPoolEntry[];
    boss: EncounterPoolEntry;
  };
}

export const AREAS: AreaDefinition[] = [
  {
    number: 1,
    id: 'district_alley',
    name: 'District Alley',
    theme: 'CITY_STREET',
    mapHint: 'Pick a highlighted street node to advance',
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
    enemyPools: {
      normalEarly: [
        { title: 'Corner Stoop', ids: ['alley_imp', 'cinder_moth'], hpScales: [0.92, 0.92] },
        { title: 'Brick Alley', ids: ['tin_hound', 'alley_imp'], hpScales: [0.92, 0.92] },
      ],
      normalMid: [
        { title: 'District Alley', ids: ['slate_stalker', 'tin_hound'] },
        { title: 'Tram Overpass', ids: ['alley_imp', 'cinder_moth', 'tin_hound'] },
        { title: 'Market Side Street', ids: ['slate_stalker', 'cinder_moth'] },
      ],
      elite: [
        { title: 'Ironworks Row', ids: ['gutter_brute', 'alley_imp'] },
        { title: 'Lantern Arcade', ids: ['neon_phantom', 'tin_hound'] },
      ],
      boss: {
        title: 'Crossroads Plaza',
        ids: ['cinder_moth', 'lampblack_sovereign'],
        hpScales: [1.1, 1],
      },
    },
  },
  {
    number: 2,
    id: 'canal_docks',
    name: 'Canal Docks',
    theme: 'CANAL_DOCKS',
    mapHint: 'Pick a highlighted pier node to advance',
    hpMultiplier: 1.3,
    damageMultiplier: 1.25,
    goldMultiplier: 1.2,
    bonusGold: {
      normal: 24,
      elite: 45,
      boss: 110,
    },
    startLabel: 'Pier Gate',
    bossName: 'Canal Leviathan',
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
    enemyPools: {
      normalEarly: [
        { title: 'Timber Slip', ids: ['dock_crab', 'fog_eel'], hpScales: [0.95, 0.95] },
        { title: 'Pilings Walk', ids: ['tar_gull', 'dock_crab'], hpScales: [0.95, 0.95] },
      ],
      normalMid: [
        { title: 'Lock Yard', ids: ['dock_crab', 'fog_eel', 'tar_gull'] },
        { title: 'Salt Berth', ids: ['fog_eel', 'tar_gull'] },
        { title: 'Drawbridge', ids: ['dock_crab', 'tar_gull'] },
      ],
      elite: [
        { title: 'Crane Yard', ids: ['crane_warden', 'fog_eel'] },
        { title: 'Gantry Row', ids: ['crane_warden', 'tar_gull'] },
      ],
      boss: {
        title: 'Harbor Basin',
        ids: ['tar_gull', 'harbor_leviathan'],
        hpScales: [1.05, 1],
      },
    },
  },
];

export function getArea(areaNumber?: number): AreaDefinition {
  if (typeof areaNumber !== 'number' || Number.isNaN(areaNumber)) {
    return AREAS[0];
  }
  return AREAS.find((a) => a.number === areaNumber) ?? AREAS[0];
}

export function getNextArea(areaNumber: number): AreaDefinition | null {
  return AREAS.find((a) => a.number === areaNumber + 1) ?? null;
}

/**
 * Generates a branching 6-column web map using labels for the given area.
 */
export function generateAreaMap(areaNumber = 1): MapNode[] {
  const area = getArea(areaNumber);
  const L = area.nodeLabels;
  const midSwap = Math.random() > 0.5;
  const col3Swap = Math.random() > 0.5;
  const col4Swap = Math.random() > 0.5;

  return [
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
    },
  ];
}
