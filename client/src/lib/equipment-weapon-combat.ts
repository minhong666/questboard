import type { EquipmentSpecialAbilityId } from "./equipment-special-abilities";
import type { SpecialSkillEffectType } from "./class-skills";
import { getDefenseReduction } from "./character-combat-stats";
import { applyMonsterResistanceToDamage } from "./monster-combat";

export type TargetableMonsterStatus = {
  targetMonsterMemberId?: string;
  attackPowerReductionFlat?: number;
  outgoingDamageReductionPercent?: number;
};

export type WeaponPassiveBattleState = {
  ironGuardStacks: number;
  ironGuardStackTurns: number[];
  moonstringArrowReady: boolean;
  enemyAccuracyReductionNextPercent: number;
  nextEnemyAttackDodgeBonusPercent: number;
  hunterCritStacks: number;
  starrealmCritStacks: number;
  arcaneSkillCastsSinceEcho: number;
  arcaneEchoReady: boolean;
  fireVeinMarks: number;
};

export type WeaponTimedBuff = {
  id: EquipmentSpecialAbilityId;
  turnsRemaining: number;
  attackDamageBonusPercent?: number;
  critRateBonusPercent?: number;
  dodgeRateBonusPercent?: number;
  stacks?: number;
  maxStacks?: number;
};

export type WeaponTimedBuffBonuses = {
  attackDamageBonusPercent: number;
  critRateBonusPercent: number;
  dodgeRateBonusPercent: number;
};

export const INITIAL_WEAPON_PASSIVE_BATTLE_STATE: WeaponPassiveBattleState = {
  ironGuardStacks: 0,
  ironGuardStackTurns: [],
  moonstringArrowReady: false,
  enemyAccuracyReductionNextPercent: 0,
  nextEnemyAttackDodgeBonusPercent: 0,
  hunterCritStacks: 0,
  starrealmCritStacks: 0,
  arcaneSkillCastsSinceEcho: 0,
  arcaneEchoReady: false,
  fireVeinMarks: 0,
};

export function rollPercentChance(
  chancePercent: number,
  randomValue = Math.random()
) {
  return chancePercent > 0 && randomValue < chancePercent / 100;
}

export function getMonsterStatusesForTarget<T extends TargetableMonsterStatus>(
  statuses: T[] = [],
  targetMonsterMemberId?: string
): T[] {
  return statuses.filter(
    status =>
      status.targetMonsterMemberId === undefined ||
      status.targetMonsterMemberId === targetMonsterMemberId
  );
}

export function getEffectiveMonsterAttackPower(
  attackPower: number,
  statuses: TargetableMonsterStatus[] = [],
  targetMonsterMemberId?: string
): number {
  const stolenAttackPower = getMonsterStatusesForTarget(
    statuses,
    targetMonsterMemberId
  ).reduce(
    (total, status) => total + (status.attackPowerReductionFlat ?? 0),
    0
  );
  return Math.max(1, attackPower - stolenAttackPower);
}

export function getMoonStalkerStolenAttackPower(
  targetAttackPower: number,
  stealPercent: number
): number {
  return Math.max(0, Math.round((targetAttackPower * stealPercent) / 100));
}

export function rollMoonStalkerCounter(
  successfullyEvaded: boolean,
  chancePercent: number,
  randomValue = Math.random()
): boolean {
  return successfullyEvaded && rollPercentChance(chancePercent, randomValue);
}

export function calculateMoonStalkerCounterDamage(
  strength: number,
  damagePercentStrength: number,
  targetDefense: number,
  targetPhysicalResistancePercent: number,
  priorSuccessfulCounters = 0,
  bonusPercentPerSuccess = 5
): number {
  const counterMultiplierPercent =
    damagePercentStrength + priorSuccessfulCounters * bonusPercentPerSuccess;
  const rawDamage = Math.max(
    1,
    Math.round((strength * counterMultiplierPercent) / 100) -
      getDefenseReduction(targetDefense)
  );
  return applyMonsterResistanceToDamage(
    rawDamage,
    targetPhysicalResistancePercent
  );
}

export function calculateMoonStalkerDaggerBonusPhysicalDamage(
  originalDamage: number,
  bonusDamagePercent: number,
  targetDefense: number,
  defensePiercePercent: number,
  targetPhysicalResistancePercent: number
): number {
  const baseBonusDamage = Math.round(
    (originalDamage * bonusDamagePercent) / 100
  );
  if (baseBonusDamage <= 0) return 0;
  const defenseReduction = getDefenseReduction(targetDefense);
  const piercedDefenseReduction = getDefenseReduction(
    targetDefense * (1 - defensePiercePercent / 100)
  );
  const damageAfterPierce = Math.max(
    0,
    baseBonusDamage - (defenseReduction - piercedDefenseReduction)
  );
  return damageAfterPierce > 0
    ? applyMonsterResistanceToDamage(
        damageAfterPierce,
        targetPhysicalResistancePercent
      )
    : 0;
}

export function advanceShadowmoonStealthTurns(
  currentTurns: number,
  triggeredThisTurn: boolean,
  durationTurns: number
): number {
  return triggeredThisTurn
    ? Math.max(0, Math.floor(durationTurns) - 1)
    : Math.max(0, Math.floor(currentTurns) - 1);
}

export function getDawnWardenBowSharedDamage(
  baseDamage: number,
  targetCount: number,
  targetIndex: number,
  bonusPerTargetPercent = 10,
  maxBonusPercent = 30
) {
  const safeTargetCount = Math.max(1, Math.floor(targetCount));
  const safeTargetIndex = Math.max(0, Math.floor(targetIndex));
  const progressiveBonusPercent = Math.min(
    Math.max(0, maxBonusPercent),
    safeTargetIndex * Math.max(0, bonusPerTargetPercent)
  );
  return Math.round(
    (baseDamage / safeTargetCount) * (1 + progressiveBonusPercent / 100)
  );
}

export function shouldDawnWardenBowDistributeDamage(
  isEquipped: boolean,
  livingTargetCount: number
) {
  return isEquipped && Math.floor(livingTargetCount) > 1;
}

export function getDawnWardenSanctuaryDamage(
  maxHealth: number,
  damagePercent = 3
) {
  return Math.max(1, Math.floor((maxHealth * damagePercent) / 100));
}

export function isArcaneEchoEligibleSkill(
  weaponAbilityId: string | undefined,
  hasSelectedSkill: boolean,
  skillEffectType: SpecialSkillEffectType | undefined,
  healPercentMaxHealth = 0
) {
  if (!hasSelectedSkill || skillEffectType === "passive") {
    return false;
  }
  if (weaponAbilityId === "astral-sage-staff") {
    return skillEffectType === "damage" || healPercentMaxHealth > 0;
  }
  return weaponAbilityId === "starlight-staff" && skillEffectType === "damage";
}

export function canTriggerArcaneEcho(
  weaponAbilityId: string | undefined,
  hasSelectedSkill: boolean,
  skillEffectType: SpecialSkillEffectType | undefined,
  echoReady: boolean,
  healPercentMaxHealth = 0
) {
  return (
    echoReady &&
    isArcaneEchoEligibleSkill(
      weaponAbilityId,
      hasSelectedSkill,
      skillEffectType,
      healPercentMaxHealth
    )
  );
}

export function addCappedStack(current: number, maximum: number) {
  return Math.min(
    Math.max(0, Math.floor(maximum)),
    Math.max(0, Math.floor(current)) + 1
  );
}

export function advanceIronGuardStacks(
  currentTurns: number[] = [],
  gainStack = false,
  maxStacks = 2,
  durationTurns = 3
): number[] {
  const remaining = currentTurns
    .map(turns => Math.floor(turns) - 1)
    .filter(turns => turns > 0)
    .slice(0, Math.max(0, Math.floor(maxStacks)));
  if (gainStack && remaining.length < Math.max(0, Math.floor(maxStacks))) {
    remaining.push(Math.max(1, Math.floor(durationTurns)));
  }
  return remaining;
}

export function rollHunterCritStack(
  chancePercent: number,
  criticalHit: boolean,
  randomValue = Math.random()
): boolean {
  return criticalHit && rollPercentChance(chancePercent, randomValue);
}

export function getWeaponTimedBuffBonuses(
  buffs: WeaponTimedBuff[] = []
): WeaponTimedBuffBonuses {
  return buffs.reduce<WeaponTimedBuffBonuses>(
    (total, buff) => {
      if (buff.turnsRemaining <= 0) return total;
      return {
        attackDamageBonusPercent:
          total.attackDamageBonusPercent +
          (buff.attackDamageBonusPercent ?? 0) * (buff.stacks ?? 1),
        critRateBonusPercent:
          total.critRateBonusPercent +
          (buff.critRateBonusPercent ?? 0) * (buff.stacks ?? 1),
        dodgeRateBonusPercent:
          total.dodgeRateBonusPercent +
          (buff.dodgeRateBonusPercent ?? 0) * (buff.stacks ?? 1),
      };
    },
    {
      attackDamageBonusPercent: 0,
      critRateBonusPercent: 0,
      dodgeRateBonusPercent: 0,
    }
  );
}

export function advanceWeaponTimedBuffs(
  current: WeaponTimedBuff[] = [],
  triggered: WeaponTimedBuff[] = []
): WeaponTimedBuff[] {
  const next = new Map<EquipmentSpecialAbilityId, WeaponTimedBuff>();
  for (const buff of current) {
    if (buff.turnsRemaining > 1) {
      next.set(buff.id, { ...buff, turnsRemaining: buff.turnsRemaining - 1 });
    }
  }
  for (const buff of triggered) {
    if (buff.turnsRemaining <= 0) continue;
    const existing = next.get(buff.id);
    const maxStacks = Math.max(1, Math.floor(buff.maxStacks ?? 1));
    next.set(buff.id, {
      ...buff,
      turnsRemaining: buff.turnsRemaining,
      stacks:
        maxStacks > 1
          ? Math.min(maxStacks, (existing?.stacks ?? 0) + (buff.stacks ?? 1))
          : buff.stacks,
    });
  }
  return [...next.values()];
}
