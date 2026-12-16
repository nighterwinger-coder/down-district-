import {
  ElementType,
  EnemyInstance,
  EnemyTemplate,
  HeroDefinition,
  MapNode,
  UpgradeSticker,
} from './types';

export const ELEMENT_META: Record<
  ElementType,
  { label: string; color: string; bg: string; border: string }
> = {
  FIRE: {
    label: 'FIRE',
    color: '#9c2d17',
    bg: '#f7d6c6',
    border: '#c95a33',
  },
  SLASH: {
    label: 'SLASH',
    color: '#2c4f69',
    bg: '#d3e2ec',
    border: '#4f7a97',
  },
  PIERCE: {
    label: 'PIERCE',
    color: '#5a3a6b',
    bg: '#e6d8ee',
    border: '#81579a',
  },
};

export const HEROES: HeroDefinition[] = [
  {
    id: 'mina',
    name: 'Mina Vance',
    title: 'Alley Mage',
    tagline: 'Balanced lantern-staff caster built for chaining Weakness knockdowns.',
    maxHp: 85,
    maxEnergy: 3,
    guardBlock: 11,
    accentColor: '#3f6a86',
    abilities: [
      {
        id: 'mina-strike',
        name: 'Strike',
        slot: 'STRIKE',
        element: 'SLASH',
        cost: 1,
        damage: 12,
        description: 'Crisp staff sweep for 12 Slash damage.',
      },
      {
        id: 'mina-cinder',
        name: 'Cinder Arc',
        slot: 'SPECIAL',
        element: 'FIRE',
        cost: 1,
        damage: 19,
        description: 'Flings lamp-ember for 19 Fire damage.',
      },
      {
        id: 'mina-lance',
        name: 'Storm Pin',
        slot: 'HEAVY',
        element: 'PIERCE',
        cost: 2,
        damage: 30,
        description: 'Focused needle bolt for 30 Pierce damage.',
      },
    ],
  },
  {
    id: 'cole',
    name: 'Cole Reyes',
    title: 'Rooftop Runner',
    tagline: 'High-tempo striker with 4 Energy to sweep whole alleys in one turn.',
    maxHp: 75,
    maxEnergy: 4,
    guardBlock: 9,
    accentColor: '#b83b32',
    abilities: [
      {
        id: 'cole-strike',
        name: 'Quick Cut',
        slot: 'STRIKE',
        element: 'PIERCE',
        cost: 1,
        damage: 11,
        description: 'Swift dart flick for 11 Pierce damage.',
      },
      {
        id: 'cole-special',
        name: 'Gale Slash',
        slot: 'SPECIAL',
        element: 'SLASH',
        cost: 1,
        damage: 18,
        description: 'Paper-edge arc for 18 Slash damage.',
      },
      {
        id: 'cole-heavy',
        name: 'Flare Kick',
        slot: 'HEAVY',
        element: 'FIRE',
        cost: 2,
        damage: 29,
        bonusBlock: 5,
        description: '29 Fire damage and gain 5 Block.',
      },
    ],
  },
  {
    id: 'bram',
    name: 'Bram Mercer',
    title: 'Iron Watch',
    tagline: 'Sturdy brownstone sentinel with heavy AoE sweeps and thick armor.',
    maxHp: 105,
    maxEnergy: 3,
    guardBlock: 15,
    accentColor: '#496b50',
    abilities: [
      {
        id: 'bram-strike',
        name: 'Iron Jab',
        slot: 'STRIKE',
        element: 'FIRE',
        cost: 1,
        damage: 10,
        bonusBlock: 4,
        description: '10 Fire damage and gain 4 Block.',
      },
      {
        id: 'bram-special',
        name: 'Bolt Spike',
        slot: 'SPECIAL',
        element: 'PIERCE',
        cost: 1,
        damage: 18,
        bonusBlock: 4,
        description: '18 Pierce damage and gain 4 Block.',
      },
      {
        id: 'bram-heavy',
        name: 'Alley Cleave',
        slot: 'HEAVY',
        element: 'SLASH',
        cost: 2,
        damage: 21,
        aoe: true,
        description: '21 Slash damage to ALL enemies.',
      },
    ],
  },
];

export const ENEMY_TEMPLATES: Record<string, EnemyTemplate> = {
  alley_imp: {
    id: 'alley_imp',
    artId: 'alley_imp',
    name: 'Alley Imp',
    tier: 'NORMAL',
    maxHp: 76,
    weakness: 'SLASH',
    goldValue: 20,
    intents: [
      { kind: 'ATTACK', damage: 10, label: 'Scratch' },
      { kind: 'DEFEND_BUFF', block: 8, damage: 7, label: 'Skitter' },
      { kind: 'ATTACK', damage: 13, label: 'Pounce' },
    ],
  },
  tin_hound: {
    id: 'tin_hound',
    artId: 'tin_hound',
    name: 'Tin Hound',
    tier: 'NORMAL',
    maxHp: 92,
    weakness: 'FIRE',
    goldValue: 24,
    intents: [
      { kind: 'MULTI', damage: 6, hits: 2, label: 'Double Snap' },
      { kind: 'ATTACK', damage: 12, label: 'Lunge' },
    ],
  },
  cinder_moth: {
    id: 'cinder_moth',
    artId: 'cinder_moth',
    name: 'Soot Moth',
    tier: 'NORMAL',
    maxHp: 68,
    weakness: 'PIERCE',
    goldValue: 22,
    intents: [
      { kind: 'ATTACK', damage: 9, label: 'Ash Flutter' },
      { kind: 'DEFEND_BUFF', block: 10, label: 'Fold Wings' },
      { kind: 'HEAVY', damage: 16, label: 'Dusk Dive' },
    ],
  },
  slate_stalker: {
    id: 'slate_stalker',
    artId: 'slate_stalker',
    name: 'Slate Stalker',
    tier: 'NORMAL',
    maxHp: 104,
    weakness: 'SLASH',
    goldValue: 28,
    intents: [
      { kind: 'ATTACK', damage: 13, label: 'Brick Rend' },
      { kind: 'DEFEND_BUFF', block: 9, damage: 8, label: 'Guard Step' },
    ],
  },
  gutter_brute: {
    id: 'gutter_brute',
    artId: 'gutter_brute',
    name: 'Gutter Brute',
    tier: 'ELITE',
    maxHp: 176,
    weakness: 'FIRE',
    goldValue: 52,
    intents: [
      { kind: 'HEAVY', damage: 18, label: 'Crusher' },
      { kind: 'DEFEND_BUFF', block: 12, damage: 11, label: 'Iron Slam' },
      { kind: 'MULTI', damage: 8, hits: 2, label: 'Double Club' },
    ],
  },
  neon_phantom: {
    id: 'neon_phantom',
    artId: 'neon_phantom',
    name: 'Lamp Phantom',
    tier: 'ELITE',
    maxHp: 156,
    weakness: 'PIERCE',
    goldValue: 50,
    intents: [
      { kind: 'ATTACK', damage: 15, label: 'Flicker Bite' },
      { kind: 'MULTI', damage: 7, hits: 3, label: 'Wick Lash' },
      { kind: 'DEFEND_BUFF', block: 14, label: 'Ink Shroud' },
    ],
  },
  lampblack_sovereign: {
    id: 'lampblack_sovereign',
    artId: 'lampblack_sovereign',
    name: 'Lampblack Sovereign',
    tier: 'BOSS',
    maxHp: 296,
    weakness: 'SLASH',
    goldValue: 120,
    intents: [
      { kind: 'ATTACK', damage: 16, label: 'Shadow Decree' },
      { kind: 'MULTI', damage: 9, hits: 2, label: 'Dual Scythe' },
      { kind: 'DEFEND_BUFF', block: 16, damage: 10, label: 'Curtain Fall' },
      { kind: 'HEAVY', damage: 24, label: 'Eclipse Stamp' },
    ],
  },
};

let uidCounter = 1;
function instantiateEnemy(templateId: string, hpScale = 1): EnemyInstance {
  const tpl = ENEMY_TEMPLATES[templateId];
  const scaledHp = Math.round(tpl.maxHp * hpScale);
  return {
    ...tpl,
    maxHp: scaledHp,
    hp: scaledHp,
    uid: `${tpl.id}-${uidCounter++}`,
    block: 0,
    intentIndex: Math.floor(Math.random() * tpl.intents.length),
    downed: false,
    defeated: false,
    hitAnimKey: 0,
    lungeAnimKey: 0,
    guardAnimKey: 0,
    oneMoreTriggeredThisTurn: false,
  };
}

export function buildEncounter(
  nodeType: 'BATTLE' | 'ELITE' | 'BOSS',
  col: number
): { title: string; enemies: EnemyInstance[] } {
  if (nodeType === 'BOSS') {
    return {
      title: 'Crossroads Plaza',
      enemies: [
        instantiateEnemy('cinder_moth', 1.1),
        instantiateEnemy('lampblack_sovereign', 1),
      ],
    };
  }

  if (nodeType === 'ELITE') {
    const sets = [
      { title: 'Ironworks Row', ids: ['gutter_brute', 'alley_imp'] },
      { title: 'Lantern Arcade', ids: ['neon_phantom', 'tin_hound'] },
    ];
    const chosen = sets[Math.floor(Math.random() * sets.length)];
    return {
      title: chosen.title,
      enemies: chosen.ids.map((id) => instantiateEnemy(id, 1)),
    };
  }

  // Normal Battle encounters scale gently with map column
  if (col <= 1) {
    const pools = [
      { title: 'Corner Stoop', ids: ['alley_imp', 'cinder_moth'] },
      { title: 'Brick Alley', ids: ['tin_hound', 'alley_imp'] },
    ];
    const chosen = pools[Math.floor(Math.random() * pools.length)];
    return {
      title: chosen.title,
      enemies: chosen.ids.map((id) => instantiateEnemy(id, 0.92)),
    };
  }

  const midPools = [
    { title: 'District Alley', ids: ['slate_stalker', 'tin_hound'] },
    { title: 'Tram Overpass', ids: ['alley_imp', 'cinder_moth', 'tin_hound'] },
    { title: 'Market Side Street', ids: ['slate_stalker', 'cinder_moth'] },
  ];
  const chosen = midPools[Math.floor(Math.random() * midPools.length)];
  return {
    title: chosen.title,
    enemies: chosen.ids.map((id) => instantiateEnemy(id, col >= 3 ? 1.08 : 1)),
  };
}

export const STICKER_POOL: UpgradeSticker[] = [
  {
    id: 'brass_knuckles',
    name: 'Brass Knuckles',
    summary: 'Strike attacks deal +5 damage.',
    rarity: 'COMMON',
    icon: 'knuckles',
    tint: '#c38c46',
    cost: 65,
    effect: { strikeDmg: 5 },
  },
  {
    id: 'matchbook',
    name: 'Matchbook Charm',
    summary: 'Fire skills deal +6 damage.',
    rarity: 'COMMON',
    icon: 'flame',
    tint: '#c95a33',
    cost: 70,
    effect: { fireDmg: 6 },
  },
  {
    id: 'sharp_scissors',
    name: 'Tailor Shears',
    summary: 'Slash skills deal +6 damage.',
    rarity: 'COMMON',
    icon: 'scissors',
    tint: '#4f7a97',
    cost: 70,
    effect: { slashDmg: 6 },
  },
  {
    id: 'sewing_needle',
    name: 'Silver Needle',
    summary: 'Pierce skills deal +6 damage.',
    rarity: 'COMMON',
    icon: 'needle',
    tint: '#81579a',
    cost: 70,
    effect: { pierceDmg: 6 },
  },
  {
    id: 'chalk_guard',
    name: 'Chalk Ward',
    summary: 'Guard grants +6 extra Block.',
    rarity: 'COMMON',
    icon: 'shield',
    tint: '#496b50',
    cost: 60,
    effect: { guardBlock: 6 },
  },
  {
    id: 'paper_lantern',
    name: 'Paper Lantern',
    summary: '+15 Max HP and heal 15 HP now.',
    rarity: 'COMMON',
    icon: 'lantern',
    tint: '#d99b38',
    cost: 75,
    effect: { maxHp: 15 },
  },
  {
    id: 'velvet_bookmark',
    name: 'Velvet Bookmark',
    summary: 'Recover +10 HP after each victory.',
    rarity: 'COMMON',
    icon: 'bookmark',
    tint: '#9c3f4d',
    cost: 75,
    effect: { postBattleHeal: 10 },
  },
  {
    id: 'lucky_token',
    name: 'Tram Token',
    summary: 'Earn +35% more Gold from fights.',
    rarity: 'COMMON',
    icon: 'coin',
    tint: '#c48f45',
    cost: 60,
    effect: { goldBonusPct: 35 },
  },
  {
    id: 'cardboard_armor',
    name: 'Corrugate Vest',
    summary: 'Start every battle with +10 Block.',
    rarity: 'RARE',
    icon: 'armor',
    tint: '#6e5c4c',
    cost: 95,
    effect: { startBlock: 10 },
  },
  {
    id: 'red_stamp',
    name: 'Crimson Stamp',
    summary: 'Weakness hits deal +30% bonus dmg.',
    rarity: 'RARE',
    icon: 'stamp',
    tint: '#b83b32',
    cost: 110,
    effect: { weaknessMultBonus: 0.3 },
  },
  {
    id: 'tin_whistle',
    name: 'Tin Whistle',
    summary: 'Start every battle with +1 Energy.',
    rarity: 'RARE',
    icon: 'whistle',
    tint: '#3f6a86',
    cost: 115,
    effect: { startEnergy: 1 },
  },
  {
    id: 'double_exposure',
    name: 'Gold Starburst',
    summary: 'All-Out Attack deals +14 damage.',
    rarity: 'RARE',
    icon: 'star',
    tint: '#c98e1e',
    cost: 95,
    effect: { allOutBonus: 14 },
  },
];

export function pickRandomStickers(
  ownedIds: string[],
  count: number
): UpgradeSticker[] {
  const pool = STICKER_POOL.filter((s) => !ownedIds.includes(s.id));
  const copy = [...(pool.length >= count ? pool : STICKER_POOL)];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Generates the Stage 1 branching web map:
 * 6 columns deep, branching into 2-3 paths and reconverging before the Boss.
 */
export function generateStageMap(): MapNode[] {
  // Subtle deterministic variation between runs so shop & battle lanes shuffle
  const midSwap = Math.random() > 0.5;
  const col3Swap = Math.random() > 0.5;
  const col4Swap = Math.random() > 0.5;

  const nodes: MapNode[] = [
    // Column 0: Start
    {
      id: 'n-0-0',
      col: 0,
      row: 0,
      yPercent: 50,
      type: 'START',
      label: 'Alley Gate',
      nextIds: ['n-1-0', 'n-1-1', 'n-1-2'],
      visited: true,
      cleared: true,
    },

    // Column 1: 3 Battle lanes
    {
      id: 'n-1-0',
      col: 1,
      row: 0,
      yPercent: 22,
      type: 'BATTLE',
      label: 'North Stoop',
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
      label: 'Main Alley',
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
      label: 'Drain Walk',
      nextIds: ['n-2-1', 'n-2-2'],
      visited: false,
      cleared: false,
    },

    // Column 2: 2 Battles + 1 Rest/Shop
    {
      id: 'n-2-0',
      col: 2,
      row: 0,
      yPercent: 24,
      type: midSwap ? 'SHOP' : 'BATTLE',
      label: midSwap ? 'Deli Bench' : 'Brick Row',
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
      label: midSwap ? 'Tram Corner' : 'Paper Shop',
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
      label: 'Green Flat',
      nextIds: ['n-3-1', 'n-3-2'],
      visited: false,
      cleared: false,
    },

    // Column 3: Elite, Battle, Rest/Shop
    {
      id: 'n-3-0',
      col: 3,
      row: 0,
      yPercent: 22,
      type: 'ELITE',
      label: 'Ironworks',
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
      label: col3Swap ? 'Crosswalk' : 'Corner Cafe',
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
      label: col3Swap ? 'Newsstand' : 'Arcade Row',
      nextIds: ['n-4-1'],
      visited: false,
      cleared: false,
    },

    // Column 4: Reconverging into 2 paths (Shop & Elite)
    {
      id: 'n-4-0',
      col: 4,
      row: 0,
      yPercent: 34,
      type: col4Swap ? 'ELITE' : 'SHOP',
      label: col4Swap ? 'Gaslamp Row' : 'Rest Stop',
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
      label: col4Swap ? 'Lamp Shop' : 'Watch Yard',
      nextIds: ['n-5-0'],
      visited: false,
      cleared: false,
    },

    // Column 5: Final Boss
    {
      id: 'n-5-0',
      col: 5,
      row: 0,
      yPercent: 50,
      type: 'BOSS',
      label: 'Lampblack Plaza',
      nextIds: [],
      visited: false,
      cleared: false,
    },
  ];

  return nodes;
}

export function sumStickerEffects(stickers: UpgradeSticker[]) {
  return stickers.reduce(
    (acc, s) => {
      const e = s.effect;
      acc.allDmg += e.allDmg ?? 0;
      acc.strikeDmg += e.strikeDmg ?? 0;
      acc.fireDmg += e.fireDmg ?? 0;
      acc.slashDmg += e.slashDmg ?? 0;
      acc.pierceDmg += e.pierceDmg ?? 0;
      acc.weaknessMultBonus += e.weaknessMultBonus ?? 0;
      acc.guardBlock += e.guardBlock ?? 0;
      acc.startEnergy += e.startEnergy ?? 0;
      acc.startBlock += e.startBlock ?? 0;
      acc.goldBonusPct += e.goldBonusPct ?? 0;
      acc.postBattleHeal += e.postBattleHeal ?? 0;
      acc.allOutBonus += e.allOutBonus ?? 0;
      return acc;
    },
    {
      allDmg: 0,
      strikeDmg: 0,
      fireDmg: 0,
      slashDmg: 0,
      pierceDmg: 0,
      weaknessMultBonus: 0,
      guardBlock: 0,
      startEnergy: 0,
      startBlock: 0,
      goldBonusPct: 0,
      postBattleHeal: 0,
      allOutBonus: 0,
    }
  );
}
