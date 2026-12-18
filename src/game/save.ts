import { isArtifactId } from './artifacts';
import { defaultBreakMaxForTier, ENEMY_TEMPLATES } from './data';
import { sanitizeStatusStacks } from './statuses';
import { ArtifactId, BattleSnapshot, EnemyInstance, RunDataSnapshot, SavedRun } from './types';

const SAVED_RUN_KEY = 'shadowbox_district_saved_run';

function sanitizeSavedEnemies(enemies: EnemyInstance[]): EnemyInstance[] {
  return enemies.map((enemy) => {
    const tpl = ENEMY_TEMPLATES[enemy.id];
    const breakMax =
      typeof enemy.breakMax === 'number' && enemy.breakMax > 0
        ? Math.floor(enemy.breakMax)
        : tpl?.breakMax ?? defaultBreakMaxForTier(enemy.tier);
    const rawBreak =
      typeof enemy.breakCount === 'number' && Number.isFinite(enemy.breakCount)
        ? Math.floor(enemy.breakCount)
        : 0;
    return {
      ...enemy,
      breakMax,
      breakCount: Math.max(0, Math.min(breakMax - 1, rawBreak)),
      frozen: Boolean(enemy.frozen),
      oneMoreTriggeredThisTurn: Boolean(enemy.oneMoreTriggeredThisTurn),
      deadeyeTriggeredThisTurn: Boolean(enemy.deadeyeTriggeredThisTurn),
      steady: Boolean(enemy.steady),
      statuses: sanitizeStatusStacks(enemy.statuses),
    };
  });
}

function sanitizeBattleSnapshot(
  snapshot: BattleSnapshot | undefined
): BattleSnapshot | undefined {
  if (!snapshot || !Array.isArray(snapshot.enemies)) return snapshot;
  return {
    ...snapshot,
    heroRetaliate:
      typeof snapshot.heroRetaliate === 'number' && Number.isFinite(snapshot.heroRetaliate)
        ? Math.max(0, Math.floor(snapshot.heroRetaliate))
        : 0,
    heroBurnRetaliate:
      typeof snapshot.heroBurnRetaliate === 'number' &&
      Number.isFinite(snapshot.heroBurnRetaliate)
        ? Math.max(0, Math.floor(snapshot.heroBurnRetaliate))
        : 0,
    enemies: sanitizeSavedEnemies(snapshot.enemies),
  };
}

function sanitizeRunSnapshot(raw: unknown): RunDataSnapshot | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const snap = raw as Partial<RunDataSnapshot>;
  if (
    !Array.isArray(snap.heroes) ||
    !snap.heroExtraSkills ||
    typeof snap.heroExtraSkills !== 'object' ||
    !Array.isArray(snap.generalExtraSkills) ||
    !snap.enemyTemplates ||
    typeof snap.enemyTemplates !== 'object' ||
    !Array.isArray(snap.artifacts)
  ) {
    return undefined;
  }
  return snap as RunDataSnapshot;
}

export function loadSavedRun(): SavedRun | null {
  try {
    const raw = window.localStorage.getItem(SAVED_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRun;
    if (!parsed || parsed.version !== 1 || !parsed.selectedHeroId || !Array.isArray(parsed.mapNodes)) {
      return null;
    }
    const areaNumber =
      typeof parsed.areaNumber === 'number' && parsed.areaNumber >= 1
        ? parsed.areaNumber
        : 1;
    const visitOrder =
      Array.isArray(parsed.visitOrder) && parsed.visitOrder.length > 0
        ? parsed.visitOrder.filter((n) => typeof n === 'number' && n >= 1)
        : areaNumber === 1
        ? [1]
        : [1, areaNumber];
    const areaChoices =
      Array.isArray(parsed.areaChoices) && parsed.areaChoices.length > 0
        ? parsed.areaChoices.filter((n) => typeof n === 'number' && n >= 1)
        : undefined;
    const eventSnapshot =
      parsed.eventSnapshot &&
      typeof parsed.eventSnapshot === 'object' &&
      typeof parsed.eventSnapshot.nodeId === 'string' &&
      typeof parsed.eventSnapshot.outcome === 'string'
        ? parsed.eventSnapshot
        : undefined;
    const parseBattleKind = (kind: unknown): SavedRun['activeBattleKind'] =>
      kind === 'NORMAL' ||
      kind === 'ELITE' ||
      kind === 'BOSS' ||
      kind === 'AMBUSH' ||
      kind === 'MINI_BOSS'
        ? kind
        : undefined;
    const activeBattleKind = parseBattleKind(parsed.activeBattleKind);
    const lastBattleKind = parseBattleKind(parsed.lastBattleKind);
    const artifacts: ArtifactId[] = Array.isArray(parsed.artifacts)
      ? Array.from(new Set(parsed.artifacts.filter(isArtifactId)))
      : [];
    const artifactDraftChoices: ArtifactId[] = Array.isArray(parsed.artifactDraftChoices)
      ? Array.from(new Set(parsed.artifactDraftChoices.filter(isArtifactId)))
      : [];
    const equippedSkillIds = Array.isArray(parsed.equippedSkillIds)
      ? parsed.equippedSkillIds.filter((s): s is string => typeof s === 'string' && s.length > 0)
      : undefined;
    const skillDraftIds = Array.isArray(parsed.skillDraftIds)
      ? parsed.skillDraftIds.filter((s): s is string => typeof s === 'string' && s.length > 0)
      : undefined;
    const shopSkillId =
      typeof parsed.shopSkillId === 'string' && parsed.shopSkillId.length > 0
        ? parsed.shopSkillId
        : undefined;
    const sanitizedMapNodes = parsed.mapNodes.map((node) => ({
      ...node,
      enemyIds: Array.isArray(node.enemyIds)
        ? node.enemyIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
        : undefined,
      enemyNames: Array.isArray(node.enemyNames)
        ? node.enemyNames.filter((nm): nm is string => typeof nm === 'string' && nm.length > 0)
        : undefined,
    }));
    const rngSeed =
      typeof parsed.rngSeed === 'number' && Number.isFinite(parsed.rngSeed)
        ? parsed.rngSeed >>> 0
        : undefined;
    const rngState =
      typeof parsed.rngState === 'number' && Number.isFinite(parsed.rngState)
        ? parsed.rngState >>> 0
        : undefined;
    return {
      ...parsed,
      mapNodes: sanitizedMapNodes,
      areaNumber,
      visitOrder,
      areaChoices,
      pendingChoice: Boolean(parsed.pendingChoice),
      eventSnapshot,
      activeBattleKind,
      lastBattleKind,
      artifacts,
      artifactDraftChoices,
      pendingArtifactDraft: Boolean(parsed.pendingArtifactDraft),
      equippedSkillIds,
      skillDraftIds,
      pendingSkillDraft: Boolean(parsed.pendingSkillDraft),
      shopSkillId,
      rngSeed,
      rngState,
      runSnapshot: sanitizeRunSnapshot(parsed.runSnapshot),
      battleSnapshot: sanitizeBattleSnapshot(parsed.battleSnapshot),
    };
  } catch {
    return null;
  }
}

export function persistSavedRun(run: SavedRun): void {
  try {
    window.localStorage.setItem(SAVED_RUN_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function clearSavedRun(): void {
  try {
    window.localStorage.removeItem(SAVED_RUN_KEY);
  } catch {
    // Ignore storage errors
  }
}
