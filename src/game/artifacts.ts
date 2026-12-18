import { ArtifactDefinition, ArtifactId, EnemyInstance } from './types';

export const ARTIFACTS: ArtifactDefinition[] = [
  {
    id: 'first_guard_free',
    name: 'Tin Streetcar Pass',
    summary: 'Your first Guard each turn costs 0 EP.',
    icon: 'pass',
    tint: '#496b50',
  },
  {
    id: 'double_one_more',
    name: 'Brass Pocket Watch',
    summary: 'Your first One More each battle makes the next two actions free.',
    icon: 'watch',
    tint: '#c98e1e',
  },
  {
    id: 'all_out_keep_ep',
    name: "Conductor's Fuse",
    summary: 'All-Out Attack leaves you with 1 EP instead of 0.',
    icon: 'fuse',
    tint: '#b83b32',
  },
  {
    id: 'keep_half_block',
    name: 'Rivet Buckle',
    summary: 'Keep half of your unused Block between turns.',
    icon: 'buckle',
    tint: '#3f6a86',
  },
  {
    id: 'heal_on_knockdown',
    name: 'Saffron Salve',
    summary: 'Heal 4 HP when you knock down an enemy, up to twice per battle.',
    icon: 'salve',
    tint: '#3e754a',
  },
  {
    id: 'shop_discount',
    name: 'Merchant Guild Stamp',
    summary: 'Shop prices are 25% lower.',
    icon: 'stamp',
    tint: '#c38c46',
  },
  {
    id: 'start_first_down',
    name: 'Amber Flashbulb',
    summary: 'Start each battle with the first enemy knocked down (not on bosses).',
    icon: 'flashbulb',
    tint: '#d99b38',
  },
  {
    id: 'first_attack_aoe',
    name: 'Ricochet Chalk',
    summary: 'Your first attack each battle hits all enemies.',
    icon: 'chalk',
    tint: '#81579a',
  },
];

export const ARTIFACT_BY_ID: Record<ArtifactId, ArtifactDefinition> = ARTIFACTS.reduce(
  (acc, art) => {
    acc[art.id] = art;
    return acc;
  },
  {} as Record<ArtifactId, ArtifactDefinition>
);

export function isArtifactId(value: unknown): value is ArtifactId {
  return typeof value === 'string' && value in ARTIFACT_BY_ID;
}

export function getArtifactById(
  id: ArtifactId,
  artifactsList?: ArtifactDefinition[]
): ArtifactDefinition {
  if (artifactsList) {
    const match = artifactsList.find((a) => a.id === id);
    if (match) return match;
  }
  return ARTIFACT_BY_ID[id];
}

export function hasArtifact(ownedIds: ArtifactId[], id: ArtifactId): boolean {
  return ownedIds.includes(id);
}

export function pickRandomArtifacts(
  ownedIds: ArtifactId[],
  count: number,
  rng: () => number = Math.random,
  artifactsList: ArtifactDefinition[] = ARTIFACTS
): ArtifactDefinition[] {
  const available = artifactsList.filter((a) => !ownedIds.includes(a.id));
  const copy = [...available];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function getDiscountedShopPrice(
  baseCost: number,
  ownedArtifactIds: ArtifactId[]
): number {
  if (!hasArtifact(ownedArtifactIds, 'shop_discount')) {
    return baseCost;
  }
  return Math.max(1, Math.round(baseCost * 0.75));
}

export function applyBattleStartArtifacts(
  enemies: EnemyInstance[],
  ownedArtifactIds: ArtifactId[],
  isBossBattle: boolean
): EnemyInstance[] {
  if (
    !hasArtifact(ownedArtifactIds, 'start_first_down') ||
    isBossBattle ||
    enemies.length === 0 ||
    enemies.some((e) => e.tier === 'BOSS')
  ) {
    return enemies;
  }
  return enemies.map((enemy, idx) =>
    idx === 0 && !enemy.defeated && !enemy.steady
      ? { ...enemy, downed: true }
      : enemy
  );
}
