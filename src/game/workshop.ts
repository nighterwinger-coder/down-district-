import { useSyncExternalStore } from 'react';
import { ARTIFACTS } from './artifacts';
import {
  ENEMY_TEMPLATES,
  GENERAL_EXTRA_SKILLS,
  HERO_EXTRA_SKILLS,
  HEROES,
} from './data';
import { STATUS_BY_ID, STATUSES } from './statuses';
import {
  Ability,
  ArtifactDefinition,
  ArtifactId,
  ElementType,
  EnemyIntent,
  EnemyTemplate,
  HeroDefinition,
  HeroId,
  StatusId,
  StatusStacks,
} from './types';

export const WORKSHOP_VERSION = 1;
export const WORKSHOP_EXPORT_FORMAT = 'down-district-workshop';
export const MAX_CUSTOM_ART_WIDTH = 512;
export const MAX_CUSTOM_ART_HEIGHT = 683;

const DB_NAME = 'down_district_workshop';
const DB_VERSION = 1;
const STORE_NAME = 'workshop_state';
const RECORD_KEY = 'overrides_v1';

const VALID_ELEMENTS: ReadonlySet<ElementType> = new Set([
  'FIRE',
  'SLASH',
  'PIERCE',
  'ICE',
  'LIGHTNING',
  'WIND',
]);

const FORBIDDEN_RULE_KEYS = [
  'refundep',
  'refundenergy',
  'energyrefund',
  'eprefund',
  'gainep',
  'gainenergy',
  'grantep',
  'grantenergy',
  'addep',
  'addenergy',
  'restoreep',
  'restoreenergy',
  'freeaction',
  'freeactions',
  'freeactionsleft',
  'grantfreeaction',
  'grandonemore',
  'onemore',
  'triggeronemore',
  'extraaction',
  'extraturn',
  'freeturn',
  'refundcost',
  'zerocost',
  'energyonhit',
  'energyonkill',
];

export interface HeroOverride {
  name?: string;
  title?: string;
  maxHp?: number;
  maxEnergy?: number;
  guardBlock?: number;
}

export interface SkillOverride {
  name?: string;
  cost?: number;
  damage?: number;
  bonusBlock?: number;
  element?: ElementType;
  applyStatuses?: StatusStacks;
}

export interface EnemyIntentOverride {
  damage?: number;
  hits?: number;
  block?: number;
}

export interface EnemyOverride {
  maxHp?: number;
  weakness?: ElementType;
  breakMax?: number;
  intents?: Record<number, EnemyIntentOverride>;
}

export interface ArtifactOverride {
  name?: string;
  summary?: string;
}

export interface WorkshopImageOverride {
  dataUrl: string;
  width: number;
  height: number;
  updatedAt: string;
}

export interface WorkshopOverrides {
  heroes: Record<string, HeroOverride>;
  skills: Record<string, SkillOverride>;
  enemies: Record<string, EnemyOverride>;
  artifacts: Record<string, ArtifactOverride>;
  heroImages: Record<string, WorkshopImageOverride>;
  enemyImages: Record<string, WorkshopImageOverride>;
}

export interface WorkshopState {
  version: number;
  pinSetupSeen: boolean;
  pinHash: string | null;
  overrides: WorkshopOverrides;
}

export interface WorkshopExportPayload {
  format: typeof WORKSHOP_EXPORT_FORMAT;
  version: number;
  exportedAt: string;
  overrides: WorkshopOverrides;
}

export interface SkillCatalogRecord {
  ability: Ability;
  heroId?: HeroId;
  heroName?: string;
  groupLabel: string;
}

export interface RunDataSnapshot {
  heroes: HeroDefinition[];
  heroExtraSkills: Record<string, Ability[]>;
  generalExtraSkills: Ability[];
  enemyTemplates: Record<string, EnemyTemplate>;
  artifacts: ArtifactDefinition[];
}

export type ValidationErrors = Record<string, string>;

// Immutable copies of built-in defaults captured at module startup
const BASE_HEROES_MAP = new Map<string, HeroDefinition>(
  HEROES.map((h) => [h.id, structuredClone(h)])
);

const BASE_SKILLS_MAP = new Map<string, SkillCatalogRecord>();
for (const hero of HEROES) {
  for (const ab of hero.abilities) {
    BASE_SKILLS_MAP.set(ab.id, {
      ability: structuredClone(ab),
      heroId: hero.id,
      heroName: hero.name,
      groupLabel: `${hero.name} · ${ab.slot}`,
    });
  }
}
for (const [heroId, extras] of Object.entries(HERO_EXTRA_SKILLS)) {
  const hero = BASE_HEROES_MAP.get(heroId);
  for (const ab of extras) {
    BASE_SKILLS_MAP.set(ab.id, {
      ability: structuredClone(ab),
      heroId: hero?.id,
      heroName: hero?.name,
      groupLabel: `${hero?.name ?? heroId} Extra · ${ab.slot}`,
    });
  }
}
for (const ab of GENERAL_EXTRA_SKILLS) {
  BASE_SKILLS_MAP.set(ab.id, {
    ability: structuredClone(ab),
    groupLabel: `General · ${ab.slot}`,
  });
}

const BASE_ENEMIES_MAP = new Map<string, EnemyTemplate>(
  Object.values(ENEMY_TEMPLATES).map((e) => [e.id, structuredClone(e)])
);

const BASE_ARTIFACTS_MAP = new Map<ArtifactId, ArtifactDefinition>(
  ARTIFACTS.map((a) => [a.id, structuredClone(a)])
);

function emptyOverrides(): WorkshopOverrides {
  return {
    heroes: {},
    skills: {},
    enemies: {},
    artifacts: {},
    heroImages: {},
    enemyImages: {},
  };
}

function defaultState(): WorkshopState {
  return {
    version: WORKSHOP_VERSION,
    pinSetupSeen: false,
    pinHash: null,
    overrides: emptyOverrides(),
  };
}

let state: WorkshopState = defaultState();
let hydrated = false;
let initPromise: Promise<WorkshopState> | null = null;
const listeners = new Set<() => void>();
const textureInvalidationListeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

function notifyTextureListeners() {
  textureInvalidationListeners.forEach((cb) => cb());
}

export function subscribeWorkshop(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function subscribeTextureInvalidation(listener: () => void): () => void {
  textureInvalidationListeners.add(listener);
  return () => {
    textureInvalidationListeners.delete(listener);
  };
}

export function getWorkshopSnapshot(): WorkshopState {
  return state;
}

export function useWorkshopState(): WorkshopState {
  return useSyncExternalStore(
    subscribeWorkshop,
    getWorkshopSnapshot,
    getWorkshopSnapshot
  );
}

export function isWorkshopHydrated(): boolean {
  return hydrated;
}

export function hashPin(pin: string): string {
  const normalized = pin.trim();
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `dd_workshop_v1:${normalized}`;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((h1 >>> 5) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function verifyPin(pin: string): boolean {
  if (!state.pinHash) return true;
  return hashPin(pin) === state.pinHash;
}

function openWorkshopDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function readStateFromDb(): Promise<WorkshopState | null> {
  const db = await openWorkshopDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => {
        resolve((req.result as WorkshopState | undefined) ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read Workshop data'));
    });
  } finally {
    db.close();
  }
}

async function writeStateToDb(nextState: WorkshopState): Promise<void> {
  const db = await openWorkshopDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(nextState, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save Workshop data'));
      tx.onabort = () => reject(tx.error ?? new Error('Workshop save aborted'));
    });
  } finally {
    db.close();
  }
}

export async function initWorkshopStore(): Promise<WorkshopState> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const loaded = await readStateFromDb();
      if (loaded && loaded.version === WORKSHOP_VERSION) {
        const sanitized = sanitizeLoadedState(loaded);
        state = sanitized;
        notifyListeners();
        notifyTextureListeners();
      }
    } catch {
      // Fall back to empty defaults if IndexedDB is restricted
    } finally {
      hydrated = true;
      notifyListeners();
    }
    return state;
  })();
  return initPromise;
}

function sanitizeLoadedState(raw: WorkshopState): WorkshopState {
  const base = defaultState();
  const validated = validateImportOverrides(raw.overrides);
  return {
    version: WORKSHOP_VERSION,
    pinSetupSeen: Boolean(raw.pinSetupSeen),
    pinHash: typeof raw.pinHash === 'string' && raw.pinHash.length > 0 ? raw.pinHash : null,
    overrides: validated.ok ? validated.overrides : base.overrides,
  };
}

async function commitState(next: WorkshopState, invalidateTextures = false): Promise<void> {
  state = next;
  notifyListeners();
  if (invalidateTextures) {
    notifyTextureListeners();
  }
  try {
    await writeStateToDb(next);
  } catch {
    // Keep in-memory state updated even if storage fails
  }
}

// ---------- Rule & Forbidden Field Validation ----------

export function findForbiddenRuleField(obj: unknown, path = ''): string | null {
  if (!obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      const found = findForbiddenRuleField(obj[i], `${path}[${i}]`);
      if (found) return found;
    }
    return null;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const lower = k.toLowerCase();
    if (
      FORBIDDEN_RULE_KEYS.some((fk) => lower === fk || lower.includes(fk))
    ) {
      return `Field "${path ? `${path}.` : ''}${k}" is forbidden: EP refunds and free actions cannot be added.`;
    }
    if (v && typeof v === 'object') {
      const nested = findForbiddenRuleField(v, path ? `${path}.${k}` : k);
      if (nested) return nested;
    }
  }
  return null;
}

function isWholeNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && Number.isInteger(val);
}

export function validateHeroDraft(
  draft: {
    name: string;
    title: string;
    maxHp: number;
    maxEnergy: number;
    guardBlock: number;
  },
  rawPayload?: Record<string, unknown>
): ValidationErrors {
  const errors: ValidationErrors = {};
  const forbidden = rawPayload ? findForbiddenRuleField(rawPayload) : null;
  if (forbidden) errors._rule = forbidden;

  if (!draft.name || draft.name.trim().length === 0) {
    errors.name = 'Hero name is required.';
  } else if (draft.name.trim().length > 40) {
    errors.name = 'Hero name must be 40 characters or less.';
  }

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = 'Hero title is required.';
  } else if (draft.title.trim().length > 40) {
    errors.title = 'Hero title must be 40 characters or less.';
  }

  if (!isWholeNumber(draft.maxHp) || draft.maxHp < 1) {
    errors.maxHp = 'HP must be a whole number of at least 1.';
  } else if (draft.maxHp > 9999) {
    errors.maxHp = 'HP cannot exceed 9999.';
  }

  if (!isWholeNumber(draft.maxEnergy) || draft.maxEnergy < 1) {
    errors.maxEnergy = 'EP must be a whole number of at least 1.';
  } else if (draft.maxEnergy > 20) {
    errors.maxEnergy = 'EP cannot exceed 20.';
  }

  if (!isWholeNumber(draft.guardBlock) || draft.guardBlock < 0) {
    errors.guardBlock = 'Guard Block must be 0 or greater.';
  } else if (draft.guardBlock > 999) {
    errors.guardBlock = 'Guard Block cannot exceed 999.';
  }

  return errors;
}

export function validateSkillDraft(
  draft: {
    name: string;
    cost: number;
    damage: number;
    bonusBlock: number;
    element: ElementType;
    applyStatuses?: StatusStacks;
    grantFreeAction?: boolean;
    refundEp?: number;
  },
  rawPayload?: Record<string, unknown>
): ValidationErrors {
  const errors: ValidationErrors = {};
  const forbidden = rawPayload ? findForbiddenRuleField(rawPayload) : null;
  if (forbidden) errors._rule = forbidden;

  if (draft.grantFreeAction) {
    errors.grantFreeAction =
      'Free actions cannot be granted by skills (breaks One More rules).';
  }
  if (typeof draft.refundEp === 'number' && draft.refundEp !== 0) {
    errors.refundEp =
      'Skills cannot refund or grant EP (breaks Energy rules).';
  }

  if (!draft.name || draft.name.trim().length === 0) {
    errors.name = 'Skill name is required.';
  } else if (draft.name.trim().length > 40) {
    errors.name = 'Skill name must be 40 characters or less.';
  }

  if (!isWholeNumber(draft.cost) || draft.cost < 1) {
    errors.cost =
      'Skill cost must be at least 1 EP (free or EP-refunding costs are not allowed).';
  } else if (draft.cost > 20) {
    errors.cost = 'Skill cost cannot exceed 20 EP.';
  }

  if (!isWholeNumber(draft.damage) || draft.damage < 0) {
    errors.damage = 'Damage must be a whole number of 0 or greater.';
  } else if (draft.damage > 9999) {
    errors.damage = 'Damage cannot exceed 9999.';
  }

  if (!isWholeNumber(draft.bonusBlock) || draft.bonusBlock < 0) {
    errors.bonusBlock = 'Block must be a whole number of 0 or greater.';
  } else if (draft.bonusBlock > 999) {
    errors.bonusBlock = 'Block cannot exceed 999.';
  }

  if (!VALID_ELEMENTS.has(draft.element)) {
    errors.element = 'Select a valid element.';
  }

  if (draft.applyStatuses) {
    for (const def of STATUSES) {
      const val = draft.applyStatuses[def.id];
      if (val === undefined) continue;
      if (!isWholeNumber(val) || val < 0) {
        errors[`status_${def.id}`] = `${def.name} stacks must be 0 or greater.`;
      } else if (val > def.maxStacks) {
        errors[
          `status_${def.id}`
        ] = `${def.name} cannot exceed its cap of ${def.maxStacks} stacks.`;
      }
    }
  }

  return errors;
}

export function validateEnemyDraft(
  draft: {
    maxHp: number;
    weakness: ElementType;
    breakMax: number;
    intents: Array<{
      kind: EnemyIntent['kind'];
      label: string;
      damage: number;
      hits: number;
      block: number;
      hasDamage: boolean;
      hasHits: boolean;
      hasBlock: boolean;
    }>;
  },
  rawPayload?: Record<string, unknown>
): ValidationErrors {
  const errors: ValidationErrors = {};
  const forbidden = rawPayload ? findForbiddenRuleField(rawPayload) : null;
  if (forbidden) errors._rule = forbidden;

  if (!isWholeNumber(draft.maxHp) || draft.maxHp < 1) {
    errors.maxHp = 'Enemy HP must be a whole number of at least 1.';
  } else if (draft.maxHp > 9999) {
    errors.maxHp = 'Enemy HP cannot exceed 9999.';
  }

  if (!VALID_ELEMENTS.has(draft.weakness)) {
    errors.weakness = 'Select a valid weakness element.';
  }

  if (!isWholeNumber(draft.breakMax) || draft.breakMax < 1) {
    errors.breakMax = 'Break pips must be a whole number of at least 1.';
  } else if (draft.breakMax > 20) {
    errors.breakMax = 'Break pips cannot exceed 20.';
  }

  draft.intents.forEach((intent, idx) => {
    if (intent.hasDamage) {
      const minDmg = intent.kind === 'DEFEND_BUFF' ? 0 : 1;
      if (!isWholeNumber(intent.damage) || intent.damage < minDmg) {
        errors[`intent_${idx}_damage`] =
          minDmg === 1
            ? 'Attack damage must be at least 1.'
            : 'Damage cannot be negative.';
      } else if (intent.damage > 9999) {
        errors[`intent_${idx}_damage`] = 'Damage cannot exceed 9999.';
      }
    }
    if (intent.hasHits || intent.kind === 'MULTI') {
      if (!isWholeNumber(intent.hits) || intent.hits < 1) {
        errors[`intent_${idx}_hits`] = 'Hits must be at least 1.';
      } else if (intent.hits > 10) {
        errors[`intent_${idx}_hits`] = 'Hits cannot exceed 10.';
      }
    }
    if (intent.hasBlock || intent.kind === 'DEFEND_BUFF') {
      if (!isWholeNumber(intent.block) || intent.block < 0) {
        errors[`intent_${idx}_block`] = 'Block cannot be negative.';
      } else if (intent.block > 999) {
        errors[`intent_${idx}_block`] = 'Block cannot exceed 999.';
      }
    }
  });

  return errors;
}

export function validateArtifactDraft(
  draft: {
    name: string;
    summary: string;
  },
  rawPayload?: Record<string, unknown>
): ValidationErrors {
  const errors: ValidationErrors = {};
  const forbidden = rawPayload ? findForbiddenRuleField(rawPayload) : null;
  if (forbidden) errors._rule = forbidden;

  if (!draft.name || draft.name.trim().length === 0) {
    errors.name = 'Artifact name is required.';
  } else if (draft.name.trim().length > 50) {
    errors.name = 'Artifact name must be 50 characters or less.';
  }

  if (!draft.summary || draft.summary.trim().length === 0) {
    errors.summary = 'Artifact summary is required.';
  } else if (draft.summary.trim().length > 220) {
    errors.summary = 'Artifact summary must be 220 characters or less.';
  }

  return errors;
}

// ---------- Effective Data Readers ----------

function cleanStatusStacks(raw: StatusStacks | undefined): StatusStacks | undefined {
  if (!raw) return undefined;
  const out: StatusStacks = {};
  let hasAny = false;
  for (const def of STATUSES) {
    const val = raw[def.id];
    if (typeof val === 'number' && val > 0) {
      out[def.id] = Math.min(def.maxStacks, Math.floor(val));
      hasAny = true;
    }
  }
  return hasAny ? out : undefined;
}

function applySkillOverride(base: Ability, ov?: SkillOverride): Ability {
  if (!ov) return base;
  const nextCost =
    typeof ov.cost === 'number' && ov.cost >= 1 ? Math.floor(ov.cost) : base.cost;
  const nextDamage =
    typeof ov.damage === 'number' && ov.damage >= 0 ? Math.floor(ov.damage) : base.damage;
  const nextBonusBlock =
    ov.bonusBlock !== undefined
      ? ov.bonusBlock > 0
        ? Math.floor(ov.bonusBlock)
        : undefined
      : base.bonusBlock;
  const nextElement =
    ov.element && VALID_ELEMENTS.has(ov.element) ? ov.element : base.element;
  const nextName = ov.name && ov.name.trim() ? ov.name.trim() : base.name;
  const nextStatuses =
    ov.applyStatuses !== undefined
      ? cleanStatusStacks(ov.applyStatuses)
      : base.applyStatuses;

  return {
    ...base,
    name: nextName,
    cost: nextCost,
    damage: nextDamage,
    bonusBlock: nextBonusBlock,
    element: nextElement,
    applyStatuses: nextStatuses,
  };
}

function applyHeroOverride(base: HeroDefinition, overrides: WorkshopOverrides): HeroDefinition {
  const ov = overrides.heroes[base.id];
  const abilities = base.abilities.map((ab) =>
    applySkillOverride(ab, overrides.skills[ab.id])
  ) as [Ability, Ability, Ability];

  if (!ov && abilities.every((ab, idx) => ab === base.abilities[idx])) {
    return base;
  }

  return {
    ...base,
    name: ov?.name && ov.name.trim() ? ov.name.trim() : base.name,
    title: ov?.title && ov.title.trim() ? ov.title.trim() : base.title,
    maxHp: typeof ov?.maxHp === 'number' && ov.maxHp >= 1 ? Math.floor(ov.maxHp) : base.maxHp,
    maxEnergy:
      typeof ov?.maxEnergy === 'number' && ov.maxEnergy >= 1
        ? Math.floor(ov.maxEnergy)
        : base.maxEnergy,
    guardBlock:
      typeof ov?.guardBlock === 'number' && ov.guardBlock >= 0
        ? Math.floor(ov.guardBlock)
        : base.guardBlock,
    abilities,
  };
}

function applyEnemyOverride(
  base: EnemyTemplate,
  overrides: WorkshopOverrides
): EnemyTemplate {
  const ov = overrides.enemies[base.id];
  if (!ov) return base;

  const intents: EnemyIntent[] = base.intents.map((intent, idx) => {
    const iov = ov.intents?.[idx];
    if (!iov) return intent;
    return {
      ...intent,
      damage:
        iov.damage !== undefined
          ? iov.damage > 0 || intent.damage !== undefined
            ? Math.max(0, Math.floor(iov.damage))
            : undefined
          : intent.damage,
      hits:
        iov.hits !== undefined
          ? Math.max(1, Math.floor(iov.hits))
          : intent.hits,
      block:
        iov.block !== undefined
          ? iov.block > 0 || intent.block !== undefined
            ? Math.max(0, Math.floor(iov.block))
            : undefined
          : intent.block,
    };
  });

  return {
    ...base,
    maxHp: typeof ov.maxHp === 'number' && ov.maxHp >= 1 ? Math.floor(ov.maxHp) : base.maxHp,
    weakness:
      ov.weakness && VALID_ELEMENTS.has(ov.weakness) ? ov.weakness : base.weakness,
    breakMax:
      typeof ov.breakMax === 'number' && ov.breakMax >= 1
        ? Math.floor(ov.breakMax)
        : base.breakMax,
    intents,
  };
}

function applyArtifactOverride(
  base: ArtifactDefinition,
  overrides: WorkshopOverrides
): ArtifactDefinition {
  const ov = overrides.artifacts[base.id];
  if (!ov) return base;
  return {
    ...base,
    name: ov.name && ov.name.trim() ? ov.name.trim() : base.name,
    summary: ov.summary && ov.summary.trim() ? ov.summary.trim() : base.summary,
  };
}

export function getBaseHero(id: string): HeroDefinition | undefined {
  return BASE_HEROES_MAP.get(id);
}

export function getBaseHeroes(): HeroDefinition[] {
  return Array.from(BASE_HEROES_MAP.values());
}

export function getBaseSkillRecord(id: string): SkillCatalogRecord | undefined {
  return BASE_SKILLS_MAP.get(id);
}

export function getBaseSkillRecords(): SkillCatalogRecord[] {
  return Array.from(BASE_SKILLS_MAP.values());
}

export function getBaseEnemy(id: string): EnemyTemplate | undefined {
  return BASE_ENEMIES_MAP.get(id);
}

export function getBaseEnemies(): EnemyTemplate[] {
  return Array.from(BASE_ENEMIES_MAP.values());
}

export function getBaseArtifact(id: ArtifactId): ArtifactDefinition {
  return BASE_ARTIFACTS_MAP.get(id) ?? ARTIFACTS[0];
}

export function getBaseArtifacts(): ArtifactDefinition[] {
  return Array.from(BASE_ARTIFACTS_MAP.values());
}

export function getEffectiveHeroes(
  overrides: WorkshopOverrides = state.overrides
): HeroDefinition[] {
  return HEROES.map((h) => applyHeroOverride(h, overrides));
}

export function getEffectiveHero(
  heroId: string,
  overrides: WorkshopOverrides = state.overrides
): HeroDefinition {
  const base = BASE_HEROES_MAP.get(heroId) ?? HEROES[0];
  return applyHeroOverride(base, overrides);
}

export function getEffectiveSkillById(
  skillId: string,
  overrides: WorkshopOverrides = state.overrides
): Ability | undefined {
  const rec = BASE_SKILLS_MAP.get(skillId);
  if (!rec) return undefined;
  return applySkillOverride(rec.ability, overrides.skills[skillId]);
}

export function getEffectiveHeroExtraSkills(
  overrides: WorkshopOverrides = state.overrides
): Record<string, Ability[]> {
  const result: Record<string, Ability[]> = {};
  for (const [heroId, skills] of Object.entries(HERO_EXTRA_SKILLS)) {
    result[heroId] = skills.map((ab) =>
      applySkillOverride(ab, overrides.skills[ab.id])
    );
  }
  return result;
}

export function getEffectiveGeneralExtraSkills(
  overrides: WorkshopOverrides = state.overrides
): Ability[] {
  return GENERAL_EXTRA_SKILLS.map((ab) =>
    applySkillOverride(ab, overrides.skills[ab.id])
  );
}

export function getEffectiveEnemyTemplates(
  overrides: WorkshopOverrides = state.overrides
): Record<string, EnemyTemplate> {
  const result: Record<string, EnemyTemplate> = {};
  for (const [id, tpl] of Object.entries(ENEMY_TEMPLATES)) {
    result[id] = applyEnemyOverride(tpl, overrides);
  }
  return result;
}

export function getEffectiveEnemy(
  enemyId: string,
  overrides: WorkshopOverrides = state.overrides
): EnemyTemplate | undefined {
  const base = BASE_ENEMIES_MAP.get(enemyId);
  if (!base) return undefined;
  return applyEnemyOverride(base, overrides);
}

export function getEffectiveArtifacts(
  overrides: WorkshopOverrides = state.overrides
): ArtifactDefinition[] {
  return ARTIFACTS.map((a) => applyArtifactOverride(a, overrides));
}

export function getEffectiveArtifactById(
  id: ArtifactId,
  overrides: WorkshopOverrides = state.overrides
): ArtifactDefinition {
  const base = BASE_ARTIFACTS_MAP.get(id) ?? ARTIFACTS[0];
  return applyArtifactOverride(base, overrides);
}

export function buildBaseRunSnapshot(): RunDataSnapshot {
  return {
    heroes: HEROES.map((h) => structuredClone(h)),
    heroExtraSkills: structuredClone(HERO_EXTRA_SKILLS),
    generalExtraSkills: GENERAL_EXTRA_SKILLS.map((s) => structuredClone(s)),
    enemyTemplates: structuredClone(ENEMY_TEMPLATES),
    artifacts: ARTIFACTS.map((a) => structuredClone(a)),
  };
}

export function buildEffectiveRunSnapshot(): RunDataSnapshot {
  const ov = state.overrides;
  return {
    heroes: getEffectiveHeroes(ov).map((h) => structuredClone(h)),
    heroExtraSkills: structuredClone(getEffectiveHeroExtraSkills(ov)),
    generalExtraSkills: getEffectiveGeneralExtraSkills(ov).map((s) => structuredClone(s)),
    enemyTemplates: structuredClone(getEffectiveEnemyTemplates(ov)),
    artifacts: getEffectiveArtifacts(ov).map((a) => structuredClone(a)),
  };
}

export function getCustomHeroImage(heroId: string): WorkshopImageOverride | undefined {
  return state.overrides.heroImages[heroId];
}

export function getCustomEnemyImage(artId: string): WorkshopImageOverride | undefined {
  return state.overrides.enemyImages[artId];
}

// ---------- Mutation Helpers ----------

export function isHeroEdited(id: string, ov = state.overrides): boolean {
  return Boolean(ov.heroes[id] || ov.heroImages[id]);
}

export function isSkillEdited(id: string, ov = state.overrides): boolean {
  return Boolean(ov.skills[id]);
}

export function isEnemyEdited(id: string, ov = state.overrides): boolean {
  const tpl = BASE_ENEMIES_MAP.get(id);
  const imgKey = tpl?.artId ?? id;
  return Boolean(ov.enemies[id] || ov.enemyImages[imgKey]);
}

export function isArtifactEdited(id: string, ov = state.overrides): boolean {
  return Boolean(ov.artifacts[id]);
}

export function getTotalOverrideCount(ov = state.overrides): number {
  return (
    Object.keys(ov.heroes).length +
    Object.keys(ov.skills).length +
    Object.keys(ov.enemies).length +
    Object.keys(ov.artifacts).length +
    Object.keys(ov.heroImages).length +
    Object.keys(ov.enemyImages).length
  );
}

export async function markPinSetupSkipped(): Promise<void> {
  await commitState({
    ...state,
    pinSetupSeen: true,
    pinHash: null,
  });
}

export async function setWorkshopPin(pin: string): Promise<void> {
  const trimmed = pin.trim();
  await commitState({
    ...state,
    pinSetupSeen: true,
    pinHash: trimmed.length > 0 ? hashPin(trimmed) : null,
  });
}

export async function clearWorkshopPin(): Promise<void> {
  await commitState({
    ...state,
    pinSetupSeen: true,
    pinHash: null,
  });
}

export async function saveHeroOverride(
  heroId: string,
  draft: {
    name: string;
    title: string;
    maxHp: number;
    maxEnergy: number;
    guardBlock: number;
  }
): Promise<ValidationErrors> {
  const base = BASE_HEROES_MAP.get(heroId);
  if (!base) return { _rule: 'Unknown hero id.' };

  const errs = validateHeroDraft(draft);
  if (Object.keys(errs).length > 0) return errs;

  const trimmedName = draft.name.trim();
  const trimmedTitle = draft.title.trim();
  const nextOv: HeroOverride = {};
  if (trimmedName !== base.name) nextOv.name = trimmedName;
  if (trimmedTitle !== base.title) nextOv.title = trimmedTitle;
  if (draft.maxHp !== base.maxHp) nextOv.maxHp = draft.maxHp;
  if (draft.maxEnergy !== base.maxEnergy) nextOv.maxEnergy = draft.maxEnergy;
  if (draft.guardBlock !== base.guardBlock) nextOv.guardBlock = draft.guardBlock;

  const nextHeroes = { ...state.overrides.heroes };
  if (Object.keys(nextOv).length === 0) {
    delete nextHeroes[heroId];
  } else {
    nextHeroes[heroId] = nextOv;
  }

  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        heroes: nextHeroes,
      },
    },
    true
  );
  return {};
}

export async function saveSkillOverride(
  skillId: string,
  draft: {
    name: string;
    cost: number;
    damage: number;
    bonusBlock: number;
    element: ElementType;
    applyStatuses?: StatusStacks;
  }
): Promise<ValidationErrors> {
  const rec = BASE_SKILLS_MAP.get(skillId);
  if (!rec) return { _rule: 'Unknown skill id.' };

  const errs = validateSkillDraft(draft);
  if (Object.keys(errs).length > 0) return errs;

  const base = rec.ability;
  const trimmedName = draft.name.trim();
  const nextOv: SkillOverride = {};
  if (trimmedName !== base.name) nextOv.name = trimmedName;
  if (draft.cost !== base.cost) nextOv.cost = draft.cost;
  if (draft.damage !== base.damage) nextOv.damage = draft.damage;
  if (draft.bonusBlock !== (base.bonusBlock ?? 0)) {
    nextOv.bonusBlock = draft.bonusBlock;
  }
  if (draft.element !== base.element) nextOv.element = draft.element;

  const cleanedDraftStatuses = cleanStatusStacks(draft.applyStatuses) ?? {};
  const baseStatuses = cleanStatusStacks(base.applyStatuses) ?? {};
  const statusKeys = Array.from(
    new Set([...Object.keys(cleanedDraftStatuses), ...Object.keys(baseStatuses)])
  ) as StatusId[];
  const statusesDiffer = statusKeys.some(
    (k) => (cleanedDraftStatuses[k] ?? 0) !== (baseStatuses[k] ?? 0)
  );
  if (statusesDiffer) {
    nextOv.applyStatuses = cleanedDraftStatuses;
  }

  const nextSkills = { ...state.overrides.skills };
  if (Object.keys(nextOv).length === 0) {
    delete nextSkills[skillId];
  } else {
    nextSkills[skillId] = nextOv;
  }

  await commitState({
    ...state,
    overrides: {
      ...state.overrides,
      skills: nextSkills,
    },
  });
  return {};
}

export async function saveEnemyOverride(
  enemyId: string,
  draft: {
    maxHp: number;
    weakness: ElementType;
    breakMax: number;
    intents: Array<{
      kind: EnemyIntent['kind'];
      label: string;
      damage: number;
      hits: number;
      block: number;
      hasDamage: boolean;
      hasHits: boolean;
      hasBlock: boolean;
    }>;
  }
): Promise<ValidationErrors> {
  const base = BASE_ENEMIES_MAP.get(enemyId);
  if (!base) return { _rule: 'Unknown enemy id.' };

  const errs = validateEnemyDraft(draft);
  if (Object.keys(errs).length > 0) return errs;

  const nextOv: EnemyOverride = {};
  if (draft.maxHp !== base.maxHp) nextOv.maxHp = draft.maxHp;
  if (draft.weakness !== base.weakness) nextOv.weakness = draft.weakness;
  if (draft.breakMax !== base.breakMax) nextOv.breakMax = draft.breakMax;

  const intentOverrides: Record<number, EnemyIntentOverride> = {};
  base.intents.forEach((baseIntent, idx) => {
    const edited = draft.intents[idx];
    if (!edited) return;
    const iov: EnemyIntentOverride = {};
    if (edited.hasDamage && edited.damage !== (baseIntent.damage ?? 0)) {
      iov.damage = edited.damage;
    }
    if (edited.hasHits && edited.hits !== (baseIntent.hits ?? 1)) {
      iov.hits = edited.hits;
    }
    if (edited.hasBlock && edited.block !== (baseIntent.block ?? 0)) {
      iov.block = edited.block;
    }
    if (Object.keys(iov).length > 0) {
      intentOverrides[idx] = iov;
    }
  });
  if (Object.keys(intentOverrides).length > 0) {
    nextOv.intents = intentOverrides;
  }

  const nextEnemies = { ...state.overrides.enemies };
  if (Object.keys(nextOv).length === 0) {
    delete nextEnemies[enemyId];
  } else {
    nextEnemies[enemyId] = nextOv;
  }

  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        enemies: nextEnemies,
      },
    },
    true
  );
  return {};
}

export async function saveArtifactOverride(
  artifactId: ArtifactId,
  draft: { name: string; summary: string }
): Promise<ValidationErrors> {
  const base = BASE_ARTIFACTS_MAP.get(artifactId);
  if (!base) return { _rule: 'Unknown artifact id.' };

  const errs = validateArtifactDraft(draft);
  if (Object.keys(errs).length > 0) return errs;

  const trimmedName = draft.name.trim();
  const trimmedSummary = draft.summary.trim();
  const nextOv: ArtifactOverride = {};
  if (trimmedName !== base.name) nextOv.name = trimmedName;
  if (trimmedSummary !== base.summary) nextOv.summary = trimmedSummary;

  const nextArtifacts = { ...state.overrides.artifacts };
  if (Object.keys(nextOv).length === 0) {
    delete nextArtifacts[artifactId];
  } else {
    nextArtifacts[artifactId] = nextOv;
  }

  await commitState({
    ...state,
    overrides: {
      ...state.overrides,
      artifacts: nextArtifacts,
    },
  });
  return {};
}

export async function saveHeroImageOverride(
  heroId: string,
  image: WorkshopImageOverride
): Promise<void> {
  if (!BASE_HEROES_MAP.has(heroId)) return;
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        heroImages: {
          ...state.overrides.heroImages,
          [heroId]: image,
        },
      },
    },
    true
  );
}

export async function revertHeroImageOverride(heroId: string): Promise<void> {
  if (!state.overrides.heroImages[heroId]) return;
  const nextImages = { ...state.overrides.heroImages };
  delete nextImages[heroId];
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        heroImages: nextImages,
      },
    },
    true
  );
}

export async function saveEnemyImageOverride(
  enemyArtId: string,
  image: WorkshopImageOverride
): Promise<void> {
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        enemyImages: {
          ...state.overrides.enemyImages,
          [enemyArtId]: image,
        },
      },
    },
    true
  );
}

export async function revertEnemyImageOverride(enemyArtId: string): Promise<void> {
  if (!state.overrides.enemyImages[enemyArtId]) return;
  const nextImages = { ...state.overrides.enemyImages };
  delete nextImages[enemyArtId];
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        enemyImages: nextImages,
      },
    },
    true
  );
}

export async function resetHeroOverride(heroId: string): Promise<void> {
  const nextHeroes = { ...state.overrides.heroes };
  const nextImages = { ...state.overrides.heroImages };
  const hadImg = Boolean(nextImages[heroId]);
  delete nextHeroes[heroId];
  delete nextImages[heroId];
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        heroes: nextHeroes,
        heroImages: nextImages,
      },
    },
    hadImg || Boolean(state.overrides.heroes[heroId])
  );
}

export async function resetSkillOverride(skillId: string): Promise<void> {
  const nextSkills = { ...state.overrides.skills };
  delete nextSkills[skillId];
  await commitState({
    ...state,
    overrides: {
      ...state.overrides,
      skills: nextSkills,
    },
  });
}

export async function resetEnemyOverride(enemyId: string): Promise<void> {
  const base = BASE_ENEMIES_MAP.get(enemyId);
  const artKey = base?.artId ?? enemyId;
  const nextEnemies = { ...state.overrides.enemies };
  const nextImages = { ...state.overrides.enemyImages };
  delete nextEnemies[enemyId];
  delete nextImages[artKey];
  await commitState(
    {
      ...state,
      overrides: {
        ...state.overrides,
        enemies: nextEnemies,
        enemyImages: nextImages,
      },
    },
    true
  );
}

export async function resetArtifactOverride(artifactId: string): Promise<void> {
  const nextArtifacts = { ...state.overrides.artifacts };
  delete nextArtifacts[artifactId];
  await commitState({
    ...state,
    overrides: {
      ...state.overrides,
      artifacts: nextArtifacts,
    },
  });
}

export async function resetAllOverrides(): Promise<void> {
  await commitState(
    {
      ...state,
      overrides: emptyOverrides(),
    },
    true
  );
}

// ---------- Image Processing (max 512x683 WebP) ----------

function computeFitDimensions(
  srcW: number,
  srcH: number,
  maxW = MAX_CUSTOM_ART_WIDTH,
  maxH = MAX_CUSTOM_ART_HEIGHT
): { width: number; height: number } {
  const w = Math.max(1, srcW);
  const h = Math.max(1, srcH);
  const scale = Math.min(1, maxW / w, maxH / h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

function loadImageElement(src: string, useCors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image from source.'));
    img.src = src;
  });
}

function isSafeImagePathOrUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return true;
  }
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'blob:';
  } catch {
    return false;
  }
}

async function encodeImageToWebp(img: HTMLImageElement): Promise<WorkshopImageOverride> {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (srcW <= 0 || srcH <= 0) {
    throw new Error('Image has zero dimensions.');
  }

  const { width, height } = computeFitDimensions(srcW, srcH);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas unavailable for image conversion.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  let dataUrl: string;
  try {
    dataUrl = canvas.toDataURL('image/webp', 0.88);
  } catch {
    throw new Error(
      'Unable to read pixels from this external URL (CORS blocked). Download and upload the file instead.'
    );
  }
  if (!dataUrl.startsWith('data:image/webp')) {
    throw new Error('Browser does not support WebP encoding.');
  }

  return {
    dataUrl,
    width,
    height,
    updatedAt: new Date().toISOString(),
  };
}

export async function processImageFileToWebp(file: File): Promise<WorkshopImageOverride> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, SVG, GIF).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl, false);
    return await encodeImageToWebp(img);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function processImagePathToWebp(
  rawPath: string
): Promise<WorkshopImageOverride> {
  const trimmed = rawPath.trim();
  if (!isSafeImagePathOrUrl(trimmed)) {
    throw new Error(
      'Enter a valid image path (e.g. /assets/art.png), https:// URL, or data:image/ URL.'
    );
  }
  const isRemote =
    trimmed.startsWith('http://') || trimmed.startsWith('https://');
  const img = await loadImageElement(trimmed, isRemote);
  return await encodeImageToWebp(img);
}

// ---------- Export & Import JSON ----------

export function buildWorkshopExportJson(): string {
  const payload: WorkshopExportPayload = {
    format: WORKSHOP_EXPORT_FORMAT,
    version: WORKSHOP_VERSION,
    exportedAt: new Date().toISOString(),
    overrides: structuredClone(state.overrides),
  };
  return JSON.stringify(payload, null, 2);
}

export function validateImportOverrides(
  rawOverrides: unknown
):
  | { ok: true; overrides: WorkshopOverrides }
  | { ok: false; error: string } {
  if (!rawOverrides || typeof rawOverrides !== 'object' || Array.isArray(rawOverrides)) {
    return { ok: false, error: 'Missing or invalid overrides object.' };
  }

  const forbidden = findForbiddenRuleField(rawOverrides, 'overrides');
  if (forbidden) {
    return { ok: false, error: forbidden };
  }

  const src = rawOverrides as Record<string, unknown>;
  const allowedTopKeys = new Set([
    'heroes',
    'skills',
    'enemies',
    'artifacts',
    'heroImages',
    'enemyImages',
  ]);
  for (const key of Object.keys(src)) {
    if (!allowedTopKeys.has(key)) {
      return { ok: false, error: `Unsupported overrides section "${key}".` };
    }
  }

  const clean = emptyOverrides();

  // Heroes
  if (src.heroes !== undefined) {
    if (!src.heroes || typeof src.heroes !== 'object' || Array.isArray(src.heroes)) {
      return { ok: false, error: 'Invalid "heroes" overrides map.' };
    }
    for (const [heroId, rawOv] of Object.entries(src.heroes as Record<string, unknown>)) {
      const base = BASE_HEROES_MAP.get(heroId);
      if (!base) {
        return { ok: false, error: `Unknown hero id "${heroId}" in file.` };
      }
      if (!rawOv || typeof rawOv !== 'object' || Array.isArray(rawOv)) {
        return { ok: false, error: `Invalid override for hero "${heroId}".` };
      }
      const ov = rawOv as Record<string, unknown>;
      const draft = {
        name: ov.name !== undefined ? String(ov.name) : base.name,
        title: ov.title !== undefined ? String(ov.title) : base.title,
        maxHp: ov.maxHp !== undefined ? Number(ov.maxHp) : base.maxHp,
        maxEnergy: ov.maxEnergy !== undefined ? Number(ov.maxEnergy) : base.maxEnergy,
        guardBlock: ov.guardBlock !== undefined ? Number(ov.guardBlock) : base.guardBlock,
      };
      const errs = validateHeroDraft(draft, ov);
      const firstErr = Object.values(errs)[0];
      if (firstErr) {
        return { ok: false, error: `Hero "${heroId}": ${firstErr}` };
      }
      const stored: HeroOverride = {};
      if (draft.name.trim() !== base.name) stored.name = draft.name.trim();
      if (draft.title.trim() !== base.title) stored.title = draft.title.trim();
      if (draft.maxHp !== base.maxHp) stored.maxHp = draft.maxHp;
      if (draft.maxEnergy !== base.maxEnergy) stored.maxEnergy = draft.maxEnergy;
      if (draft.guardBlock !== base.guardBlock) stored.guardBlock = draft.guardBlock;
      if (Object.keys(stored).length > 0) clean.heroes[heroId] = stored;
    }
  }

  // Skills
  if (src.skills !== undefined) {
    if (!src.skills || typeof src.skills !== 'object' || Array.isArray(src.skills)) {
      return { ok: false, error: 'Invalid "skills" overrides map.' };
    }
    for (const [skillId, rawOv] of Object.entries(src.skills as Record<string, unknown>)) {
      const rec = BASE_SKILLS_MAP.get(skillId);
      if (!rec) {
        return { ok: false, error: `Unknown skill id "${skillId}" in file.` };
      }
      if (!rawOv || typeof rawOv !== 'object' || Array.isArray(rawOv)) {
        return { ok: false, error: `Invalid override for skill "${skillId}".` };
      }
      const base = rec.ability;
      const ov = rawOv as Record<string, unknown>;
      const draft = {
        name: ov.name !== undefined ? String(ov.name) : base.name,
        cost: ov.cost !== undefined ? Number(ov.cost) : base.cost,
        damage: ov.damage !== undefined ? Number(ov.damage) : base.damage,
        bonusBlock:
          ov.bonusBlock !== undefined ? Number(ov.bonusBlock) : base.bonusBlock ?? 0,
        element: (ov.element !== undefined
          ? String(ov.element)
          : base.element) as ElementType,
        applyStatuses:
          ov.applyStatuses !== undefined
            ? (ov.applyStatuses as StatusStacks)
            : base.applyStatuses,
      };
      if (
        ov.applyStatuses !== undefined &&
        (typeof ov.applyStatuses !== 'object' ||
          ov.applyStatuses === null ||
          Array.isArray(ov.applyStatuses))
      ) {
        return { ok: false, error: `Skill "${skillId}": invalid applyStatuses object.` };
      }
      if (ov.applyStatuses && typeof ov.applyStatuses === 'object') {
        for (const [stKey, stVal] of Object.entries(
          ov.applyStatuses as Record<string, unknown>
        )) {
          if (!(stKey in STATUS_BY_ID)) {
            return {
              ok: false,
              error: `Skill "${skillId}": unknown status "${stKey}".`,
            };
          }
          if (typeof stVal !== 'number' || !Number.isInteger(stVal) || stVal < 0) {
            return {
              ok: false,
              error: `Skill "${skillId}": status "${stKey}" must be a non-negative whole number.`,
            };
          }
        }
      }
      const errs = validateSkillDraft(draft, ov);
      const firstErr = Object.values(errs)[0];
      if (firstErr) {
        return { ok: false, error: `Skill "${skillId}": ${firstErr}` };
      }
      const stored: SkillOverride = {};
      if (draft.name.trim() !== base.name) stored.name = draft.name.trim();
      if (draft.cost !== base.cost) stored.cost = draft.cost;
      if (draft.damage !== base.damage) stored.damage = draft.damage;
      if (draft.bonusBlock !== (base.bonusBlock ?? 0)) {
        stored.bonusBlock = draft.bonusBlock;
      }
      if (draft.element !== base.element) stored.element = draft.element;
      if (ov.applyStatuses !== undefined) {
        stored.applyStatuses = cleanStatusStacks(draft.applyStatuses) ?? {};
      }
      if (Object.keys(stored).length > 0) clean.skills[skillId] = stored;
    }
  }

  // Enemies
  if (src.enemies !== undefined) {
    if (!src.enemies || typeof src.enemies !== 'object' || Array.isArray(src.enemies)) {
      return { ok: false, error: 'Invalid "enemies" overrides map.' };
    }
    for (const [enemyId, rawOv] of Object.entries(src.enemies as Record<string, unknown>)) {
      const base = BASE_ENEMIES_MAP.get(enemyId);
      if (!base) {
        return { ok: false, error: `Unknown enemy id "${enemyId}" in file.` };
      }
      if (!rawOv || typeof rawOv !== 'object' || Array.isArray(rawOv)) {
        return { ok: false, error: `Invalid override for enemy "${enemyId}".` };
      }
      const ov = rawOv as Record<string, unknown>;
      const rawIntents =
        ov.intents && typeof ov.intents === 'object' && !Array.isArray(ov.intents)
          ? (ov.intents as Record<string, Record<string, unknown>>)
          : {};
      const intentsDraft = base.intents.map((bi, idx) => {
        const io = rawIntents[String(idx)] ?? {};
        return {
          kind: bi.kind,
          label: bi.label,
          damage:
            io.damage !== undefined ? Number(io.damage) : bi.damage ?? 0,
          hits: io.hits !== undefined ? Number(io.hits) : bi.hits ?? 1,
          block: io.block !== undefined ? Number(io.block) : bi.block ?? 0,
          hasDamage: bi.damage !== undefined || io.damage !== undefined,
          hasHits: bi.hits !== undefined || io.hits !== undefined,
          hasBlock: bi.block !== undefined || io.block !== undefined,
        };
      });
      const draft = {
        maxHp: ov.maxHp !== undefined ? Number(ov.maxHp) : base.maxHp,
        weakness: (ov.weakness !== undefined
          ? String(ov.weakness)
          : base.weakness) as ElementType,
        breakMax: ov.breakMax !== undefined ? Number(ov.breakMax) : base.breakMax,
        intents: intentsDraft,
      };
      const errs = validateEnemyDraft(draft, ov);
      const firstErr = Object.values(errs)[0];
      if (firstErr) {
        return { ok: false, error: `Enemy "${enemyId}": ${firstErr}` };
      }
      const stored: EnemyOverride = {};
      if (draft.maxHp !== base.maxHp) stored.maxHp = draft.maxHp;
      if (draft.weakness !== base.weakness) stored.weakness = draft.weakness;
      if (draft.breakMax !== base.breakMax) stored.breakMax = draft.breakMax;
      const intentMap: Record<number, EnemyIntentOverride> = {};
      intentsDraft.forEach((idraft, idx) => {
        const bi = base.intents[idx];
        const iov: EnemyIntentOverride = {};
        if (idraft.hasDamage && idraft.damage !== (bi.damage ?? 0)) {
          iov.damage = idraft.damage;
        }
        if (idraft.hasHits && idraft.hits !== (bi.hits ?? 1)) {
          iov.hits = idraft.hits;
        }
        if (idraft.hasBlock && idraft.block !== (bi.block ?? 0)) {
          iov.block = idraft.block;
        }
        if (Object.keys(iov).length > 0) intentMap[idx] = iov;
      });
      if (Object.keys(intentMap).length > 0) stored.intents = intentMap;
      if (Object.keys(stored).length > 0) clean.enemies[enemyId] = stored;
    }
  }

  // Artifacts
  if (src.artifacts !== undefined) {
    if (
      !src.artifacts ||
      typeof src.artifacts !== 'object' ||
      Array.isArray(src.artifacts)
    ) {
      return { ok: false, error: 'Invalid "artifacts" overrides map.' };
    }
    for (const [artId, rawOv] of Object.entries(
      src.artifacts as Record<string, unknown>
    )) {
      const base = BASE_ARTIFACTS_MAP.get(artId as ArtifactId);
      if (!base) {
        return { ok: false, error: `Unknown artifact id "${artId}" in file.` };
      }
      if (!rawOv || typeof rawOv !== 'object' || Array.isArray(rawOv)) {
        return { ok: false, error: `Invalid override for artifact "${artId}".` };
      }
      const ov = rawOv as Record<string, unknown>;
      const draft = {
        name: ov.name !== undefined ? String(ov.name) : base.name,
        summary: ov.summary !== undefined ? String(ov.summary) : base.summary,
      };
      const errs = validateArtifactDraft(draft, ov);
      const firstErr = Object.values(errs)[0];
      if (firstErr) {
        return { ok: false, error: `Artifact "${artId}": ${firstErr}` };
      }
      const stored: ArtifactOverride = {};
      if (draft.name.trim() !== base.name) stored.name = draft.name.trim();
      if (draft.summary.trim() !== base.summary) stored.summary = draft.summary.trim();
      if (Object.keys(stored).length > 0) clean.artifacts[artId] = stored;
    }
  }

  // Images
  const validateImagesMap = (
    rawMap: unknown,
    kind: 'hero' | 'enemy'
  ): { ok: true; map: Record<string, WorkshopImageOverride> } | { ok: false; error: string } => {
    if (rawMap === undefined) return { ok: true, map: {} };
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) {
      return { ok: false, error: `Invalid "${kind}Images" map.` };
    }
    const out: Record<string, WorkshopImageOverride> = {};
    for (const [id, rawVal] of Object.entries(rawMap as Record<string, unknown>)) {
      const exists =
        kind === 'hero' ? BASE_HEROES_MAP.has(id) : BASE_ENEMIES_MAP.has(id);
      if (!exists) {
        return { ok: false, error: `Unknown ${kind} image id "${id}" in file.` };
      }
      if (!rawVal || typeof rawVal !== 'object' || Array.isArray(rawVal)) {
        return { ok: false, error: `Invalid image payload for ${kind} "${id}".` };
      }
      const img = rawVal as Record<string, unknown>;
      if (
        typeof img.dataUrl !== 'string' ||
        !img.dataUrl.startsWith('data:image/webp;')
      ) {
        return {
          ok: false,
          error: `Image for ${kind} "${id}" must be a valid WebP data URL.`,
        };
      }
      const w = Number(img.width);
      const h = Number(img.height);
      if (
        !isWholeNumber(w) ||
        !isWholeNumber(h) ||
        w < 1 ||
        h < 1 ||
        w > MAX_CUSTOM_ART_WIDTH ||
        h > MAX_CUSTOM_ART_HEIGHT
      ) {
        return {
          ok: false,
          error: `Image for ${kind} "${id}" exceeds maximum ${MAX_CUSTOM_ART_WIDTH}×${MAX_CUSTOM_ART_HEIGHT} dimensions.`,
        };
      }
      out[id] = {
        dataUrl: img.dataUrl,
        width: w,
        height: h,
        updatedAt:
          typeof img.updatedAt === 'string' ? img.updatedAt : new Date().toISOString(),
      };
    }
    return { ok: true, map: out };
  };

  const heroImgs = validateImagesMap(src.heroImages, 'hero');
  if (!heroImgs.ok) return { ok: false, error: heroImgs.error };
  clean.heroImages = heroImgs.map;

  const enemyImgs = validateImagesMap(src.enemyImages, 'enemy');
  if (!enemyImgs.ok) return { ok: false, error: enemyImgs.error };
  clean.enemyImages = enemyImgs.map;

  return { ok: true, overrides: clean };
}

export async function importWorkshopJsonText(
  jsonText: string
): Promise<{ ok: true; importedCount: number } | { ok: false; error: string }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please check the file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Invalid file format: expected a Workshop JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.format !== WORKSHOP_EXPORT_FORMAT) {
    return {
      ok: false,
      error: `Unrecognized Workshop file format (expected "${WORKSHOP_EXPORT_FORMAT}").`,
    };
  }

  if (obj.version !== WORKSHOP_VERSION) {
    return {
      ok: false,
      error: `Outdated or unsupported Workshop file version (got ${String(
        obj.version
      )}, expected ${WORKSHOP_VERSION}).`,
    };
  }

  const validated = validateImportOverrides(obj.overrides);
  if (!validated.ok) {
    return validated;
  }

  await commitState(
    {
      ...state,
      overrides: validated.overrides,
    },
    true
  );

  return {
    ok: true,
    importedCount: getTotalOverrideCount(validated.overrides),
  };
}
