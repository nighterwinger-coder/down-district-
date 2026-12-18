export type ScreenState =
  | 'TITLE'
  | 'CHARACTER_SELECT'
  | 'MAP'
  | 'BATTLE'
  | 'VICTORY_DRAFT'
  | 'ARTIFACT_DRAFT'
  | 'SKILL_DRAFT'
  | 'AREA_CHOICE'
  | 'REST_SHOP'
  | 'EVENT'
  | 'RUN_VICTORY'
  | 'GAME_OVER';

export type ElementType = 'FIRE' | 'SLASH' | 'PIERCE' | 'ICE' | 'LIGHTNING' | 'WIND';

export type NodeType = 'START' | 'BATTLE' | 'ELITE' | 'SHOP' | 'EVENT' | 'BOSS';

export type DioramaMood = 'DAY_ALLEY' | 'DUSK_ELITE' | 'MIDNIGHT_BOSS' | 'WARM_SHOP';

export type StatusId = 'burn' | 'bleed' | 'mark' | 'chill' | 'shock' | 'gale';

export type StatusStacks = Partial<Record<StatusId, number>>;

export type StatusTrigger =
  | 'TURN_START'
  | 'ON_ATTACK'
  | 'ON_HIT_RECEIVED'
  | 'ON_STACK_THRESHOLD'
  | 'ON_WEAKNESS_HIT';

export type StatusDecayRule =
  | 'HALF_ROUND_UP'
  | 'MINUS_ONE'
  | 'CONSUME_ALL'
  | 'CLEAR_ON_TRIGGER'
  | 'MINUS_ONE_TURN_END';

export interface StatusDefinition {
  id: StatusId;
  name: string;
  icon: 'flame' | 'droplet' | 'crosshair' | 'snowflake' | 'zap' | 'wind';
  maxStacks: number;
  trigger: StatusTrigger;
  triggerLabel: string;
  decayRule: StatusDecayRule;
  decayLabel: string;
  description: string;
  color: string;
  bg: string;
  border: string;
}

export type HeroId =
  | 'mina'
  | 'cole'
  | 'bram'
  | 'pyromancer'
  | 'frostwarden'
  | 'marksman';

export type HeroPassiveId = 'stoke_flames' | 'permafrost' | 'deadeye';

export interface Ability {
  id: string;
  name: string;
  slot: 'STRIKE' | 'SPECIAL' | 'HEAVY';
  element: ElementType;
  secondaryElement?: ElementType;
  cost: number;
  damage: number;
  aoe?: boolean;
  bonusBlock?: number;
  setWeakness?: ElementType;
  setWeaknessBeforeHit?: boolean;
  damagePerActionThisTurn?: number;
  useBlockAsDamage?: boolean;
  retaliateDamage?: number;
  retaliateBurn?: number;
  ignoresBlock?: boolean;
  bonusDmgPerBurnHalf?: boolean;
  bonusDmgPerChill?: number;
  consumeChill?: boolean;
  weaknessOrDownMult?: number;
  applyStatuses?: StatusStacks;
  applyStatusesOnWeakness?: StatusStacks;
  aoeApplyStatuses?: StatusStacks;
  markHighestAttackEnemy?: number;
  description: string;
}

export interface HeroDefinition {
  id: HeroId;
  name: string;
  title: string;
  tagline: string;
  maxHp: number;
  maxEnergy: number;
  guardBlock: number;
  accentColor: string;
  passive?: {
    id: HeroPassiveId;
    name: string;
    description: string;
  };
  abilities: [Ability, Ability, Ability];
}

export type EnemyArtId =
  | 'alley_imp'
  | 'tin_hound'
  | 'cinder_moth'
  | 'slate_stalker'
  | 'gutter_brute'
  | 'neon_phantom'
  | 'lampblack_sovereign'
  | 'dock_crab'
  | 'fog_eel'
  | 'tar_gull'
  | 'sleet_heron'
  | 'crane_warden'
  | 'harbor_leviathan'
  | 'hedge_sprite'
  | 'terracotta_potter'
  | 'wind_beetle'
  | 'spark_mantis'
  | 'trellis_knight'
  | 'squall_sentinel'
  | 'greenhouse_monarch';

export interface EnemyIntent {
  kind: 'ATTACK' | 'MULTI' | 'DEFEND_BUFF' | 'HEAVY';
  damage?: number;
  hits?: number;
  block?: number;
  label: string;
}

export interface EnemyTemplate {
  id: string;
  artId: EnemyArtId;
  name: string;
  tier: 'NORMAL' | 'ELITE' | 'BOSS';
  maxHp: number;
  breakMax: number;
  weakness: ElementType;
  goldValue: number;
  intents: EnemyIntent[];
}

export interface EnemyInstance extends EnemyTemplate {
  uid: string;
  hp: number;
  block: number;
  breakCount?: number;
  statuses?: StatusStacks;
  intentIndex: number;
  downed: boolean;
  frozen?: boolean;
  defeated: boolean;
  hitAnimKey: number;
  lungeAnimKey: number;
  guardAnimKey: number;
  lastAnim?: 'lunge' | 'hit' | 'guard';
  oneMoreTriggeredThisTurn?: boolean;
  deadeyeTriggeredThisTurn?: boolean;
  steady?: boolean;
}

export type EnemyRole = 'tank' | 'striker' | 'support';

export interface MapNode {
  id: string;
  col: number;
  row: number;
  yPercent: number; // Vertical position inside blueprint map (15..85)
  type: NodeType;
  label: string;
  nextIds: string[];
  visited: boolean;
  cleared: boolean;
  fourEnemyFight?: boolean;
  enemyIds?: string[];
  enemyNames?: string[];
}

export interface StickerEffect {
  allDmg?: number;
  strikeDmg?: number;
  fireDmg?: number;
  slashDmg?: number;
  pierceDmg?: number;
  weaknessMultBonus?: number;
  guardBlock?: number;
  maxHp?: number;
  startEnergy?: number;
  startBlock?: number;
  goldBonusPct?: number;
  postBattleHeal?: number;
  allOutBonus?: number;
}

export interface UpgradeSticker {
  id: string;
  name: string;
  summary: string;
  rarity: 'COMMON' | 'RARE';
  icon:
    | 'flame'
    | 'scissors'
    | 'needle'
    | 'shield'
    | 'lantern'
    | 'stamp'
    | 'whistle'
    | 'coin'
    | 'bookmark'
    | 'knuckles'
    | 'armor'
    | 'star';
  tint: string;
  cost: number;
  effect: StickerEffect;
}

export type ArtifactId =
  | 'first_guard_free'
  | 'double_one_more'
  | 'all_out_keep_ep'
  | 'keep_half_block'
  | 'heal_on_knockdown'
  | 'shop_discount'
  | 'start_first_down'
  | 'first_attack_aoe';

export interface ArtifactDefinition {
  id: ArtifactId;
  name: string;
  summary: string;
  icon: 'pass' | 'watch' | 'fuse' | 'buckle' | 'salve' | 'stamp' | 'flashbulb' | 'chalk';
  tint: string;
}

export interface DamagePopup {
  id: string;
  targetId: 'hero' | string; // 'hero' or enemy uid
  text: string;
  subtext?: string;
  variant: 'damage' | 'weak' | 'block' | 'heal' | 'one-more' | 'energy';
  offsetX: number;
}

export interface RunStats {
  enemiesDefeated: number;
  knockdowns: number;
  oneMores: number;
  allOuts: number;
  totalGoldEarned: number;
  roomsCleared: number;
}

export interface BattleSnapshot {
  enemies: EnemyInstance[];
  heroHp: number;
  heroBlock: number;
  energy: number;
  turn: number;
  oneMoreActive: boolean;
  freeActionsLeft?: number;
  oneMoresThisTurn?: number;
  actionsThisTurn?: number;
  heroRetaliate?: number;
  heroBurnRetaliate?: number;
  allOutUsedThisTurn?: boolean;
  guardUsedThisTurn?: boolean;
  firstOneMoreUsedThisBattle?: boolean;
  knockdownHealsUsedThisBattle?: number;
  firstAttackUsedThisBattle?: boolean;
  selectedEnemyUid: string;
}

export interface ShopSnapshot {
  rested: boolean;
  boughtIds: string[];
  tonicBought: boolean;
  skillBought?: boolean;
}

export interface EventSnapshot {
  nodeId: string;
  outcome: 'DECISION' | 'AMBUSH' | 'MERCHANT' | 'MINI_BOSS';
  eventId?: string;
  offeredSkillId?: string;
  resolved?: boolean;
  chosenChoiceId?: string;
  resultText?: string;
  resultSummary?: string;
}

export interface RunDataSnapshot {
  heroes: HeroDefinition[];
  heroExtraSkills: Record<string, Ability[]>;
  generalExtraSkills: Ability[];
  enemyTemplates: Record<string, EnemyTemplate>;
  artifacts: ArtifactDefinition[];
}

export interface SavedRun {
  version: 1;
  savedAt: string;
  screen:
    | 'MAP'
    | 'BATTLE'
    | 'VICTORY_DRAFT'
    | 'ARTIFACT_DRAFT'
    | 'SKILL_DRAFT'
    | 'AREA_CHOICE'
    | 'REST_SHOP'
    | 'EVENT';
  selectedHeroId: HeroDefinition['id'];
  equippedSkillIds?: string[];
  hp: number;
  maxHp: number;
  gold: number;
  stickers: UpgradeSticker[];
  artifacts?: ArtifactId[];
  mapNodes: MapNode[];
  currentNodeId: string;
  stats: RunStats;
  roomTitle: string;
  stageLabel: string;
  draftChoices: UpgradeSticker[];
  artifactDraftChoices?: ArtifactId[];
  pendingArtifactDraft?: boolean;
  skillDraftIds?: string[];
  pendingSkillDraft?: boolean;
  shopStickers: UpgradeSticker[];
  shopSkillId?: string;
  lastBattleGold: number;
  lastBattleHeal: number;
  battleSnapshot?: BattleSnapshot;
  shopSnapshot?: ShopSnapshot;
  eventSnapshot?: EventSnapshot;
  activeBattleKind?: 'NORMAL' | 'ELITE' | 'BOSS' | 'AMBUSH' | 'MINI_BOSS';
  lastBattleKind?: 'NORMAL' | 'ELITE' | 'BOSS' | 'AMBUSH' | 'MINI_BOSS';
  areaNumber?: number;
  pendingNextArea?: number;
  pendingChoice?: boolean;
  visitOrder?: number[];
  areaChoices?: number[];
  rngSeed?: number;
  rngState?: number;
  runSnapshot?: RunDataSnapshot;
}

