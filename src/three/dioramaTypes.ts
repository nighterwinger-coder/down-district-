import { AreaTheme } from '../game/areas';
import {
  DioramaMood,
  EnemyInstance,
  HeroDefinition,
} from '../game/types';

export type StageMode = 'IDLE' | 'TITLE' | 'BATTLE';

export interface StageHeroState {
  hero: HeroDefinition;
  oneMoreActive?: boolean;
  lungeKey?: number;
  hitKey?: number;
  guardKey?: number;
  lastAnim?: 'idle' | 'lunge' | 'hit' | 'guard';
}

export interface StageEnemyState {
  enemy: EnemyInstance;
  selected: boolean;
}

export interface ProjectedCardAnchor {
  /** Center X in stage-container pixels */
  x: number;
  /** Top edge Y of the 3D card in stage-container pixels */
  topY: number;
  /** Center Y of the 3D card in stage-container pixels */
  centerY: number;
  /** Bottom edge Y of the 3D card in stage-container pixels */
  bottomY: number;
  /** Projected card width in pixels */
  widthPx: number;
  /** Projected card height in pixels */
  heightPx: number;
  visible: boolean;
}

export interface StageAnchorsSnapshot {
  stageWidth: number;
  stageHeight: number;
  hero: ProjectedCardAnchor | null;
  enemies: Record<string, ProjectedCardAnchor>;
}

export interface DioramaSceneConfig {
  mode: StageMode;
  areaTheme: AreaTheme;
  mood: DioramaMood;
  hero: StageHeroState | null;
  enemies: StageEnemyState[];
  canTarget?: boolean;
  onSelectEnemy?: (uid: string) => void;
}
