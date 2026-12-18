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
  additions: StatusStacks | undefined
): StatusStacks {
  const next: StatusStacks = sanitizeStatusStacks(current);
  if (!additions) return next;
  for (const def of STATUSES) {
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
