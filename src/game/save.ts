import { isArtifactId } from './artifacts';
import { ArtifactId, SavedRun } from './types';

const SAVED_RUN_KEY = 'shadowbox_district_saved_run';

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
    return {
      ...parsed,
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
