import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AreaTheme } from '../game/areas';
import { DioramaMood } from '../game/types';
import { DioramaEngine } from '../three/DioramaEngine';
import {
  DioramaSceneConfig,
  StageAnchorsSnapshot,
  StageEnemyState,
  StageHeroState,
  StageMode,
} from '../three/dioramaTypes';

interface StageContentState {
  mode: StageMode;
  hero: StageHeroState | null;
  enemies: StageEnemyState[];
  canTarget?: boolean;
  onSelectEnemy?: (uid: string) => void;
}

const DEFAULT_STAGE_CONTENT: StageContentState = {
  mode: 'IDLE',
  hero: null,
  enemies: [],
  canTarget: false,
};

interface DioramaStageContextValue {
  setStageContent: (content: StageContentState) => void;
  resetStageContent: () => void;
  subscribeAnchors: (cb: (snapshot: StageAnchorsSnapshot) => void) => () => void;
  webglUnavailable: boolean;
}

const DioramaStageContext = createContext<DioramaStageContextValue>({
  setStageContent: () => {},
  resetStageContent: () => {},
  subscribeAnchors: () => () => {},
  webglUnavailable: false,
});

export function useDioramaStage() {
  return useContext(DioramaStageContext);
}

interface ShadowboxDioramaProps {
  mood?: DioramaMood;
  shake?: boolean;
  dimBackdrop?: boolean;
  useBattleBg?: boolean;
  areaTheme?: AreaTheme;
  children: React.ReactNode;
}

const FALLBACK_SKY: Record<AreaTheme, Record<DioramaMood, string>> = {
  CITY_STREET: {
    DAY_ALLEY: 'linear-gradient(180deg, #4b6e87 0%, #869ea8 46%, #d9b57c 100%)',
    DUSK_ELITE: 'linear-gradient(180deg, #2b2740 0%, #7d4a58 50%, #cf8253 100%)',
    MIDNIGHT_BOSS: 'linear-gradient(180deg, #121728 0%, #242942 54%, #4f313e 100%)',
    WARM_SHOP: 'linear-gradient(180deg, #546a75 0%, #9b8868 50%, #dfba7a 100%)',
  },
  CANAL_DOCKS: {
    DAY_ALLEY: 'linear-gradient(180deg, #213752 0%, #52536b 45%, #c78b5e 100%)',
    DUSK_ELITE: 'linear-gradient(180deg, #1a243d 0%, #4b3957 46%, #b0674c 100%)',
    MIDNIGHT_BOSS: 'linear-gradient(180deg, #0d1324 0%, #1d2238 50%, #472b38 100%)',
    WARM_SHOP: 'linear-gradient(180deg, #27384e 0%, #5d4f60 46%, #d19963 100%)',
  },
  ROOFTOP_GARDENS: {
    DAY_ALLEY: 'linear-gradient(180deg, #3c7072 0%, #7ea388 45%, #e4be7e 100%)',
    DUSK_ELITE: 'linear-gradient(180deg, #29464f 0%, #616d62 46%, #c7885a 100%)',
    MIDNIGHT_BOSS: 'linear-gradient(180deg, #17242c 0%, #2c3e3c 50%, #5e443b 100%)',
    WARM_SHOP: 'linear-gradient(180deg, #43706e 0%, #86a183 46%, #e5be7e 100%)',
  },
};

const MOOD_OVERLAY: Record<DioramaMood, string> = {
  DAY_ALLEY: 'rgba(255, 226, 178, 0.03)',
  DUSK_ELITE: 'rgba(62, 26, 32, 0.1)',
  MIDNIGHT_BOSS: 'rgba(11, 16, 28, 0.18)',
  WARM_SHOP: 'rgba(255, 210, 140, 0.05)',
};

export const ShadowboxDiorama: React.FC<ShadowboxDioramaProps> = ({
  mood = 'DAY_ALLEY',
  shake = false,
  dimBackdrop = false,
  areaTheme = 'CITY_STREET',
  children,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<DioramaEngine | null>(null);
  const anchorListenersRef = useRef<Set<(snapshot: StageAnchorsSnapshot) => void>>(new Set());
  const [stageContent, setStageContentState] = useState<StageContentState>(DEFAULT_STAGE_CONTENT);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stageConfig: DioramaSceneConfig = useMemo(
    () => ({
      mode: stageContent.mode,
      hero: stageContent.hero,
      enemies: stageContent.enemies,
      canTarget: stageContent.canTarget,
      onSelectEnemy: stageContent.onSelectEnemy,
      areaTheme,
      mood,
    }),
    [areaTheme, mood, stageContent]
  );

  const initialConfigRef = useRef<DioramaSceneConfig>(stageConfig);
  initialConfigRef.current = stageConfig;

  const setStageContent = useCallback((content: StageContentState) => {
    setStageContentState(content);
  }, []);

  const resetStageContent = useCallback(() => {
    setStageContentState(DEFAULT_STAGE_CONTENT);
  }, []);

  const subscribeAnchors = useCallback((cb: (snapshot: StageAnchorsSnapshot) => void) => {
    anchorListenersRef.current.add(cb);
    return () => {
      anchorListenersRef.current.delete(cb);
    };
  }, []);

  // Mount Three.js DioramaEngine once inside the full-bleed miniature viewport
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    try {
      const engine = new DioramaEngine(host, initialConfigRef.current, {
        onAnchorsFrame: (snapshot) => {
          anchorListenersRef.current.forEach((cb) => cb(snapshot));
        },
        onContextLost: () => {
          setWebglUnavailable(true);
        },
      });
      engineRef.current = engine;
      setWebglUnavailable(false);

      return () => {
        engine.dispose();
        if (engineRef.current === engine) {
          engineRef.current = null;
        }
      };
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }
  }, []);

  useEffect(() => {
    engineRef.current?.syncConfig(stageConfig);
  }, [stageConfig]);

  const prevShakeRef = useRef(false);
  useEffect(() => {
    if (shake && !prevShakeRef.current) {
      engineRef.current?.triggerShake();
    }
    prevShakeRef.current = shake;
  }, [shake]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine || !stageRef.current) return;
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, a, input, select, [data-hud-interactive="true"]')) {
      stageRef.current.style.cursor = '';
      engine.handleStagePointerMove(e.clientX, e.clientY, 'touch');
      return;
    }
    const hoveredUid = engine.handleStagePointerMove(e.clientX, e.clientY, e.pointerType);
    stageRef.current.style.cursor = hoveredUid ? 'pointer' : '';
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.style.cursor = '';
    }
    engineRef.current?.handleStagePointerLeave();
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, a, input, select, [data-hud-interactive="true"]')) {
      return;
    }
    engine.handleStagePointerDown(e.clientX, e.clientY);
  }, []);

  const contextValue = useMemo<DioramaStageContextValue>(
    () => ({
      setStageContent,
      resetStageContent,
      subscribeAnchors,
      webglUnavailable,
    }),
    [resetStageContent, setStageContent, subscribeAnchors, webglUnavailable]
  );

  return (
    <DioramaStageContext.Provider value={contextValue}>
      <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#0b1017]">
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          className={`relative h-full w-full overflow-hidden ${
            shake ? 'animate-diorama-shake' : ''
          }`}
          style={{
            background: FALLBACK_SKY[areaTheme][mood],
          }}
        >
          {/* Three.js 3D Miniature Diorama Canvas */}
          <div
            ref={canvasHostRef}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          {/* Subtle miniature cinema edge vignette + optional readable backdrop scrim */}
          <div
            className="pointer-events-none absolute inset-0 transition-colors duration-300"
            style={{
              backgroundColor: dimBackdrop
                ? 'rgba(9, 14, 21, 0.62)'
                : MOOD_OVERLAY[mood],
              boxShadow: 'inset 0 0 90px rgba(6, 10, 16, 0.42)',
            }}
          />

          {/* Hairline tactical corner brackets framing the full-bleed miniature viewport */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 sm:inset-4 z-20"
          >
            <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-[#f4f7fa]/35" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-[#f4f7fa]/35" />
            <span className="absolute left-0 bottom-0 h-4 w-4 border-l-2 border-b-2 border-[#f4f7fa]/35" />
            <span className="absolute right-0 bottom-0 h-4 w-4 border-r-2 border-b-2 border-[#f4f7fa]/35" />
          </div>

          {/* Active game screen content */}
          <div className="relative z-10 h-full w-full">{children}</div>
        </div>
      </div>
    </DioramaStageContext.Provider>
  );
};
