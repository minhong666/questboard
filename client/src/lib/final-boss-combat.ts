export const FINAL_BOSS_ID = "boss-final";
export const FINAL_BOSS_ATTACKS_BEFORE_REST = 2;
export const FINAL_BOSS_REST_DAMAGE_REDUCTION_PERCENT = 50;
export const FINAL_BOSS_REST_HEAL_PERCENT_MAX_HEALTH = 5;
export const FINAL_BOSS_DODGE_VULNERABILITY_PERCENT = 30;

export function isFinalBossResting(attacksSinceRest: number) {
  return attacksSinceRest >= FINAL_BOSS_ATTACKS_BEFORE_REST;
}

export function getFinalBossAttacksSinceRestAfterTurn(
  attacksSinceRest: number,
  isResting: boolean,
  attackAttempted: boolean
) {
  if (isResting) return 0;
  if (!attackAttempted) return Math.max(0, attacksSinceRest);
  return Math.min(FINAL_BOSS_ATTACKS_BEFORE_REST, attacksSinceRest + 1);
}

export function getFinalBossDamageVulnerabilityTurnsAfterTurn(
  currentTurnsRemaining: number,
  evadedBossAttack: boolean
) {
  if (evadedBossAttack) return 1;
  return Math.max(0, currentTurnsRemaining - 1);
}

export function applyFinalBossDamageModifiers(
  damage: number,
  isResting: boolean,
  isVulnerable = false
) {
  if (damage <= 0) return Math.max(0, Math.round(damage));
  const damageMultiplier =
    (isResting ? 1 - FINAL_BOSS_REST_DAMAGE_REDUCTION_PERCENT / 100 : 1) *
    (isVulnerable ? 1 + FINAL_BOSS_DODGE_VULNERABILITY_PERCENT / 100 : 1);
  return Math.max(1, Math.round(damage * damageMultiplier));
}

export function getFinalBossRestHealing(
  currentHealth: number,
  maxHealth: number,
  isResting: boolean
) {
  if (!isResting || currentHealth <= 0 || maxHealth <= 0) return 0;
  const healAmount = Math.floor(
    (maxHealth * FINAL_BOSS_REST_HEAL_PERCENT_MAX_HEALTH) / 100
  );
  return Math.min(healAmount, Math.max(0, maxHealth - currentHealth));
}
