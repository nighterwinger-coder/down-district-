import {
  AREA_1_ALLOWED_WEAKNESSES,
  AreaEnemyPoolEntry,
  generateAreaMap,
  getArea,
  getEliteThreatBudget,
  getNormalThreatBudget,
  getTierForVisitStep,
} from './areas';
import {
  Ability,
  ElementType,
  EnemyInstance,
  EnemyTemplate,
  HeroDefinition,
  MapNode,
  RunDataSnapshot,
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
  ICE: {
    label: 'ICE',
    color: '#1d5582',
    bg: '#d6eefc',
    border: '#498ec2',
  },
  LIGHTNING: {
    label: 'LIGHTNING',
    color: '#7a5108',
    bg: '#fbf0bd',
    border: '#c49520',
  },
  WIND: {
    label: 'WIND',
    color: '#1c634e',
    bg: '#d4efe4',
    border: '#43947a',
  },
};

export const NEW_ELEMENTS: ElementType[] = ['ICE', 'LIGHTNING', 'WIND'];

export function isNewElement(element: ElementType): boolean {
  return element === 'ICE' || element === 'LIGHTNING' || element === 'WIND';
}

export function isNewElementSkill(skill: Ability): boolean {
  return (
    isNewElement(skill.element) ||
    Boolean(skill.secondaryElement && isNewElement(skill.secondaryElement))
  );
}

export const HEROES: HeroDefinition[] = [
  {
    id: 'mina',
    name: 'Mina Vance',
    title: 'Alley Mage',
    tagline: 'Balanced lantern-staff caster built for chaining Weakness knockdowns.',
    maxHp: 100,
    maxEnergy: 3,
    guardBlock: 13,
    accentColor: '#3f6a86',
    abilities: [
      {
        id: 'mina-strike',
        name: 'Strike',
        slot: 'STRIKE',
        element: 'SLASH',
        cost: 1,
        damage: 12,
        applyStatuses: { bleed: 1 },
        description: 'Crisp staff sweep for 12 Slash damage and 1 Bleed.',
      },
      {
        id: 'mina-cinder',
        name: 'Cinder Arc',
        slot: 'SPECIAL',
        element: 'FIRE',
        cost: 1,
        damage: 19,
        applyStatuses: { burn: 2 },
        description: 'Flings lamp-ember for 19 Fire damage and 2 Burn.',
      },
      {
        id: 'mina-lance',
        name: 'Storm Pin',
        slot: 'HEAVY',
        element: 'PIERCE',
        cost: 2,
        damage: 30,
        applyStatuses: { mark: 1 },
        description: 'Focused needle bolt for 30 Pierce damage and 1 Mark.',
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
        applyStatuses: { mark: 1 },
        description: 'Swift dart flick for 11 Pierce damage and 1 Mark.',
      },
      {
        id: 'cole-special',
        name: 'Gale Slash',
        slot: 'SPECIAL',
        element: 'SLASH',
        cost: 1,
        damage: 18,
        applyStatuses: { bleed: 1 },
        description: 'Paper-edge arc for 18 Slash damage and 1 Bleed.',
      },
      {
        id: 'cole-heavy',
        name: 'Flare Kick',
        slot: 'HEAVY',
        element: 'FIRE',
        cost: 2,
        damage: 29,
        bonusBlock: 5,
        applyStatuses: { burn: 2 },
        description: '29 Fire damage, 2 Burn, and gain 5 Block.',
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
        applyStatuses: { burn: 2 },
        description: '10 Fire damage, 2 Burn, and gain 4 Block.',
      },
      {
        id: 'bram-special',
        name: 'Bolt Spike',
        slot: 'SPECIAL',
        element: 'PIERCE',
        cost: 1,
        damage: 18,
        bonusBlock: 4,
        applyStatuses: { mark: 1 },
        description: '18 Pierce damage, 1 Mark, and gain 4 Block.',
      },
      {
        id: 'bram-heavy',
        name: 'Alley Cleave',
        slot: 'HEAVY',
        element: 'SLASH',
        cost: 2,
        damage: 21,
        aoe: true,
        applyStatuses: { bleed: 1 },
        description: '21 Slash damage and 1 Bleed to ALL enemies.',
      },
    ],
  },
  {
    id: 'pyromancer',
    name: 'Pyromancer',
    title: 'Alley Arsonist',
    tagline: 'Stacks heavy Burn and doubles it when triggering One More.',
    maxHp: 85,
    maxEnergy: 3,
    guardBlock: 10,
    accentColor: '#c94b28',
    passive: {
      id: 'stoke_flames',
      name: 'Stoke the Flames',
      description:
        'When you trigger One More, double the Burn on the enemy you just knocked Down (max 8).',
    },
    abilities: [
      {
        id: 'pyro-ember-bolt',
        name: 'Ember Bolt',
        slot: 'STRIKE',
        element: 'FIRE',
        cost: 1,
        damage: 11,
        applyStatuses: { burn: 3 },
        description: '11 Fire damage and +3 Burn.',
      },
      {
        id: 'pyro-flare-up',
        name: 'Flare Up',
        slot: 'HEAVY',
        element: 'FIRE',
        cost: 2,
        damage: 12,
        aoe: true,
        bonusDmgPerBurnHalf: true,
        description:
          "12 Fire damage to ALL enemies, plus half of each enemy's Burn stacks (rounded down) as bonus damage.",
      },
      {
        id: 'pyro-cinder-step',
        name: 'Cinder Step',
        slot: 'SPECIAL',
        element: 'SLASH',
        cost: 1,
        damage: 8,
        bonusBlock: 9,
        retaliateBurn: 2,
        description:
          '8 Slash damage, +9 Block, and enemies that attack you before your next turn get 2 Burn.',
      },
    ],
  },
  {
    id: 'frostwarden',
    name: 'Frostwarden',
    title: 'Harbor Sentinel',
    tagline: 'Controls fights with Chill and shatters Frozen foes.',
    maxHp: 100,
    maxEnergy: 3,
    guardBlock: 14,
    accentColor: '#2d729c',
    passive: {
      id: 'permafrost',
      name: 'Permafrost',
      description:
        'Frozen enemies take 1.25x damage, like Down enemies. Chill stacks stay on Steady enemies.',
    },
    abilities: [
      {
        id: 'frost-frostbite',
        name: 'Frostbite',
        slot: 'STRIKE',
        element: 'ICE',
        cost: 1,
        damage: 12,
        applyStatuses: { chill: 1 },
        applyStatusesOnWeakness: { chill: 1 },
        description: '12 Ice damage and +1 Chill (+2 on a weakness hit).',
      },
      {
        id: 'frost-rime-wall',
        name: 'Rime Wall',
        slot: 'SPECIAL',
        element: 'PIERCE',
        cost: 1,
        damage: 5,
        bonusBlock: 10,
        aoeApplyStatuses: { chill: 1 },
        description: '5 Pierce damage, +10 Block, and +1 Chill to ALL enemies.',
      },
      {
        id: 'frost-glacial-shatter',
        name: 'Glacial Shatter',
        slot: 'HEAVY',
        element: 'ICE',
        cost: 2,
        damage: 18,
        bonusDmgPerChill: 4,
        consumeChill: true,
        description:
          '18 Ice damage, +4 damage per Chill stack on the target, then removes them.',
      },
    ],
  },
  {
    id: 'marksman',
    name: 'Marksman',
    title: 'Alley Sharpshooter',
    tagline: 'Marks high-value foes to pierce armor and break guards fast.',
    maxHp: 90,
    maxEnergy: 3,
    guardBlock: 11,
    accentColor: '#694580',
    passive: {
      id: 'deadeye',
      name: 'Deadeye',
      description: 'Consuming a Mark with a weakness hit adds +1 Break pip.',
    },
    abilities: [
      {
        id: 'marksman-pinpoint',
        name: 'Pinpoint',
        slot: 'STRIKE',
        element: 'PIERCE',
        cost: 1,
        damage: 13,
        applyStatuses: { mark: 1 },
        description: '13 Pierce damage and +1 Mark.',
      },
      {
        id: 'marksman-skewer',
        name: 'Skewer',
        slot: 'HEAVY',
        element: 'PIERCE',
        cost: 2,
        damage: 20,
        ignoresBlock: true,
        weaknessOrDownMult: 1.5,
        description:
          '20 Pierce damage, ignores Block. Deals 1.5x instead of 1.25x if target is Marked or Down.',
      },
      {
        id: 'marksman-feint',
        name: 'Feint',
        slot: 'SPECIAL',
        element: 'SLASH',
        cost: 1,
        damage: 6,
        bonusBlock: 9,
        markHighestAttackEnemy: 1,
        description:
          '6 Slash damage, +9 Block, and +1 Mark on the enemy with the highest attack.',
      },
    ],
  },
];

export const HERO_EXTRA_SKILLS: Record<string, Ability[]> = {
  mina: [
    {
      id: 'mina-ember-brand',
      name: 'Ember Brand',
      slot: 'SPECIAL',
      element: 'FIRE',
      cost: 1,
      damage: 14,
      setWeakness: 'FIRE',
      setWeaknessBeforeHit: true,
      applyStatuses: { burn: 2 },
      description: 'Sets target weakness to Fire, then deals 14 Fire damage and 2 Burn.',
    },
    {
      id: 'mina-needle-hex',
      name: 'Needle Hex',
      slot: 'SPECIAL',
      element: 'PIERCE',
      cost: 1,
      damage: 15,
      setWeakness: 'PIERCE',
      setWeaknessBeforeHit: true,
      applyStatuses: { mark: 1 },
      description: 'Sets target weakness to Pierce, then deals 15 Pierce damage and 1 Mark.',
    },
    {
      id: 'mina-twin-spark',
      name: 'Twin-Spark Arc',
      slot: 'SPECIAL',
      element: 'FIRE',
      secondaryElement: 'SLASH',
      cost: 1,
      damage: 18,
      applyStatuses: { burn: 2, bleed: 1 },
      description: 'Deals 18 damage using Fire & Slash, applying 2 Burn and 1 Bleed.',
    },
    {
      id: 'mina-lantern-cross',
      name: 'Lantern Cross',
      slot: 'HEAVY',
      element: 'SLASH',
      secondaryElement: 'PIERCE',
      cost: 2,
      damage: 24,
      aoe: true,
      applyStatuses: { bleed: 1, mark: 1 },
      description: 'Deals 24 Slash & Pierce damage, 1 Bleed, and 1 Mark to ALL enemies.',
    },
    {
      id: 'mina-prism-resonance',
      name: 'Prism Resonance',
      slot: 'HEAVY',
      element: 'FIRE',
      secondaryElement: 'PIERCE',
      cost: 2,
      damage: 32,
      setWeakness: 'SLASH',
      applyStatuses: { burn: 2, mark: 1 },
      description: 'Deals 32 Fire & Pierce damage, 2 Burn, 1 Mark, then sets target weakness to Slash.',
    },
  ],
  cole: [
    {
      id: 'cole-tempo-jab',
      name: 'Tempo Jab',
      slot: 'STRIKE',
      element: 'PIERCE',
      cost: 1,
      damage: 8,
      damagePerActionThisTurn: 5,
      applyStatuses: { mark: 1 },
      description: '8 Pierce damage (+5 per action earlier this turn) and 1 Mark.',
    },
    {
      id: 'cole-windup-slash',
      name: 'Windup Slash',
      slot: 'SPECIAL',
      element: 'SLASH',
      cost: 1,
      damage: 10,
      damagePerActionThisTurn: 6,
      applyStatuses: { bleed: 1 },
      description: '10 Slash damage (+6 per action earlier this turn) and 1 Bleed.',
    },
    {
      id: 'cole-spark-dash',
      name: 'Spark Dash',
      slot: 'SPECIAL',
      element: 'FIRE',
      cost: 1,
      damage: 9,
      bonusBlock: 3,
      damagePerActionThisTurn: 5,
      applyStatuses: { burn: 2 },
      description: '9 Fire damage (+5 per action earlier this turn), 2 Burn, and gain 3 Block.',
    },
    {
      id: 'cole-ricochet-fan',
      name: 'Ricochet Fan',
      slot: 'SPECIAL',
      element: 'PIERCE',
      cost: 1,
      damage: 7,
      aoe: true,
      damagePerActionThisTurn: 4,
      applyStatuses: { mark: 1 },
      description: '7 Pierce damage (+4 per action earlier this turn) and 1 Mark to ALL enemies.',
    },
    {
      id: 'cole-alley-finale',
      name: 'Alley Finale',
      slot: 'HEAVY',
      element: 'FIRE',
      cost: 1,
      damage: 12,
      damagePerActionThisTurn: 7,
      applyStatuses: { burn: 2 },
      description: '12 Fire damage (+7 per action earlier this turn) and 2 Burn.',
    },
  ],
  bram: [
    {
      id: 'bram-shield-slam',
      name: 'Shield Slam',
      slot: 'STRIKE',
      element: 'PIERCE',
      cost: 1,
      damage: 0,
      useBlockAsDamage: true,
      applyStatuses: { mark: 1 },
      description: 'Deals Pierce damage equal to your current Block and applies 1 Mark.',
    },
    {
      id: 'bram-iron-stance',
      name: 'Iron Stance',
      slot: 'SPECIAL',
      element: 'SLASH',
      cost: 1,
      damage: 6,
      bonusBlock: 10,
      retaliateDamage: 8,
      applyStatuses: { bleed: 1 },
      description: '6 Slash damage, 1 Bleed, gain 10 Block, and retaliate for 8 when hit this turn.',
    },
    {
      id: 'bram-bulwark-crush',
      name: 'Bulwark Crush',
      slot: 'HEAVY',
      element: 'FIRE',
      cost: 2,
      damage: 0,
      bonusBlock: 8,
      useBlockAsDamage: true,
      aoe: true,
      applyStatuses: { burn: 2 },
      description: 'Gain 8 Block, then deal Fire damage equal to Block and 2 Burn to ALL enemies.',
    },
    {
      id: 'bram-thorn-spike',
      name: 'Thorn Spike',
      slot: 'SPECIAL',
      element: 'PIERCE',
      cost: 1,
      damage: 8,
      bonusBlock: 10,
      retaliateDamage: 10,
      applyStatuses: { mark: 1 },
      description: '8 Pierce damage, 1 Mark, gain 10 Block, and retaliate for 10 when hit this turn.',
    },
    {
      id: 'bram-bastion-counter',
      name: 'Bastion Counter',
      slot: 'HEAVY',
      element: 'SLASH',
      cost: 2,
      damage: 14,
      bonusBlock: 12,
      retaliateDamage: 14,
      applyStatuses: { bleed: 1 },
      description: '14 Slash damage, 1 Bleed, gain 12 Block, and retaliate for 14 when hit this turn.',
    },
  ],
};

export const GENERAL_EXTRA_SKILLS: Ability[] = [
  {
    id: 'gen-frost-shard',
    name: 'Frost Shard',
    slot: 'SPECIAL',
    element: 'ICE',
    cost: 1,
    damage: 15,
    applyStatuses: { chill: 1 },
    description: '15 Ice damage and 1 Chill. Freezes non-bosses at 4 Chill.',
  },
  {
    id: 'gen-sleet-burst',
    name: 'Sleet Sweep',
    slot: 'HEAVY',
    element: 'ICE',
    cost: 2,
    damage: 19,
    aoe: true,
    bonusBlock: 5,
    applyStatuses: { chill: 1 },
    description: '19 Ice damage and 1 Chill to ALL enemies, and gain 5 Block.',
  },
  {
    id: 'gen-arc-snap',
    name: 'Arc Snap',
    slot: 'SPECIAL',
    element: 'LIGHTNING',
    cost: 1,
    damage: 16,
    applyStatuses: { shock: 1 },
    description: '16 Lightning damage and 1 Shock. Discharges at 3 Shock for 15 + 8 splash.',
  },
  {
    id: 'gen-coil-surge',
    name: 'Coil Surge',
    slot: 'HEAVY',
    element: 'LIGHTNING',
    cost: 2,
    damage: 21,
    aoe: true,
    applyStatuses: { shock: 1 },
    description: '21 Lightning damage and 1 Shock to ALL enemies.',
  },
  {
    id: 'gen-zephyr-dart',
    name: 'Zephyr Dart',
    slot: 'STRIKE',
    element: 'WIND',
    cost: 1,
    damage: 14,
    applyStatuses: { gale: 1 },
    description: '14 Wind damage and 1 Gale. Weakness hits add +1 Break while Gale holds.',
  },
  {
    id: 'gen-updraft-gale',
    name: 'Updraft Burst',
    slot: 'HEAVY',
    element: 'WIND',
    cost: 2,
    damage: 22,
    aoe: true,
    applyStatuses: { gale: 1 },
    description: '22 Wind damage and 1 Gale to ALL enemies.',
  },
];

export function getAllHeroSkills(
  heroId: string,
  snapshot?: RunDataSnapshot
): Ability[] {
  const heroesList = snapshot?.heroes ?? HEROES;
  const extraMap = snapshot?.heroExtraSkills ?? HERO_EXTRA_SKILLS;
  const generalExtras = snapshot?.generalExtraSkills ?? GENERAL_EXTRA_SKILLS;
  const hero = heroesList.find((h) => h.id === heroId);
  if (!hero) return [...generalExtras];
  return [...hero.abilities, ...(extraMap[heroId] ?? []), ...generalExtras];
}

export function getSkillById(
  heroId: string,
  skillId?: string,
  snapshot?: RunDataSnapshot
): Ability | undefined {
  if (!skillId) return undefined;
  return getAllHeroSkills(heroId, snapshot).find((s) => s.id === skillId);
}

export function findAnySkillById(
  skillId?: string,
  snapshot?: RunDataSnapshot
): Ability | undefined {
  if (!skillId) return undefined;
  const heroesList = snapshot?.heroes ?? HEROES;
  const generalExtras = snapshot?.generalExtraSkills ?? GENERAL_EXTRA_SKILLS;
  const general = generalExtras.find((s) => s.id === skillId);
  if (general) return general;
  for (const hero of heroesList) {
    const found = getSkillById(hero.id, skillId, snapshot);
    if (found) return found;
  }
  return undefined;
}

export function resolveEquippedSkills(
  heroId: string,
  equippedSkillIds?: string[],
  snapshot?: RunDataSnapshot
): [Ability, Ability, Ability] {
  const heroesList = snapshot?.heroes ?? HEROES;
  const hero = heroesList.find((h) => h.id === heroId) ?? heroesList[0];
  if (!Array.isArray(equippedSkillIds) || equippedSkillIds.length === 0) {
    return [hero.abilities[0], hero.abilities[1], hero.abilities[2]];
  }
  const allSkills = getAllHeroSkills(hero.id, snapshot);
  const resolved: Ability[] = [];
  const used = new Set<string>();
  for (const id of equippedSkillIds) {
    const match = allSkills.find((s) => s.id === id);
    if (match && !used.has(match.id)) {
      resolved.push(match);
      used.add(match.id);
    }
    if (resolved.length === 3) break;
  }
  for (const fallback of hero.abilities) {
    if (resolved.length === 3) break;
    if (!used.has(fallback.id)) {
      resolved.push(fallback);
      used.add(fallback.id);
    }
  }
  return [
    resolved[0] ?? hero.abilities[0],
    resolved[1] ?? hero.abilities[1],
    resolved[2] ?? hero.abilities[2],
  ];
}

function shuffleInPlace<T>(items: T[], rng: () => number = Math.random): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function pickRandomHeroSkills(
  heroId: string,
  equippedIds: string[],
  count: number,
  options?: { ensureNewElement?: boolean; rng?: () => number; snapshot?: RunDataSnapshot }
): Ability[] {
  const rng = options?.rng ?? Math.random;
  const extraMap = options?.snapshot?.heroExtraSkills ?? HERO_EXTRA_SKILLS;
  const generalExtras = options?.snapshot?.generalExtraSkills ?? GENERAL_EXTRA_SKILLS;
  const extras = [...(extraMap[heroId] ?? []), ...generalExtras];
  const equippedSet = new Set(equippedIds);
  const unequippedExtras = extras.filter((s) => !equippedSet.has(s.id));
  const pool =
    unequippedExtras.length >= count
      ? [...unequippedExtras]
      : [...getAllHeroSkills(heroId, options?.snapshot).filter((s) => !equippedSet.has(s.id))];
  const fallbackPool = pool.length >= count ? pool : [...extras];

  if (options?.ensureNewElement && count > 0) {
    const newElemCandidates = fallbackPool.filter((s) => isNewElementSkill(s));
    if (newElemCandidates.length > 0) {
      shuffleInPlace(newElemCandidates, rng);
      const guaranteed = newElemCandidates[0];
      const remaining = shuffleInPlace(
        fallbackPool.filter((s) => s.id !== guaranteed.id),
        rng
      ).slice(0, Math.max(0, count - 1));
      return shuffleInPlace([guaranteed, ...remaining], rng);
    }
  }

  shuffleInPlace(fallbackPool, rng);
  return fallbackPool.slice(0, count);
}

export function getSkillShopCost(skill: Ability): number {
  return skill.cost >= 2 || skill.aoe ? 95 : 75;
}

export function defaultBreakMaxForTier(tier: EnemyTemplate['tier']): number {
  if (tier === 'BOSS') return 4;
  if (tier === 'ELITE') return 3;
  return 2;
}

export function getEnemyBreakMax(
  enemy: Pick<EnemyTemplate, 'tier'> & { breakMax?: number }
): number {
  return typeof enemy.breakMax === 'number' && enemy.breakMax > 0
    ? Math.floor(enemy.breakMax)
    : defaultBreakMaxForTier(enemy.tier);
}

export const ENEMY_TEMPLATES: Record<string, EnemyTemplate> = {
  alley_imp: {
    id: 'alley_imp',
    artId: 'alley_imp',
    name: 'Alley Imp',
    tier: 'NORMAL',
    maxHp: 76,
    breakMax: 2,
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
    breakMax: 2,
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
    breakMax: 2,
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
    breakMax: 2,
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
    breakMax: 3,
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
    breakMax: 3,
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
    breakMax: 4,
    weakness: 'SLASH',
    goldValue: 120,
    intents: [
      { kind: 'ATTACK', damage: 16, label: 'Shadow Decree' },
      { kind: 'MULTI', damage: 9, hits: 2, label: 'Dual Scythe' },
      { kind: 'DEFEND_BUFF', block: 16, damage: 10, label: 'Curtain Fall' },
      { kind: 'HEAVY', damage: 24, label: 'Eclipse Stamp' },
    ],
  },
  // Area 2: Canal Docks enemies (scaled by visit step multipliers)
  dock_crab: {
    id: 'dock_crab',
    artId: 'dock_crab',
    name: 'Rustback Crab',
    tier: 'NORMAL',
    maxHp: 88,
    breakMax: 2,
    weakness: 'PIERCE',
    goldValue: 26,
    intents: [
      { kind: 'ATTACK', damage: 11, label: 'Claw Snap' },
      { kind: 'DEFEND_BUFF', block: 10, damage: 7, label: 'Shell Brace' },
      { kind: 'MULTI', damage: 6, hits: 2, label: 'Twin Pinch' },
    ],
  },
  fog_eel: {
    id: 'fog_eel',
    artId: 'fog_eel',
    name: 'Canal Eel',
    tier: 'NORMAL',
    maxHp: 78,
    breakMax: 2,
    weakness: 'LIGHTNING',
    goldValue: 25,
    intents: [
      { kind: 'MULTI', damage: 5, hits: 2, label: 'Static Lash' },
      { kind: 'ATTACK', damage: 12, label: 'Slip Bite' },
      { kind: 'DEFEND_BUFF', block: 8, label: 'Submerge' },
    ],
  },
  tar_gull: {
    id: 'tar_gull',
    artId: 'tar_gull',
    name: 'Tar Gull',
    tier: 'NORMAL',
    maxHp: 72,
    breakMax: 2,
    weakness: 'FIRE',
    goldValue: 24,
    intents: [
      { kind: 'ATTACK', damage: 10, label: 'Ink Peck' },
      { kind: 'HEAVY', damage: 16, label: 'Pier Dive' },
      { kind: 'DEFEND_BUFF', block: 7, damage: 7, label: 'Wing Gust' },
    ],
  },
  sleet_heron: {
    id: 'sleet_heron',
    artId: 'sleet_heron',
    name: 'Sleet Heron',
    tier: 'NORMAL',
    maxHp: 80,
    breakMax: 2,
    weakness: 'ICE',
    goldValue: 26,
    intents: [
      { kind: 'ATTACK', damage: 11, label: 'Frost Bill' },
      { kind: 'DEFEND_BUFF', block: 9, damage: 7, label: 'Mist Plume' },
      { kind: 'HEAVY', damage: 16, label: 'Rime Dive' },
    ],
  },
  crane_warden: {
    id: 'crane_warden',
    artId: 'crane_warden',
    name: 'Crane Warden',
    tier: 'ELITE',
    maxHp: 170,
    breakMax: 3,
    weakness: 'SLASH',
    goldValue: 56,
    intents: [
      { kind: 'HEAVY', damage: 19, label: 'Hook Drop' },
      { kind: 'DEFEND_BUFF', block: 13, damage: 10, label: 'Iron Brace' },
      { kind: 'MULTI', damage: 8, hits: 2, label: 'Chain Swing' },
    ],
  },
  harbor_leviathan: {
    id: 'harbor_leviathan',
    artId: 'harbor_leviathan',
    name: 'Canal Leviathan',
    tier: 'BOSS',
    maxHp: 280,
    breakMax: 4,
    weakness: 'FIRE',
    goldValue: 135,
    intents: [
      { kind: 'ATTACK', damage: 17, label: 'Anchor Sweep' },
      { kind: 'MULTI', damage: 9, hits: 2, label: 'Twin Wake' },
      { kind: 'DEFEND_BUFF', block: 15, damage: 11, label: 'Hull Rise' },
      { kind: 'HEAVY', damage: 25, label: 'Tidal Crash' },
    ],
  },
  // Area 3: Rooftop Gardens enemies (scaled by visit step multipliers)
  hedge_sprite: {
    id: 'hedge_sprite',
    artId: 'hedge_sprite',
    name: 'Bramble Sprite',
    tier: 'NORMAL',
    maxHp: 82,
    breakMax: 2,
    weakness: 'FIRE',
    goldValue: 25,
    intents: [
      { kind: 'ATTACK', damage: 11, label: 'Thorn Flick' },
      { kind: 'DEFEND_BUFF', block: 9, damage: 7, label: 'Vine Curl' },
      { kind: 'MULTI', damage: 5, hits: 2, label: 'Briar Snip' },
    ],
  },
  terracotta_potter: {
    id: 'terracotta_potter',
    artId: 'terracotta_potter',
    name: 'Pottery Golem',
    tier: 'NORMAL',
    maxHp: 94,
    breakMax: 2,
    weakness: 'PIERCE',
    goldValue: 27,
    intents: [
      { kind: 'DEFEND_BUFF', block: 11, label: 'Clay Glaze' },
      { kind: 'ATTACK', damage: 13, label: 'Pot Slam' },
      { kind: 'DEFEND_BUFF', block: 8, damage: 8, label: 'Shard Toss' },
    ],
  },
  wind_beetle: {
    id: 'wind_beetle',
    artId: 'wind_beetle',
    name: 'Gale Beetle',
    tier: 'NORMAL',
    maxHp: 76,
    breakMax: 2,
    weakness: 'WIND',
    goldValue: 24,
    intents: [
      { kind: 'MULTI', damage: 6, hits: 2, label: 'Wing Rush' },
      { kind: 'ATTACK', damage: 10, label: 'Horn Dart' },
      { kind: 'HEAVY', damage: 15, label: 'Gust Ram' },
    ],
  },
  spark_mantis: {
    id: 'spark_mantis',
    artId: 'spark_mantis',
    name: 'Storm Mantis',
    tier: 'NORMAL',
    maxHp: 80,
    breakMax: 2,
    weakness: 'LIGHTNING',
    goldValue: 26,
    intents: [
      { kind: 'MULTI', damage: 6, hits: 2, label: 'Arc Forelegs' },
      { kind: 'ATTACK', damage: 12, label: 'Volt Leap' },
      { kind: 'DEFEND_BUFF', block: 8, damage: 7, label: 'Static Hiss' },
    ],
  },
  trellis_knight: {
    id: 'trellis_knight',
    artId: 'trellis_knight',
    name: 'Trellis Knight',
    tier: 'ELITE',
    maxHp: 175,
    breakMax: 3,
    weakness: 'FIRE',
    goldValue: 56,
    intents: [
      { kind: 'HEAVY', damage: 19, label: 'Shears Cleave' },
      { kind: 'DEFEND_BUFF', block: 14, damage: 10, label: 'Lattice Guard' },
      { kind: 'MULTI', damage: 8, hits: 2, label: 'Twin Rake' },
    ],
  },
  squall_sentinel: {
    id: 'squall_sentinel',
    artId: 'squall_sentinel',
    name: 'Squall Sentinel',
    tier: 'ELITE',
    maxHp: 168,
    breakMax: 3,
    weakness: 'WIND',
    goldValue: 56,
    intents: [
      { kind: 'HEAVY', damage: 18, label: 'Cyclone Hook' },
      { kind: 'DEFEND_BUFF', block: 13, damage: 10, label: 'Weathervane' },
      { kind: 'MULTI', damage: 8, hits: 2, label: 'Draft Cutter' },
    ],
  },
  greenhouse_monarch: {
    id: 'greenhouse_monarch',
    artId: 'greenhouse_monarch',
    name: 'Glasshouse Monarch',
    tier: 'BOSS',
    maxHp: 285,
    breakMax: 4,
    weakness: 'PIERCE',
    goldValue: 135,
    intents: [
      { kind: 'ATTACK', damage: 17, label: 'Petal Lance' },
      { kind: 'MULTI', damage: 9, hits: 2, label: 'Pollen Gale' },
      { kind: 'DEFEND_BUFF', block: 16, damage: 11, label: 'Glass Dome' },
      { kind: 'HEAVY', damage: 25, label: 'Sunburst Fall' },
    ],
  },
};

export function getBreakMaxForVisitStep(
  baseBreakMax: number,
  visitStep: number
): number {
  return visitStep <= 2 ? Math.max(1, baseBreakMax - 1) : baseBreakMax;
}

let uidCounter = 1;
function instantiateEnemy(
  templateId: string,
  hpScale = 1,
  damageMult = 1,
  goldMult = 1,
  statRatio = 1,
  goldRatio = 1,
  visitStep = 3,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): EnemyInstance {
  const tpl = templates[templateId] ?? ENEMY_TEMPLATES[templateId];
  const usualHp = Math.round(tpl.maxHp * hpScale);
  const scaledHp =
    statRatio === 1 ? usualHp : Math.max(1, Math.round(usualHp * statRatio));
  const scaledGold = Math.max(
    1,
    Math.round(tpl.goldValue * goldMult * goldRatio)
  );
  const scaledIntents = tpl.intents.map((intent) => {
    if (intent.damage === undefined) return { ...intent };
    const usualDamage = Math.round(intent.damage * damageMult);
    const finalDamage =
      statRatio === 1
        ? usualDamage
        : Math.max(1, Math.round(usualDamage * statRatio));
    return { ...intent, damage: finalDamage };
  });
  return {
    ...tpl,
    maxHp: scaledHp,
    hp: scaledHp,
    breakMax: getBreakMaxForVisitStep(tpl.breakMax, visitStep),
    goldValue: scaledGold,
    intents: scaledIntents,
    uid: `${tpl.id}-${uidCounter++}`,
    block: 0,
    breakCount: 0,
    statuses: {},
    intentIndex: Math.floor(rng() * scaledIntents.length),
    downed: false,
    defeated: false,
    hitAnimKey: 0,
    lungeAnimKey: 0,
    guardAnimKey: 0,
    oneMoreTriggeredThisTurn: false,
    steady: false,
  };
}

export function isValidNormalLineup(
  entries: AreaEnemyPoolEntry[],
  areaNumber: number,
  col: number,
  fourEnemyFight = false,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): boolean {
  const budget = getNormalThreatBudget(col, fourEnemyFight);
  const minSize = fourEnemyFight ? 4 : 1;
  const maxSize = fourEnemyFight ? 4 : 3;
  if (entries.length < minSize || entries.length > maxSize) return false;

  const allowedArea1 = new Set<ElementType>(AREA_1_ALLOWED_WEAKNESSES);
  const weaknessCounts: Partial<Record<ElementType, number>> = {};
  let totalThreat = 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const tpl = templates[entry.id] ?? ENEMY_TEMPLATES[entry.id];
    if (!tpl || tpl.tier !== 'NORMAL') return false;
    if (areaNumber === 1 && !allowedArea1.has(tpl.weakness)) return false;
    if (i > 0 && entries[i - 1].id === entry.id) return false;
    const nextWeakCount = (weaknessCounts[tpl.weakness] ?? 0) + 1;
    if (nextWeakCount > 2) return false;
    weaknessCounts[tpl.weakness] = nextWeakCount;
    totalThreat += entry.threat;
  }

  return totalThreat >= budget.min && totalThreat <= budget.max;
}

export function rollNormalLineup(
  areaNumber: number,
  col: number,
  fourEnemyFight = false,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): AreaEnemyPoolEntry[] {
  const area = getArea(areaNumber);
  const allowedArea1 = new Set<ElementType>(AREA_1_ALLOWED_WEAKNESSES);
  const eligiblePool = area.enemyPool.filter((entry) => {
    const tpl = templates[entry.id] ?? ENEMY_TEMPLATES[entry.id];
    if (!tpl || tpl.tier !== 'NORMAL') return false;
    if (area.number === 1 && !allowedArea1.has(tpl.weakness)) return false;
    return true;
  });

  if (eligiblePool.length === 0) return [];

  const maxAttempts = 250;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const targetSize = fourEnemyFight ? 4 : Math.floor(rng() * 3) + 1;
    const picked: AreaEnemyPoolEntry[] = [];
    for (let slot = 0; slot < targetSize; slot++) {
      const candidate = eligiblePool[Math.floor(rng() * eligiblePool.length)];
      if (candidate) picked.push(candidate);
    }
    if (isValidNormalLineup(picked, area.number, col, fourEnemyFight, templates)) {
      return picked;
    }
  }

  // Deterministic exhaustive fallback in case random rolls miss a tight budget
  const validLineups: AreaEnemyPoolEntry[][] = [];
  const minSize = fourEnemyFight ? 4 : 1;
  const maxSize = fourEnemyFight ? 4 : 3;
  const search = (current: AreaEnemyPoolEntry[], targetSize: number) => {
    if (current.length === targetSize) {
      if (isValidNormalLineup(current, area.number, col, fourEnemyFight, templates)) {
        validLineups.push([...current]);
      }
      return;
    }
    for (const candidate of eligiblePool) {
      if (current.length > 0 && current[current.length - 1].id === candidate.id) {
        continue;
      }
      current.push(candidate);
      search(current, targetSize);
      current.pop();
    }
  };
  for (let size = minSize; size <= maxSize; size++) {
    search([], size);
  }
  if (validLineups.length > 0) {
    return validLineups[Math.floor(rng() * validLineups.length)];
  }
  return eligiblePool.slice(0, minSize);
}

export function rollEliteLineup(
  areaNumber: number,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): AreaEnemyPoolEntry[] {
  const area = getArea(areaNumber);
  const budget = getEliteThreatBudget();
  const allowedArea1 = new Set<ElementType>(AREA_1_ALLOWED_WEAKNESSES);
  const elitePool = area.elitePool.filter((entry) => {
    const tpl = templates[entry.id] ?? ENEMY_TEMPLATES[entry.id];
    if (!tpl) return false;
    if (area.number === 1 && !allowedArea1.has(tpl.weakness)) return false;
    return true;
  });
  const elite =
    elitePool[Math.floor(rng() * elitePool.length)] ?? area.elitePool[0];
  if (!elite) return [];

  const supportCandidates = area.enemyPool.filter((entry) => {
    if (entry.role !== 'support' || entry.id === elite.id) return false;
    const tpl = templates[entry.id] ?? ENEMY_TEMPLATES[entry.id];
    if (!tpl) return false;
    if (area.number === 1 && !allowedArea1.has(tpl.weakness)) return false;
    const totalThreat = elite.threat + entry.threat;
    return totalThreat >= budget.min && totalThreat <= budget.max;
  });

  if (supportCandidates.length > 0 && rng() < 0.65) {
    const support =
      supportCandidates[Math.floor(rng() * supportCandidates.length)];
    return [elite, support];
  }
  return [elite];
}

export function buildEncounterFromIds(
  nodeType: 'BATTLE' | 'ELITE' | 'BOSS',
  enemyIds: string[],
  col: number,
  areaNumber = 1,
  visitStep = 1,
  fourEnemyFight = false,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): { title: string; enemies: EnemyInstance[] } {
  const area = getArea(areaNumber);
  const tier = getTierForVisitStep(visitStep);
  const { hpMultiplier, damageMultiplier, goldMultiplier } = tier;

  if (nodeType === 'BOSS') {
    const boss = area.bossEncounter;
    const ids = enemyIds.length > 0 ? enemyIds : boss.ids;
    return {
      title: boss.title,
      enemies: ids.map((id, i) =>
        instantiateEnemy(
          id,
          (boss.hpScales?.[i] ?? 1) * hpMultiplier,
          damageMultiplier,
          goldMultiplier,
          1,
          1,
          visitStep,
          rng,
          templates
        )
      ),
    };
  }

  if (nodeType === 'ELITE') {
    const enemies = enemyIds.map((id) =>
      instantiateEnemy(
        id,
        hpMultiplier,
        damageMultiplier,
        goldMultiplier,
        1,
        1,
        visitStep,
        rng,
        templates
      )
    );
    const primary = enemies.find((e) => e.tier === 'ELITE') ?? enemies[0];
    return {
      title: primary?.name ?? `${area.name} Elite`,
      enemies,
    };
  }

  if (fourEnemyFight && visitStep >= 2 && area.number !== 1) {
    const colScale = col >= 3 ? 1.08 : col <= 1 ? 0.95 : 1;
    // Keep total fight gold about the same as a typical 2-3 enemy normal fight
    const goldRatio = 0.56;
    const enemies = enemyIds.map((id) =>
      instantiateEnemy(
        id,
        colScale * hpMultiplier,
        damageMultiplier,
        goldMultiplier,
        0.6,
        goldRatio,
        visitStep,
        rng,
        templates
      )
    );
    return {
      title: `${area.name} Brawl`,
      enemies,
    };
  }

  const colScale = col <= 1 ? 0.94 : col >= 3 ? 1.08 : 1;
  const enemies = enemyIds.map((id) =>
    instantiateEnemy(
      id,
      colScale * hpMultiplier,
      damageMultiplier,
      goldMultiplier,
      1,
      1,
      visitStep,
      rng,
      templates
    )
  );
  return {
    title: `${area.name} Skirmish`,
    enemies,
  };
}

export function buildEncounter(
  nodeType: 'BATTLE' | 'ELITE' | 'BOSS',
  col: number,
  areaNumber = 1,
  visitStep = 1,
  fourEnemyFight = false,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): { title: string; enemies: EnemyInstance[] } {
  const area = getArea(areaNumber);

  if (nodeType === 'BOSS') {
    return buildEncounterFromIds(
      'BOSS',
      area.bossEncounter.ids,
      col,
      areaNumber,
      visitStep,
      false,
      rng,
      templates
    );
  }

  if (nodeType === 'ELITE') {
    const lineup = rollEliteLineup(areaNumber, rng, templates);
    return buildEncounterFromIds(
      'ELITE',
      lineup.map((entry) => entry.id),
      col,
      areaNumber,
      visitStep,
      false,
      rng,
      templates
    );
  }

  const effectiveFourEnemy = Boolean(
    fourEnemyFight && visitStep >= 2 && area.number !== 1
  );
  const lineup = rollNormalLineup(areaNumber, col, effectiveFourEnemy, rng, templates);
  return buildEncounterFromIds(
    'BATTLE',
    lineup.map((entry) => entry.id),
    col,
    areaNumber,
    visitStep,
    effectiveFourEnemy,
    rng,
    templates
  );
}

export function buildMiniBossEncounter(
  areaNumber = 1,
  visitStep = 1,
  rng: () => number = Math.random,
  templates: Record<string, EnemyTemplate> = ENEMY_TEMPLATES
): { title: string; enemies: EnemyInstance[] } {
  const tier = getTierForVisitStep(visitStep);
  const { hpMultiplier, damageMultiplier, goldMultiplier } = tier;
  const lineup = rollEliteLineup(areaNumber, rng, templates);
  const eliteEntry =
    lineup.find((entry) => (templates[entry.id] ?? ENEMY_TEMPLATES[entry.id])?.tier === 'ELITE') ??
    lineup[0];
  const supportEntries = lineup.filter((entry) => entry !== eliteEntry);

  const miniBoss = instantiateEnemy(
    eliteEntry.id,
    hpMultiplier * 1.25,
    damageMultiplier,
    goldMultiplier,
    1,
    1,
    visitStep,
    rng,
    templates
  );
  miniBoss.breakMax = getBreakMaxForVisitStep(3, visitStep);

  const supports = supportEntries.map((entry) =>
    instantiateEnemy(
      entry.id,
      hpMultiplier,
      damageMultiplier,
      goldMultiplier,
      1,
      1,
      visitStep,
      rng,
      templates
    )
  );

  return {
    title: miniBoss.name,
    enemies: [miniBoss, ...supports],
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
  count: number,
  rng: () => number = Math.random
): UpgradeSticker[] {
  const pool = STICKER_POOL.filter((s) => !ownedIds.includes(s.id));
  const copy = [...(pool.length >= count ? pool : STICKER_POOL)];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Generates the Stage 1 branching web map:
 * 6 columns deep, branching into 2-3 paths and reconverging before the Boss.
 */
export function generateStageMap(
  areaNumber = 1,
  rng: () => number = Math.random
): MapNode[] {
  return generateAreaMap(areaNumber, 1, rng);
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
