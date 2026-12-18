import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import { AreaChoice } from './components/AreaChoice';
import { ArtifactDraft } from './components/ArtifactDraft';
import { BattleScreen } from './components/BattleScreen';
import { CharacterSelect } from './components/CharacterSelect';
import { CompendiumModal } from './components/CompendiumModal';
import { EndScreen } from './components/EndScreen';
import { EventScreen } from './components/EventScreen';
import { PauseMenu } from './components/PauseMenu';
import { RestShop } from './components/RestShop';
import { ShadowboxDiorama } from './components/ShadowboxDiorama';
import { SkillDraft } from './components/SkillDraft';
import { TitleScreen } from './components/TitleScreen';
import { VictoryDraft } from './components/VictoryDraft';
import { WebMap } from './components/WebMap';
import { WorkshopModal } from './components/WorkshopModal';
import {
  generateAreaMap,
  getArea,
  getTierForVisitStep,
  getUnvisitedBranchAreas,
  TOTAL_AREAS_PER_RUN,
} from './game/areas';
import {
  applyBattleStartArtifacts,
  getArtifactById,
  getDiscountedShopPrice,
  pickRandomArtifacts,
} from './game/artifacts';
import {
  CompendiumProgress,
  loadCompendium,
  persistCompendium,
  unlockCompendiumItems,
} from './game/compendium';
import {
  buildEncounter,
  buildEncounterFromIds,
  buildMiniBossEncounter,
  findAnySkillById,
  getSkillById,
  HEROES,
  pickRandomHeroSkills,
  pickRandomStickers,
  resolveEquippedSkills,
  STICKER_POOL,
  sumStickerEffects,
} from './game/data';
import {
  getDecisionEventById,
  pickRandomDecisionEvent,
  resolveEventChoice,
  rollEventOutcome,
} from './game/events';
import {
  createSeededRng,
  hashSeed,
  parseUrlSeed,
  stepSeededRng,
} from './game/rng';
import { clearSavedRun, loadSavedRun, persistSavedRun } from './game/save';
import { sfx } from './game/sound';
import {
  Ability,
  ArtifactId,
  BattleSnapshot,
  DioramaMood,
  EnemyInstance,
  EventSnapshot,
  HeroDefinition,
  MapNode,
  RunDataSnapshot,
  RunStats,
  SavedRun,
  ScreenState,
  ShopSnapshot,
  UpgradeSticker,
} from './game/types';
import {
  buildBaseRunSnapshot,
  buildEffectiveRunSnapshot,
} from './game/workshop';

const WINS_STORAGE_KEY = 'shadowbox_district_wins';

const INITIAL_STATS: RunStats = {
  enemiesDefeated: 0,
  knockdowns: 0,
  oneMores: 0,
  allOuts: 0,
  totalGoldEarned: 0,
  roomsCleared: 0,
};

function isPausableScreen(
  screen: ScreenState
): screen is SavedRun['screen'] {
  return (
    screen === 'MAP' ||
    screen === 'BATTLE' ||
    screen === 'VICTORY_DRAFT' ||
    screen === 'ARTIFACT_DRAFT' ||
    screen === 'SKILL_DRAFT' ||
    screen === 'REST_SHOP' ||
    screen === 'EVENT' ||
    screen === 'AREA_CHOICE'
  );
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('TITLE');
  const [isPaused, setIsPaused] = useState(false);
  const [showCompendium, setShowCompendium] = useState(false);
  const [showWorkshop, setShowWorkshop] = useState(false);
  const [activeRunSnapshot, setActiveRunSnapshot] = useState<RunDataSnapshot>(() =>
    buildBaseRunSnapshot()
  );
  const activeRunSnapshotRef = useRef<RunDataSnapshot>(activeRunSnapshot);
  const [compendium, setCompendium] = useState<CompendiumProgress>(() =>
    loadCompendium()
  );
  const [muted, setMuted] = useState(false);
  const [savedRun, setSavedRun] = useState<SavedRun | null>(() => loadSavedRun());
  const [bestWins, setBestWins] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(WINS_STORAGE_KEY);
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  // Run state
  const [selectedHeroId, setSelectedHeroId] = useState<HeroDefinition['id']>('mina');
  const [areaNumber, setAreaNumber] = useState<number>(1);
  const [visitOrder, setVisitOrder] = useState<number[]>([1]);
  const [pendingNextArea, setPendingNextArea] = useState<number | null>(null);
  const [pendingChoice, setPendingChoice] = useState<boolean>(false);
  const [areaChoices, setAreaChoices] = useState<number[]>([]);
  const [hp, setHp] = useState(HEROES[0].maxHp);
  const [maxHp, setMaxHp] = useState(HEROES[0].maxHp);
  const [gold, setGold] = useState(40);
  const [stickers, setStickers] = useState<UpgradeSticker[]>([]);
  const [artifacts, setArtifacts] = useState<ArtifactId[]>([]);
  const [equippedSkillIds, setEquippedSkillIds] = useState<string[]>(() =>
    HEROES[0].abilities.map((a) => a.id)
  );
  const initialUrlSeed = useMemo(() => parseUrlSeed() ?? undefined, []);
  const rngSeedRef = useRef<number | undefined>(initialUrlSeed);
  const rngStateRef = useRef<number | undefined>(initialUrlSeed);

  const [mapNodes, setMapNodes] = useState<MapNode[]>(() =>
    generateAreaMap(
      1,
      1,
      initialUrlSeed !== undefined
        ? createSeededRng(hashSeed(initialUrlSeed, 'map', 1, 1))
        : Math.random
    )
  );
  const [currentNodeId, setCurrentNodeId] = useState<string>('n-0-0');
  const [stats, setStats] = useState<RunStats>(INITIAL_STATS);

  // Room state
  const [battleKey, setBattleKey] = useState(1);
  const [shopKey, setShopKey] = useState(1);
  const [roomTitle, setRoomTitle] = useState('District Alley');
  const [stageLabel, setStageLabel] = useState('AREA 1-0');
  const [battleEnemies, setBattleEnemies] = useState<EnemyInstance[]>([]);
  const [initialBattleSnapshot, setInitialBattleSnapshot] = useState<
    BattleSnapshot | undefined
  >(undefined);
  const [initialShopSnapshot, setInitialShopSnapshot] = useState<
    ShopSnapshot | undefined
  >(undefined);
  const [eventSnapshot, setEventSnapshot] = useState<EventSnapshot | undefined>(
    undefined
  );
  const [activeBattleKind, setActiveBattleKind] =
    useState<SavedRun['activeBattleKind']>(undefined);
  const [lastBattleKind, setLastBattleKind] =
    useState<SavedRun['activeBattleKind']>(undefined);
  const [lastBattleGold, setLastBattleGold] = useState(0);
  const [lastBattleHeal, setLastBattleHeal] = useState(0);
  const [draftChoices, setDraftChoices] = useState<UpgradeSticker[]>([]);
  const [artifactDraftChoices, setArtifactDraftChoices] = useState<ArtifactId[]>([]);
  const [pendingArtifactDraft, setPendingArtifactDraft] = useState<boolean>(false);
  const [skillDraftIds, setSkillDraftIds] = useState<string[]>([]);
  const [pendingSkillDraft, setPendingSkillDraft] = useState<boolean>(false);
  const [shopStickers, setShopStickers] = useState<UpgradeSticker[]>([]);
  const [shopSkillId, setShopSkillId] = useState<string | null>(null);
  const [dioramaShake, setDioramaShake] = useState(false);

  // Live refs for exact snapshot saving when pausing or autosaving
  const battleSnapshotRef = useRef<BattleSnapshot | undefined>(undefined);
  const shopSnapshotRef = useRef<ShopSnapshot | undefined>(undefined);

  const getRunRng = useCallback((): (() => number) => {
    if (rngSeedRef.current === undefined) return Math.random;
    return () => {
      const current = rngStateRef.current ?? rngSeedRef.current ?? 0;
      const { value, nextState } = stepSeededRng(current);
      rngStateRef.current = nextState;
      return value;
    };
  }, []);

  const getMapRng = useCallback((areaNum: number, step: number): (() => number) => {
    if (rngSeedRef.current === undefined) return Math.random;
    return createSeededRng(hashSeed(rngSeedRef.current, 'map', areaNum, step));
  }, []);

  const getNodeRng = useCallback(
    (areaNum: number, step: number, nodeId: string): (() => number) => {
      if (rngSeedRef.current === undefined) return Math.random;
      return createSeededRng(
        hashSeed(rngSeedRef.current, 'node', areaNum, step, nodeId)
      );
    },
    []
  );
  const runStateRef = useRef({
    screen,
    selectedHeroId,
    areaNumber,
    visitOrder,
    pendingNextArea,
    pendingChoice,
    areaChoices,
    hp,
    maxHp,
    gold,
    stickers,
    artifacts,
    equippedSkillIds,
    mapNodes,
    currentNodeId,
    stats,
    roomTitle,
    stageLabel,
    draftChoices,
    artifactDraftChoices,
    pendingArtifactDraft,
    skillDraftIds,
    pendingSkillDraft,
    shopStickers,
    shopSkillId,
    lastBattleGold,
    lastBattleHeal,
    eventSnapshot,
    activeBattleKind,
    lastBattleKind,
  });

  useEffect(() => {
    runStateRef.current = {
      screen,
      selectedHeroId,
      areaNumber,
      visitOrder,
      pendingNextArea,
      pendingChoice,
      areaChoices,
      hp,
      maxHp,
      gold,
      stickers,
      artifacts,
      equippedSkillIds,
      mapNodes,
      currentNodeId,
      stats,
      roomTitle,
      stageLabel,
      draftChoices,
      artifactDraftChoices,
      pendingArtifactDraft,
      skillDraftIds,
      pendingSkillDraft,
      shopStickers,
      shopSkillId,
      lastBattleGold,
      lastBattleHeal,
      eventSnapshot,
      activeBattleKind,
      lastBattleKind,
    };
  }, [
    activeBattleKind,
    areaChoices,
    areaNumber,
    artifactDraftChoices,
    artifacts,
    currentNodeId,
    draftChoices,
    equippedSkillIds,
    eventSnapshot,
    gold,
    hp,
    lastBattleGold,
    lastBattleHeal,
    lastBattleKind,
    mapNodes,
    maxHp,
    pendingArtifactDraft,
    pendingChoice,
    pendingNextArea,
    pendingSkillDraft,
    roomTitle,
    screen,
    selectedHeroId,
    shopSkillId,
    shopStickers,
    skillDraftIds,
    stageLabel,
    stats,
    stickers,
    visitOrder,
  ]);

  const autosaveCurrentRun = useCallback(
    (overrideBattleSnap?: BattleSnapshot, overrideShopSnap?: ShopSnapshot) => {
      const s = runStateRef.current;
      if (!isPausableScreen(s.screen)) return;

      const activeBattleSnap =
        s.screen === 'BATTLE'
          ? overrideBattleSnap ?? battleSnapshotRef.current
          : undefined;
      const activeShopSnap =
        s.screen === 'REST_SHOP'
          ? overrideShopSnap ?? shopSnapshotRef.current
          : undefined;

      const runToSave: SavedRun = {
        version: 1,
        savedAt: new Date().toISOString(),
        screen: s.screen,
        selectedHeroId: s.selectedHeroId,
        areaNumber: s.areaNumber,
        visitOrder: s.visitOrder,
        pendingNextArea: s.pendingNextArea ?? undefined,
        pendingChoice: s.pendingChoice || undefined,
        areaChoices: s.areaChoices.length > 0 ? s.areaChoices : undefined,
        hp: activeBattleSnap?.heroHp ?? s.hp,
        maxHp: s.maxHp,
        gold: s.gold,
        stickers: s.stickers,
        artifacts: s.artifacts,
        equippedSkillIds: s.equippedSkillIds,
        mapNodes: s.mapNodes,
        currentNodeId: s.currentNodeId,
        stats: s.stats,
        roomTitle: s.roomTitle,
        stageLabel: s.stageLabel,
        draftChoices: s.draftChoices,
        artifactDraftChoices:
          s.artifactDraftChoices.length > 0 ? s.artifactDraftChoices : undefined,
        pendingArtifactDraft: s.pendingArtifactDraft || undefined,
        skillDraftIds: s.skillDraftIds.length > 0 ? s.skillDraftIds : undefined,
        pendingSkillDraft: s.pendingSkillDraft || undefined,
        shopStickers: s.shopStickers,
        shopSkillId: s.shopSkillId ?? undefined,
        lastBattleGold: s.lastBattleGold,
        lastBattleHeal: s.lastBattleHeal,
        battleSnapshot: activeBattleSnap,
        shopSnapshot: activeShopSnap,
        eventSnapshot: s.eventSnapshot,
        activeBattleKind: s.screen === 'BATTLE' ? s.activeBattleKind : undefined,
        lastBattleKind: s.lastBattleKind,
        rngSeed: rngSeedRef.current,
        rngState: rngStateRef.current,
        runSnapshot: activeRunSnapshotRef.current,
      };

      persistSavedRun(runToSave);
      setSavedRun(runToSave);
    },
    []
  );

  const handleBattleSnapshotChange = useCallback(
    (snap: BattleSnapshot) => {
      battleSnapshotRef.current = snap;
      if (runStateRef.current.screen === 'BATTLE') {
        autosaveCurrentRun(snap, undefined);
      }
    },
    [autosaveCurrentRun]
  );

  const handleShopSnapshotChange = useCallback(
    (snap: ShopSnapshot) => {
      shopSnapshotRef.current = snap;
      if (runStateRef.current.screen === 'REST_SHOP') {
        autosaveCurrentRun(undefined, snap);
      }
    },
    [autosaveCurrentRun]
  );

  // Autosave on every pausable screen change and non-battle state update
  useEffect(() => {
    if (!isPausableScreen(screen)) return;
    if (screen === 'BATTLE') {
      // Battle snapshots are only saved when BattleScreen reports a PLAYER-phase update.
      if (!battleSnapshotRef.current) return;
    }
    autosaveCurrentRun();
  }, [
    activeBattleKind,
    areaChoices,
    areaNumber,
    artifactDraftChoices,
    artifacts,
    autosaveCurrentRun,
    currentNodeId,
    draftChoices,
    equippedSkillIds,
    eventSnapshot,
    gold,
    hp,
    lastBattleGold,
    lastBattleHeal,
    lastBattleKind,
    mapNodes,
    maxHp,
    pendingArtifactDraft,
    pendingChoice,
    pendingNextArea,
    pendingSkillDraft,
    roomTitle,
    screen,
    selectedHeroId,
    shopSkillId,
    shopStickers,
    skillDraftIds,
    stageLabel,
    stats,
    stickers,
    visitOrder,
  ]);

  const currentArea = useMemo(() => getArea(areaNumber), [areaNumber]);
  const visitStep = Math.max(1, visitOrder.length);
  const currentTier = useMemo(() => getTierForVisitStep(visitStep), [visitStep]);

  const hero = useMemo(
    () =>
      activeRunSnapshot.heroes.find((h) => h.id === selectedHeroId) ??
      activeRunSnapshot.heroes[0],
    [activeRunSnapshot.heroes, selectedHeroId]
  );
  const equippedSkills = useMemo(
    () => resolveEquippedSkills(selectedHeroId, equippedSkillIds, activeRunSnapshot),
    [activeRunSnapshot, equippedSkillIds, selectedHeroId]
  );

  const currentNode = useMemo(
    () => mapNodes.find((n) => n.id === currentNodeId),
    [currentNodeId, mapNodes]
  );

  const triggerShake = useCallback(() => {
    setDioramaShake(false);
    window.requestAnimationFrame(() => {
      setDioramaShake(true);
      window.setTimeout(() => setDioramaShake(false), 340);
    });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sfx.muted = next;
      return next;
    });
  }, []);

  const recordCompendium = useCallback(
    (patch: {
      enemies?: string[];
      stickers?: string[];
      artifacts?: string[];
      heroes?: string[];
    }) => {
      setCompendium((prev) => {
        const next = unlockCompendiumItems(prev, patch);
        if (next !== prev) {
          persistCompendium(next);
        }
        return next;
      });
    },
    []
  );

  const startNewRun = useCallback(() => {
    const urlSeed = parseUrlSeed() ?? undefined;
    rngSeedRef.current = urlSeed;
    rngStateRef.current = urlSeed;

    const nextSnapshot = buildEffectiveRunSnapshot();
    activeRunSnapshotRef.current = nextSnapshot;
    setActiveRunSnapshot(nextSnapshot);

    const chosenHero =
      nextSnapshot.heroes.find((h) => h.id === selectedHeroId) ??
      nextSnapshot.heroes[0];
    const startArea = getArea(1);
    const freshMap = generateAreaMap(1, 1, getMapRng(1, 1));
    sfx.nodeSelect();
    recordCompendium({ heroes: [chosenHero.id] });

    const startSkillIds = chosenHero.abilities.map((a) => a.id);

    setIsPaused(false);
    setShowCompendium(false);
    setShowWorkshop(false);
    setAreaNumber(1);
    setVisitOrder([1]);
    setPendingNextArea(null);
    setPendingChoice(false);
    setAreaChoices([]);
    setHp(chosenHero.maxHp);
    setMaxHp(chosenHero.maxHp);
    setGold(45);
    setStickers([]);
    setArtifacts([]);
    setEquippedSkillIds(startSkillIds);
    setArtifactDraftChoices([]);
    setPendingArtifactDraft(false);
    setSkillDraftIds([]);
    setPendingSkillDraft(false);
    setShopSkillId(null);
    setMapNodes(freshMap);
    setCurrentNodeId('n-0-0');
    setStats(INITIAL_STATS);
    setRoomTitle(startArea.startLabel);
    setStageLabel('AREA 1-0');
    setInitialBattleSnapshot(undefined);
    setInitialShopSnapshot(undefined);
    setEventSnapshot(undefined);
    setActiveBattleKind(undefined);
    setLastBattleKind(undefined);
    battleSnapshotRef.current = undefined;
    shopSnapshotRef.current = undefined;
    setScreen('MAP');

    // Immediately overwrite any previously saved run
    const freshSave: SavedRun = {
      version: 1,
      savedAt: new Date().toISOString(),
      screen: 'MAP',
      selectedHeroId: chosenHero.id,
      areaNumber: 1,
      visitOrder: [1],
      hp: chosenHero.maxHp,
      maxHp: chosenHero.maxHp,
      gold: 45,
      stickers: [],
      artifacts: [],
      equippedSkillIds: startSkillIds,
      mapNodes: freshMap,
      currentNodeId: 'n-0-0',
      stats: INITIAL_STATS,
      roomTitle: startArea.startLabel,
      stageLabel: 'AREA 1-0',
      draftChoices: [],
      shopStickers: [],
      lastBattleGold: 0,
      lastBattleHeal: 0,
      rngSeed: rngSeedRef.current,
      rngState: rngStateRef.current,
      runSnapshot: nextSnapshot,
    };
    persistSavedRun(freshSave);
    setSavedRun(freshSave);
  }, [getMapRng, recordCompendium, selectedHeroId]);

  const handleContinueRun = useCallback(() => {
    if (!savedRun) return;
    sfx.nodeSelect();
    const restoredSnapshot = savedRun.runSnapshot ?? buildBaseRunSnapshot();
    activeRunSnapshotRef.current = restoredSnapshot;
    setActiveRunSnapshot(restoredSnapshot);

    recordCompendium({
      heroes: [savedRun.selectedHeroId],
      stickers: savedRun.stickers.map((s) => s.id),
      artifacts: savedRun.artifacts ?? [],
      enemies:
        savedRun.screen === 'BATTLE' && savedRun.battleSnapshot
          ? savedRun.battleSnapshot.enemies.map((e) => e.id)
          : undefined,
    });
    const restoredArea =
      typeof savedRun.areaNumber === 'number' && savedRun.areaNumber >= 1
        ? savedRun.areaNumber
        : 1;
    const restoredOrder =
      Array.isArray(savedRun.visitOrder) && savedRun.visitOrder.length > 0
        ? savedRun.visitOrder
        : restoredArea === 1
        ? [1]
        : [1, restoredArea];
    const restoredChoices =
      Array.isArray(savedRun.areaChoices) && savedRun.areaChoices.length > 0
        ? savedRun.areaChoices
        : savedRun.screen === 'AREA_CHOICE'
        ? getUnvisitedBranchAreas(restoredOrder)
        : [];
    const restoredEquippedSkills = resolveEquippedSkills(
      savedRun.selectedHeroId,
      savedRun.equippedSkillIds,
      restoredSnapshot
    ).map((a) => a.id);

    setIsPaused(false);
    setShowCompendium(false);
    setShowWorkshop(false);
    setSelectedHeroId(savedRun.selectedHeroId);
    setAreaNumber(restoredArea);
    setVisitOrder(restoredOrder);
    setPendingNextArea(
      typeof savedRun.pendingNextArea === 'number'
        ? savedRun.pendingNextArea
        : null
    );
    setPendingChoice(Boolean(savedRun.pendingChoice));
    setAreaChoices(restoredChoices);
    setHp(savedRun.battleSnapshot?.heroHp ?? savedRun.hp);
    setMaxHp(savedRun.maxHp);
    setGold(savedRun.gold);
    setStickers(savedRun.stickers);
    setArtifacts(savedRun.artifacts ?? []);
    setEquippedSkillIds(restoredEquippedSkills);
    setMapNodes(savedRun.mapNodes);
    setCurrentNodeId(savedRun.currentNodeId);
    setStats(savedRun.stats);
    setRoomTitle(savedRun.roomTitle);
    setStageLabel(savedRun.stageLabel);
    setDraftChoices(savedRun.draftChoices);
    setArtifactDraftChoices(savedRun.artifactDraftChoices ?? []);
    setPendingArtifactDraft(Boolean(savedRun.pendingArtifactDraft));
    setSkillDraftIds(savedRun.skillDraftIds ?? []);
    setPendingSkillDraft(Boolean(savedRun.pendingSkillDraft));
    setShopStickers(savedRun.shopStickers);
    setShopSkillId(savedRun.shopSkillId ?? null);
    setLastBattleGold(savedRun.lastBattleGold);
    setLastBattleHeal(savedRun.lastBattleHeal);
    setEventSnapshot(savedRun.eventSnapshot);
    setActiveBattleKind(savedRun.activeBattleKind);
    setLastBattleKind(savedRun.lastBattleKind);
    rngSeedRef.current = savedRun.rngSeed;
    rngStateRef.current = savedRun.rngState ?? savedRun.rngSeed;

    if (savedRun.screen === 'BATTLE' && savedRun.battleSnapshot) {
      setBattleEnemies(savedRun.battleSnapshot.enemies);
      setInitialBattleSnapshot(savedRun.battleSnapshot);
      battleSnapshotRef.current = savedRun.battleSnapshot;
      setBattleKey((k) => k + 1);
    } else {
      setInitialBattleSnapshot(undefined);
      battleSnapshotRef.current = undefined;
    }

    if (savedRun.screen === 'REST_SHOP' && savedRun.shopSnapshot) {
      setInitialShopSnapshot(savedRun.shopSnapshot);
      shopSnapshotRef.current = savedRun.shopSnapshot;
      setShopKey((k) => k + 1);
    } else {
      setInitialShopSnapshot(undefined);
      shopSnapshotRef.current = undefined;
    }

    setScreen(savedRun.screen);
  }, [recordCompendium, savedRun]);

  const handleSaveAndQuit = useCallback(() => {
    if (!isPausableScreen(screen)) return;
    sfx.cardClick();
    autosaveCurrentRun();
    setIsPaused(false);
    setScreen('TITLE');
  }, [autosaveCurrentRun, screen]);

  const handleQuitWithoutSaving = useCallback(() => {
    sfx.cardClick();
    setIsPaused(false);
    setScreen('TITLE');
  }, []);

  const handleEnterNode = useCallback(
    (nodeId: string) => {
      const target = mapNodes.find((n) => n.id === nodeId);
      if (!target) return;
      sfx.nodeSelect();

      const nodeRng = getNodeRng(areaNumber, visitStep, nodeId);
      let updatedNodes = mapNodes.map((n) =>
        n.id === nodeId ? { ...n, visited: true } : n
      );
      const nextStageLabel = `AREA ${visitStep}-${target.col}`;
      setMapNodes(updatedNodes);
      setCurrentNodeId(nodeId);
      setStageLabel(nextStageLabel);
      setInitialBattleSnapshot(undefined);
      setInitialShopSnapshot(undefined);
      setEventSnapshot(undefined);
      setActiveBattleKind(undefined);
      battleSnapshotRef.current = undefined;
      shopSnapshotRef.current = undefined;

      const buildAndPersistImmediate = (
        overrides: Partial<SavedRun> & { screen: SavedRun['screen'] }
      ) => {
        const immediateSave: SavedRun = {
          version: 1,
          savedAt: new Date().toISOString(),
          selectedHeroId,
          areaNumber,
          visitOrder,
          pendingNextArea: pendingNextArea ?? undefined,
          pendingChoice: pendingChoice || undefined,
          areaChoices: areaChoices.length > 0 ? areaChoices : undefined,
          hp,
          maxHp,
          gold,
          stickers,
          artifacts,
          equippedSkillIds,
          mapNodes: updatedNodes,
          currentNodeId: nodeId,
          stats,
          roomTitle: target.label,
          stageLabel: nextStageLabel,
          draftChoices,
          artifactDraftChoices:
            artifactDraftChoices.length > 0 ? artifactDraftChoices : undefined,
          pendingArtifactDraft: pendingArtifactDraft || undefined,
          skillDraftIds: skillDraftIds.length > 0 ? skillDraftIds : undefined,
          pendingSkillDraft: pendingSkillDraft || undefined,
          shopStickers,
          shopSkillId: shopSkillId ?? undefined,
          lastBattleGold,
          lastBattleHeal,
          lastBattleKind,
          rngSeed: rngSeedRef.current,
          rngState: rngStateRef.current,
          runSnapshot: activeRunSnapshotRef.current,
          ...overrides,
        };
        persistSavedRun(immediateSave);
        setSavedRun(immediateSave);
      };

      const recordRolledEnemiesOnNode = (enemies: EnemyInstance[]) => {
        const enemyIds = enemies.map((e) => e.id);
        const enemyNames = enemies.map((e) => e.name);
        updatedNodes = updatedNodes.map((n) =>
          n.id === nodeId ? { ...n, enemyIds, enemyNames } : n
        );
        setMapNodes(updatedNodes);
      };

      const makeInitialBattleSnap = (enemies: EnemyInstance[]): BattleSnapshot => {
        const mods = sumStickerEffects(stickers);
        const standing = enemies.find((e) => !e.defeated && !e.downed);
        return {
          enemies,
          heroHp: hp,
          heroBlock: mods.startBlock,
          energy: hero.maxEnergy + mods.startEnergy,
          turn: 1,
          oneMoreActive: false,
          freeActionsLeft: 0,
          oneMoresThisTurn: 0,
          allOutUsedThisTurn: false,
          guardUsedThisTurn: false,
          firstOneMoreUsedThisBattle: false,
          knockdownHealsUsedThisBattle: 0,
          firstAttackUsedThisBattle: false,
          actionsThisTurn: 0,
          heroRetaliate: 0,
          heroBurnRetaliate: 0,
          selectedEnemyUid: standing?.uid ?? enemies[0]?.uid ?? '',
        };
      };

      if (target.type === 'SHOP') {
        const nextShopStickers = pickRandomStickers(
          stickers.map((s) => s.id),
          3,
          nodeRng
        );
        const offeredSkill =
          pickRandomHeroSkills(selectedHeroId, equippedSkillIds, 1, {
            rng: nodeRng,
            snapshot: activeRunSnapshot,
          })[0]?.id ?? null;
        const freshShopSnap: ShopSnapshot = {
          rested: false,
          boughtIds: [],
          tonicBought: false,
          skillBought: false,
        };
        setRoomTitle(target.label);
        setShopStickers(nextShopStickers);
        setShopSkillId(offeredSkill);
        shopSnapshotRef.current = freshShopSnap;
        setShopKey((k) => k + 1);
        setScreen('REST_SHOP');
        buildAndPersistImmediate({
          screen: 'REST_SHOP',
          shopStickers: nextShopStickers,
          shopSkillId: offeredSkill ?? undefined,
          shopSnapshot: freshShopSnap,
        });
        return;
      }

      if (target.type === 'EVENT') {
        const outcome = rollEventOutcome(nodeRng);

        if (outcome === 'DECISION') {
          const ev = pickRandomDecisionEvent(nodeRng);
          const needsSkill = ev.choices.some((c) => c.reward?.gainSkill);
          const offeredSkillId = needsSkill
            ? pickRandomHeroSkills(selectedHeroId, equippedSkillIds, 1, {
                rng: nodeRng,
                snapshot: activeRunSnapshot,
              })[0]?.id
            : undefined;
          const snap: EventSnapshot = {
            nodeId,
            outcome: 'DECISION',
            eventId: ev.id,
            offeredSkillId,
            resolved: false,
          };
          setRoomTitle(ev.title);
          setEventSnapshot(snap);
          setScreen('EVENT');
          buildAndPersistImmediate({
            screen: 'EVENT',
            roomTitle: ev.title,
            eventSnapshot: snap,
          });
          return;
        }

        if (outcome === 'MERCHANT') {
          const nextShopStickers = pickRandomStickers(
            stickers.map((s) => s.id),
            3,
            nodeRng
          );
          const offeredSkill =
            pickRandomHeroSkills(selectedHeroId, equippedSkillIds, 1, {
              rng: nodeRng,
              snapshot: activeRunSnapshot,
            })[0]?.id ?? null;
          const freshShopSnap: ShopSnapshot = {
            rested: false,
            boughtIds: [],
            tonicBought: false,
            skillBought: false,
          };
          const snap: EventSnapshot = {
            nodeId,
            outcome: 'MERCHANT',
            resolved: false,
          };
          setRoomTitle('Wandering Merchant');
          setShopStickers(nextShopStickers);
          setShopSkillId(offeredSkill);
          setEventSnapshot(snap);
          shopSnapshotRef.current = freshShopSnap;
          setShopKey((k) => k + 1);
          setScreen('REST_SHOP');
          buildAndPersistImmediate({
            screen: 'REST_SHOP',
            roomTitle: 'Wandering Merchant',
            shopStickers: nextShopStickers,
            shopSkillId: offeredSkill ?? undefined,
            shopSnapshot: freshShopSnap,
            eventSnapshot: snap,
          });
          return;
        }

        if (outcome === 'MINI_BOSS') {
          const encounter =
            target.enemyIds && target.enemyIds.length > 0
              ? buildEncounterFromIds(
                  'ELITE',
                  target.enemyIds,
                  target.col,
                  areaNumber,
                  visitStep,
                  false,
                  nodeRng,
                  activeRunSnapshot.enemyTemplates
                )
              : buildMiniBossEncounter(
                  areaNumber,
                  visitStep,
                  nodeRng,
                  activeRunSnapshot.enemyTemplates
                );
          const preparedEnemies = applyBattleStartArtifacts(
            encounter.enemies,
            artifacts,
            false
          );
          recordRolledEnemiesOnNode(preparedEnemies);
          recordCompendium({ enemies: preparedEnemies.map((e) => e.id) });
          const title = `Mini Boss: ${encounter.title}`;
          const snap: EventSnapshot = {
            nodeId,
            outcome: 'MINI_BOSS',
            resolved: false,
          };
          const initialSnap = makeInitialBattleSnap(preparedEnemies);
          setRoomTitle(title);
          setEventSnapshot(snap);
          setActiveBattleKind('MINI_BOSS');
          setBattleEnemies(preparedEnemies);
          battleSnapshotRef.current = initialSnap;
          setBattleKey((k) => k + 1);
          setScreen('BATTLE');
          buildAndPersistImmediate({
            screen: 'BATTLE',
            roomTitle: title,
            mapNodes: updatedNodes,
            battleSnapshot: initialSnap,
            eventSnapshot: snap,
            activeBattleKind: 'MINI_BOSS',
          });
          return;
        }

        // AMBUSH fight
        const isFourEnemyAmbush =
          visitStep >= 2 && areaNumber !== 1 && nodeRng() < 0.3;
        const encounter =
          target.enemyIds && target.enemyIds.length > 0
            ? buildEncounterFromIds(
                'BATTLE',
                target.enemyIds,
                target.col,
                areaNumber,
                visitStep,
                target.enemyIds.length >= 4,
                nodeRng,
                activeRunSnapshot.enemyTemplates
              )
            : buildEncounter(
                'BATTLE',
                target.col,
                areaNumber,
                visitStep,
                isFourEnemyAmbush,
                nodeRng,
                activeRunSnapshot.enemyTemplates
              );
        const preparedEnemies = applyBattleStartArtifacts(
          encounter.enemies,
          artifacts,
          false
        );
        recordRolledEnemiesOnNode(preparedEnemies);
        recordCompendium({ enemies: preparedEnemies.map((e) => e.id) });
        const title = `Ambush: ${encounter.title}`;
        const snap: EventSnapshot = {
          nodeId,
          outcome: 'AMBUSH',
          resolved: false,
        };
        const initialSnap = makeInitialBattleSnap(preparedEnemies);
        setRoomTitle(title);
        setEventSnapshot(snap);
        setActiveBattleKind('AMBUSH');
        setBattleEnemies(preparedEnemies);
        battleSnapshotRef.current = initialSnap;
        setBattleKey((k) => k + 1);
        setScreen('BATTLE');
        buildAndPersistImmediate({
          screen: 'BATTLE',
          roomTitle: title,
          mapNodes: updatedNodes,
          battleSnapshot: initialSnap,
          eventSnapshot: snap,
          activeBattleKind: 'AMBUSH',
        });
        return;
      }

      if (target.type === 'BATTLE' || target.type === 'ELITE' || target.type === 'BOSS') {
        const battleKind =
          target.type === 'BOSS'
            ? 'BOSS'
            : target.type === 'ELITE'
            ? 'ELITE'
            : 'NORMAL';
        const encounter =
          target.enemyIds && target.enemyIds.length > 0
            ? buildEncounterFromIds(
                target.type,
                target.enemyIds,
                target.col,
                areaNumber,
                visitStep,
                target.type === 'BATTLE' && Boolean(target.fourEnemyFight),
                nodeRng,
                activeRunSnapshot.enemyTemplates
              )
            : buildEncounter(
                target.type,
                target.col,
                areaNumber,
                visitStep,
                target.type === 'BATTLE' && Boolean(target.fourEnemyFight),
                nodeRng,
                activeRunSnapshot.enemyTemplates
              );
        const preparedEnemies = applyBattleStartArtifacts(
          encounter.enemies,
          artifacts,
          battleKind === 'BOSS'
        );
        recordRolledEnemiesOnNode(preparedEnemies);
        recordCompendium({ enemies: preparedEnemies.map((e) => e.id) });
        const initialSnap = makeInitialBattleSnap(preparedEnemies);
        setRoomTitle(target.label);
        setActiveBattleKind(battleKind);
        setBattleEnemies(preparedEnemies);
        battleSnapshotRef.current = initialSnap;
        setBattleKey((k) => k + 1);
        setScreen('BATTLE');
        buildAndPersistImmediate({
          screen: 'BATTLE',
          mapNodes: updatedNodes,
          battleSnapshot: initialSnap,
          activeBattleKind: battleKind,
        });
      }
    },
    [
      activeRunSnapshot,
      areaChoices,
      areaNumber,
      artifactDraftChoices,
      artifacts,
      draftChoices,
      equippedSkillIds,
      getNodeRng,
      gold,
      hero.maxEnergy,
      hp,
      lastBattleGold,
      lastBattleHeal,
      lastBattleKind,
      mapNodes,
      maxHp,
      pendingArtifactDraft,
      pendingChoice,
      pendingNextArea,
      pendingSkillDraft,
      recordCompendium,
      selectedHeroId,
      shopSkillId,
      shopStickers,
      skillDraftIds,
      stats,
      stickers,
      visitOrder,
      visitStep,
    ]
  );

  const markCurrentNodeCleared = useCallback(() => {
    setMapNodes((prev) =>
      prev.map((n) => (n.id === currentNodeId ? { ...n, cleared: true } : n))
    );
  }, [currentNodeId]);

  const handleStatEvent = useCallback(
    (event: 'enemy' | 'knockdown' | 'onemore' | 'allout') => {
      setStats((prev) => ({
        ...prev,
        enemiesDefeated: prev.enemiesDefeated + (event === 'enemy' ? 1 : 0),
        knockdowns: prev.knockdowns + (event === 'knockdown' ? 1 : 0),
        oneMores: prev.oneMores + (event === 'onemore' ? 1 : 0),
        allOuts: prev.allOuts + (event === 'allout' ? 1 : 0),
      }));
    },
    []
  );

  const handleBattleVictory = useCallback(
    (remainingHp: number, enemyGold: number) => {
      markCurrentNodeCleared();
      battleSnapshotRef.current = undefined;
      setInitialBattleSnapshot(undefined);
      const mods = sumStickerEffects(stickers);
      const isBoss =
        activeBattleKind === 'BOSS' || currentNode?.type === 'BOSS';
      const isMiniBoss = activeBattleKind === 'MINI_BOSS';
      const isElite =
        activeBattleKind === 'ELITE' || currentNode?.type === 'ELITE';

      const bonusGold = isBoss
        ? currentTier.bonusGold.boss
        : isMiniBoss
        ? currentTier.bonusGold.elite + Math.round(currentTier.bonusGold.elite * 0.5)
        : isElite
        ? currentTier.bonusGold.elite
        : currentTier.bonusGold.normal;
      const totalGold = enemyGold + bonusGold;
      const remainingBranches = isBoss ? getUnvisitedBranchAreas(visitOrder) : [];
      const hasMoreAreas = isBoss && remainingBranches.length > 0;
      const healAmt = hasMoreAreas
        ? Math.min(maxHp - remainingHp, Math.round(maxHp * 0.5))
        : Math.min(maxHp - remainingHp, 10 + mods.postBattleHeal);

      setHp(Math.min(maxHp, remainingHp + Math.max(0, healAmt)));
      setGold((g) => g + totalGold);
      setStats((prev) => ({
        ...prev,
        totalGoldEarned: prev.totalGoldEarned + totalGold,
        roomsCleared: prev.roomsCleared + 1,
      }));
      setEventSnapshot(undefined);
      setLastBattleKind(activeBattleKind);
      setActiveBattleKind(undefined);

      if (isBoss && !hasMoreAreas) {
        clearSavedRun();
        setSavedRun(null);
        setIsPaused(false);
        setBestWins((prev) => {
          const next = prev + 1;
          try {
            window.localStorage.setItem(WINS_STORAGE_KEY, String(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
        setScreen('RUN_VICTORY');
        return;
      }

      if (isBoss && remainingBranches.length > 1) {
        setPendingChoice(true);
        setAreaChoices(remainingBranches);
        setPendingNextArea(null);
      } else if (isBoss && remainingBranches.length === 1) {
        setPendingChoice(false);
        setAreaChoices([]);
        setPendingNextArea(remainingBranches[0]);
      } else {
        setPendingChoice(false);
        setAreaChoices([]);
        setPendingNextArea(null);
      }

      const runRng = getRunRng();
      if (!isBoss && (isElite || isMiniBoss)) {
        const offeredArtifacts = pickRandomArtifacts(
          artifacts,
          3,
          runRng,
          activeRunSnapshot.artifacts
        );
        if (offeredArtifacts.length > 0) {
          setPendingArtifactDraft(true);
          setArtifactDraftChoices(offeredArtifacts.map((a) => a.id));
        } else {
          setPendingArtifactDraft(false);
          setArtifactDraftChoices([]);
        }
      } else {
        setPendingArtifactDraft(false);
        setArtifactDraftChoices([]);
      }

      if (isBoss && hasMoreAreas) {
        const offeredSkills = pickRandomHeroSkills(selectedHeroId, equippedSkillIds, 3, {
          ensureNewElement: visitStep === 1,
          rng: runRng,
          snapshot: activeRunSnapshot,
        });
        if (offeredSkills.length > 0) {
          setPendingSkillDraft(true);
          setSkillDraftIds(offeredSkills.map((s) => s.id));
        } else {
          setPendingSkillDraft(false);
          setSkillDraftIds([]);
        }
      } else {
        setPendingSkillDraft(false);
        setSkillDraftIds([]);
      }

      setLastBattleGold(totalGold);
      setLastBattleHeal(Math.max(0, healAmt));
      setDraftChoices(
        pickRandomStickers(
          stickers.map((s) => s.id),
          3,
          runRng
        )
      );
      setScreen('VICTORY_DRAFT');
    },
    [
      activeBattleKind,
      activeRunSnapshot,
      artifacts,
      currentNode?.type,
      currentTier.bonusGold,
      equippedSkillIds,
      getRunRng,
      markCurrentNodeCleared,
      maxHp,
      selectedHeroId,
      stickers,
      visitOrder,
      visitStep,
    ]
  );

  const handleBattleDefeat = useCallback(() => {
    clearSavedRun();
    setSavedRun(null);
    setIsPaused(false);
    setScreen('GAME_OVER');
  }, []);

  const applySticker = useCallback(
    (sticker: UpgradeSticker) => {
      recordCompendium({ stickers: [sticker.id] });
      setStickers((prev) => [...prev, sticker]);
      if (sticker.effect.maxHp) {
        setMaxHp((m) => m + sticker.effect.maxHp!);
        setHp((h) => h + sticker.effect.maxHp!);
      }
    },
    [recordCompendium]
  );

  const replaceEquippedSkill = useCallback(
    (replaceIndex: number, newSkill: Ability) => {
      setEquippedSkillIds((prev) => {
        const current = resolveEquippedSkills(
          selectedHeroId,
          prev,
          activeRunSnapshot
        ).map((s) => s.id);
        const safeIdx = Math.max(0, Math.min(2, replaceIndex));
        current[safeIdx] = newSkill.id;
        return current;
      });
    },
    [activeRunSnapshot, selectedHeroId]
  );

  const enterArea = useCallback(
    (targetAreaNumber: number) => {
      const nextArea = getArea(targetAreaNumber);
      const nextOrder = visitOrder.includes(nextArea.number)
        ? visitOrder
        : [...visitOrder, nextArea.number];
      setAreaNumber(nextArea.number);
      setVisitOrder(nextOrder);
      setMapNodes(
        generateAreaMap(
          nextArea.number,
          nextOrder.length,
          getMapRng(nextArea.number, nextOrder.length)
        )
      );
      setCurrentNodeId('n-0-0');
      setRoomTitle(nextArea.startLabel);
      setStageLabel(`AREA ${nextOrder.length}-0`);
      setPendingNextArea(null);
      setPendingChoice(false);
      setAreaChoices([]);
      setEventSnapshot(undefined);
      setActiveBattleKind(undefined);
      setLastBattleKind(undefined);
      setPendingArtifactDraft(false);
      setArtifactDraftChoices([]);
      setPendingSkillDraft(false);
      setSkillDraftIds([]);
      setShopSkillId(null);
      setScreen('MAP');
    },
    [getMapRng, visitOrder]
  );

  const advanceToNextAfterRewards = useCallback(() => {
    if (pendingChoice) {
      setPendingChoice(false);
      setScreen('AREA_CHOICE');
      return;
    }
    if (pendingNextArea !== null) {
      enterArea(pendingNextArea);
      return;
    }
    setScreen('MAP');
  }, [enterArea, pendingChoice, pendingNextArea]);

  const advanceAfterArtifactDraft = useCallback(() => {
    if (pendingSkillDraft && skillDraftIds.length > 0) {
      setPendingSkillDraft(false);
      setScreen('SKILL_DRAFT');
      return;
    }
    advanceToNextAfterRewards();
  }, [advanceToNextAfterRewards, pendingSkillDraft, skillDraftIds.length]);

  const advanceAfterDraft = useCallback(() => {
    if (pendingArtifactDraft && artifactDraftChoices.length > 0) {
      setPendingArtifactDraft(false);
      setScreen('ARTIFACT_DRAFT');
      return;
    }
    advanceAfterArtifactDraft();
  }, [advanceAfterArtifactDraft, artifactDraftChoices.length, pendingArtifactDraft]);

  const handleChooseArea = useCallback(
    (chosenAreaNumber: number) => {
      if (visitOrder.includes(chosenAreaNumber)) return;
      if (areaChoices.length > 0 && !areaChoices.includes(chosenAreaNumber)) return;
      sfx.nodeSelect();
      enterArea(chosenAreaNumber);
    },
    [areaChoices, enterArea, visitOrder]
  );

  const handlePickDraftSticker = useCallback(
    (sticker: UpgradeSticker) => {
      sfx.coin();
      applySticker(sticker);
      advanceAfterDraft();
    },
    [advanceAfterDraft, applySticker]
  );

  const handleSkipDraft = useCallback(() => {
    sfx.coin();
    setGold((g) => g + 25);
    setStats((prev) => ({ ...prev, totalGoldEarned: prev.totalGoldEarned + 25 }));
    advanceAfterDraft();
  }, [advanceAfterDraft]);

  const handlePickArtifact = useCallback(
    (artifactId: ArtifactId) => {
      sfx.coin();
      recordCompendium({ artifacts: [artifactId] });
      setArtifacts((prev) =>
        prev.includes(artifactId) ? prev : [...prev, artifactId]
      );
      setArtifactDraftChoices([]);
      setPendingArtifactDraft(false);
      advanceAfterArtifactDraft();
    },
    [advanceAfterArtifactDraft, recordCompendium]
  );

  const handleSkipArtifactDraft = useCallback(() => {
    sfx.nodeSelect();
    setArtifactDraftChoices([]);
    setPendingArtifactDraft(false);
    advanceAfterArtifactDraft();
  }, [advanceAfterArtifactDraft]);

  const handleLearnBossSkill = useCallback(
    (newSkill: Ability, replaceIndex: number) => {
      sfx.coin();
      replaceEquippedSkill(replaceIndex, newSkill);
      setSkillDraftIds([]);
      setPendingSkillDraft(false);
      advanceToNextAfterRewards();
    },
    [advanceToNextAfterRewards, replaceEquippedSkill]
  );

  const handleSkipSkillDraft = useCallback(() => {
    sfx.nodeSelect();
    setSkillDraftIds([]);
    setPendingSkillDraft(false);
    advanceToNextAfterRewards();
  }, [advanceToNextAfterRewards]);

  const handleRestHeal = useCallback(() => {
    sfx.guard();
    const heal = Math.round(maxHp * 0.35);
    setHp((h) => Math.min(maxHp, h + heal));
  }, [maxHp]);

  const handleBuySticker = useCallback(
    (sticker: UpgradeSticker) => {
      const price = getDiscountedShopPrice(sticker.cost, artifacts);
      if (gold < price) return;
      sfx.coin();
      setGold((g) => g - price);
      applySticker(sticker);
    },
    [applySticker, artifacts, gold]
  );

  const handleBuyShopSkill = useCallback(
    (skill: Ability, replaceIndex: number, price: number) => {
      if (gold < price) return;
      sfx.coin();
      setGold((g) => g - price);
      replaceEquippedSkill(replaceIndex, skill);
    },
    [gold, replaceEquippedSkill]
  );

  const handleBuyTonic = useCallback(() => {
    const tonicPrice = getDiscountedShopPrice(40, artifacts);
    if (gold < tonicPrice) return;
    sfx.guard();
    setGold((g) => g - tonicPrice);
    setHp((h) => Math.min(maxHp, h + Math.round(maxHp * 0.5)));
  }, [artifacts, gold, maxHp]);

  const handleLeaveShop = useCallback(() => {
    sfx.nodeSelect();
    shopSnapshotRef.current = undefined;
    setInitialShopSnapshot(undefined);
    setShopSkillId(null);
    setEventSnapshot(undefined);
    markCurrentNodeCleared();
    setStats((prev) => ({ ...prev, roomsCleared: prev.roomsCleared + 1 }));
    setScreen('MAP');
  }, [markCurrentNodeCleared]);

  const handleEventChoice = useCallback(
    (choiceId: string) => {
      if (!eventSnapshot || eventSnapshot.resolved) return;
      const evDef = getDecisionEventById(eventSnapshot.eventId);
      if (!evDef) return;
      const choice = evDef.choices.find((c) => c.id === choiceId);
      if (!choice) return;

      sfx.cardClick();
      const result = resolveEventChoice(
        choice,
        { hp, maxHp, gold, stickers },
        STICKER_POOL,
        getRunRng()
      );

      let nextStickers = stickers;
      if (result.lostSticker) {
        nextStickers = nextStickers.filter((s) => s.id !== result.lostSticker!.id);
      }
      if (result.gainedSticker) {
        recordCompendium({ stickers: [result.gainedSticker.id] });
        nextStickers = [...nextStickers, result.gainedSticker];
        sfx.coin();
      } else if (result.gold > gold) {
        sfx.coin();
      } else if (result.hp > hp) {
        sfx.guard();
      } else if (result.hp < hp) {
        sfx.heroHit();
      }

      const goldGained = Math.max(0, result.gold - gold);
      const nextStats: RunStats = {
        ...stats,
        totalGoldEarned: stats.totalGoldEarned + goldGained,
        roomsCleared: stats.roomsCleared + 1,
      };
      const updatedNodes = mapNodes.map((n) =>
        n.id === currentNodeId ? { ...n, cleared: true } : n
      );
      const resolvedSnap: EventSnapshot = {
        ...eventSnapshot,
        resolved: true,
        chosenChoiceId: choice.id,
        resultText: choice.resultText,
        resultSummary: result.summaryParts.join(' · '),
      };

      setHp(result.hp);
      setMaxHp(result.maxHp);
      setGold(result.gold);
      setStickers(nextStickers);
      setStats(nextStats);
      setMapNodes(updatedNodes);
      setEventSnapshot(resolvedSnap);

      // Persist immediately so refreshing cannot undo cost or repeat reward
      const resolvedSave: SavedRun = {
        version: 1,
        savedAt: new Date().toISOString(),
        screen: 'EVENT',
        selectedHeroId,
        areaNumber,
        visitOrder,
        pendingNextArea: pendingNextArea ?? undefined,
        pendingChoice: pendingChoice || undefined,
        areaChoices: areaChoices.length > 0 ? areaChoices : undefined,
        hp: result.hp,
        maxHp: result.maxHp,
        gold: result.gold,
        stickers: nextStickers,
        artifacts,
        equippedSkillIds,
        mapNodes: updatedNodes,
        currentNodeId,
        stats: nextStats,
        roomTitle,
        stageLabel,
        draftChoices,
        artifactDraftChoices:
          artifactDraftChoices.length > 0 ? artifactDraftChoices : undefined,
        pendingArtifactDraft: pendingArtifactDraft || undefined,
        skillDraftIds: skillDraftIds.length > 0 ? skillDraftIds : undefined,
        pendingSkillDraft: pendingSkillDraft || undefined,
        shopStickers,
        shopSkillId: shopSkillId ?? undefined,
        lastBattleGold,
        lastBattleHeal,
        lastBattleKind,
        eventSnapshot: resolvedSnap,
        rngSeed: rngSeedRef.current,
        rngState: rngStateRef.current,
        runSnapshot: activeRunSnapshotRef.current,
      };
      persistSavedRun(resolvedSave);
      setSavedRun(resolvedSave);
    },
    [
      areaChoices,
      areaNumber,
      artifactDraftChoices,
      artifacts,
      currentNodeId,
      draftChoices,
      equippedSkillIds,
      eventSnapshot,
      gold,
      hp,
      lastBattleGold,
      lastBattleHeal,
      lastBattleKind,
      mapNodes,
      maxHp,
      pendingArtifactDraft,
      pendingChoice,
      pendingNextArea,
      pendingSkillDraft,
      recordCompendium,
      roomTitle,
      selectedHeroId,
      shopSkillId,
      shopStickers,
      skillDraftIds,
      stageLabel,
      stats,
      stickers,
      visitOrder,
    ]
  );

  const handleConfirmEventSkillChoice = useCallback(
    (choiceId: string, newSkill: Ability, replaceIndex: number) => {
      if (!eventSnapshot || eventSnapshot.resolved) return;
      const evDef = getDecisionEventById(eventSnapshot.eventId);
      if (!evDef) return;
      const choice = evDef.choices.find((c) => c.id === choiceId);
      if (!choice) return;

      const result = resolveEventChoice(
        choice,
        { hp, maxHp, gold, stickers },
        STICKER_POOL
      );
      const nextEquippedIds = resolveEquippedSkills(
        selectedHeroId,
        equippedSkillIds,
        activeRunSnapshot
      ).map((s) => s.id);
      const safeIdx = Math.max(0, Math.min(2, replaceIndex));
      nextEquippedIds[safeIdx] = newSkill.id;
      const summary = [...result.summaryParts, `Learned ${newSkill.name}`].join(' · ');

      sfx.coin();

      const nextStats: RunStats = {
        ...stats,
        roomsCleared: stats.roomsCleared + 1,
      };
      const updatedNodes = mapNodes.map((n) =>
        n.id === currentNodeId ? { ...n, cleared: true } : n
      );
      const resolvedSnap: EventSnapshot = {
        ...eventSnapshot,
        resolved: true,
        chosenChoiceId: choice.id,
        resultText: choice.resultText,
        resultSummary: summary,
      };

      setHp(result.hp);
      setMaxHp(result.maxHp);
      setGold(result.gold);
      setEquippedSkillIds(nextEquippedIds);
      setStats(nextStats);
      setMapNodes(updatedNodes);
      setEventSnapshot(resolvedSnap);

      const resolvedSave: SavedRun = {
        version: 1,
        savedAt: new Date().toISOString(),
        screen: 'EVENT',
        selectedHeroId,
        areaNumber,
        visitOrder,
        pendingNextArea: pendingNextArea ?? undefined,
        pendingChoice: pendingChoice || undefined,
        areaChoices: areaChoices.length > 0 ? areaChoices : undefined,
        hp: result.hp,
        maxHp: result.maxHp,
        gold: result.gold,
        stickers,
        artifacts,
        equippedSkillIds: nextEquippedIds,
        mapNodes: updatedNodes,
        currentNodeId,
        stats: nextStats,
        roomTitle,
        stageLabel,
        draftChoices,
        artifactDraftChoices:
          artifactDraftChoices.length > 0 ? artifactDraftChoices : undefined,
        pendingArtifactDraft: pendingArtifactDraft || undefined,
        skillDraftIds: skillDraftIds.length > 0 ? skillDraftIds : undefined,
        pendingSkillDraft: pendingSkillDraft || undefined,
        shopStickers,
        shopSkillId: shopSkillId ?? undefined,
        lastBattleGold,
        lastBattleHeal,
        lastBattleKind,
        eventSnapshot: resolvedSnap,
        rngSeed: rngSeedRef.current,
        rngState: rngStateRef.current,
        runSnapshot: activeRunSnapshotRef.current,
      };
      persistSavedRun(resolvedSave);
      setSavedRun(resolvedSave);
    },
    [
      activeRunSnapshot,
      areaChoices,
      areaNumber,
      artifactDraftChoices,
      artifacts,
      currentNodeId,
      draftChoices,
      equippedSkillIds,
      eventSnapshot,
      gold,
      hp,
      lastBattleGold,
      lastBattleHeal,
      lastBattleKind,
      mapNodes,
      maxHp,
      pendingArtifactDraft,
      pendingChoice,
      pendingNextArea,
      pendingSkillDraft,
      roomTitle,
      selectedHeroId,
      shopSkillId,
      shopStickers,
      skillDraftIds,
      stageLabel,
      stats,
      stickers,
      visitOrder,
    ]
  );

  const handleContinueAfterEvent = useCallback(() => {
    sfx.nodeSelect();
    setEventSnapshot(undefined);
    setScreen('MAP');
  }, []);

  // Global keyboard shortcuts: Enter/Space on Title, Escape toggles Pause or closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showWorkshop) {
        if (e.key === 'Escape') {
          e.preventDefault();
          sfx.cardClick();
          setShowWorkshop(false);
        }
        return;
      }

      if (showCompendium) {
        if (e.key === 'Escape') {
          e.preventDefault();
          sfx.cardClick();
          setShowCompendium(false);
        }
        return;
      }

      if (screen === 'TITLE' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if (savedRun) {
          handleContinueRun();
        } else {
          sfx.cardClick();
          setScreen('CHARACTER_SELECT');
        }
        return;
      }

      if (e.key === 'Escape' && isPausableScreen(screen)) {
        e.preventDefault();
        sfx.cardClick();
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleContinueRun, savedRun, screen, showCompendium, showWorkshop]);

  // Determine atmospheric shadowbox mood
  const mood: DioramaMood = useMemo(() => {
    if (screen === 'REST_SHOP' || screen === 'EVENT') return 'WARM_SHOP';
    if (screen === 'BATTLE') {
      if (activeBattleKind === 'BOSS' || currentNode?.type === 'BOSS') {
        return 'MIDNIGHT_BOSS';
      }
      if (
        activeBattleKind === 'ELITE' ||
        activeBattleKind === 'MINI_BOSS' ||
        currentNode?.type === 'ELITE'
      ) {
        return 'DUSK_ELITE';
      }
    }
    return 'DAY_ALLEY';
  }, [activeBattleKind, currentNode?.type, screen]);

  const dimBackdrop =
    screen === 'CHARACTER_SELECT' ||
    screen === 'MAP' ||
    screen === 'AREA_CHOICE' ||
    screen === 'VICTORY_DRAFT' ||
    screen === 'ARTIFACT_DRAFT' ||
    screen === 'SKILL_DRAFT' ||
    screen === 'REST_SHOP' ||
    screen === 'EVENT' ||
    screen === 'RUN_VICTORY' ||
    screen === 'GAME_OVER';

  const showPauseButton = isPausableScreen(screen);

  const activeTheme =
    screen === 'TITLE' ||
    screen === 'CHARACTER_SELECT' ||
    screen === 'AREA_CHOICE'
      ? 'CITY_STREET'
      : currentArea.theme;
  const upcomingArea =
    pendingNextArea !== null ? getArea(pendingNextArea) : null;
  const offeredAreaDefs = useMemo(
    () =>
      (areaChoices.length > 0
        ? areaChoices
        : getUnvisitedBranchAreas(visitOrder)
      ).map((num) => getArea(num)),
    [areaChoices, visitOrder]
  );

  return (
    <ShadowboxDiorama
      mood={mood}
      shake={dioramaShake}
      dimBackdrop={dimBackdrop}
      useBattleBg={screen === 'BATTLE'}
      areaTheme={activeTheme}
    >
      {/* Top-right Pause & Mute utility buttons */}
      <div className="absolute right-2 top-2 sm:right-3 sm:top-2.5 z-50 flex items-center gap-1.5 sm:gap-2">
        {showPauseButton && (
          <button
            type="button"
            onClick={() => {
              sfx.cardClick();
              setIsPaused((prev) => !prev);
            }}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
            className="tac-panel-dark flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#38bdf8]/35 text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <Pause className="h-4 w-4 fill-current" />
          </button>
        )}

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="tac-panel-dark flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#38bdf8]/35 text-[#f4f7fa] hover:border-[#f4b942] hover:text-[#f4b942] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {screen === 'TITLE' && (
        <TitleScreen
          bestWins={bestWins}
          savedRun={savedRun}
          disableWorkshopShortcuts={showWorkshop || showCompendium}
          onContinueRun={handleContinueRun}
          onOpenCompendium={() => {
            sfx.cardClick();
            setShowCompendium(true);
          }}
          onOpenWorkshop={() => {
            sfx.cardClick();
            setShowWorkshop(true);
          }}
          onStart={() => {
            sfx.cardClick();
            setScreen('CHARACTER_SELECT');
          }}
        />
      )}

      {screen === 'CHARACTER_SELECT' && (
        <CharacterSelect
          selectedHeroId={selectedHeroId}
          onSelectHero={(id) => {
            sfx.cardClick();
            setSelectedHeroId(id);
          }}
          onConfirm={startNewRun}
          onBack={() => {
            sfx.cardClick();
            setScreen('TITLE');
          }}
        />
      )}

      {screen === 'MAP' && (
        <WebMap
          areaNumber={currentArea.number}
          areaName={currentArea.name}
          areaTheme={currentArea.theme}
          visitStep={visitStep}
          totalAreas={TOTAL_AREAS_PER_RUN}
          mapHint={currentArea.mapHint}
          hero={hero}
          hp={hp}
          maxHp={maxHp}
          gold={gold}
          nodes={mapNodes}
          currentNodeId={currentNodeId}
          stickers={stickers}
          artifacts={artifacts}
          artifactsList={activeRunSnapshot.artifacts}
          enemyTemplates={activeRunSnapshot.enemyTemplates}
          onEnterNode={handleEnterNode}
        />
      )}

      {screen === 'AREA_CHOICE' && (
        <AreaChoice
          areaOptions={offeredAreaDefs}
          visitStep={visitStep + 1}
          onSelectArea={handleChooseArea}
        />
      )}

      {screen === 'BATTLE' && (
        <BattleScreen
          key={battleKey}
          hero={hero}
          equippedSkills={equippedSkills}
          hp={hp}
          maxHp={maxHp}
          gold={gold}
          areaName={currentArea.name}
          roomTitle={roomTitle}
          stageLabel={stageLabel}
          initialEnemies={battleEnemies}
          initialSnapshot={initialBattleSnapshot}
          isPaused={isPaused}
          stickers={stickers}
          artifacts={artifacts}
          artifactsList={activeRunSnapshot.artifacts}
          mapNodes={mapNodes}
          currentNodeId={currentNodeId}
          onSnapshotChange={handleBattleSnapshotChange}
          onShakeDiorama={triggerShake}
          onUpdateHp={setHp}
          onStatEvent={handleStatEvent}
          onVictory={handleBattleVictory}
          onDefeat={handleBattleDefeat}
        />
      )}

      {screen === 'VICTORY_DRAFT' && (
        <VictoryDraft
          heading={
            pendingChoice
              ? `Area ${visitStep} Cleared!`
              : upcomingArea
              ? `Area ${visitStep} of ${TOTAL_AREAS_PER_RUN} Cleared!`
              : lastBattleKind === 'MINI_BOSS'
              ? 'Mini Boss Defeated!'
              : 'Room Cleared!'
          }
          subheading={
            pendingArtifactDraft && artifactDraftChoices.length > 0
              ? 'Pick 1 passive sticker first, then choose a rule-changing artifact'
              : pendingSkillDraft && skillDraftIds.length > 0
              ? 'Pick 1 passive sticker first, then choose a new hero skill'
              : pendingChoice
              ? 'Pick 1 sticker, then choose between Canal Docks and Rooftop Gardens'
              : upcomingArea
              ? `Pick 1 sticker before entering the final area: ${upcomingArea.name}`
              : lastBattleKind === 'MINI_BOSS'
              ? 'Bonus gold claimed! Choose 1 passive upgrade sticker'
              : 'Choose 1 passive upgrade sticker to paste onto your deck'
          }
          goldEarned={lastBattleGold}
          healAmount={lastBattleHeal}
          choices={draftChoices}
          onPickSticker={handlePickDraftSticker}
          onSkip={handleSkipDraft}
        />
      )}

      {screen === 'ARTIFACT_DRAFT' && (
        <ArtifactDraft
          heading={
            lastBattleKind === 'MINI_BOSS'
              ? 'Mini Boss Relic!'
              : 'Elite Relic Vault!'
          }
          subheading={
            pendingChoice
              ? 'Pick 1 artifact before choosing your next area'
              : upcomingArea
              ? `Pick 1 artifact before entering ${upcomingArea.name}`
              : 'Choose 1 rule-changing artifact to carry for the rest of your run'
          }
          choices={artifactDraftChoices.map((id) =>
            getArtifactById(id, activeRunSnapshot.artifacts)
          )}
          onPickArtifact={handlePickArtifact}
          onSkip={handleSkipArtifactDraft}
        />
      )}

      {screen === 'SKILL_DRAFT' && (() => {
        const offeredSkills = skillDraftIds
          .map(
            (id) =>
              getSkillById(selectedHeroId, id, activeRunSnapshot) ??
              findAnySkillById(id, activeRunSnapshot)
          )
          .filter((s): s is Ability => Boolean(s));
        return (
          <SkillDraft
            hero={hero}
            equippedSkills={equippedSkills}
            choices={offeredSkills}
            onLearnSkill={handleLearnBossSkill}
            onSkip={handleSkipSkillDraft}
          />
        );
      })()}

      {screen === 'EVENT' && eventSnapshot && (() => {
        const activeEventDef = getDecisionEventById(eventSnapshot.eventId);
        if (!activeEventDef) return null;
        const offeredEventSkill = eventSnapshot.offeredSkillId
          ? getSkillById(selectedHeroId, eventSnapshot.offeredSkillId, activeRunSnapshot) ??
            findAnySkillById(eventSnapshot.offeredSkillId, activeRunSnapshot) ??
            null
          : null;
        return (
          <EventScreen
            eventDef={activeEventDef}
            snapshot={eventSnapshot}
            hp={hp}
            maxHp={maxHp}
            gold={gold}
            stickerCount={stickers.length}
            offeredSkill={offeredEventSkill}
            equippedSkills={equippedSkills}
            onChoose={handleEventChoice}
            onConfirmSkillChoice={handleConfirmEventSkillChoice}
            onContinue={handleContinueAfterEvent}
          />
        );
      })()}

      {screen === 'REST_SHOP' && (
        <RestShop
          key={shopKey}
          roomTitle={roomTitle}
          hp={hp}
          maxHp={maxHp}
          gold={gold}
          shopStickers={shopStickers}
          shopSkill={
            shopSkillId
              ? getSkillById(selectedHeroId, shopSkillId, activeRunSnapshot) ??
                findAnySkillById(shopSkillId, activeRunSnapshot) ??
                null
              : null
          }
          equippedSkills={equippedSkills}
          artifacts={artifacts}
          initialSnapshot={initialShopSnapshot}
          onSnapshotChange={handleShopSnapshotChange}
          onRestHeal={handleRestHeal}
          onBuySticker={handleBuySticker}
          onBuySkill={handleBuyShopSkill}
          onBuyTonic={handleBuyTonic}
          onLeave={handleLeaveShop}
        />
      )}

      {(screen === 'RUN_VICTORY' || screen === 'GAME_OVER') && (
        <EndScreen
          victory={screen === 'RUN_VICTORY'}
          areaNumber={currentArea.number}
          areaName={currentArea.name}
          bossName={currentArea.bossName}
          visitOrder={visitOrder}
          hero={hero}
          stats={stats}
          stickerCount={stickers.length}
          onPlayAgain={() => {
            sfx.cardClick();
            setScreen('CHARACTER_SELECT');
          }}
        />
      )}

      {isPaused && isPausableScreen(screen) && (
        <PauseMenu
          hero={hero}
          stageLabel={stageLabel}
          roomTitle={`${currentArea.name} · ${roomTitle}`}
          hp={screen === 'BATTLE' ? battleSnapshotRef.current?.heroHp ?? hp : hp}
          maxHp={maxHp}
          gold={gold}
          stickerCount={stickers.length}
          onResume={() => {
            sfx.cardClick();
            setIsPaused(false);
          }}
          onOpenCompendium={() => {
            sfx.cardClick();
            setShowCompendium(true);
          }}
          onSaveAndQuit={handleSaveAndQuit}
          onQuitWithoutSaving={handleQuitWithoutSaving}
        />
      )}

      {showCompendium && (
        <CompendiumModal
          progress={compendium}
          onClose={() => {
            sfx.cardClick();
            setShowCompendium(false);
          }}
        />
      )}

      {showWorkshop && (
        <WorkshopModal
          onClose={() => {
            sfx.cardClick();
            setShowWorkshop(false);
          }}
        />
      )}
    </ShadowboxDiorama>
  );
}
