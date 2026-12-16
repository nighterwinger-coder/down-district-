import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import { BattleScreen } from './components/BattleScreen';
import { CharacterSelect } from './components/CharacterSelect';
import { EndScreen } from './components/EndScreen';
import { PauseMenu } from './components/PauseMenu';
import { RestShop } from './components/RestShop';
import { ShadowboxDiorama } from './components/ShadowboxDiorama';
import { TitleScreen } from './components/TitleScreen';
import { VictoryDraft } from './components/VictoryDraft';
import { WebMap } from './components/WebMap';
import { generateAreaMap, getArea, getNextArea } from './game/areas';
import {
  buildEncounter,
  HEROES,
  pickRandomStickers,
  sumStickerEffects,
} from './game/data';
import { clearSavedRun, loadSavedRun, persistSavedRun } from './game/save';
import { sfx } from './game/sound';
import {
  BattleSnapshot,
  DioramaMood,
  EnemyInstance,
  HeroDefinition,
  MapNode,
  RunStats,
  SavedRun,
  ScreenState,
  ShopSnapshot,
  UpgradeSticker,
} from './game/types';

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
    screen === 'REST_SHOP'
  );
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('TITLE');
  const [isPaused, setIsPaused] = useState(false);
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
  const [pendingNextArea, setPendingNextArea] = useState<number | null>(null);
  const [hp, setHp] = useState(HEROES[0].maxHp);
  const [maxHp, setMaxHp] = useState(HEROES[0].maxHp);
  const [gold, setGold] = useState(40);
  const [stickers, setStickers] = useState<UpgradeSticker[]>([]);
  const [mapNodes, setMapNodes] = useState<MapNode[]>(() => generateAreaMap(1));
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
  const [lastBattleGold, setLastBattleGold] = useState(0);
  const [lastBattleHeal, setLastBattleHeal] = useState(0);
  const [draftChoices, setDraftChoices] = useState<UpgradeSticker[]>([]);
  const [shopStickers, setShopStickers] = useState<UpgradeSticker[]>([]);
  const [dioramaShake, setDioramaShake] = useState(false);

  // Live refs for exact snapshot saving when pausing or autosaving
  const battleSnapshotRef = useRef<BattleSnapshot | undefined>(undefined);
  const shopSnapshotRef = useRef<ShopSnapshot | undefined>(undefined);
  const runStateRef = useRef({
    screen,
    selectedHeroId,
    areaNumber,
    pendingNextArea,
    hp,
    maxHp,
    gold,
    stickers,
    mapNodes,
    currentNodeId,
    stats,
    roomTitle,
    stageLabel,
    draftChoices,
    shopStickers,
    lastBattleGold,
    lastBattleHeal,
  });

  useEffect(() => {
    runStateRef.current = {
      screen,
      selectedHeroId,
      areaNumber,
      pendingNextArea,
      hp,
      maxHp,
      gold,
      stickers,
      mapNodes,
      currentNodeId,
      stats,
      roomTitle,
      stageLabel,
      draftChoices,
      shopStickers,
      lastBattleGold,
      lastBattleHeal,
    };
  }, [
    areaNumber,
    currentNodeId,
    draftChoices,
    gold,
    hp,
    lastBattleGold,
    lastBattleHeal,
    mapNodes,
    maxHp,
    pendingNextArea,
    roomTitle,
    screen,
    selectedHeroId,
    shopStickers,
    stageLabel,
    stats,
    stickers,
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
        pendingNextArea: s.pendingNextArea ?? undefined,
        hp: activeBattleSnap?.heroHp ?? s.hp,
        maxHp: s.maxHp,
        gold: s.gold,
        stickers: s.stickers,
        mapNodes: s.mapNodes,
        currentNodeId: s.currentNodeId,
        stats: s.stats,
        roomTitle: s.roomTitle,
        stageLabel: s.stageLabel,
        draftChoices: s.draftChoices,
        shopStickers: s.shopStickers,
        lastBattleGold: s.lastBattleGold,
        lastBattleHeal: s.lastBattleHeal,
        battleSnapshot: activeBattleSnap,
        shopSnapshot: activeShopSnap,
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
    areaNumber,
    autosaveCurrentRun,
    currentNodeId,
    draftChoices,
    gold,
    hp,
    lastBattleGold,
    lastBattleHeal,
    mapNodes,
    maxHp,
    pendingNextArea,
    roomTitle,
    screen,
    selectedHeroId,
    shopStickers,
    stageLabel,
    stats,
    stickers,
  ]);

  const currentArea = useMemo(() => getArea(areaNumber), [areaNumber]);

  const hero = useMemo(
    () => HEROES.find((h) => h.id === selectedHeroId) ?? HEROES[0],
    [selectedHeroId]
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

  const startNewRun = useCallback(() => {
    const chosenHero = HEROES.find((h) => h.id === selectedHeroId) ?? HEROES[0];
    const startArea = getArea(1);
    const freshMap = generateAreaMap(1);
    sfx.nodeSelect();

    setIsPaused(false);
    setAreaNumber(1);
    setPendingNextArea(null);
    setHp(chosenHero.maxHp);
    setMaxHp(chosenHero.maxHp);
    setGold(45);
    setStickers([]);
    setMapNodes(freshMap);
    setCurrentNodeId('n-0-0');
    setStats(INITIAL_STATS);
    setRoomTitle(startArea.startLabel);
    setStageLabel('AREA 1-0');
    setInitialBattleSnapshot(undefined);
    setInitialShopSnapshot(undefined);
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
      hp: chosenHero.maxHp,
      maxHp: chosenHero.maxHp,
      gold: 45,
      stickers: [],
      mapNodes: freshMap,
      currentNodeId: 'n-0-0',
      stats: INITIAL_STATS,
      roomTitle: startArea.startLabel,
      stageLabel: 'AREA 1-0',
      draftChoices: [],
      shopStickers: [],
      lastBattleGold: 0,
      lastBattleHeal: 0,
    };
    persistSavedRun(freshSave);
    setSavedRun(freshSave);
  }, [selectedHeroId]);

  const handleContinueRun = useCallback(() => {
    if (!savedRun) return;
    sfx.nodeSelect();
    setIsPaused(false);
    setSelectedHeroId(savedRun.selectedHeroId);
    setAreaNumber(
      typeof savedRun.areaNumber === 'number' && savedRun.areaNumber >= 1
        ? savedRun.areaNumber
        : 1
    );
    setPendingNextArea(
      typeof savedRun.pendingNextArea === 'number'
        ? savedRun.pendingNextArea
        : null
    );
    setHp(savedRun.battleSnapshot?.heroHp ?? savedRun.hp);
    setMaxHp(savedRun.maxHp);
    setGold(savedRun.gold);
    setStickers(savedRun.stickers);
    setMapNodes(savedRun.mapNodes);
    setCurrentNodeId(savedRun.currentNodeId);
    setStats(savedRun.stats);
    setRoomTitle(savedRun.roomTitle);
    setStageLabel(savedRun.stageLabel);
    setDraftChoices(savedRun.draftChoices);
    setShopStickers(savedRun.shopStickers);
    setLastBattleGold(savedRun.lastBattleGold);
    setLastBattleHeal(savedRun.lastBattleHeal);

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
  }, [savedRun]);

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

      setMapNodes((prev) =>
        prev.map((n) => (n.id === nodeId ? { ...n, visited: true } : n))
      );
      setCurrentNodeId(nodeId);
      setStageLabel(`AREA ${areaNumber}-${target.col}`);
      setInitialBattleSnapshot(undefined);
      setInitialShopSnapshot(undefined);
      battleSnapshotRef.current = undefined;
      shopSnapshotRef.current = undefined;

      if (target.type === 'SHOP') {
        setRoomTitle(target.label);
        setShopStickers(
          pickRandomStickers(
            stickers.map((s) => s.id),
            3
          )
        );
        setShopKey((k) => k + 1);
        setScreen('REST_SHOP');
        return;
      }

      if (target.type === 'BATTLE' || target.type === 'ELITE' || target.type === 'BOSS') {
        const encounter = buildEncounter(target.type, target.col, areaNumber);
        setRoomTitle(target.label);
        setBattleEnemies(encounter.enemies);
        setBattleKey((k) => k + 1);
        setScreen('BATTLE');
      }
    },
    [areaNumber, mapNodes, stickers]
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
      const isBoss = currentNode?.type === 'BOSS';
      const isElite = currentNode?.type === 'ELITE';

      const bonusGold = isBoss
        ? currentArea.bonusGold.boss
        : isElite
        ? currentArea.bonusGold.elite
        : currentArea.bonusGold.normal;
      const totalGold = enemyGold + bonusGold;
      const nextArea = isBoss ? getNextArea(areaNumber) : null;
      const healAmt = isBoss && nextArea
        ? Math.min(maxHp - remainingHp, Math.round(maxHp * 0.5))
        : Math.min(maxHp - remainingHp, 10 + mods.postBattleHeal);

      setHp(Math.min(maxHp, remainingHp + Math.max(0, healAmt)));
      setGold((g) => g + totalGold);
      setStats((prev) => ({
        ...prev,
        totalGoldEarned: prev.totalGoldEarned + totalGold,
        roomsCleared: prev.roomsCleared + 1,
      }));

      if (isBoss && !nextArea) {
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

      setPendingNextArea(nextArea ? nextArea.number : null);
      setLastBattleGold(totalGold);
      setLastBattleHeal(Math.max(0, healAmt));
      setDraftChoices(
        pickRandomStickers(
          stickers.map((s) => s.id),
          3
        )
      );
      setScreen('VICTORY_DRAFT');
    },
    [areaNumber, currentArea.bonusGold, currentNode?.type, markCurrentNodeCleared, maxHp, stickers]
  );

  const handleBattleDefeat = useCallback(() => {
    clearSavedRun();
    setSavedRun(null);
    setIsPaused(false);
    setScreen('GAME_OVER');
  }, []);

  const applySticker = useCallback((sticker: UpgradeSticker) => {
    setStickers((prev) => [...prev, sticker]);
    if (sticker.effect.maxHp) {
      setMaxHp((m) => m + sticker.effect.maxHp!);
      setHp((h) => h + sticker.effect.maxHp!);
    }
  }, []);

  const advanceAfterDraft = useCallback(() => {
    if (pendingNextArea !== null) {
      const nextArea = getArea(pendingNextArea);
      setAreaNumber(nextArea.number);
      setMapNodes(generateAreaMap(nextArea.number));
      setCurrentNodeId('n-0-0');
      setRoomTitle(nextArea.startLabel);
      setStageLabel(`AREA ${nextArea.number}-0`);
      setPendingNextArea(null);
    }
    setScreen('MAP');
  }, [pendingNextArea]);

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

  const handleRestHeal = useCallback(() => {
    sfx.guard();
    const heal = Math.round(maxHp * 0.35);
    setHp((h) => Math.min(maxHp, h + heal));
  }, [maxHp]);

  const handleBuySticker = useCallback(
    (sticker: UpgradeSticker) => {
      if (gold < sticker.cost) return;
      sfx.coin();
      setGold((g) => g - sticker.cost);
      applySticker(sticker);
    },
    [applySticker, gold]
  );

  const handleBuyTonic = useCallback(() => {
    if (gold < 40) return;
    sfx.guard();
    setGold((g) => g - 40);
    setHp((h) => Math.min(maxHp, h + Math.round(maxHp * 0.5)));
  }, [gold, maxHp]);

  const handleLeaveShop = useCallback(() => {
    sfx.nodeSelect();
    shopSnapshotRef.current = undefined;
    setInitialShopSnapshot(undefined);
    markCurrentNodeCleared();
    setStats((prev) => ({ ...prev, roomsCleared: prev.roomsCleared + 1 }));
    setScreen('MAP');
  }, [markCurrentNodeCleared]);

  // Global keyboard shortcuts: Enter/Space on Title, Escape toggles Pause during run
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
  }, [handleContinueRun, savedRun, screen]);

  // Determine atmospheric shadowbox mood
  const mood: DioramaMood = useMemo(() => {
    if (screen === 'REST_SHOP') return 'WARM_SHOP';
    if (screen === 'BATTLE') {
      if (currentNode?.type === 'BOSS') return 'MIDNIGHT_BOSS';
      if (currentNode?.type === 'ELITE') return 'DUSK_ELITE';
    }
    return 'DAY_ALLEY';
  }, [currentNode?.type, screen]);

  const dimBackdrop =
    screen === 'CHARACTER_SELECT' ||
    screen === 'MAP' ||
    screen === 'VICTORY_DRAFT' ||
    screen === 'REST_SHOP' ||
    screen === 'RUN_VICTORY' ||
    screen === 'GAME_OVER';

  const showPauseButton = isPausableScreen(screen);

  const activeTheme =
    screen === 'TITLE' || screen === 'CHARACTER_SELECT'
      ? 'CITY_STREET'
      : currentArea.theme;
  const upcomingArea =
    pendingNextArea !== null ? getArea(pendingNextArea) : null;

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
            className="paper-shadow-sm flex h-9 w-9 items-center justify-center rounded-[4px] border-2 border-[#2a1f18] bg-[#f3e9d4]/95 text-[#2a1f18] hover:bg-[#faf1de] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
          >
            <Pause className="h-4 w-4 fill-[#2a1f18]" />
          </button>
        )}

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="paper-shadow-sm flex h-9 w-9 items-center justify-center rounded-[4px] border-2 border-[#2a1f18] bg-[#f3e9d4]/95 text-[#2a1f18] hover:bg-[#faf1de] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f4cb58]"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {screen === 'TITLE' && (
        <TitleScreen
          bestWins={bestWins}
          savedRun={savedRun}
          onContinueRun={handleContinueRun}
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
          mapHint={currentArea.mapHint}
          hero={hero}
          hp={hp}
          maxHp={maxHp}
          gold={gold}
          nodes={mapNodes}
          currentNodeId={currentNodeId}
          stickers={stickers}
          onEnterNode={handleEnterNode}
        />
      )}

      {screen === 'BATTLE' && (
        <BattleScreen
          key={battleKey}
          hero={hero}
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
            upcomingArea
              ? `Area ${currentArea.number} Cleared!`
              : 'Room Cleared!'
          }
          subheading={
            upcomingArea
              ? `Pick 1 sticker before entering Area ${upcomingArea.number}: ${upcomingArea.name}`
              : 'Choose 1 passive upgrade sticker to paste onto your deck'
          }
          goldEarned={lastBattleGold}
          healAmount={lastBattleHeal}
          choices={draftChoices}
          onPickSticker={handlePickDraftSticker}
          onSkip={handleSkipDraft}
        />
      )}

      {screen === 'REST_SHOP' && (
        <RestShop
          key={shopKey}
          roomTitle={roomTitle}
          hp={hp}
          maxHp={maxHp}
          gold={gold}
          shopStickers={shopStickers}
          initialSnapshot={initialShopSnapshot}
          onSnapshotChange={handleShopSnapshotChange}
          onRestHeal={handleRestHeal}
          onBuySticker={handleBuySticker}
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
          onSaveAndQuit={handleSaveAndQuit}
          onQuitWithoutSaving={handleQuitWithoutSaving}
        />
      )}
    </ShadowboxDiorama>
  );
}
