import { AREAS } from './areas';
import { ARTIFACTS } from './artifacts';
import {
  ELEMENT_META,
  ENEMY_TEMPLATES,
  GENERAL_EXTRA_SKILLS,
  HERO_EXTRA_SKILLS,
  HEROES,
  STICKER_POOL,
} from './data';
import { STATUSES } from './statuses';
import {
  Ability,
  ArtifactDefinition,
  ElementType,
  EnemyTemplate,
  HeroDefinition,
  StatusDefinition,
  StatusId,
  UpgradeSticker,
} from './types';

const COMPENDIUM_STORAGE_KEY = 'shadowbox_district_compendium';

export interface CompendiumProgress {
  enemies: string[];
  stickers: string[];
  artifacts: string[];
  heroes: string[];
}

export const EMPTY_COMPENDIUM: CompendiumProgress = {
  enemies: [],
  stickers: [],
  artifacts: [],
  heroes: [],
};

export interface CompendiumEnemyEntry {
  template: EnemyTemplate;
  areas: string[];
}

export interface CompendiumSkillEntry {
  hero?: HeroDefinition;
  ability: Ability;
}

export interface CompendiumElementEntry {
  element: ElementType;
  label: string;
  color: string;
  bg: string;
  border: string;
  pairedStatus: StatusDefinition;
  areaNote: string;
}

export interface CompendiumCatalog {
  enemies: CompendiumEnemyEntry[];
  heroes: HeroDefinition[];
  stickers: UpgradeSticker[];
  artifacts: ArtifactDefinition[];
  skills: CompendiumSkillEntry[];
  statuses: StatusDefinition[];
  elements: CompendiumElementEntry[];
}

function uniqueStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return Array.from(
    new Set(values.filter((v): v is string => typeof v === 'string' && v.length > 0))
  );
}

export function loadCompendium(): CompendiumProgress {
  try {
    const raw = window.localStorage.getItem(COMPENDIUM_STORAGE_KEY);
    if (!raw) return EMPTY_COMPENDIUM;
    const parsed = JSON.parse(raw) as Partial<CompendiumProgress>;
    if (!parsed || typeof parsed !== 'object') return EMPTY_COMPENDIUM;
    return {
      enemies: uniqueStrings(parsed.enemies),
      stickers: uniqueStrings(parsed.stickers),
      artifacts: uniqueStrings(parsed.artifacts),
      heroes: uniqueStrings(parsed.heroes),
    };
  } catch {
    return EMPTY_COMPENDIUM;
  }
}

export function persistCompendium(progress: CompendiumProgress): void {
  try {
    window.localStorage.setItem(COMPENDIUM_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function unlockCompendiumItems(
  current: CompendiumProgress,
  patch: {
    enemies?: string[];
    stickers?: string[];
    artifacts?: string[];
    heroes?: string[];
  }
): CompendiumProgress {
  let changed = false;

  const mergeList = (existing: string[], incoming?: string[]): string[] => {
    if (!incoming || incoming.length === 0) return existing;
    const set = new Set(existing);
    let added = false;
    for (const id of incoming) {
      if (id && !set.has(id)) {
        set.add(id);
        added = true;
      }
    }
    if (!added) return existing;
    changed = true;
    return Array.from(set);
  };

  const nextEnemies = mergeList(current.enemies, patch.enemies);
  const nextStickers = mergeList(current.stickers, patch.stickers);
  const nextArtifacts = mergeList(current.artifacts, patch.artifacts);
  const nextHeroes = mergeList(current.heroes, patch.heroes);

  if (!changed) return current;

  return {
    enemies: nextEnemies,
    stickers: nextStickers,
    artifacts: nextArtifacts,
    heroes: nextHeroes,
  };
}

export function getEnemyAreaNames(enemyId: string): string[] {
  const areaNames: string[] = [];
  for (const area of AREAS) {
    const pools = [
      ...area.enemyPools.normalEarly,
      ...area.enemyPools.normalMid,
      ...area.enemyPools.elite,
      area.enemyPools.boss,
    ];
    if (pools.some((entry) => entry.ids.includes(enemyId))) {
      areaNames.push(area.name);
    }
  }
  return areaNames.length > 0 ? areaNames : ['District'];
}

const ELEMENT_STATUS_MAP: Record<ElementType, StatusId> = {
  FIRE: 'burn',
  SLASH: 'bleed',
  PIERCE: 'mark',
  ICE: 'chill',
  LIGHTNING: 'shock',
  WIND: 'gale',
};

export function buildCompendiumCatalog(): CompendiumCatalog {
  const enemies: CompendiumEnemyEntry[] = Object.values(ENEMY_TEMPLATES).map(
    (template) => ({
      template,
      areas: getEnemyAreaNames(template.id),
    })
  );

  const heroSkills: CompendiumSkillEntry[] = HEROES.flatMap((hero) =>
    [...hero.abilities, ...(HERO_EXTRA_SKILLS[hero.id] ?? [])].map((ability) => ({
      hero,
      ability,
    }))
  );
  const generalSkills: CompendiumSkillEntry[] = GENERAL_EXTRA_SKILLS.map(
    (ability) => ({ ability })
  );

  const elementOrder: ElementType[] = [
    'FIRE',
    'SLASH',
    'PIERCE',
    'ICE',
    'LIGHTNING',
    'WIND',
  ];
  const elements: CompendiumElementEntry[] = elementOrder.map((element) => {
    const meta = ELEMENT_META[element];
    const statusId = ELEMENT_STATUS_MAP[element];
    const pairedStatus =
      STATUSES.find((s) => s.id === statusId) ?? STATUSES[0];
    const isOuter =
      element === 'ICE' || element === 'LIGHTNING' || element === 'WIND';
    return {
      element,
      label: meta.label,
      color: meta.color,
      bg: meta.bg,
      border: meta.border,
      pairedStatus,
      areaNote: isOuter
        ? 'Appears in Canal Docks & Rooftop Gardens (Areas 2–3)'
        : 'Found across all District areas',
    };
  });

  return {
    enemies,
    heroes: HEROES,
    stickers: STICKER_POOL,
    artifacts: ARTIFACTS,
    skills: [...heroSkills, ...generalSkills],
    statuses: STATUSES,
    elements,
  };
}
