export type CreationCoreShieldState = { amount: number; turnsRemaining: number };
export type AvalonState = { stacks: number };
export type RagnarokState = { stacks: number };
export type ChronoState = { skillCasts: number; ready: boolean };
export type MythicRelicState = {
  creationCoreShield: CreationCoreShieldState;
  avalon: AvalonState;
  ragnarok: RagnarokState;
  chrono: ChronoState;
  endrealmLastProcTurn: number;
};

export const initialMythicRelicState: MythicRelicState = {
  creationCoreShield: { amount: 0, turnsRemaining: 0 },
  avalon: { stacks: 0 },
  ragnarok: { stacks: 0 },
  chrono: { skillCasts: 0, ready: false },
  endrealmLastProcTurn: 0,
};

const safeFloor = (value: number) =>
  Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;

export function sumCombatDamage(...damageSources: number[]): number {
  return damageSources.reduce(
    (total, damage) =>
      total + (Number.isFinite(damage) ? Math.max(0, damage) : 0),
    0,
  );
}

export function updateCreationCoreShield(
  state: CreationCoreShieldState,
  shieldAfterAbsorption: number,
  turn: number,
  accumulatedDamage: number,
  intervalTurns = 4,
  percent = 20,
  durationTurns = 3,
): { state: CreationCoreShieldState; triggered: boolean } {
  const remaining = safeFloor(state.turnsRemaining);
  if (remaining > 0) {
    const turnsRemaining = remaining - 1;
    return {
      state: {
        amount: turnsRemaining > 0 ? safeFloor(shieldAfterAbsorption) : 0,
        turnsRemaining,
      },
      triggered: false,
    };
  }
  const triggered =
    intervalTurns > 0 && safeFloor(turn) > 0 && safeFloor(turn) % intervalTurns === 0;
  const amount = triggered
    ? Math.floor(safeFloor(accumulatedDamage) * percent / 100)
    : 0;
  return {
    state: { amount, turnsRemaining: amount > 0 ? durationTurns : 0 },
    triggered: amount > 0,
  };
}

export function countAbyssalStatusKinds(
  playerStatuses: readonly { kind: string }[],
  enemyStatuses: readonly { kind: string }[],
): number {
  return new Set(
    [...playerStatuses, ...enemyStatuses]
      .map(status => status.kind)
      .filter(Boolean),
  ).size;
}

export function getAbyssalEyeBonuses(
  statusKinds: number,
  critDamagePerStatus = 12,
  maxCritDamageBonus = 60,
) {
  const count = safeFloor(statusKinds);
  return {
    critDamageBonusPercent: Math.min(maxCritDamageBonus, count * critDamagePerStatus),
    enemyAccuracyReductionPercent: count * 6,
  };
}

export function advanceAvalonStacks(
  state: AvalonState,
  tookDamage: boolean,
  maxStacks = 4,
): AvalonState {
  return {
    stacks: tookDamage
      ? Math.min(maxStacks, safeFloor(state.stacks))
      : Math.min(maxStacks, safeFloor(state.stacks) + 1),
  };
}

export function getAvalonHeal(currentHealth: number, maxHealth: number, percent = 14) {
  const missingHealth = Math.max(0, safeFloor(maxHealth) - safeFloor(currentHealth));
  return Math.floor(missingHealth * percent / 100);
}

export function advanceRagnarokStacks(state: RagnarokState, triggers: number): RagnarokState {
  return { stacks: safeFloor(state.stacks) + safeFloor(triggers) };
}

export function getRagnarokDamageMultiplier(stacks: number, bonusPerStackPercent = 5) {
  return 1 + safeFloor(stacks) * bonusPerStackPercent / 100;
}

export function resolveChronoCast(
  state: ChronoState,
  castSkill: boolean,
  castsRequired = 2,
): { state: ChronoState; triggered: boolean } {
  if (!castSkill) return { state, triggered: false };
  if (state.ready) return { state: { skillCasts: 0, ready: false }, triggered: true };
  const skillCasts = safeFloor(state.skillCasts) + 1;
  return {
    state: { skillCasts: skillCasts >= castsRequired ? 0 : skillCasts, ready: skillCasts >= castsRequired },
    triggered: false,
  };
}

export function canEndrealmSunder(
  turn: number,
  lastProcTurn: number,
  targetHealth: number,
  playerHealth: number,
  intervalTurns = 2,
): boolean {
  return (
    safeFloor(turn) > 0 &&
    safeFloor(turn) % intervalTurns === 0 &&
    lastProcTurn !== turn &&
    targetHealth > playerHealth
  );
}

export function getEndrealmSunderDamage(targetMaxHealth: number, percent = 3) {
  return Math.floor(safeFloor(targetMaxHealth) * percent / 100);
}

export function getCosmicHeartBonuses(
  mythicEquipmentCount: number,
  maxCount = 6,
  statBonusPerItemPercent = 4,
  damageReductionPerItemPercent = 3,
) {
  const count = Math.min(maxCount, safeFloor(mythicEquipmentCount));
  return {
    count,
    statBonusPercent: count * statBonusPerItemPercent,
    damageReductionPercent: count * damageReductionPerItemPercent,
  };
}
