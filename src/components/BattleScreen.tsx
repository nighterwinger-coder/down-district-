import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  CornerDownLeft,
  Heart,
  Shield,
  Sparkles,
  Store,
  Skull,
  Swords,
} from 'lucide-react';
import { hasArtifact } from '../game/artifacts';
import { ELEMENT_META, getEnemyBreakMax, sumStickerEffects } from '../game/data';
import { sfx } from '../game/sound';
import {
  addStatusStacks,
  consumeMarkOnHit,
  decayGaleOnTurnEnd,
  getActiveStatusEntries,
  getChilledDamage,
  getStatusStacks,
  setStatusStacks,
  triggerBleedOnAttack,
  triggerBurnOnTurnStart,
} from '../game/statuses';
import {
  Ability,
  ArtifactDefinition,
  ArtifactId,
  BattleSnapshot,
  DamagePopup,
  EnemyInstance,
  HeroDefinition,
  MapNode,
  StatusId,
  UpgradeSticker,
} from '../game/types';
import { ArtifactBar } from './ArtifactBar';
import { ElementIcon, HeroPortrait } from './CardArt';
import {
  EnemyCombatCard,
  EnemyStageHudOverlay,
  HeroCombatCard,
  HeroStageHudOverlay,
} from './CombatCard';
import { useDioramaStage } from './ShadowboxDiorama';
import { StatusTooltipCard } from './StatusBadge';

interface BattleScreenProps {
  hero: HeroDefinition;
  equippedSkills?: [Ability, Ability, Ability];
  hp: number;
  maxHp: number;
  gold: number;
  areaName: string;
  roomTitle: string;
  stageLabel: string;
  initialEnemies: EnemyInstance[];
  initialSnapshot?: BattleSnapshot;
  isPaused: boolean;
  stickers: UpgradeSticker[];
  artifacts?: ArtifactId[];
  artifactsList?: ArtifactDefinition[];
  mapNodes: MapNode[];
  currentNodeId: string;
  onSnapshotChange: (snapshot: BattleSnapshot) => void;
  onShakeDiorama: () => void;
  onUpdateHp: (newHp: number) => void;
  onStatEvent: (event: 'enemy' | 'knockdown' | 'onemore' | 'allout') => void;
  onVictory: (remainingHp: number, enemyGold: number) => void;
  onDefeat: () => void;
}

let popupCounter = 1;

export const BattleScreen: React.FC<BattleScreenProps> = ({
  hero,
  equippedSkills,
  hp: initialHp,
  maxHp,
  gold,
  areaName,
  roomTitle,
  stageLabel,
  initialEnemies,
  initialSnapshot,
  isPaused,
  stickers,
  artifacts = [],
  artifactsList,
  mapNodes,
  currentNodeId,
  onSnapshotChange,
  onShakeDiorama,
  onUpdateHp,
  onStatEvent,
  onVictory,
  onDefeat,
}) => {
  const activeSkills = equippedSkills ?? hero.abilities;
  const mods = useMemo(() => sumStickerEffects(stickers), [stickers]);
  const turnMaxEnergy = hero.maxEnergy + mods.startEnergy;

  const [enemies, setEnemies] = useState<EnemyInstance[]>(
    initialSnapshot?.enemies ?? initialEnemies
  );
  const [heroHp, setHeroHp] = useState<number>(initialSnapshot?.heroHp ?? initialHp);
  const [heroBlock, setHeroBlock] = useState<number>(
    initialSnapshot?.heroBlock ?? mods.startBlock
  );
  const [energy, setEnergy] = useState<number>(initialSnapshot?.energy ?? turnMaxEnergy);
  const [turn, setTurn] = useState<number>(initialSnapshot?.turn ?? 1);
  const [phase, setPhase] = useState<'PLAYER' | 'ENEMY' | 'RESOLVING'>('PLAYER');
  const [freeActionsLeft, setFreeActionsLeft] = useState<number>(
    initialSnapshot?.freeActionsLeft ?? (initialSnapshot?.oneMoreActive ? 1 : 0)
  );
  const [oneMoresThisTurn, setOneMoresThisTurn] = useState<number>(
    initialSnapshot?.oneMoresThisTurn ?? 0
  );
  const [allOutUsedThisTurn, setAllOutUsedThisTurn] = useState<boolean>(
    initialSnapshot?.allOutUsedThisTurn ?? false
  );
  const [guardUsedThisTurn, setGuardUsedThisTurn] = useState<boolean>(
    initialSnapshot?.guardUsedThisTurn ?? false
  );
  const [firstOneMoreUsedThisBattle, setFirstOneMoreUsedThisBattle] = useState<boolean>(
    initialSnapshot?.firstOneMoreUsedThisBattle ?? false
  );
  const [knockdownHealsUsedThisBattle, setKnockdownHealsUsedThisBattle] = useState<number>(
    initialSnapshot?.knockdownHealsUsedThisBattle ?? 0
  );
  const [firstAttackUsedThisBattle, setFirstAttackUsedThisBattle] = useState<boolean>(
    initialSnapshot?.firstAttackUsedThisBattle ?? false
  );
  const [actionsThisTurn, setActionsThisTurn] = useState<number>(
    initialSnapshot?.actionsThisTurn ?? 0
  );
  const [heroRetaliate, setHeroRetaliate] = useState<number>(
    initialSnapshot?.heroRetaliate ?? 0
  );
  const [heroBurnRetaliate, setHeroBurnRetaliate] = useState<number>(
    initialSnapshot?.heroBurnRetaliate ?? 0
  );
  const [selectedEnemyUid, setSelectedEnemyUid] = useState<string>(
    initialSnapshot?.selectedEnemyUid ??
      (initialEnemies.find((e) => !e.defeated && !e.downed)?.uid ??
        initialEnemies[0]?.uid ??
        '')
  );

  const oneMoreActive = freeActionsLeft > 0;
  const {
    setStageContent,
    resetStageContent,
    subscribeAnchors,
    webglUnavailable,
  } = useDioramaStage();
  const heroHudSlotRef = useRef<HTMLDivElement>(null);
  const enemyHudSlotRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Sync live battle snapshot only while phase is PLAYER,
  // so quitting or refreshing during the enemy turn resumes just before End Turn.
  useEffect(() => {
    if (phase !== 'PLAYER') return;
    onSnapshotChange({
      enemies,
      heroHp,
      heroBlock,
      energy,
      turn,
      oneMoreActive: freeActionsLeft > 0,
      freeActionsLeft,
      oneMoresThisTurn,
      allOutUsedThisTurn,
      guardUsedThisTurn,
      firstOneMoreUsedThisBattle,
      knockdownHealsUsedThisBattle,
      firstAttackUsedThisBattle,
      actionsThisTurn,
      heroRetaliate,
      heroBurnRetaliate,
      selectedEnemyUid,
    });
  }, [
    actionsThisTurn,
    allOutUsedThisTurn,
    enemies,
    energy,
    firstAttackUsedThisBattle,
    firstOneMoreUsedThisBattle,
    freeActionsLeft,
    guardUsedThisTurn,
    heroBlock,
    heroBurnRetaliate,
    heroHp,
    heroRetaliate,
    knockdownHealsUsedThisBattle,
    onSnapshotChange,
    oneMoresThisTurn,
    phase,
    selectedEnemyUid,
    turn,
  ]);

  // Animation keys
  const [heroLungeKey, setHeroLungeKey] = useState(0);
  const [heroHitKey, setHeroHitKey] = useState(0);
  const [heroGuardKey, setHeroGuardKey] = useState(0);
  const [heroLastAnim, setHeroLastAnim] = useState<'idle' | 'lunge' | 'hit' | 'guard'>('idle');
  const [popups, setPopups] = useState<DamagePopup[]>([]);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [inspectedStatus, setInspectedStatus] = useState<{
    enemyUid: string;
    enemyName: string;
    statusId: StatusId;
    stacks: number;
    pinned: boolean;
  } | null>(null);

  const handleInspectStatus = useCallback(
    (
      enemyUid: string,
      enemyName: string,
      statusId: StatusId,
      stacks: number,
      mode: 'hover' | 'tap'
    ) => {
      setInspectedStatus((cur) => {
        if (mode === 'tap') {
          if (
            cur &&
            cur.pinned &&
            cur.enemyUid === enemyUid &&
            cur.statusId === statusId
          ) {
            return null;
          }
          return { enemyUid, enemyName, statusId, stacks, pinned: true };
        }
        if (cur?.pinned) return cur;
        return { enemyUid, enemyName, statusId, stacks, pinned: false };
      });
    },
    []
  );

  const handleLeaveStatus = useCallback((enemyUid: string, statusId: StatusId) => {
    setInspectedStatus((cur) => {
      if (
        cur &&
        !cur.pinned &&
        cur.enemyUid === enemyUid &&
        cur.statusId === statusId
      ) {
        return null;
      }
      return cur;
    });
  }, []);

  const liveInspectedStatus = useMemo(() => {
    if (!inspectedStatus) return null;
    const enemy = enemies.find(
      (e) => e.uid === inspectedStatus.enemyUid && !e.defeated
    );
    if (!enemy) return null;
    const liveStacks = getStatusStacks(enemy.statuses, inspectedStatus.statusId);
    if (liveStacks <= 0) return null;
    return {
      ...inspectedStatus,
      enemyName: enemy.name,
      stacks: liveStacks,
    };
  }, [enemies, inspectedStatus]);

  const taskIdRef = useRef(1);
  const tasksRef = useRef<
    Array<{
      id: number;
      fn: () => void;
      remaining: number;
      startedAt: number;
      timerId: number | null;
    }>
  >([]);
  const isPausedRef = useRef(isPaused);
  const heroHpRef = useRef(heroHp);
  const heroBlockRef = useRef(heroBlock);
  const heroRetaliateRef = useRef(heroRetaliate);
  const heroBurnRetaliateRef = useRef(heroBurnRetaliate);
  const actionsThisTurnRef = useRef(actionsThisTurn);
  const enemiesRef = useRef(enemies);
  const freeActionsLeftRef = useRef(freeActionsLeft);
  const oneMoresThisTurnRef = useRef(oneMoresThisTurn);
  const firstOneMoreUsedRef = useRef(firstOneMoreUsedThisBattle);
  const knockdownHealsRef = useRef(knockdownHealsUsedThisBattle);
  const firstAttackUsedRef = useRef(firstAttackUsedThisBattle);
  const endingRef = useRef(false);

  useEffect(() => {
    heroHpRef.current = heroHp;
  }, [heroHp]);

  useEffect(() => {
    heroBlockRef.current = heroBlock;
  }, [heroBlock]);

  useEffect(() => {
    heroRetaliateRef.current = heroRetaliate;
  }, [heroRetaliate]);

  useEffect(() => {
    heroBurnRetaliateRef.current = heroBurnRetaliate;
  }, [heroBurnRetaliate]);

  useEffect(() => {
    actionsThisTurnRef.current = actionsThisTurn;
  }, [actionsThisTurn]);

  useEffect(() => {
    enemiesRef.current = enemies;
  }, [enemies]);

  useEffect(() => {
    freeActionsLeftRef.current = freeActionsLeft;
  }, [freeActionsLeft]);

  useEffect(() => {
    oneMoresThisTurnRef.current = oneMoresThisTurn;
  }, [oneMoresThisTurn]);

  useEffect(() => {
    firstOneMoreUsedRef.current = firstOneMoreUsedThisBattle;
  }, [firstOneMoreUsedThisBattle]);

  useEffect(() => {
    knockdownHealsRef.current = knockdownHealsUsedThisBattle;
  }, [knockdownHealsUsedThisBattle]);

  useEffect(() => {
    firstAttackUsedRef.current = firstAttackUsedThisBattle;
  }, [firstAttackUsedThisBattle]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = taskIdRef.current++;
    const task: {
      id: number;
      fn: () => void;
      remaining: number;
      startedAt: number;
      timerId: number | null;
    } = {
      id,
      fn,
      remaining: Math.max(0, ms),
      startedAt: Date.now(),
      timerId: null,
    };

    if (!isPausedRef.current) {
      task.timerId = window.setTimeout(() => {
        tasksRef.current = tasksRef.current.filter((t) => t.id !== id);
        task.fn();
      }, task.remaining);
    }

    tasksRef.current.push(task);
    return id;
  }, []);

  // Freeze pending battle timers while paused and resume with remaining delay
  useEffect(() => {
    const prevPaused = isPausedRef.current;
    isPausedRef.current = isPaused;
    const now = Date.now();

    if (isPaused && !prevPaused) {
      tasksRef.current.forEach((task) => {
        if (task.timerId !== null) {
          window.clearTimeout(task.timerId);
          task.timerId = null;
          task.remaining = Math.max(0, task.remaining - (now - task.startedAt));
        }
      });
    } else if (!isPaused && prevPaused) {
      tasksRef.current.forEach((task) => {
        if (task.timerId === null) {
          task.startedAt = now;
          task.timerId = window.setTimeout(() => {
            tasksRef.current = tasksRef.current.filter((t) => t.id !== task.id);
            task.fn();
          }, task.remaining);
        }
      });
    }
  }, [isPaused]);

  useEffect(() => {
    return () => {
      tasksRef.current.forEach((task) => {
        if (task.timerId !== null) {
          window.clearTimeout(task.timerId);
        }
      });
      tasksRef.current = [];
    };
  }, []);

  const pushPopup = useCallback(
    (
      targetId: 'hero' | string,
      text: string,
      variant: DamagePopup['variant'],
      subtext?: string
    ) => {
      const id = `pop-${popupCounter++}`;
      const offsetX = (Math.random() - 0.5) * 32;
      setPopups((prev) => [...prev, { id, targetId, text, variant, subtext, offsetX }]);
      schedule(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1100);
    },
    [schedule]
  );

  const flashBanner = useCallback(
    (text: string) => {
      setBannerText(text);
      schedule(() => {
        setBannerText((cur) => (cur === text ? null : cur));
      }, 1100);
    },
    [schedule]
  );

  const livingEnemies = enemies.filter((e) => !e.defeated);
  const allLivingDowned =
    livingEnemies.length > 0 && livingEnemies.every((e) => e.downed);

  // Keep selected enemy pointing to a living enemy
  useEffect(() => {
    const stillAlive = enemies.some(
      (e) => e.uid === selectedEnemyUid && !e.defeated
    );
    if (!stillAlive) {
      const standing = enemies.find((e) => !e.defeated && !e.downed);
      const fallback = enemies.find((e) => !e.defeated);
      setSelectedEnemyUid(standing?.uid ?? fallback?.uid ?? '');
    }
  }, [enemies, selectedEnemyUid]);

  const checkVictory = useCallback(
    (updatedEnemies: EnemyInstance[]) => {
      if (endingRef.current) return false;
      if (updatedEnemies.every((e) => e.defeated)) {
        endingRef.current = true;
        setPhase('RESOLVING');
        sfx.victory();
        const totalGold = updatedEnemies.reduce((sum, e) => sum + e.goldValue, 0);
        const bonusGold = Math.round(totalGold * (1 + mods.goldBonusPct / 100));
        flashBanner('VICTORY!');
        schedule(() => {
          onVictory(heroHpRef.current, bonusGold);
        }, 780);
        return true;
      }
      return false;
    },
    [flashBanner, mods.goldBonusPct, onVictory, schedule]
  );

  const computeAbilityDamage = useCallback(
    (
      ability: Ability,
      blockOverride?: number,
      priorActionsOverride?: number,
      targetEnemy?: EnemyInstance
    ) => {
      const currentBlk = blockOverride ?? heroBlock + (ability.bonusBlock ?? 0);
      const priorActs = priorActionsOverride ?? actionsThisTurn;
      let base = ability.useBlockAsDamage ? currentBlk : ability.damage;
      if (ability.damagePerActionThisTurn) {
        base += ability.damagePerActionThisTurn * priorActs;
      }
      if (ability.bonusDmgPerBurnHalf && targetEnemy) {
        base += Math.floor(getStatusStacks(targetEnemy.statuses, 'burn') / 2);
      }
      if (ability.bonusDmgPerChill && targetEnemy) {
        base += ability.bonusDmgPerChill * getStatusStacks(targetEnemy.statuses, 'chill');
      }
      base += mods.allDmg;
      if (ability.slot === 'STRIKE') base += mods.strikeDmg;

      const elementBonus = (el: Ability['element']) =>
        el === 'FIRE'
          ? mods.fireDmg
          : el === 'SLASH'
          ? mods.slashDmg
          : el === 'PIERCE'
          ? mods.pierceDmg
          : 0;
      const elemMod = ability.secondaryElement
        ? Math.max(elementBonus(ability.element), elementBonus(ability.secondaryElement))
        : elementBonus(ability.element);
      base += elemMod;

      return ability.useBlockAsDamage
        ? Math.max(0, Math.round(base))
        : Math.max(1, Math.round(base));
    },
    [actionsThisTurn, heroBlock, mods]
  );

  const handleUseAbility = useCallback(
    (ability: Ability) => {
      if (isPaused || phase !== 'PLAYER' || endingRef.current) return;
      const effectiveCost = oneMoreActive ? 0 : ability.cost;
      if (energy < effectiveCost) return;

      const currentLiving = enemiesRef.current.filter((e) => !e.defeated);
      if (currentLiving.length === 0) return;

      const forceAoe =
        hasArtifact(artifacts, 'first_attack_aoe') && !firstAttackUsedRef.current;
      const isAoeHit = Boolean(ability.aoe || forceAoe);
      const targets = isAoeHit
        ? currentLiving
        : [
            currentLiving.find((e) => e.uid === selectedEnemyUid) ??
              currentLiving[0],
          ];

      setPhase('RESOLVING');
      if (forceAoe) {
        firstAttackUsedRef.current = true;
        setFirstAttackUsedThisBattle(true);
      }

      if (freeActionsLeftRef.current > 0) {
        const nextFree = Math.max(0, freeActionsLeftRef.current - 1);
        freeActionsLeftRef.current = nextFree;
        setFreeActionsLeft(nextFree);
      } else {
        setEnergy((prev) => Math.max(0, prev - ability.cost));
      }

      const priorActions = actionsThisTurnRef.current;
      actionsThisTurnRef.current = priorActions + 1;
      setActionsThisTurn(priorActions + 1);

      let effectiveBlock = heroBlockRef.current;
      if (ability.bonusBlock) {
        effectiveBlock = heroBlockRef.current + ability.bonusBlock;
        heroBlockRef.current = effectiveBlock;
        setHeroBlock(effectiveBlock);
        pushPopup('hero', `+${ability.bonusBlock}`, 'block');
      }

      if (ability.retaliateDamage) {
        const nextRet = heroRetaliateRef.current + ability.retaliateDamage;
        heroRetaliateRef.current = nextRet;
        setHeroRetaliate(nextRet);
        pushPopup('hero', `+${ability.retaliateDamage} COUNTER`, 'energy');
      }

      if (ability.retaliateBurn) {
        const nextBurnRet = heroBurnRetaliateRef.current + ability.retaliateBurn;
        heroBurnRetaliateRef.current = nextBurnRet;
        setHeroBurnRetaliate(nextBurnRet);
        pushPopup('hero', `+${ability.retaliateBurn} BURN`, 'energy');
      }

      setHeroLastAnim('lunge');
      setHeroLungeKey((k) => k + 1);
      sfx.attack(ability.element);

      schedule(() => {
        let triggeredNewDown = false;
        let heavyHit = false;
        let healsApplied = 0;
        let healsUsedSoFar = knockdownHealsRef.current;
        const hasKnockdownHeal = hasArtifact(artifacts, 'heal_on_knockdown');
        const weaknessMult = 1.5 + mods.weaknessMultBonus;
        const hitElements = ability.secondaryElement
          ? [ability.element, ability.secondaryElement]
          : [ability.element];
        const shockDischargers: string[] = [];
        const justTriggeredOneMoreUids: string[] = [];
        const hasPermafrost = hero.passive?.id === 'permafrost';
        const hasDeadeye = hero.passive?.id === 'deadeye';

        const nextEnemies = enemiesRef.current.map((enemy) => {
          if (enemy.defeated) return enemy;
          const isHit = targets.some((t) => t.uid === enemy.uid);
          if (!isHit) return enemy;

          const enemyBaseDmg = computeAbilityDamage(
            ability,
            effectiveBlock,
            priorActions,
            enemy
          );
          const effectiveWeakness =
            ability.setWeakness && ability.setWeaknessBeforeHit
              ? ability.setWeakness
              : enemy.weakness;
          const hitsWeakness = hitElements.includes(effectiveWeakness);
          const wasDowned = enemy.downed;
          const wasSteady = Boolean(enemy.steady);
          const wasFrozenBeforeHit = Boolean(enemy.frozen);
          const hadGaleBeforeHit = getStatusStacks(enemy.statuses, 'gale') > 0;
          const hasMarkBeforeHit = getStatusStacks(enemy.statuses, 'mark') > 0;
          let mult = hitsWeakness
            ? weaknessMult
            : wasDowned || (hasPermafrost && wasFrozenBeforeHit)
            ? 1.25
            : 1;
          if (ability.weaknessOrDownMult && (hasMarkBeforeHit || wasDowned)) {
            mult = Math.max(mult, ability.weaknessOrDownMult);
          }
          const rawDmg = Math.round(enemyBaseDmg * mult);
          const dealsDamage = rawDmg > 0;

          // Mark: next damaging hit ignores Block and uses up all Mark stacks
          const markResult = dealsDamage
            ? consumeMarkOnHit(enemy.statuses)
            : { markUsed: 0, nextStatuses: enemy.statuses ?? {} };
          const markIgnoredBlock = markResult.markUsed > 0;
          const ignoresBlock = Boolean(ability.ignoresBlock || markIgnoredBlock);
          const absorbed = ignoresBlock ? 0 : Math.min(enemy.block, rawDmg);
          const hpDmg = Math.max(0, rawDmg - absorbed);
          const nextBlock = enemy.block - absorbed;
          const nextHp = Math.max(0, enemy.hp - hpDmg);
          const isDefeated = nextHp <= 0;
          const nextWeakness =
            ability.setWeakness && !isDefeated ? ability.setWeakness : enemy.weakness;

          // Break meter: weakness hits add 1 Break (+1 extra if Gale, +1 once/turn for Deadeye on Mark consume), unless Down or Steady
          const breakMax = getEnemyBreakMax(enemy);
          const prevBreak = Math.min(
            breakMax - 1,
            Math.max(0, enemy.breakCount ?? 0)
          );
          let nextBreakCount = prevBreak;
          const alreadyTriggeredOneMore = Boolean(enemy.oneMoreTriggeredThisTurn);
          const alreadyDeadeyeThisTurn = Boolean(enemy.deadeyeTriggeredThisTurn);
          const deadeyeProc = Boolean(
            hasDeadeye &&
              hitsWeakness &&
              dealsDamage &&
              markResult.markUsed > 0 &&
              !wasDowned &&
              !wasSteady &&
              !alreadyDeadeyeThisTurn
          );
          const nextDeadeyeTriggered = alreadyDeadeyeThisTurn || deadeyeProc;
          let nextOneMoreTriggered = alreadyTriggeredOneMore;
          let nextDowned = enemy.downed;
          let triggersDown = false;

          if (hitsWeakness && dealsDamage && !wasDowned && !wasSteady) {
            const breakGain =
              1 + (hadGaleBeforeHit ? 1 : 0) + (deadeyeProc ? 1 : 0);
            const candidateBreak = prevBreak + breakGain;
            if (candidateBreak >= breakMax) {
              nextBreakCount = 0;
              triggersDown = true;
            } else {
              nextBreakCount = candidateBreak;
            }
          }

          if (triggersDown) {
            if (!isDefeated) {
              nextDowned = true;
            }
            heavyHit = true;
            onStatEvent('knockdown');
            if (hasKnockdownHeal && healsUsedSoFar < 2) {
              healsUsedSoFar += 1;
              healsApplied += 1;
            }
            if (!alreadyTriggeredOneMore) {
              triggeredNewDown = true;
              nextOneMoreTriggered = true;
              if (!isDefeated) {
                justTriggeredOneMoreUids.push(enemy.uid);
              }
            }
          }

          // Apply skill status stacks after hit resolution (AoE hits apply to every target)
          let nextStatuses = markResult.nextStatuses;
          let nextFrozen = Boolean(enemy.frozen);

          if (dealsDamage) {
            let workingStatuses = markResult.nextStatuses;
            if (ability.consumeChill) {
              workingStatuses = setStatusStacks(workingStatuses, 'chill', 0);
            }
            const combinedApply =
              hitsWeakness && ability.applyStatusesOnWeakness
                ? addStatusStacks(ability.applyStatuses, ability.applyStatusesOnWeakness)
                : ability.applyStatuses;
            const prevShock = getStatusStacks(workingStatuses, 'shock');
            const addShock = combinedApply?.shock ?? 0;
            if (addShock > 0 && prevShock + addShock >= 3) {
              shockDischargers.push(enemy.uid);
            }

            if (!isDefeated) {
              nextStatuses = addStatusStacks(workingStatuses, combinedApply, {
                isFrozen: wasFrozenBeforeHit,
              });

              if (addShock > 0 && prevShock + addShock >= 3) {
                nextStatuses = setStatusStacks(nextStatuses, 'shock', 0);
              }

              // Chill threshold: at 4 stacks non-boss becomes Frozen & Chill clears; Boss keeps 4 stacks for 1 turn (-40% attack dmg)
              if (getStatusStacks(nextStatuses, 'chill') >= 4 && enemy.tier !== 'BOSS') {
                nextFrozen = true;
                nextStatuses = setStatusStacks(nextStatuses, 'chill', 0);
                pushPopup(enemy.uid, 'FROZEN!', 'block', 'SKIPS ATK');
              }
            } else {
              nextStatuses = workingStatuses;
            }
          }

          if (isDefeated) {
            nextFrozen = false;
            onStatEvent('enemy');
            schedule(() => sfx.enemyDefeat(), 80);
          }

          const popupSubtext = !dealsDamage
            ? undefined
            : hitsWeakness
            ? isDefeated
              ? 'CRITICAL!'
              : triggersDown
              ? deadeyeProc
                ? 'DEADEYE! DOWN!'
                : 'WEAK! DOWN!'
              : wasSteady
              ? 'WEAK! STEADY'
              : wasDowned
              ? 'DOWN HIT'
              : deadeyeProc
              ? `DEADEYE ${nextBreakCount}/${breakMax}`
              : `BREAK ${nextBreakCount}/${breakMax}`
            : markIgnoredBlock
            ? 'MARKED!'
            : ability.ignoresBlock && enemy.block > 0
            ? 'PIERCED!'
            : wasDowned
            ? 'DOWN HIT'
            : hasPermafrost && wasFrozenBeforeHit
            ? 'PERMAFROST!'
            : ability.setWeakness && !isDefeated
            ? `WEAK→${ELEMENT_META[ability.setWeakness].label}`
            : undefined;

          pushPopup(
            enemy.uid,
            `-${hpDmg}`,
            hitsWeakness && dealsDamage ? 'weak' : 'damage',
            popupSubtext
          );

          return {
            ...enemy,
            weakness: nextWeakness,
            hp: nextHp,
            block: nextBlock,
            breakMax,
            breakCount: nextBreakCount,
            statuses: nextStatuses,
            downed: nextDowned,
            frozen: nextFrozen,
            defeated: isDefeated,
            hitAnimKey: enemy.hitAnimKey + 1,
            lastAnim: 'hit' as const,
            oneMoreTriggeredThisTurn: nextOneMoreTriggered,
            deadeyeTriggeredThisTurn: nextDeadeyeTriggered,
          };
        });

        let finalEnemies = nextEnemies;

        // AoE status application independent of AoE damage (e.g. Rime Wall: +1 Chill to ALL enemies)
        if (ability.aoeApplyStatuses) {
          finalEnemies = finalEnemies.map((e) => {
            if (e.defeated) return e;
            const wasFrozen = Boolean(e.frozen);
            const prevShock = getStatusStacks(e.statuses, 'shock');
            const addShock = ability.aoeApplyStatuses?.shock ?? 0;
            if (addShock > 0 && prevShock + addShock >= 3) {
              shockDischargers.push(e.uid);
            }
            let nextSt = addStatusStacks(e.statuses, ability.aoeApplyStatuses, {
              isFrozen: wasFrozen,
            });
            if (addShock > 0 && prevShock + addShock >= 3) {
              nextSt = setStatusStacks(nextSt, 'shock', 0);
            }
            let nextFrz = wasFrozen;
            if (getStatusStacks(nextSt, 'chill') >= 4 && e.tier !== 'BOSS') {
              nextFrz = true;
              nextSt = setStatusStacks(nextSt, 'chill', 0);
              pushPopup(e.uid, 'FROZEN!', 'block', 'SKIPS ATK');
            } else if ((ability.aoeApplyStatuses?.chill ?? 0) > 0 && !wasFrozen) {
              pushPopup(e.uid, `+${ability.aoeApplyStatuses?.chill} CHILL`, 'block');
            }
            return {
              ...e,
              statuses: nextSt,
              frozen: nextFrz,
            };
          });
        }

        // Apply Mark to the living enemy with the highest attack (e.g. Feint)
        if (ability.markHighestAttackEnemy && ability.markHighestAttackEnemy > 0) {
          const livingTargets = finalEnemies.filter((e) => !e.defeated);
          if (livingTargets.length > 0) {
            const scoreEnemyAttack = (e: EnemyInstance): number => {
              const intent = e.intents[e.intentIndex % e.intents.length];
              const currentAtk =
                e.downed || e.frozen
                  ? 0
                  : getChilledDamage(intent.damage ?? 0, e.statuses) *
                    (intent.hits ?? 1);
              const baseAtk = (intent.damage ?? 0) * (intent.hits ?? 1);
              const maxPatternAtk = Math.max(
                0,
                ...e.intents.map((it) => (it.damage ?? 0) * (it.hits ?? 1))
              );
              return currentAtk * 100000 + baseAtk * 100 + maxPatternAtk;
            };
            const topEnemy = livingTargets.reduce((best, cand) =>
              scoreEnemyAttack(cand) > scoreEnemyAttack(best) ? cand : best
            );
            finalEnemies = finalEnemies.map((e) => {
              if (e.uid !== topEnemy.uid) return e;
              const nextSt = addStatusStacks(e.statuses, {
                mark: ability.markHighestAttackEnemy,
              });
              pushPopup(e.uid, `+${ability.markHighestAttackEnemy} MARK`, 'energy');
              return { ...e, statuses: nextSt };
            });
          }
        }

        // Shock discharge: deals 15 damage to that enemy and 8 to each other living enemy, then clears
        if (shockDischargers.length > 0) {
          sfx.attack('LIGHTNING');
          onShakeDiorama();
          let working = [...finalEnemies];
          for (const sourceUid of shockDischargers) {
            working = working.map((e) => {
              if (e.defeated) return e;
              const splashDmg = e.uid === sourceUid ? 15 : 8;
              const nextHp = Math.max(0, e.hp - splashDmg);
              const defeatedByShock = nextHp <= 0;
              if (defeatedByShock) {
                onStatEvent('enemy');
                schedule(() => sfx.enemyDefeat(), 110);
              }
              pushPopup(
                e.uid,
                `-${splashDmg} SHOCK`,
                e.uid === sourceUid ? 'weak' : 'damage',
                e.uid === sourceUid ? 'DISCHARGE!' : undefined
              );
              return {
                ...e,
                hp: nextHp,
                defeated: defeatedByShock,
                frozen: defeatedByShock ? false : e.frozen,
                hitAnimKey: e.hitAnimKey + 1,
                lastAnim: 'hit' as const,
              };
            });
          }
          finalEnemies = working;
        }

        if (healsApplied > 0) {
          const healTotal = healsApplied * 4;
          const nextHeroHp = Math.min(maxHp, heroHpRef.current + healTotal);
          const gained = nextHeroHp - heroHpRef.current;
          heroHpRef.current = nextHeroHp;
          knockdownHealsRef.current = healsUsedSoFar;
          setHeroHp(nextHeroHp);
          onUpdateHp(nextHeroHp);
          setKnockdownHealsUsedThisBattle(healsUsedSoFar);
          pushPopup('hero', gained > 0 ? `+${gained}` : '+0', 'heal', 'SALVE');
        }

        if (heavyHit) {
          sfx.weakDown();
          onShakeDiorama();
        }

        if (triggeredNewDown) {
          const isFourEnemyFight = finalEnemies.length >= 4;
          const previousFree = freeActionsLeftRef.current;
          const suppressedByFourEnemyCap =
            isFourEnemyFight &&
            previousFree > 0 &&
            oneMoresThisTurnRef.current >= 1;

          if (!suppressedByFourEnemyCap) {
            const useDoubleOneMore =
              hasArtifact(artifacts, 'double_one_more') &&
              !firstOneMoreUsedRef.current;
            const rawGranted = useDoubleOneMore ? 2 : 1;
            if (useDoubleOneMore) {
              firstOneMoreUsedRef.current = true;
              setFirstOneMoreUsedThisBattle(true);
            }
            const updatedFree = isFourEnemyFight
              ? Math.min(2, previousFree + rawGranted)
              : previousFree + rawGranted;
            const actualGranted = updatedFree - previousFree;

            if (actualGranted > 0) {
              oneMoresThisTurnRef.current += 1;
              setOneMoresThisTurn(oneMoresThisTurnRef.current);
              freeActionsLeftRef.current = updatedFree;
              setFreeActionsLeft(updatedFree);
              onStatEvent('onemore');

              // Pyromancer passive: double Burn (max 8) on the enemy just knocked Down when triggering One More
              if (
                hero.passive?.id === 'stoke_flames' &&
                justTriggeredOneMoreUids.length > 0
              ) {
                finalEnemies = finalEnemies.map((e) => {
                  if (e.defeated || !justTriggeredOneMoreUids.includes(e.uid)) {
                    return e;
                  }
                  const curBurn = getStatusStacks(e.statuses, 'burn');
                  if (curBurn <= 0) return e;
                  const doubled = Math.min(8, curBurn * 2);
                  const addedBurn = doubled - curBurn;
                  pushPopup(
                    e.uid,
                    addedBurn > 0 ? `+${addedBurn} BURN` : 'BURN MAX',
                    'weak',
                    'STOKE'
                  );
                  return {
                    ...e,
                    statuses: setStatusStacks(e.statuses, 'burn', doubled),
                  };
                });
              }

              if (actualGranted >= 2) {
                flashBanner(
                  previousFree > 0
                    ? 'ONE MORE! +2 FREE ACTIONS'
                    : 'ONE MORE! 2 FREE ACTIONS'
                );
                pushPopup('hero', 'ONE MORE ×2!', 'one-more');
              } else {
                flashBanner(
                  previousFree > 0
                    ? 'ONE MORE! +1 FREE ACTION'
                    : 'ONE MORE! FREE ACTION'
                );
                pushPopup(
                  'hero',
                  previousFree > 0 ? 'ONE MORE +1!' : 'ONE MORE!',
                  'one-more'
                );
              }
            }
          }
        }

        enemiesRef.current = finalEnemies;
        setEnemies(finalEnemies);

        if (checkVictory(finalEnemies)) {
          return;
        }

        setPhase('PLAYER');
      }, 170);
    },
    [
      artifacts,
      checkVictory,
      computeAbilityDamage,
      energy,
      flashBanner,
      hero.passive?.id,
      isPaused,
      maxHp,
      mods.weaknessMultBonus,
      onShakeDiorama,
      onStatEvent,
      onUpdateHp,
      oneMoreActive,
      phase,
      pushPopup,
      schedule,
      selectedEnemyUid,
    ]
  );

  const handleGuard = useCallback(() => {
    if (isPaused || phase !== 'PLAYER' || endingRef.current) return;
    const firstGuardIsFree =
      hasArtifact(artifacts, 'first_guard_free') && !guardUsedThisTurn;
    const effectiveCost = firstGuardIsFree || oneMoreActive ? 0 : 1;
    if (energy < effectiveCost) return;

    const gainBlock = hero.guardBlock + mods.guardBlock;
    sfx.guard();
    setHeroLastAnim('guard');
    setHeroGuardKey((k) => k + 1);
    const nextBlk = heroBlockRef.current + gainBlock;
    heroBlockRef.current = nextBlk;
    setHeroBlock(nextBlk);
    setGuardUsedThisTurn(true);
    actionsThisTurnRef.current += 1;
    setActionsThisTurn((a) => a + 1);

    if (firstGuardIsFree) {
      // First Guard is free via artifact; do not consume One More
    } else if (freeActionsLeftRef.current > 0) {
      const nextFree = Math.max(0, freeActionsLeftRef.current - 1);
      freeActionsLeftRef.current = nextFree;
      setFreeActionsLeft(nextFree);
    } else {
      setEnergy((prev) => Math.max(0, prev - 1));
    }
    pushPopup('hero', `+${gainBlock}`, 'block');
  }, [
    artifacts,
    energy,
    guardUsedThisTurn,
    hero.guardBlock,
    isPaused,
    mods.guardBlock,
    oneMoreActive,
    phase,
    pushPopup,
  ]);

  const handleAllOutAttack = useCallback(() => {
    if (isPaused || phase !== 'PLAYER' || !allLivingDowned || allOutUsedThisTurn || endingRef.current) return;
    setPhase('RESOLVING');
    setEnergy(hasArtifact(artifacts, 'all_out_keep_ep') ? 1 : 0);
    freeActionsLeftRef.current = 0;
    setFreeActionsLeft(0);
    setAllOutUsedThisTurn(true);
    actionsThisTurnRef.current += 1;
    setActionsThisTurn((a) => a + 1);
    sfx.allOut();
    onShakeDiorama();
    onStatEvent('allout');
    flashBanner('ALL-OUT ATTACK!');
    setHeroLastAnim('lunge');
    setHeroLungeKey((k) => k + 1);

    const allOutDmg = 28 + mods.allOutBonus;

    schedule(() => {
      const nextEnemies = enemiesRef.current.map((enemy) => {
        if (enemy.defeated) return enemy;
        const markResult =
          allOutDmg > 0
            ? consumeMarkOnHit(enemy.statuses)
            : { markUsed: 0, nextStatuses: enemy.statuses ?? {} };
        const absorbed =
          markResult.markUsed > 0 ? 0 : Math.min(enemy.block, allOutDmg);
        const hpDmg = Math.max(0, allOutDmg - absorbed);
        const nextHp = Math.max(0, enemy.hp - hpDmg);
        const isDefeated = nextHp <= 0;
        if (isDefeated) {
          onStatEvent('enemy');
        }
        pushPopup(enemy.uid, `-${hpDmg}`, 'weak', 'ALL-OUT!');
        return {
          ...enemy,
          hp: nextHp,
          block: enemy.block - absorbed,
          statuses: markResult.nextStatuses,
          downed: isDefeated ? true : false, // Standing back up after taking the All-Out rush
          defeated: isDefeated,
          hitAnimKey: enemy.hitAnimKey + 1,
          lastAnim: 'hit' as const,
        };
      });

      enemiesRef.current = nextEnemies;
      setEnemies(nextEnemies);
      if (checkVictory(nextEnemies)) {
        return;
      }
      setPhase('PLAYER');
    }, 240);
  }, [
    allLivingDowned,
    allOutUsedThisTurn,
    artifacts,
    checkVictory,
    flashBanner,
    isPaused,
    mods.allOutBonus,
    onShakeDiorama,
    onStatEvent,
    phase,
    pushPopup,
    schedule,
  ]);

  const handleEndTurn = useCallback(() => {
    if (isPaused || phase !== 'PLAYER' || endingRef.current) return;
    setPhase('ENEMY');
    freeActionsLeftRef.current = 0;
    setFreeActionsLeft(0);
    // Steady expires when that player turn ends
    const clearedSteady = enemiesRef.current.map((e) =>
      e.steady ? { ...e, steady: false } : e
    );
    enemiesRef.current = clearedSteady;
    setEnemies(clearedSteady);
    flashBanner('ENEMY TURN');

    const actingIds = enemiesRef.current
      .filter((e) => !e.defeated)
      .map((e) => e.uid);

    let delay = 360;

    actingIds.forEach((uid) => {
      schedule(() => {
        if (endingRef.current) return;
        let enemy = enemiesRef.current.find((e) => e.uid === uid && !e.defeated);
        if (!enemy) return;

        // Clear old enemy block at start of its turn, then trigger Burn
        const burnResult = triggerBurnOnTurnStart(enemy.hp, enemy.statuses);
        if (burnResult.damage > 0) {
          const defeatedByBurn = burnResult.nextHp <= 0;
          pushPopup(enemy.uid, `-${burnResult.damage} BURN`, 'damage');
          if (defeatedByBurn) {
            onStatEvent('enemy');
            schedule(() => sfx.enemyDefeat(), 80);
          } else {
            sfx.attack('FIRE');
          }
          const afterBurn = enemiesRef.current.map((e) =>
            e.uid === uid
              ? {
                  ...e,
                  block: 0,
                  hp: burnResult.nextHp,
                  statuses: burnResult.nextStatuses,
                  defeated: defeatedByBurn,
                  hitAnimKey: e.hitAnimKey + 1,
                  lastAnim: 'hit' as const,
                }
              : e
          );
          enemiesRef.current = afterBurn;
          setEnemies(afterBurn);
          if (defeatedByBurn) {
            checkVictory(afterBurn);
            return;
          }
          const refreshed = afterBurn.find((e) => e.uid === uid && !e.defeated);
          if (!refreshed) return;
          enemy = refreshed;
        } else if (enemy.block !== 0) {
          const clearedBlock = enemiesRef.current.map((e) =>
            e.uid === uid ? { ...e, block: 0 } : e
          );
          enemiesRef.current = clearedBlock;
          setEnemies(clearedBlock);
          enemy = clearedBlock.find((e) => e.uid === uid) ?? enemy;
        }

        // Downed enemy skips attack, recovers (also uses up Frozen so it never skips 2 turns in a row), becomes Steady, and loses 1 Gale stack
        if (enemy.downed) {
          pushPopup(enemy.uid, 'RECOVER', 'energy', 'STEADY');
          const afterRecover = enemiesRef.current.map((e) =>
            e.uid === uid
              ? {
                  ...e,
                  downed: false,
                  frozen: false,
                  steady: true,
                  statuses: decayGaleOnTurnEnd(e.statuses),
                  intentIndex: (e.intentIndex + 1) % e.intents.length,
                }
              : e
          );
          enemiesRef.current = afterRecover;
          setEnemies(afterRecover);
          return;
        }

        // Frozen enemy skips its attack, clears Frozen once it has acted, decays Break and Gale
        if (enemy.frozen) {
          pushPopup(enemy.uid, 'FROZEN', 'block', 'SKIPPED');
          const afterFrozen = enemiesRef.current.map((e) =>
            e.uid === uid
              ? {
                  ...e,
                  frozen: false,
                  breakCount: Math.max(0, (e.breakCount ?? 0) - 1),
                  statuses: decayGaleOnTurnEnd(e.statuses),
                  intentIndex: (e.intentIndex + 1) % e.intents.length,
                }
              : e
          );
          enemiesRef.current = afterFrozen;
          setEnemies(afterFrozen);
          return;
        }

        const intent = enemy.intents[enemy.intentIndex % enemy.intents.length];
        const isAttacking = Boolean(intent.damage && intent.damage > 0);
        const chilledAttackDamage =
          intent.damage !== undefined
            ? getChilledDamage(intent.damage, enemy.statuses)
            : undefined;

        // Bleed: when the enemy attacks, it takes 2 damage per stack, then loses 1
        if (isAttacking) {
          const bleedResult = triggerBleedOnAttack(enemy.hp, enemy.statuses);
          if (bleedResult.damage > 0) {
            const defeatedByBleed = bleedResult.nextHp <= 0;
            pushPopup(enemy.uid, `-${bleedResult.damage} BLEED`, 'damage');
            if (defeatedByBleed) {
              onStatEvent('enemy');
              schedule(() => sfx.enemyDefeat(), 80);
            }
            const afterBleed = enemiesRef.current.map((e) =>
              e.uid === uid
                ? {
                    ...e,
                    hp: bleedResult.nextHp,
                    statuses: bleedResult.nextStatuses,
                    defeated: defeatedByBleed,
                    hitAnimKey: e.hitAnimKey + 1,
                    lastAnim: 'hit' as const,
                  }
                : e
            );
            enemiesRef.current = afterBleed;
            setEnemies(afterBleed);
            if (defeatedByBleed) {
              checkVictory(afterBleed);
              return;
            }
          }
        }

        // Perform intent (block + attack anim), decay Break by 1, decay Gale by 1, and clear Boss 4-stack Chill after 1 turn
        const afterIntentSetup = enemiesRef.current.map((e) => {
          if (e.uid !== uid) return e;
          let endStatuses = decayGaleOnTurnEnd(e.statuses);
          if (e.tier === 'BOSS' && getStatusStacks(endStatuses, 'chill') >= 4) {
            endStatuses = setStatusStacks(endStatuses, 'chill', 0);
          }
          return {
            ...e,
            block: intent.block ?? 0,
            breakCount: Math.max(0, (e.breakCount ?? 0) - 1),
            statuses: endStatuses,
            intentIndex: (e.intentIndex + 1) % e.intents.length,
            lungeAnimKey: intent.damage ? e.lungeAnimKey + 1 : e.lungeAnimKey,
            guardAnimKey:
              intent.block && !intent.damage ? e.guardAnimKey + 1 : e.guardAnimKey,
            lastAnim: intent.damage ? ('lunge' as const) : ('guard' as const),
          };
        });
        enemiesRef.current = afterIntentSetup;
        setEnemies(afterIntentSetup);

        if (intent.block) {
          pushPopup(enemy.uid, `+${intent.block}`, 'block');
        }

        if (chilledAttackDamage !== undefined && intent.damage) {
          const hits = intent.hits ?? 1;
          for (let h = 0; h < hits; h++) {
            schedule(() => {
              if (endingRef.current) return;
              const attackerStillAlive = enemiesRef.current.some(
                (e) => e.uid === uid && !e.defeated
              );
              if (!attackerStillAlive) return;

              const raw = chilledAttackDamage;
              const currentBlk = heroBlockRef.current;
              const absorbed = Math.min(currentBlk, raw);
              const hpLoss = Math.max(0, raw - absorbed);
              const nextBlk = currentBlk - absorbed;
              const nextHp = Math.max(0, heroHpRef.current - hpLoss);

              heroBlockRef.current = nextBlk;
              heroHpRef.current = nextHp;
              setHeroBlock(nextBlk);
              setHeroHp(nextHp);
              onUpdateHp(nextHp);
              setHeroLastAnim('hit');
              setHeroHitKey((k) => k + 1);

              if (hpLoss > 0) {
                sfx.heroHit();
                pushPopup('hero', `-${hpLoss}`, 'damage');
              } else {
                sfx.blocked();
                pushPopup('hero', 'BLOCKED', 'block');
              }

              if (nextHp <= 0 && !endingRef.current) {
                endingRef.current = true;
                sfx.defeat();
                flashBanner('DEFEATED');
                schedule(() => onDefeat(), 760);
                return;
              }

              // "Reacts when hit" stances (Counter / Cinder Step) trigger once per attacking enemy
              if (h === 0) {
                const retDmg = heroRetaliateRef.current;
                const burnRet = heroBurnRetaliateRef.current;
                if (retDmg > 0 || burnRet > 0) {
                  const updatedAfterCounter = enemiesRef.current.map((e) => {
                    if (e.uid !== uid || e.defeated) return e;
                    let nextEnemyHp = e.hp;
                    let nextEnemyBlock = e.block;
                    let nextStatuses = e.statuses ?? {};
                    let retDefeated = false;

                    if (retDmg > 0) {
                      const markResult = consumeMarkOnHit(nextStatuses);
                      nextStatuses = markResult.nextStatuses;
                      const retAbsorbed =
                        markResult.markUsed > 0
                          ? 0
                          : Math.min(nextEnemyBlock, retDmg);
                      const retHpDmg = Math.max(0, retDmg - retAbsorbed);
                      nextEnemyHp = Math.max(0, nextEnemyHp - retHpDmg);
                      nextEnemyBlock = nextEnemyBlock - retAbsorbed;
                      retDefeated = nextEnemyHp <= 0;
                      pushPopup(e.uid, `-${retHpDmg}`, 'damage', 'COUNTER');
                    }

                    if (burnRet > 0 && !retDefeated) {
                      nextStatuses = addStatusStacks(nextStatuses, {
                        burn: burnRet,
                      });
                      pushPopup(e.uid, `+${burnRet} BURN`, 'damage', 'CINDER');
                    }

                    if (retDefeated) {
                      onStatEvent('enemy');
                      schedule(() => sfx.enemyDefeat(), 80);
                    }

                    return {
                      ...e,
                      hp: nextEnemyHp,
                      block: nextEnemyBlock,
                      statuses: nextStatuses,
                      frozen: retDefeated ? false : e.frozen,
                      defeated: retDefeated,
                      hitAnimKey: e.hitAnimKey + 1,
                      lastAnim: 'hit' as const,
                    };
                  });
                  enemiesRef.current = updatedAfterCounter;
                  setEnemies(updatedAfterCounter);
                  checkVictory(updatedAfterCounter);
                }
              }
            }, 140 + h * 200);
          }
        }
      }, delay);

      delay += 640;
    });

    // Return control to Player
    schedule(() => {
      if (endingRef.current || heroHpRef.current <= 0) return;
      const keptBlock = hasArtifact(artifacts, 'keep_half_block')
        ? Math.floor(heroBlockRef.current / 2)
        : 0;
      heroBlockRef.current = keptBlock;
      heroRetaliateRef.current = 0;
      heroBurnRetaliateRef.current = 0;
      actionsThisTurnRef.current = 0;
      setTurn((t) => t + 1);
      setHeroBlock(keptBlock);
      setHeroRetaliate(0);
      setHeroBurnRetaliate(0);
      setActionsThisTurn(0);
      if (keptBlock > 0) {
        pushPopup('hero', `+${keptBlock} KEPT`, 'block');
      }
      setEnergy(turnMaxEnergy);
      setAllOutUsedThisTurn(false);
      setGuardUsedThisTurn(false);
      freeActionsLeftRef.current = 0;
      setFreeActionsLeft(0);
      oneMoresThisTurnRef.current = 0;
      setOneMoresThisTurn(0);
      const resetTurnEnemies = enemiesRef.current.map((e) => ({
        ...e,
        oneMoreTriggeredThisTurn: false,
        deadeyeTriggeredThisTurn: false,
      }));
      enemiesRef.current = resetTurnEnemies;
      setEnemies(resetTurnEnemies);
      setPhase('PLAYER');
      flashBanner('PLAYER TURN');
    }, delay + 140);
  }, [
    artifacts,
    checkVictory,
    flashBanner,
    isPaused,
    onDefeat,
    onStatEvent,
    onUpdateHp,
    phase,
    pushPopup,
    schedule,
    turnMaxEnergy,
  ]);

  // Keyboard shortcuts: 1-3 abilities, 4 guard, E end turn, A all-out
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || isPaused || phase !== 'PLAYER' || endingRef.current) return;
      if (e.key === '1') {
        handleUseAbility(activeSkills[0]);
      } else if (e.key === '2') {
        handleUseAbility(activeSkills[1]);
      } else if (e.key === '3') {
        handleUseAbility(activeSkills[2]);
      } else if (e.key === '4') {
        handleGuard();
      } else if (e.key.toLowerCase() === 'e') {
        handleEndTurn();
      } else if (e.key.toLowerCase() === 'a' && allLivingDowned && !allOutUsedThisTurn) {
        handleAllOutAttack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeSkills,
    allLivingDowned,
    allOutUsedThisTurn,
    handleAllOutAttack,
    handleEndTurn,
    handleGuard,
    handleUseAbility,
    isPaused,
    phase,
  ]);

  const handleSelectEnemy = useCallback(
    (uid: string) => {
      if (isPaused || phase !== 'PLAYER') return;
      sfx.cardClick();
      setSelectedEnemyUid(uid);
    },
    [isPaused, phase]
  );

  // Sync Battle Hero & Enemy tarot cards into the 3D Paper Mario diorama
  useEffect(() => {
    setStageContent({
      mode: 'BATTLE',
      hero: {
        hero,
        oneMoreActive,
        lungeKey: heroLungeKey,
        hitKey: heroHitKey,
        guardKey: heroGuardKey,
        lastAnim: heroLastAnim,
      },
      enemies: enemies.map((e) => ({
        enemy: e,
        selected: e.uid === selectedEnemyUid,
      })),
      canTarget: !isPaused && phase === 'PLAYER',
      onSelectEnemy: handleSelectEnemy,
    });
  }, [
    enemies,
    handleSelectEnemy,
    hero,
    heroGuardKey,
    heroHitKey,
    heroLastAnim,
    heroLungeKey,
    isPaused,
    oneMoreActive,
    phase,
    selectedEnemyUid,
    setStageContent,
  ]);

  useEffect(() => {
    return () => {
      resetStageContent();
    };
  }, [resetStageContent]);

  // Position crisp DOM HUD overlays over the hovering 3D cards at 60fps without React re-renders
  useEffect(() => {
    if (webglUnavailable) return undefined;

    return subscribeAnchors((snap) => {
      const topClearance = snap.stageWidth < 640 ? 112 : 92;
      const bottomDeckReserve = snap.stageWidth < 640 ? 176 : 150;

      const applyAnchor = (
        el: HTMLDivElement | null | undefined,
        anchor: (typeof snap.hero) | undefined
      ) => {
        if (!el) return;
        if (!anchor || !anchor.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        el.style.opacity = '1';
        const left = anchor.x - anchor.widthPx * 0.5;
        const maxTop = Math.max(
          topClearance,
          snap.stageHeight - bottomDeckReserve - anchor.heightPx
        );
        const top = Math.max(topClearance, Math.min(maxTop, anchor.topY));
        el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
        el.style.width = `${anchor.widthPx.toFixed(1)}px`;
        el.style.height = `${anchor.heightPx.toFixed(1)}px`;
      };

      applyAnchor(heroHudSlotRef.current, snap.hero);
      Object.entries(snap.enemies).forEach(([uid, anchor]) => {
        applyAnchor(enemyHudSlotRefs.current[uid], anchor);
      });
    });
  }, [subscribeAnchors, webglUnavailable]);

  // Build compact column-based mini route strip matching the reference bottom parchment
  const routeSteps = useMemo(() => {
    const activeNode = mapNodes.find((n) => n.id === currentNodeId);
    const cols = [0, 1, 2, 3, 4, 5];
    return cols.map((col) => {
      const colNodes = mapNodes.filter((n) => n.col === col);
      const visited = colNodes.find((n) => n.visited);
      const isCurrent = activeNode?.col === col;
      const node = visited ?? colNodes[0];
      return {
        col,
        label:
          col === 0
            ? 'Start'
            : col === 5
            ? 'Boss'
            : node?.type === 'SHOP'
            ? 'Shop'
            : node?.type === 'ELITE'
            ? 'Elite'
            : 'Battle',
        type: node?.type ?? 'BATTLE',
        isCurrent,
        cleared: Boolean(visited?.cleared),
      };
    });
  }, [currentNodeId, mapNodes]);

  const outOfEnergyAndActions =
    phase === 'PLAYER' && energy === 0 && !oneMoreActive;
  const firstGuardIsFree =
    hasArtifact(artifacts, 'first_guard_free') && !guardUsedThisTurn;
  const guardCost = firstGuardIsFree || oneMoreActive ? 0 : 1;
  const canGuard = !isPaused && phase === 'PLAYER' && energy >= guardCost;
  const forceFirstAttackAoe =
    hasArtifact(artifacts, 'first_attack_aoe') && !firstAttackUsedThisBattle;

  const artifactStatusBadges = useMemo<Partial<Record<ArtifactId, string>>>(() => {
    const badges: Partial<Record<ArtifactId, string>> = {};
    if (hasArtifact(artifacts, 'first_guard_free')) {
      badges.first_guard_free = guardUsedThisTurn ? 'Used turn' : '0 EP ready';
    }
    if (hasArtifact(artifacts, 'double_one_more')) {
      badges.double_one_more = firstOneMoreUsedThisBattle ? 'Used' : '2 free ready';
    }
    if (hasArtifact(artifacts, 'all_out_keep_ep')) {
      badges.all_out_keep_ep = 'Active (keeps 1 EP)';
    }
    if (hasArtifact(artifacts, 'keep_half_block')) {
      badges.keep_half_block = 'Active (keeps 50% Block)';
    }
    if (hasArtifact(artifacts, 'heal_on_knockdown')) {
      badges.heal_on_knockdown = `${Math.max(0, 2 - knockdownHealsUsedThisBattle)}/2 left`;
    }
    if (hasArtifact(artifacts, 'shop_discount')) {
      badges.shop_discount = 'Active (25% off shops)';
    }
    if (hasArtifact(artifacts, 'start_first_down')) {
      badges.start_first_down = enemies.some((e) => e.tier === 'BOSS')
        ? 'Inactive on Bosses'
        : 'Triggered at start';
    }
    if (hasArtifact(artifacts, 'first_attack_aoe')) {
      badges.first_attack_aoe = firstAttackUsedThisBattle ? 'Used' : 'All ready';
    }
    return badges;
  }, [
    artifacts,
    enemies,
    firstAttackUsedThisBattle,
    firstOneMoreUsedThisBattle,
    guardUsedThisTurn,
    knockdownHealsUsedThisBattle,
  ]);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-2 py-2 sm:px-5 sm:py-3">
      {/* Top Perimeter HUD */}
      <div className="relative z-30 flex flex-col gap-1 min-w-0">
        <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-1.5 sm:gap-2">
          {/* Top-left compact obsidian Hero plaque */}
          <div className="tac-panel-dark flex items-center gap-2 sm:gap-2.5 rounded-[4px] border border-[#38bdf8]/40 px-2 py-1 sm:px-2.5 sm:py-1.5 shrink-0">
            <div className="h-8 w-8 sm:h-11 sm:w-11 overflow-hidden rounded-[3px] border border-[#38bdf8]/50 bg-[#e6ecf2] shrink-0">
              <HeroPortrait heroId={hero.id} className="h-full w-full object-cover" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-[#f4f7fa] font-mono tabular-nums">
                <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-[#dc3545] text-[#dc3545]" />
                <span>
                  {heroHp}/{maxHp}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] sm:text-[11px] font-bold text-[#38bdf8] font-mono tabular-nums">
                EP {energy}/{turnMaxEnergy}
                {freeActionsLeft > 1
                  ? ` · FREE ×${freeActionsLeft}`
                  : oneMoreActive
                  ? ' · FREE'
                  : ''}
              </div>
            </div>
          </div>

          {/* Reserved mobile slot so Pause + Mute never overlap the stage banner */}
          <div className="h-9 w-[82px] shrink-0 sm:hidden" aria-hidden="true" />

          {/* Top-center sleek obsidian telemetry header */}
          <div className="tac-panel-dark relative order-3 sm:order-none w-full sm:w-auto rounded-[4px] border border-[#263547] px-3 sm:px-7 py-1 sm:py-1.5 text-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#38bdf8]"
            />
            <div className="font-display text-xs sm:text-lg font-extrabold tracking-tight text-[#f4f7fa] leading-tight truncate sm:whitespace-nowrap">
              {stageLabel} · {areaName} · {roomTitle}
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-bold tracking-wide font-mono tabular-nums">
              <span
                className={
                  phase === 'ENEMY'
                    ? 'text-[#f87171]'
                    : oneMoreActive
                    ? 'text-[#f4b942]'
                    : 'text-[#38bdf8]'
                }
              >
                {phase === 'ENEMY'
                  ? 'TURN: ENEMY'
                  : freeActionsLeft > 1
                  ? `ONE MORE ×${freeActionsLeft}!`
                  : oneMoreActive
                  ? 'ONE MORE!'
                  : `TURN ${turn}`}
              </span>
              <span aria-hidden="true" className="text-[#4b5c6e]">|</span>
              <span className="inline-flex items-center gap-1 text-[#f4b942]">
                <Coins className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {gold}g
              </span>
              <span aria-hidden="true" className="sm:hidden text-[#4b5c6e]">|</span>
              <span className="sm:hidden inline-flex items-center gap-1 text-[#dce5ef]">
                <Sparkles className="h-3 w-3 text-[#f4b942]" />
                {stickers.length}
              </span>
            </div>
          </div>

          {/* Top-right stickers counter (keeps spacing balanced with Pause & Mute buttons) */}
          <div className="tac-panel-dark hidden sm:flex items-center gap-1.5 rounded-[4px] border border-[#263547] px-2.5 py-1.5 text-[11px] font-bold text-[#dce5ef] mr-24">
            <Sparkles className="h-3.5 w-3.5 text-[#f4b942]" />
            <span className="font-mono tabular-nums text-[#f4f7fa]">{stickers.length}</span>
            <span>Stickers</span>
          </div>
        </div>

        {/* Owned Artifacts Bar (tap for description popover) */}
        <ArtifactBar
          artifactIds={artifacts}
          artifactsList={artifactsList}
          compact
          statusBadges={artifactStatusBadges}
        />
      </div>

      {/* Center Stage Banner Flash */}
      {bannerText && (
        <div className="pointer-events-none fixed left-1/2 top-[22%] z-50 animate-ribbon-pop">
          <div className="tac-shadow-lg rounded-[4px] border-2 border-[#f4b942] bg-[#0f1722]/95 px-5 sm:px-8 py-1.5 sm:py-2 font-display text-lg sm:text-2xl font-extrabold tracking-wider text-[#f4b942] whitespace-nowrap">
            {bannerText}
          </div>
        </div>
      )}

      {/* Main Battle Field: 3D Floating Cards (projected HUD overlays) or 2D fallback */}
      <div
        onClick={() => {
          if (inspectedStatus?.pinned) setInspectedStatus(null);
        }}
        className={`relative z-10 flex flex-1 flex-col-reverse sm:flex-row items-center justify-start sm:items-end sm:justify-between sm:gap-3 md:gap-6 px-1 sm:px-3 md:px-10 lg:px-14 pb-0.5 sm:pb-4 md:pb-5 min-h-0 ${
          enemies.length >= 4 ? 'gap-1' : 'gap-1.5'
        }`}
      >
        {/* Floating Status Inspector Tooltip */}
        {liveInspectedStatus && (
          <div
            data-hud-interactive="true"
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-none absolute left-1/2 top-1 z-40 -translate-x-1/2"
          >
            <StatusTooltipCard
              enemyName={liveInspectedStatus.enemyName}
              statusId={liveInspectedStatus.statusId}
              stacks={liveInspectedStatus.stacks}
              pinned={liveInspectedStatus.pinned}
              onClose={() => setInspectedStatus(null)}
            />
          </div>
        )}

        {webglUnavailable && (
          <>
            {/* 2D Fallback Player Hero Card */}
            <div className="flex shrink-0 items-end justify-center">
              <HeroCombatCard
                hero={hero}
                hp={heroHp}
                maxHp={maxHp}
                block={heroBlock}
                retaliate={heroRetaliate}
                burnRetaliate={heroBurnRetaliate}
                energy={energy}
                maxEnergy={turnMaxEnergy}
                lungeKey={heroLungeKey}
                hitKey={heroHitKey}
                guardKey={heroGuardKey}
                lastAnim={heroLastAnim}
                oneMoreActive={oneMoreActive}
                compactMobile={enemies.length >= 4}
                popups={popups.filter((p) => p.targetId === 'hero')}
              />
            </div>

            {/* 2D Fallback Up to 4 Shadow Monster Cards */}
            <div
              className={`grid items-end justify-items-center gap-x-2.5 sm:flex sm:w-auto sm:flex-nowrap sm:items-end sm:justify-end sm:gap-2 md:gap-3 lg:gap-5 ${
                enemies.length <= 1 ? 'grid-cols-1' : 'grid-cols-2'
              } ${enemies.length >= 4 ? 'gap-y-0.5 pt-2 sm:pt-0' : 'gap-y-1'}`}
            >
              {enemies.map((enemy, idx) => (
                <EnemyCombatCard
                  key={enemy.uid}
                  enemy={enemy}
                  index={idx}
                  totalEnemies={enemies.length}
                  selected={enemy.uid === selectedEnemyUid}
                  canTarget={!isPaused && phase === 'PLAYER'}
                  inspectedStatus={liveInspectedStatus}
                  onInspectStatus={handleInspectStatus}
                  onLeaveStatus={handleLeaveStatus}
                  className={
                    enemies.length === 3 && idx === 2
                      ? 'col-span-2 justify-self-center sm:col-span-1'
                      : ''
                  }
                  onSelect={() => handleSelectEnemy(enemy.uid)}
                  popups={popups.filter((p) => p.targetId === enemy.uid)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Projected DOM HUD overlays anchored to the 3D Hero & Enemy cards */}
      {!webglUnavailable && (
        <div
          onClick={() => {
            if (inspectedStatus?.pinned) setInspectedStatus(null);
          }}
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          <div
            ref={heroHudSlotRef}
            className="pointer-events-none absolute left-0 top-0"
            style={{ opacity: 0, zIndex: 14 }}
          >
            <HeroStageHudOverlay
              hp={heroHp}
              maxHp={maxHp}
              block={heroBlock}
              retaliate={heroRetaliate}
              burnRetaliate={heroBurnRetaliate}
              energy={energy}
              maxEnergy={turnMaxEnergy}
              oneMoreActive={oneMoreActive}
              popups={popups.filter((p) => p.targetId === 'hero')}
            />
          </div>

          {enemies.map((enemy) => {
            const isSelected = enemy.uid === selectedEnemyUid;
            return (
              <div
                key={enemy.uid}
                ref={(el) => {
                  enemyHudSlotRefs.current[enemy.uid] = el;
                }}
                className="pointer-events-none absolute left-0 top-0"
                style={{ opacity: 0, zIndex: isSelected ? 24 : 15 }}
              >
                <EnemyStageHudOverlay
                  enemy={enemy}
                  totalEnemies={enemies.length}
                  selected={isSelected}
                  canTarget={!isPaused && phase === 'PLAYER'}
                  onSelect={() => handleSelectEnemy(enemy.uid)}
                  inspectedStatus={liveInspectedStatus}
                  onInspectStatus={handleInspectStatus}
                  onLeaveStatus={handleLeaveStatus}
                  popups={popups.filter((p) => p.targetId === enemy.uid)}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Action Deck + Sleek Route Progress Strip */}
      <div className="relative z-30 flex flex-col items-center gap-1.5 sm:gap-2 w-full">
        {/* Contextual ALL-OUT ATTACK button when every living enemy is DOWN! */}
        {allLivingDowned && !allOutUsedThisTurn && phase === 'PLAYER' && (
          <button
            type="button"
            disabled={isPaused}
            onClick={handleAllOutAttack}
            className="tac-btn mb-0.5 sm:mb-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] px-5 sm:px-7 py-1.5 sm:py-2 font-display text-sm sm:text-lg font-extrabold tracking-wide text-[#0f1722] ring-2 ring-[#f4b942]/50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 fill-[#dc3545] text-[#0f1722]" />
            <span>ALL-OUT ATTACK! (Key A)</span>
          </button>
        )}

        {/* Crisp Flat Tactical Action Cards (3x2 grid on phones; single row on desktop) */}
        <div className="grid w-full grid-cols-6 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-stretch sm:justify-center sm:gap-2.5">
          {activeSkills.map((ab, idx) => {
            const meta = ELEMENT_META[ab.element];
            const meta2 = ab.secondaryElement ? ELEMENT_META[ab.secondaryElement] : null;
            const cost = oneMoreActive ? 0 : ab.cost;
            const affordable = !isPaused && phase === 'PLAYER' && energy >= cost;
            const targetEnemy =
              enemies.find((e) => e.uid === selectedEnemyUid && !e.defeated) ??
              livingEnemies[0];
            const dmg = computeAbilityDamage(ab, undefined, undefined, targetEnemy);
            const isAoeAbility = Boolean(ab.aoe || forceFirstAttackAoe);
            const hitElements = ab.secondaryElement
              ? [ab.element, ab.secondaryElement]
              : [ab.element];
            const checkWeak = (enemy: EnemyInstance) => {
              if (enemy.downed || dmg <= 0) return false;
              const effWeak =
                ab.setWeakness && ab.setWeaknessBeforeHit
                  ? ab.setWeakness
                  : enemy.weakness;
              return hitElements.includes(effWeak);
            };
            const hitsWeakness = isAoeAbility
              ? livingEnemies.some(checkWeak)
              : Boolean(targetEnemy && checkWeak(targetEnemy));

            return (
              <button
                key={ab.id}
                type="button"
                disabled={!affordable}
                onClick={() => handleUseAbility(ab)}
                title={ab.description}
                className={`tac-btn relative col-span-2 flex min-h-[54px] sm:min-w-[148px] flex-col items-center justify-between rounded-[4px] border px-1.5 sm:px-3 pt-2 pb-1.5 sm:pb-2 text-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                  hitsWeakness && affordable
                    ? 'tac-panel-light border-[#f4b942] ring-2 ring-[#f4b942]/80 text-[#0f1722]'
                    : 'tac-panel-light border-[#c5d1de] hover:border-[#38bdf8] text-[#0f1722]'
                }`}
              >
                {/* Top Elemental Accent Strip */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[3px]"
                  style={{ backgroundColor: meta.bg }}
                />

                {/* Weak match callout */}
                {hitsWeakness && affordable && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-[2px] border border-[#0f1722] bg-[#dc3545] px-1.5 py-[1px] font-mono text-[8px] sm:text-[9px] font-extrabold tracking-wider text-[#f8fafc] whitespace-nowrap">
                    WEAK!
                  </span>
                )}

                <div className="flex w-full items-center justify-between gap-1 text-[9px] sm:text-[10px] font-mono font-bold text-[#4b5c6e]">
                  <span>[{idx + 1}]</span>
                  <span
                    className={`rounded-[2px] px-1 py-0.25 ${
                      oneMoreActive
                        ? 'bg-[#f4b942] text-[#0f1722]'
                        : 'bg-[#0f1722] text-[#38bdf8]'
                    }`}
                  >
                    {cost === 0 ? 'FREE' : `${cost} EP`}
                  </span>
                </div>

                <div className="mt-0.5 flex items-center gap-1 sm:gap-1.5 max-w-full">
                  <span
                    className="inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-[3px] border border-[#0f1722]/30"
                    style={{ backgroundColor: meta.bg, color: meta.color }}
                  >
                    <ElementIcon element={ab.element} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </span>
                  {meta2 && ab.secondaryElement && (
                    <span
                      className="inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-[3px] border border-[#0f1722]/30 -ml-1"
                      style={{ backgroundColor: meta2.bg, color: meta2.color }}
                    >
                      <ElementIcon
                        element={ab.secondaryElement}
                        className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      />
                    </span>
                  )}
                  <span className="font-display text-[11px] sm:text-sm font-extrabold text-[#0f1722] truncate sm:whitespace-nowrap">
                    {ab.name}
                  </span>
                </div>

                <div className="mt-0.5 text-[9px] sm:text-[10px] font-bold text-[#4b5c6e] whitespace-nowrap truncate max-w-full">
                  {dmg} {meta2 ? `${meta.label}/${meta2.label}` : meta.label}
                  {forceFirstAttackAoe && !ab.aoe
                    ? ' · All (1st)'
                    : ab.aoe
                    ? ' · All'
                    : ''}
                  {ab.ignoresBlock ? ' · No Block' : ''}
                  {ab.bonusBlock ? ` · +${ab.bonusBlock}B` : ''}
                  {ab.retaliateDamage ? ` · C${ab.retaliateDamage}` : ''}
                  {ab.retaliateBurn ? ` · Hit→+${ab.retaliateBurn} Burn` : ''}
                  {ab.markHighestAttackEnemy
                    ? ` · Top→+${ab.markHighestAttackEnemy} Mark`
                    : ''}
                  {(() => {
                    const statusEntries = getActiveStatusEntries(ab.applyStatuses);
                    const aoeEntries = getActiveStatusEntries(ab.aoeApplyStatuses);
                    const parts: string[] = [];
                    if (statusEntries.length > 0) {
                      parts.push(
                        statusEntries
                          .map(({ def, stacks }) => `+${stacks} ${def.name}`)
                          .join(' ')
                      );
                    }
                    if (aoeEntries.length > 0) {
                      parts.push(
                        `All ${aoeEntries
                          .map(({ def, stacks }) => `+${stacks} ${def.name}`)
                          .join(' ')}`
                      );
                    }
                    return parts.length > 0 ? ` · ${parts.join(' · ')}` : '';
                  })()}
                </div>
              </button>
            );
          })}

          {/* Guard Button */}
          <button
            type="button"
            disabled={!canGuard}
            onClick={handleGuard}
            className="tac-btn tac-panel-dark relative col-span-3 flex min-h-[50px] sm:min-w-[126px] flex-col items-center justify-between rounded-[4px] border border-[#10b981]/50 hover:border-[#34d399] px-2 sm:px-3 pt-2 pb-1.5 sm:pb-2 text-center text-[#f4f7fa] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] rounded-t-[3px] bg-[#10b981]"
            />
            <div className="flex w-full items-center justify-between text-[9px] sm:text-[10px] font-mono font-bold text-[#9bb0c4]">
              <span>[4]</span>
              <span className={guardCost === 0 ? 'text-[#f4b942]' : 'text-[#38bdf8]'}>
                {firstGuardIsFree ? '0 EP (1st)' : guardCost === 0 ? 'FREE' : '1 EP'}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-[3px] bg-[#10b981]/20 border border-[#10b981]/50 text-[#34d399]">
                <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </span>
              <span className="font-display text-xs sm:text-sm font-extrabold text-[#f4f7fa] whitespace-nowrap">
                Guard
              </span>
            </div>
            <div className="mt-0.5 text-[9px] sm:text-[10px] font-bold text-[#34d399] whitespace-nowrap">
              +{hero.guardBlock + mods.guardBlock} Block
            </div>
          </button>

          {/* End Turn Button */}
          <button
            type="button"
            disabled={isPaused || phase !== 'PLAYER'}
            onClick={handleEndTurn}
            className={`tac-btn relative col-span-3 flex min-h-[50px] sm:min-w-[120px] flex-col items-center justify-center rounded-[4px] border px-2 sm:px-3 py-1.5 sm:py-2 text-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
              outOfEnergyAndActions
                ? 'border-[#0f1722] bg-[#f4b942] hover:bg-[#f7c85c] text-[#0f1722] ring-2 ring-[#f4b942]/75'
                : 'tac-panel-dark border-[#263547] hover:border-[#38bdf8] text-[#f4f7fa]'
            }`}
          >
            <span className="text-[9px] sm:text-[10px] font-mono font-bold opacity-75">[E]</span>
            <div className="flex items-center gap-1 font-display text-xs sm:text-sm font-extrabold whitespace-nowrap">
              <CornerDownLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>End Turn</span>
            </div>
          </button>
        </div>

        {/* Sleek Obsidian Horizontal Route Progress Strip */}
        <div className="tac-panel-dark hidden sm:flex items-center gap-2 sm:gap-3.5 rounded-[4px] px-5 py-1.5">
          {routeSteps.map((step, i) => (
            <React.Fragment key={step.col}>
              <div
                className={`flex items-center gap-1 font-mono text-[10px] font-bold tracking-wide whitespace-nowrap ${
                  step.isCurrent
                    ? 'text-[#38bdf8]'
                    : step.cleared
                    ? 'text-[#34d399]'
                    : 'text-[#64748b]'
                }`}
              >
                {step.type === 'SHOP' ? (
                  <Store className="h-3 w-3" />
                ) : step.type === 'ELITE' || step.type === 'BOSS' ? (
                  <Skull className="h-3 w-3" />
                ) : step.type === 'BATTLE' ? (
                  <Swords className="h-3 w-3" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-current" />
                )}
                <span>{step.isCurrent ? `${step.label} (Now)` : step.label}</span>
              </div>
              {i < routeSteps.length - 1 && (
                <span aria-hidden="true" className="h-px w-4 bg-[#263547]" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
