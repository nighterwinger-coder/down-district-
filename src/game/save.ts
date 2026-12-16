import { SavedRun } from './types';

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
    return { ...parsed, areaNumber };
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
