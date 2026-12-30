/**
 * Pure helpers for the six mythic-leggings effects. Percentages are represented
 * as percentage points (for example, 18 means an 18% multiplier). Turn timing
 * is explicit in each helper; no global randomness or mutable state is used.
 */

export type CreationSkyState = { turnsElapsed: number; stacks: number };
export type VoidRiftState = { buffTurnsRemaining: number };
export type StarChartState = { stacks: number };
export type TitanPulseResult = {
  triggered: boolean;
  incomingDamage: number;
  reflectedDamage: number;
};
export type WindComboState = { targetId: string | null; successfulHits: number };
export type WindComboResult = {
  state: WindComboState;
  comboTriggered: boolean;
  damage: number;
  cooldownReductions: string[];
};
export type BurnState = Record<string, number>;
export type MythicLeggingsState = {
  creationSky: CreationSkyState;
  voidRift: VoidRiftState;
  starChart: StarChartState;
  windCombo: WindComboState;
  burnByEnemy: BurnState;
};

export const initialMythicLeggingsState: MythicLeggingsState = {
  creationSky: { turnsElapsed: 0, stacks: 0 },
  voidRift: { buffTurnsRemaining: 0 },
  starChart: { stacks: 0 },
  windCombo: { targetId: null, successfulHits: 0 },
  burnByEnemy: {},
};

const clampStacks = (value: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : 0;
const nonNegative = (value: number) =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

/** Gain one permanent stack every second turn; stacks cap at four and persist. */
export function advanceCreationSkyTurn(state: CreationSkyState): CreationSkyState {
  const turnsElapsed = Math.max(0, Math.floor(state.turnsElapsed)) + 1;
  return {
    turnsElapsed,
    stacks: Math.min(4, clampStacks(state.stacks, 4) + (turnsElapsed % 2 === 0 ? 1 : 0)),
  };
}

/** At the start of a turn, gain one persistent stack only above 50% health. */
export function advanceStarChartTurnStart(
  state: StarChartState,
  currentHealth: number,
  maxHealth: number,
): StarChartState {
  const stacks = clampStacks(state.stacks, 5);
  return {
    stacks:
      maxHealth > 0 && currentHealth / maxHealth > 0.5
        ? Math.min(5, stacks + 1)
        : stacks,
  };
}

/** Star-chart contributes +5 percentage points crit and +10% damage per stack. */
export function getStarChartBonuses(stacks: number) {
  const count = clampStacks(stacks, 5);
  return { critPercent: count * 5, damagePercent: count * 10 };
}

/** Adds a stack to an enemy's burn at the end of the wearer's action (max 3). */
export function applySunEmberAtActionEnd(
  burnByEnemy: BurnState,
  enemyIds: readonly string[],
): BurnState {
  const next = { ...burnByEnemy };
  for (const id of enemyIds) next[id] = Math.min(3, clampStacks(next[id] ?? 0, 3) + 1);
  return next;
}

/** Burn ticks at that enemy's turn for 3% attack per stack; the stack persists. */
export function getSunEmberBurnDamage(attack: number, stacks: number): number {
  return nonNegative(attack) * 0.03 * clampStacks(stacks, 3);
}

/** Sun ember's always-on +8% damage modifier, applied before other modifiers. */
export function applySunEmberDamageBonus(damage: number): number {
  return nonNegative(damage) * 1.08;
}

/**
 * On a successful evasion, immediately deal 18% attack as counter damage and
 * activate/refresh the two-turn phantom buff. While active, dodge gains +5pp.
 */
export function resolveVoidRiftEvasion(
  state: VoidRiftState,
  successfulEvasion: boolean,
  attack: number,
): { state: VoidRiftState; counterDamage: number } {
  return successfulEvasion
    ? { state: { buffTurnsRemaining: 2 }, counterDamage: nonNegative(attack) * 0.18 }
    : { state: { buffTurnsRemaining: Math.max(0, Math.floor(state.buffTurnsRemaining)) }, counterDamage: 0 };
}

/** Phantom's temporary dodge bonus, +5 percentage points while buffed. */
export function getVoidRiftDodgeBonus(state: VoidRiftState): number {
  return state.buffTurnsRemaining > 0 ? 5 : 0;
}

/** Advance the phantom buff by one turn; call once at the end of each turn. */
export function advanceVoidRiftTurn(state: VoidRiftState): VoidRiftState {
  return { buffTurnsRemaining: Math.max(0, Math.floor(state.buffTurnsRemaining) - 1) };
}

/**
 * Roll titan's 50% proc for an incoming hit. `roll` is injected in [0,1);
 * a proc reduces damage by 30% and reflects 35% of defense as physical damage.
 */
export function rollTitanEarthPulse(
  incomingDamage: number,
  defense: number,
  roll: number,
): TitanPulseResult {
  const triggered = Number.isFinite(roll) && roll >= 0 && roll < 0.5;
  return {
    triggered,
    incomingDamage: nonNegative(incomingDamage) * (triggered ? 0.7 : 1),
    reflectedDamage: triggered ? nonNegative(defense) * 0.35 : 0,
  };
}

/**
 * Resolve a successful attack on a target. Non-third hits deal base damage.
 * Every third consecutive successful same-target hit gets +22% damage and
 * reduces at most two supplied skill IDs by one cooldown turn. A miss or target
 * change resets the streak. Selection of IDs is supplied by the caller.
 */
export function resolveSlayingWindHit(
  state: WindComboState,
  targetId: string,
  baseDamage: number,
  successfulHit: boolean,
  selectedSkillIds: readonly string[] = [],
): WindComboResult {
  if (!successfulHit) {
    return { state: { targetId: null, successfulHits: 0 }, comboTriggered: false, damage: 0, cooldownReductions: [] };
  }
  const successfulHits = state.targetId === targetId ? Math.max(0, state.successfulHits) + 1 : 1;
  const comboTriggered = successfulHits === 3;
  return {
    state: { targetId, successfulHits: comboTriggered ? 0 : successfulHits },
    comboTriggered,
    damage: nonNegative(baseDamage) * (comboTriggered ? 1.22 : 1),
    cooldownReductions: comboTriggered ? [...new Set(selectedSkillIds)].slice(0, 2) : [],
  };
}
