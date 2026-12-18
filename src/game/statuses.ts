import { StatusDefinition, StatusId, StatusStacks } from './types';

export const STATUSES: StatusDefinition[] = [
  {
    id: 'burn',
    name: 'Burn',
    icon: 'flame',
    maxStacks: 8,
    trigger: 'TURN_START',
    triggerLabel: 'Start of Enemy Turn',
    decayRule: 'HALF_ROUND_UP',
    decayLabel: 'Loses half (rounded up)',
    description:
      'Fire hits add 2 Burn (max 8). At the start of its turn, the enemy takes damage equal to its stacks, then loses half, rounded up.',
    color: '#9c2d17',
    bg: '#f8d8c8',
    border: '#c95a33',
  },
  {
    id: 'bleed',
    name: 'Bleed',
    icon: 'droplet',
    maxStacks: 6,
    trigger: 'ON_ATTACK',
    triggerLabel: 'When Enemy Attacks',
    decayRule: 'MINUS_ONE',
    decayLabel: 'Loses 1 stack',
    description:
      'Slash hits add 1 Bleed (max 6). When the enemy attacks, it takes 2 damage per stack, then loses 1.',
    color: '#7e1d2f',
    bg: '#f4d2d9',
    border: '#b04258',
  },
  {
    id: 'mark',
    name: 'Mark',
    icon: 'crosshair',
    maxStacks: 3,
    trigger: 'ON_HIT_RECEIVED',
    triggerLabel: 'Next Hit Received',
    decayRule: 'CONSUME_ALL',
    decayLabel: 'Uses up all stacks',
    description:
      'Pierce hits add 1 Mark (max 3). The next hit on the enemy ignores its Block and uses up all Mark stacks.',
    color: '#5a3a6b',
    bg: '#e7d9ef',
    border: '#81579a',
  },
  {
    id: 'chill',
    name: 'Chill',
    icon: 'snowflake',
    maxStacks: 4,
    trigger: 'ON_STACK_THRESHOLD',
    triggerLabel: 'Attack Dmg / 4 Stacks',
    decayRule: 'CLEAR_ON_TRIGGER',
    decayLabel: 'Clears when Frozen triggers',
    description:
      'Ice hits add 1 Chill (max 4): each stack lowers attack damage by 10%. At 4 stacks the enemy becomes Frozen, skips its next attack, and Chill clears (Frozen enemies gain no Chill until they act; Bosses instead deal 40% less attack damage for one turn).',
    color: '#1d5582',
    bg: '#d6eefc',
    border: '#498ec2',
  },
  {
    id: 'shock',
    name: 'Shock',
    icon: 'zap',
    maxStacks: 3,
    trigger: 'ON_STACK_THRESHOLD',
    triggerLabel: 'At 3 Stacks',
    decayRule: 'CLEAR_ON_TRIGGER',
    decayLabel: 'Clears on discharge',
    description:
      'Lightning hits add 1 Shock (max 3). At 3 stacks it discharges, dealing 15 damage to that enemy and 8 to each other living enemy, then clears.',
    color: '#7a5108',
    bg: '#fbf0bd',
    border: '#c49520',
  },
  {
    id: 'gale',
    name: 'Gale',
    icon: 'wind',
    maxStacks: 3,
    trigger: 'ON_WEAKNESS_HIT',
    triggerLabel: 'On Weakness Hit',
    decayRule: 'MINUS_ONE_TURN_END',
    decayLabel: 'Loses 1 at end of enemy turn',
    description:
      'Wind hits add 1 Gale (max 3). While affected, a weakness hit adds 1 extra Break. Gale loses 1 stack at the end of the enemy turn.',
    color: '#1c634e',
    bg: '#d4efe4',
    border: '#43947a',
  },
];

export const STATUS_BY_ID: Record<StatusId, StatusDefinition> = STATUSES.reduce(
  (acc, status) => {
    acc[status.id] = status;
    return acc;
  },
  {} as Record<StatusId, StatusDefinition>
);

export function isStatusId(value: unknown): value is StatusId {
  return typeof value === 'string' && value in STATUS_BY_ID;
}

export function getStatusDefinition(id: StatusId): StatusDefinition {
  return STATUS_BY_ID[id];
}

export function getStatusStacks(
  statuses: StatusStacks | undefined,
  id: StatusId
): number {
  if (!statuses) return 0;
  const val = statuses[id];
  return typeof val === 'number' && val > 0 ? Math.floor(val) : 0;
}

export function getActiveStatusEntries(
  statuses: StatusStacks | undefined
): Array<{ def: StatusDefinition; stacks: number }> {
  if (!statuses) return [];
  const entries: Array<{ def: StatusDefinition; stacks: number }> = [];
  for (const def of STATUSES) {
    const stacks = getStatusStacks(statuses, def.id);
    if (stacks > 0) {
      entries.push({ def, stacks });
    }
  }
  return entries;
}

export function sanitizeStatusStacks(raw: unknown): StatusStacks {
  if (!raw || typeof raw !== 'object') return {};
  const record = raw as Record<string, unknown>;
  const cleaned: StatusStacks = {};
  for (const def of STATUSES) {
    const val = record[def.id];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      cleaned[def.id] = Math.min(def.maxStacks, Math.floor(val));
    }
  }
  return cleaned;
}

export function addStatusStacks(
  current: StatusStacks | undefined,
  additions: StatusStacks | undefined,
  options?: { isFrozen?: boolean }
): StatusStacks {
  const next: StatusStacks = sanitizeStatusStacks(current);
  if (!additions) return next;
  for (const def of STATUSES) {
    if (def.id === 'chill' && options?.isFrozen) {
      continue;
    }
    const addAmt = additions[def.id];
    if (typeof addAmt === 'number' && addAmt > 0) {
      const existing = getStatusStacks(next, def.id);
      const updated = Math.min(def.maxStacks, existing + Math.floor(addAmt));
      if (updated > 0) {
        next[def.id] = updated;
      }
    }
  }
  return next;
}

export function setStatusStacks(
  current: StatusStacks | undefined,
  id: StatusId,
  stacks: number
): StatusStacks {
  const next: StatusStacks = sanitizeStatusStacks(current);
  const clamped = Math.min(STATUS_BY_ID[id].maxStacks, Math.max(0, Math.floor(stacks)));
  if (clamped > 0) {
    next[id] = clamped;
  } else {
    delete next[id];
  }
  return next;
}

export function triggerBurnOnTurnStart(
  hp: number,
  statuses: StatusStacks | undefined
): { nextHp: number; damage: number; nextStatuses: StatusStacks } {
  const stacks = getStatusStacks(statuses, 'burn');
  if (stacks <= 0) {
    return { nextHp: hp, damage: 0, nextStatuses: sanitizeStatusStacks(statuses) };
  }
  const damage = stacks;
  const nextHp = Math.max(0, hp - damage);
  const lost = Math.ceil(stacks / 2);
  const remaining = Math.max(0, stacks - lost);
  return {
    nextHp,
    damage,
    nextStatuses: setStatusStacks(statuses, 'burn', remaining),
  };
}

export function triggerBleedOnAttack(
  hp: number,
  statuses: StatusStacks | undefined
): { nextHp: number; damage: number; nextStatuses: StatusStacks } {
  const stacks = getStatusStacks(statuses, 'bleed');
  if (stacks <= 0) {
    return { nextHp: hp, damage: 0, nextStatuses: sanitizeStatusStacks(statuses) };
  }
  const damage = stacks * 2;
  const nextHp = Math.max(0, hp - damage);
  const remaining = Math.max(0, stacks - 1);
  return {
    nextHp,
    damage,
    nextStatuses: setStatusStacks(statuses, 'bleed', remaining),
  };
}

export function consumeMarkOnHit(statuses: StatusStacks | undefined): {
  markUsed: number;
  nextStatuses: StatusStacks;
} {
  const markUsed = getStatusStacks(statuses, 'mark');
  if (markUsed <= 0) {
    return { markUsed: 0, nextStatuses: sanitizeStatusStacks(statuses) };
  }
  return {
    markUsed,
    nextStatuses: setStatusStacks(statuses, 'mark', 0),
  };
}

export function getChillAttackMultiplier(statuses: StatusStacks | undefined): number {
  const stacks = Math.min(4, getStatusStacks(statuses, 'chill'));
  return Math.max(0.6, 1 - stacks * 0.1);
}

export function getChilledDamage(
  rawDamage: number,
  statuses: StatusStacks | undefined
): number {
  const stacks = Math.min(4, getStatusStacks(statuses, 'chill'));
  if (stacks <= 0) return rawDamage;
  return Math.max(0, Math.round(rawDamage * Math.max(0.6, 1 - stacks * 0.1)));
}

export function decayGaleOnTurnEnd(statuses: StatusStacks | undefined): StatusStacks {
  const stacks = getStatusStacks(statuses, 'gale');
  if (stacks <= 0) return sanitizeStatusStacks(statuses);
  return setStatusStacks(statuses, 'gale', stacks - 1);
}
