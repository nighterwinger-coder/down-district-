import { UpgradeSticker } from './types';

export type EventOutcomeKind = 'DECISION' | 'AMBUSH' | 'MERCHANT' | 'MINI_BOSS';

export interface EventOutcomeWeight {
  kind: EventOutcomeKind;
  weight: number;
}

export const EVENT_OUTCOME_WEIGHTS: EventOutcomeWeight[] = [
  { kind: 'DECISION', weight: 50 },
  { kind: 'AMBUSH', weight: 25 },
  { kind: 'MERCHANT', weight: 15 },
  { kind: 'MINI_BOSS', weight: 10 },
];

export interface EventChoiceCost {
  hp?: number;
  gold?: number;
  maxHp?: number;
  loseSticker?: boolean;
}

export interface EventChoiceReward {
  hp?: number;
  gold?: number;
  maxHp?: number;
  gainRandomSticker?: boolean;
  gainRareSticker?: boolean;
  gainSkill?: boolean;
}

export interface DecisionEventChoice {
  id: string;
  label: string;
  description: string;
  cost?: EventChoiceCost;
  reward?: EventChoiceReward;
  resultText: string;
}

export interface DecisionEventDefinition {
  id: string;
  title: string;
  prompt: string;
  icon: 'lantern' | 'briefcase' | 'scissors' | 'ticket' | 'scale' | 'tea' | 'book';
  choices: [DecisionEventChoice, DecisionEventChoice] | [DecisionEventChoice, DecisionEventChoice, DecisionEventChoice];
}

export const DECISION_EVENTS: DecisionEventDefinition[] = [
  {
    id: 'roadside_shrine',
    title: 'Roadside Lantern Shrine',
    prompt:
      'A paper shrine glows beneath a rusted downspout, tucked with folded IOUs and wax seals. A brass slot glints beside a tiny offering bowl.',
    icon: 'lantern',
    choices: [
      {
        id: 'offer_gold',
        label: 'Leave a Coin Offering',
        description: 'Slip gold into the brass slot for a blessed deck sticker.',
        cost: { gold: 35 },
        reward: { gainRandomSticker: true },
        resultText: 'The lantern brightens and drops a freshly stamped sticker into your palm.',
      },
      {
        id: 'offer_vitality',
        label: 'Light the Wick With Effort',
        description: 'Strain against the wind to relight the flame and harden your resolve.',
        cost: { hp: 12 },
        reward: { maxHp: 10 },
        resultText: 'Your hands sting from the heat, but a warm steadiness settles into your chest.',
      },
      {
        id: 'bow_and_rest',
        label: 'Rest Beneath the Eaves',
        description: 'Pause a moment out of the draft before moving on.',
        reward: { hp: 8 },
        resultText: 'A quiet breath under the warm glow eases your bruises.',
      },
    ],
  },
  {
    id: 'lost_satchel',
    title: "Courier's Lost Satchel",
    prompt:
      'A locked leather satchel sits propped against a cardboard stoop. Something heavy clinks inside, while a postal seal dangles from the strap.',
    icon: 'briefcase',
    choices: [
      {
        id: 'pry_clasp',
        label: 'Force the Brass Clasp',
        description: 'Snap the rusted latch open bare-handed to claim the coins inside.',
        cost: { hp: 14 },
        reward: { gold: 65 },
        resultText: 'The latch snaps back against your knuckles, spilling a hefty pouch of gold.',
      },
      {
        id: 'pawn_sticker',
        label: 'Trade a Sticker to the Fence',
        description: 'Hand a passerby one of your deck stickers for the contents.',
        cost: { loseSticker: true },
        reward: { gold: 110 },
        resultText: 'A shadowy courier swaps your sticker for a heavy tin of district coins.',
      },
      {
        id: 'return_satchel',
        label: 'Slide It to the Drop Box',
        description: 'Leave the bag intact and collect the small postal reward.',
        reward: { gold: 20 },
        resultText: 'The clerk stamps your hand with a modest finder’s fee.',
      },
    ],
  },
  {
    id: 'paper_tailor',
    title: 'Midnight Paper Tailor',
    prompt:
      'Through a glowing cellar window, a tailor trims heavy cardstock coats with humming brass shears. “Everything has a stitch price.”',
    icon: 'scissors',
    choices: [
      {
        id: 'reinforce_coat',
        label: 'Reinforce Your Coat',
        description: 'Pay for double-layered cardboard lining and fresh stitching.',
        cost: { gold: 45 },
        reward: { maxHp: 12, hp: 12 },
        resultText: 'The tailor bastes crisp brown reinforcement panels right into your jacket.',
      },
      {
        id: 'swap_rare',
        label: 'Commission a Rare Seal',
        description: 'Trade one existing sticker to have a rare seal pressed in its place.',
        cost: { loseSticker: true },
        reward: { gainRareSticker: true },
        resultText: 'She peels away an old seal and irons a glittering rare sticker onto your deck.',
      },
      {
        id: 'mend_tears',
        label: 'Take Free Scrap Tape',
        description: 'Patch up your worst scrapes and continue down the block.',
        reward: { hp: 10 },
        resultText: 'A strip of kraft tape keeps the worst tears neat and sturdy.',
      },
    ],
  },
  {
    id: 'iron_tollgate',
    title: 'Streetcar Tollgate',
    prompt:
      'A folded iron gate blocks the shortcut across the tracks. A sleepy conductor taps his brass punch beside a narrow side alley.',
    icon: 'ticket',
    choices: [
      {
        id: 'pay_fare',
        label: 'Buy a First-Class Seat',
        description: 'Pay the fare to ride and catch your breath in the heated cab.',
        cost: { gold: 30 },
        reward: { hp: 28 },
        resultText: 'Warm cushions and a quiet ride melt the stiffness out of your shoulders.',
      },
      {
        id: 'squeeze_gate',
        label: 'Squeeze Under the Gate',
        description: 'Scrape past the sharp iron spikes to snag a loose conductor charm.',
        cost: { hp: 15 },
        reward: { gainRandomSticker: true },
        resultText: 'You tear past with a bruised rib, clutching a shiny deck sticker.',
      },
      {
        id: 'pick_coins',
        label: 'Check the Coin Return',
        description: 'Skirt around the long way and check the rattling slot on your way past.',
        reward: { gold: 15 },
        resultText: 'A handful of forgotten tokens clink cleanly into your pocket.',
      },
    ],
  },
  {
    id: 'gilded_pawn',
    title: 'Gilded Pawn Table',
    prompt:
      'A velvet-draped card table sits right under a flickering streetlamp. Its brass balance scale asks for something lasting in exchange for treasure.',
    icon: 'scale',
    choices: [
      {
        id: 'pawn_vitality_gold',
        label: 'Sell Vitality for Gold',
        description: 'Trade part of your maximum durability for a glittering pile of coins.',
        cost: { maxHp: 10 },
        reward: { gold: 100 },
        resultText: 'The brass scale tips cleanly, leaving you lighter—and far richer.',
      },
      {
        id: 'pawn_vitality_rare',
        label: 'Sell Vitality for a Rare Seal',
        description: 'Give up lasting stamina to claim a rare upgrade sticker.',
        cost: { maxHp: 12 },
        reward: { gainRareSticker: true },
        resultText: 'The dealer presses a rare crimson-foiled sticker directly onto your card sleeve.',
      },
      {
        id: 'tip_hat',
        label: 'Walk Away Quickly',
        description: 'Refuse the bargain and scoop a stray coin off the curb.',
        reward: { gold: 15 },
        resultText: 'You keep your strength intact and pocket a loose coin from the gutter.',
      },
    ],
  },
  {
    id: 'rainwater_tea',
    title: 'Lantern Tea Cart',
    prompt:
      'Steam curls from a wooden handcart painted in warm ochre stripes. The vendor smiles, waving a ladle over fragrant spiced cider and ginger tea.',
    icon: 'tea',
    choices: [
      {
        id: 'buy_tea',
        label: 'Order a Full Thermos',
        description: 'Spend gold for a rich hot brew that mends deep wounds.',
        cost: { gold: 25 },
        reward: { hp: 32 },
        resultText: 'Sweet steam and ginger heat bring color right back into your cheeks.',
      },
      {
        id: 'free_sample',
        label: 'Accept a Sample Cup',
        description: 'Warm your fingers with a small free cup before heading back out.',
        reward: { hp: 8 },
        resultText: 'A quick sip of spiced ginger tea takes the chill off your hands.',
      },
      {
        id: 'trade_sticker_tea',
        label: 'Trade a Sticker for Secret Blend',
        description: 'Swap one sticker for a fortified tonic that raises your Max HP.',
        cost: { loseSticker: true },
        reward: { maxHp: 15, hp: 20 },
        resultText: 'The vendor’s secret root tea fortifies your whole frame for the road ahead.',
      },
    ],
  },
  {
    id: 'lantern_manual',
    title: "Lantern Master's Folio",
    prompt:
      'Tucked inside a dry tin mailbox sits a dog-eared sparring folio inked in gold leaf. Crisp tactical diagrams show a technique matched to your craft.',
    icon: 'book',
    choices: [
      {
        id: 'study_technique',
        label: 'Drill the Signature Technique',
        description: 'Run the demanding footwork until the new skill is muscle memory.',
        cost: { hp: 10 },
        reward: { gainSkill: true },
        resultText: 'Your muscles ache from the drill, but the new technique slots cleanly into your stance.',
      },
      {
        id: 'charcoal_notes',
        label: 'Buy Margin Annotations',
        description: 'Drop coins into the tin for the posture diagrams tucked in the back.',
        cost: { gold: 30 },
        reward: { maxHp: 10 },
        resultText: 'A folded guard stance diagram lets you brace harder against heavy blows.',
      },
      {
        id: 'leave_folio',
        label: 'Pocket the Brass Bookmark',
        description: 'Leave the manual undisturbed and take the heavy bookmark left beside it.',
        reward: { gold: 18 },
        resultText: 'You set the folio back gently and pocket the solid brass clip.',
      },
    ],
  },
];

export function rollEventOutcome(rng: () => number = Math.random): EventOutcomeKind {
  const totalWeight = EVENT_OUTCOME_WEIGHTS.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * totalWeight;
  for (const entry of EVENT_OUTCOME_WEIGHTS) {
    roll -= entry.weight;
    if (roll < 0) return entry.kind;
  }
  return 'DECISION';
}

export function pickRandomDecisionEvent(
  rng: () => number = Math.random
): DecisionEventDefinition {
  const idx = Math.floor(rng() * DECISION_EVENTS.length);
  return DECISION_EVENTS[Math.max(0, Math.min(DECISION_EVENTS.length - 1, idx))];
}

export function getDecisionEventById(id?: string): DecisionEventDefinition | null {
  if (!id) return null;
  return DECISION_EVENTS.find((ev) => ev.id === id) ?? null;
}

export function formatEventCost(cost?: EventChoiceCost): string {
  if (!cost) return 'No cost';
  const parts: string[] = [];
  if (cost.hp) parts.push(`-${cost.hp} HP`);
  if (cost.maxHp) parts.push(`-${cost.maxHp} Max HP`);
  if (cost.gold) parts.push(`-${cost.gold} Gold`);
  if (cost.loseSticker) parts.push('Lose 1 Sticker');
  return parts.length > 0 ? parts.join(' · ') : 'No cost';
}

export function formatEventReward(reward?: EventChoiceReward): string {
  if (!reward) return 'Nothing';
  const parts: string[] = [];
  if (reward.hp) parts.push(`+${reward.hp} HP`);
  if (reward.maxHp) parts.push(`+${reward.maxHp} Max HP`);
  if (reward.gold) parts.push(`+${reward.gold} Gold`);
  if (reward.gainRareSticker) parts.push('+1 Rare Sticker');
  else if (reward.gainRandomSticker) parts.push('+1 Sticker');
  if (reward.gainSkill) parts.push('+1 Skill');
  return parts.length > 0 ? parts.join(' · ') : 'Nothing';
}

export interface EventPlayerResources {
  hp: number;
  maxHp: number;
  gold: number;
  stickerCount: number;
}

export function getChoiceDisableReason(
  choice: DecisionEventChoice,
  resources: EventPlayerResources
): string | null {
  const c = choice.cost;
  if (!c) return null;
  if (c.gold && resources.gold < c.gold) {
    return `Need ${c.gold}g`;
  }
  if (c.hp && resources.hp <= c.hp) {
    return `Need >${c.hp} HP`;
  }
  if (c.maxHp && resources.maxHp <= c.maxHp) {
    return `Need >${c.maxHp} Max HP`;
  }
  if (c.loseSticker && resources.stickerCount <= 0) {
    return 'No stickers';
  }
  return null;
}

export function canAffordEventChoice(
  choice: DecisionEventChoice,
  resources: EventPlayerResources
): boolean {
  return getChoiceDisableReason(choice, resources) === null;
}

export interface EventResolutionResult {
  hp: number;
  maxHp: number;
  gold: number;
  lostSticker: UpgradeSticker | null;
  gainedSticker: UpgradeSticker | null;
  summaryParts: string[];
}

export function resolveEventChoice(
  choice: DecisionEventChoice,
  state: {
    hp: number;
    maxHp: number;
    gold: number;
    stickers: UpgradeSticker[];
  },
  stickerPool: UpgradeSticker[],
  rng: () => number = Math.random
): EventResolutionResult {
  let hp = state.hp;
  let maxHp = state.maxHp;
  let gold = state.gold;
  let lostSticker: UpgradeSticker | null = null;
  let gainedSticker: UpgradeSticker | null = null;
  const summaryParts: string[] = [];

  // Apply costs first (enforcing hard floor of 1 HP)
  if (choice.cost?.hp) {
    const nextHp = Math.max(1, hp - choice.cost.hp);
    const actualLoss = hp - nextHp;
    hp = nextHp;
    if (actualLoss > 0) summaryParts.push(`-${actualLoss} HP`);
  }
  if (choice.cost?.maxHp) {
    maxHp = Math.max(1, maxHp - choice.cost.maxHp);
    hp = Math.max(1, Math.min(maxHp, hp));
    summaryParts.push(`-${choice.cost.maxHp} Max HP`);
  }
  if (choice.cost?.gold) {
    const actualLoss = Math.min(gold, choice.cost.gold);
    gold = Math.max(0, gold - choice.cost.gold);
    if (actualLoss > 0) summaryParts.push(`-${actualLoss}g`);
  }
  if (choice.cost?.loseSticker && state.stickers.length > 0) {
    const idx = Math.floor(rng() * state.stickers.length);
    lostSticker = state.stickers[idx] ?? state.stickers[0];
    summaryParts.push(`Lost ${lostSticker.name}`);
    if (lostSticker.effect.maxHp) {
      maxHp = Math.max(1, maxHp - lostSticker.effect.maxHp);
      hp = Math.max(1, Math.min(maxHp, hp));
      summaryParts.push(`-${lostSticker.effect.maxHp} Max HP`);
    }
  }

  // Apply rewards
  if (choice.reward?.maxHp) {
    maxHp += choice.reward.maxHp;
    summaryParts.push(`+${choice.reward.maxHp} Max HP`);
  }
  if (choice.reward?.hp) {
    const healed = Math.max(0, Math.min(maxHp, hp + choice.reward.hp) - hp);
    hp = Math.min(maxHp, hp + choice.reward.hp);
    summaryParts.push(`+${healed > 0 ? healed : 0} HP`);
  }
  if (choice.reward?.gold) {
    gold += choice.reward.gold;
    summaryParts.push(`+${choice.reward.gold}g`);
  }

  if (choice.reward?.gainRareSticker || choice.reward?.gainRandomSticker) {
    const excludedIds = new Set(state.stickers.map((s) => s.id));
    const wantRare = Boolean(choice.reward.gainRareSticker);
    let candidates = stickerPool.filter(
      (s) => !excludedIds.has(s.id) && (!wantRare || s.rarity === 'RARE')
    );
    if (candidates.length === 0 && wantRare) {
      candidates = stickerPool.filter((s) => !excludedIds.has(s.id));
    }
    if (candidates.length === 0) {
      candidates = stickerPool.filter(
        (s) => s.id !== lostSticker?.id && (!wantRare || s.rarity === 'RARE')
      );
    }
    if (candidates.length === 0) {
      candidates = stickerPool.filter((s) => s.id !== lostSticker?.id);
    }
    if (candidates.length === 0) {
      candidates = stickerPool;
    }
    if (candidates.length > 0) {
      const idx = Math.floor(rng() * candidates.length);
      gainedSticker = candidates[idx];
      if (gainedSticker.effect.maxHp) {
        maxHp += gainedSticker.effect.maxHp;
        hp = Math.min(maxHp, hp + gainedSticker.effect.maxHp);
      }
      summaryParts.push(`Gained ${gainedSticker.name}`);
    }
  }

  // Final hard invariant: never let HP drop below 1
  hp = Math.max(1, Math.min(maxHp, hp));

  return {
    hp,
    maxHp,
    gold,
    lostSticker,
    gainedSticker,
    summaryParts,
  };
}
