import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../_core/hooks/useAuth";
import { startLogin } from "../const";
import { trpc } from "../lib/trpc";
import {
  BACKGROUND_THEMES,
  normalizeBackgroundTheme,
  type BackgroundThemeId,
} from "../lib/background-themes";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare2,
  ChevronRight,
  Clock3,
  Coins,
  Cloud,
  Droplets,
  Dumbbell,
  Flame,
  Filter,
  FlaskConical,
  Gift,
  HeartPulse,
  Inbox,
  LayoutGrid,
  LockKeyhole,
  Leaf,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  Pencil,
  Palette,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Skull,
  ScrollText,
  Settings2,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  Sword,
  Target,
  Trash2,
  Trophy,
  X,
  Zap,
} from "lucide-react";

import {
  canEquipEquipment,
  EQUIPMENT_CODEX_TEMPLATES,
  EQUIPMENT_SLOTS,
  getEquipmentRequiredJobClassName,
  getEquipmentAffixBonuses,
  getEquipmentSetBonuses,
  getEquipmentSetFamilyId,
  getLootProbabilitySummary,
  LOOT_RARITY_CLASS,
  LOOT_RARITIES,
  RPG_EQUIPMENT_BENCHMARKS,
  nextLootRarity,
  normalizeEquippedItemIds,
  parseLootInventory,
  prepareEquipmentFusion,
  removeTreasureFromInventory,
  rollBossLoot,
  rollLoot,
  rollQuestChestLoot,
  toggleEquippedItemIds,
  type EquipmentItem,
  type LootItem,
  type LootRarity,
  type TreasureItem,
} from "../lib/loot";
import { clampCurrentHealth } from "../lib/health";
import { isEscapeSuccessful } from "../lib/battle-escape";
import {
  TIME_EATER_DODGE_RATE_PERCENT,
  shouldTimeEaterSkipOpponentTurn,
  TIME_EATER_SKIP_TURN_CHANCE_PERCENT,
} from "../lib/time-eater-combat";
import {
  ABILITY_POINT_SYSTEM_VERSION,
  LEGACY_ABILITY_POINTS_PER_LEVEL,
  getAbilityPointAttributeGain,
  getAbilityPointBudgetAfterMigration,
  getAbilityPointCombatGain,
  getInvestedAbilityPointCount,
  getLegacyAbilityPointAttributeGain,
  getLegacyAbilityPointCombatGain,
  getVersion1AbilityPointAttributeGain,
  getVersion2AbilityPointCombatGain,
  type AbilityPointAttribute,
  type AbilityPointCombatStat,
} from "../lib/ability-point-rules";
import {
  getAttackDamage as calculateAttributeAttackDamage,
  getDefenseReduction as calculateDefenseReduction,
  getMagicAttackDamage as calculateMagicAttackDamage,
  getPhysicalAttackDamage as calculatePhysicalAttackDamage,
} from "../lib/character-combat-stats";
import {
  capCombinedDamageModifierPercent,
  getCappedDamageBonusMultiplier,
  getCappedDamageReductionMultiplier,
} from "../lib/combat-damage-modifiers";
import {
  applyFinalBossDamageModifiers,
  FINAL_BOSS_DODGE_VULNERABILITY_PERCENT,
  FINAL_BOSS_ID,
  FINAL_BOSS_REST_DAMAGE_REDUCTION_PERCENT,
  getFinalBossAttacksSinceRestAfterTurn,
  getFinalBossDamageVulnerabilityTurnsAfterTurn,
  getFinalBossRestHealing,
  isFinalBossResting,
} from "../lib/final-boss-combat";
import {
  applyCritRateUpgradeWithStrengthOverflow,
  capEffectiveDodgeRate,
  capPlayerCombatStatUpgradeValue,
  getCappedPlayerCombatStatUpgradeGrowth,
  getEffectiveCombatStatWithBonuses,
  getNextPlayerCombatStatUpgradeValue,
  getPlayerCombatStatUpgradeCap,
  PLAYER_COMBAT_STAT_UPGRADE_CAPS,
  type PlayerCombatStatUpgradeKey,
} from "../lib/player-combat-stat-upgrades";
import { TASK_DIFFICULTY_REWARDS } from "../lib/task-rewards";
import { RPG_EQUIPMENT_TEMPLATES } from "../lib/equipment-database";
import {
  mergeDiscoveredEquipmentNames,
  parseDiscoveredEquipmentNames,
} from "../lib/equipment-codex";
import {
  calculateAzureDragonAmuletBaseDamage,
  getSpacetimeReversalHeal,
  advanceAsuraCritStackTurns,
  getActiveLegendaryEquipmentSetBonuses,
  getActiveEquipmentSpecialEffects,
  getEquipmentSpecialAbility,
  getLeviathanHealing,
  resolveAstralEnergyAction,
  resolveAzureDragonSetAbilityBonusPercent,
  getStarCoreShieldGain,
  expireStarCoreShieldAtTurnEnd,
  canTriggerVoidPhaseCooldownReduction,
  reduceSkillCooldownsByTurns,
  resolveStarCoreShieldDamage,
  resolveDivineShieldDamage,
  resolveDodgeCounterState,
  resolveGaleStackCount,
  resolveAstralLeggingsSkillEffect,
  resolveLethalProtection,
  resolveNonStackingShield,
  restoreStormPhoenixHealth,
  resolveShadowmoonLethalEvasion,
  rollMedusaEyeProc,
  rollSolarEyeProc,
  rollSpacetimeReversal,
  rollTruthDoubleCast,
  MOUNTAIN_SET_BONUS,
  type DivineShieldState,
} from "../lib/equipment-special-abilities";
import {
  INITIAL_WEAPON_PASSIVE_BATTLE_STATE,
  advanceIronGuardStacks,
  advanceWeaponTimedBuffs,
  canTriggerArcaneEcho,
  getDawnWardenBowSharedDamage,
  getDawnWardenSanctuaryDamage,
  getWeaponTimedBuffBonuses,
  isArcaneEchoEligibleSkill,
  rollPercentChance,
  rollHunterCritStack,
  shouldDawnWardenBowDistributeDamage,
  calculateMoonStalkerCounterDamage,
  calculateMoonStalkerDaggerBonusPhysicalDamage,
  getEffectiveMonsterAttackPower,
  getMonsterStatusesForTarget,
  getMoonStalkerStolenAttackPower,
  rollMoonStalkerCounter,
  type WeaponPassiveBattleState,
  type WeaponTimedBuff,
} from "../lib/equipment-weapon-combat";
import {
  applyArcherAttackBonus,
  getArcherEffectiveDodgeRate,
  getArcherTalentBonuses,
  getNextArcherDodgeFailStacks,
  normalizeArcherDodgeFailStacks,
} from "../lib/archer-talent";
import {
  formatTimerDuration,
  getCompletedTimerMinutes,
  getTimerElapsedSeconds,
  normalizeTimerSaveState,
  rollAbilityPointOutcomes,
  type PomodoroPhase,
  type PomodoroRuntime,
  type RunningTimer,
  type TimerActivity,
  type TimerSession,
} from "../lib/activity-timers";
import { getTimerDayStart, getTimerTodaySeconds } from "../lib/timer-daily";
import {
  advanceCreationSkyTurn,
  advanceStarChartTurnStart,
  advanceVoidRiftTurn,
  applySunEmberAtActionEnd,
  getStarChartBonuses,
  getSunEmberBurnDamage,
  getVoidRiftDodgeBonus,
  initialMythicLeggingsState,
  resolveSlayingWindHit,
  resolveVoidRiftEvasion,
  rollTitanEarthPulse,
  type MythicLeggingsState,
} from "../lib/mythic-leggings";
import {
  advanceAvalonStacks,
  advanceRagnarokStacks,
  canEndrealmSunder,
  countAbyssalStatusKinds,
  getAbyssalEyeBonuses,
  getAvalonHeal,
  getCosmicHeartBonuses,
  getEndrealmSunderDamage,
  getRagnarokDamageMultiplier,
  initialMythicRelicState,
  resolveChronoCast,
  sumCombatDamage,
  updateCreationCoreShield,
  type MythicRelicState,
} from "../lib/mythic-relics";
import {
  getDailyMonsterRefreshKey,
  getNextDailyMonsterRefreshAt,
} from "../lib/monster-refresh";
import {
  applyCombatDeathPenalty,
  getCoinsAfterCombatDeath,
  isGoldOnlyCombatDeath,
} from "../lib/combat-death-penalty";
import {
  acquireActivityTimerLock,
  type ActivityTimerLockLease,
} from "../lib/activity-timer-lock";
import {
  getRogueExtraCritDamage,
  getWarriorTotalHealthGrowth,
} from "../lib/level-growth";
import { getPlayerLevelStats, getXpForLevel } from "../lib/leveling";
import { getIntelligenceExperienceBonusPercent } from "../lib/intelligence-special";
import { GAME_RULES } from "../lib/game-rules";
import { createSaveArchive, parseSaveArchive } from "../lib/save-format";
import {
  mergeRewardVaults,
  normalizeSharedRewardVault,
  type SharedRewardVault,
} from "../lib/reward-vault";
import {
  createLatestSaveQueue,
  type LatestSaveQueue,
} from "../lib/latest-save-queue";
import { FloatingTimer } from "../components/FloatingTimer";
import {
  calculateSpecialSkillDamage,
  getAllSpecialSkills,
  getNextSkillUnlockThreshold,
  getUnlockedSpecialSkills,
  type SkillStatusEffect,
  type SkillStatusKind,
} from "../lib/class-skills";
import {
  applySkillUpgrade,
  getNextSkillUpgradePreview,
  getSkillUpgradePointsForLevelUps,
  MAX_SKILL_UPGRADE_LEVEL,
  isSkillUpgradeable,
  normalizeSkillUpgradeState,
  type SkillUpgradeLevels,
} from "../lib/skill-upgrades";
import { getLegacyProfileCandidate } from "../lib/profile-migration";
import {
  ACHIEVEMENTS,
  GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS,
  getAchievementClaimRewards,
  getAchievementStatBonus,
  getAchievementTitle,
  getAchievementProgress,
  isGlobalPermanentStatAchievement,
  isTitleAchievement,
  normalizeGlobalPermanentStatAchievementIds,
  type AchievementContext,
} from "../lib/achievements";
import {
  applySpecializationToSkill,
  applySpecializationToSkillAtLevel,
  getDefaultSpecialization,
  getAllSpecializationSkills,
  getNextSpecializationSkillLevel,
  getUnlockedSpecializationSkills,
  getSpecialization,
  SPECIALIZATION_UNLOCK_LEVEL,
  SPECIALIZATION_SKILL_UNLOCK_LEVELS,
  getSpecializations,
  isSpecializationSelected,
  normalizeSpecialization,
  type SpecializationId,
} from "../lib/class-specializations";
import {
  findFailedAbilityRequirement,
  getCombatantForBattle,
  type TrialCombatant,
} from "../lib/soul-trial";
import {
  DAILY_MONSTER_CATALOG,
  getSmallMonsterCritStats,
  getMonsterMechanicLabels,
  getSmallMonsterStatMultiplier,
  getSmallMonsterDefense,
  selectDailyMonsterDefinitions,
} from "../lib/monster-database";
import type { MonsterMechanicDefinition } from "../lib/monster-database";
import { getDailyMonsterId } from "../lib/daily-monster-ids";
import {
  getSharedMonsterCodexIdentities,
  getUniqueDefeatedMonsterCount,
  normalizeDefeatedMonsterIds,
  normalizeTotalMonsterDefeats,
  recordMonsterVictory,
} from "../lib/monster-defeats";
import {
  applyMonsterGroupAreaDamage,
  applyMonsterGroupMappedAreaDamage,
  applyMonsterGroupDamage,
  applyMonsterGroupSkillDamage,
  applyMonsterResistanceToDamage,
  createMonsterGroupMembers,
  getLivingMonsterGroupMembers,
  type MonsterGroupMember,
} from "../lib/monster-combat";
import {
  addWeeklyStats,
  createWeeklyStats,
  getWeeklyStatsKey,
  isWeeklyReportTime,
  normalizeWeeklyStats,
  subtractWeeklyStats,
  type WeeklyStats,
} from "../lib/weekly-stats";
import {
  getCompletedTaskCountAfterToggle,
  getTaskCompletionRollback,
  normalizeCompletedTaskCount,
  type TaskCompletionReceipt,
} from "../lib/task-completion";

type Category = "工作" | "學習" | "健康" | "生活" | "心情";
type TaskDifficulty = keyof typeof TASK_DIFFICULTY_REWARDS;
type TaskCategoryFilter = Category | "all";
type TaskDifficultyFilter = TaskDifficulty | "all";
type TaskRepeat = "none" | "daily" | "weekly";
type BoardSize = 3 | 4 | 5;
type AbilityKey = "health" | "strength" | "defense" | "intelligence";
type CharacterAbilities = Record<AbilityKey, number>;
type CombatStats = {
  critRate: number;
  critDamage: number;
  dodgeRate: number;
  castSpeedPercent?: number;
  damageReductionPercent?: number;
  magicPenetrationPercent?: number;
  damageBonusPercent?: number;
};
type CombatStatKey = PlayerCombatStatUpgradeKey;
type JobClass = "warrior" | "archer" | "mage" | "rogue";
// Soul trials use their own fixed combat identity instead of any saved role.
const SOUL_TRIAL_JOB_CLASS: JobClass = "warrior";
const SOUL_TRIAL_SPECIALIZATION = getSpecialization(
  SOUL_TRIAL_JOB_CLASS,
  "warrior-guardian"
);
type MonsterRequirements = Partial<Record<AbilityKey, number>>;
type MonsterElementalAttack = {
  element: SkillStatusEffect["element"];
  damageType?: "物理" | "魔法";
  damagePercent: number;
  durationTurns: number;
  skillDamagePercent: number;
  damageReductionPercent: number;
  cooldownTurns: number;
};
type Monster = {
  id: string;
  name: string;
  description: string;
  level: number;
  health: number;
  reward: number;
  damage: number;
  defense: number;
  intelligence?: number;
  critRate: number;
  critDamage: number;
  dodgeRate: number;
  risk: string;
  requirements: MonsterRequirements;
  icon: LucideIcon;
  tone: string;
  region?: string;
  physicalResistancePercent?: number;
  magicResistancePercent?: number;
  dodgeIgnorePercent?: number;
  lifestealPercent?: number;
  explosionDamage?: number;
  reflectDamage?: number;
  encounterType?: "individual" | "swarm";
  elementalAttack?: MonsterElementalAttack;
  isBoss?: boolean;
  levelGate?: "player" | "soul";
};
type LeggingPassiveBattleState = {
  asuraCritStackTurns: number[];
  nextGaleAttackBonusDamage: number;
  stormNextAttackBonusDamage: number;
  azureDragonNextAttackBonusDamage: number;
};
type TitanBastionBattleState = {
  helmetShield: number;
  helmetShieldTurnsRemaining: number;
  guardianHitCount: number;
  guardianCooldownTurnsRemaining: number;
  guardianShield: number;
  guardianShieldTurnsRemaining: number;
  staffShield: number;
  staffShieldTurnsRemaining: number;
  staffFieldTurnsRemaining: number;
  setInvincibilityTurnsRemaining: number;
  setLethalProtectionUsed: boolean;
};
type TimedBattleBuff = {
  skillId: string;
  turnsRemaining: number;
  damageBonusPercent: number;
  damageReductionPercent: number;
  healPercentMaxHealth: number;
  dodgeRateBonusPercent: number;
};
type BattleState = {
  monsterId: string;
  monsterSnapshot: Monster;
  soulCombatant?: TrialCombatant;
  archerDodgeFailStacks?: number;
  groupMembers?: MonsterGroupMember[];
  targetMonsterMemberId?: string;
  playerHealth: number;
  monsterHealth: number;
  turn: number;
  finalBossAttacksSinceRest?: number;
  finalBossDamageVulnerabilityTurnsRemaining?: number;
  logs: string[];
  damageDealt: number;
  damageTaken: number;
  criticalHits: number;
  dodges: number;
  usedSkillIds: string[];
  skillCooldowns: Record<string, number>;
  lethalProtectionUsed?: boolean;
  nextAttackLifestealPercent?: number;
  nextAttackGuaranteedCrit?: boolean;
  nextAttackDamageBonusPercent?: number;
  nextAttackCritRateBonusPercent?: number;
  nextAttackDefensePiercePercent?: number;
  nextSkillCritRateBonusPercent?: number;
  galeStacks?: number;
  divineShield?: DivineShieldState;
  weaponPassiveState?: WeaponPassiveBattleState;
  weaponTimedBuffs?: WeaponTimedBuff[];
  leggingsPassiveState?: LeggingPassiveBattleState;
  mythicLeggingsState?: MythicLeggingsState;
  mythicRelicState?: MythicRelicState;
  cosmicHeartMythicCount?: number;
  galeSetLastEvasionTurn?: number;
  timeReversalUsed?: boolean;
  starCoreShield?: number;
  astralSageShield?: number;
  dawnWardenShield?: number;
  dawnWardenShieldTurnsRemaining?: number;
  azureDragonShield?: number;
  azureDragonShieldTurnsRemaining?: number;
  azureDragonShieldLastTriggeredTurn?: number;
  azureDragonSetAbilityBonusPercent?: Record<AbilityKey, number>;
  moonStalkerSetDodgeStacks?: number;
  moonStalkerSetDodgeTurnsRemaining?: number;
  deepSeaStarCoreUsed?: boolean;
  astralEnergyStacks?: number;
  dawnArmorStacks?: number;
  shadowmoonAttackBonusPercent?: number;
  shadowmoonAttackBonusFlat?: number;
  shadowmoonAttackBonusTurns?: number;
  shadowmoonAfterimageTurns?: number;
  shadowmoonStealthUsed?: boolean;
  shadowmoonStealthActive?: boolean;
  shadowmoonStealthTurnsRemaining?: number;
  moonStalkerCounterStacks?: number;
  moonStalkerGuaranteedHitsRemaining?: number;
  moonStalkerStaffDamageTurns?: number;
  titanBastionState?: TitanBastionBattleState;
  stormSwordSoulGuaranteedCritsRemaining?: number;
  stormSwordSoulChestStacks?: number;
  stormSwordSoulAmuletStacks?: number[];
  stormSwordSoulSetStacks?: number[];
  mythicHelmetShield?: number;
  mythicHelmetCalibrationStacks?: number;
  mythicHelmetCalibrationLastTurn?: number;
  mythicHelmetFrenzyStacks?: number;
  mythicHelmetAweTurnsRemaining?: number;
  genesisChestReviveUsed?: boolean;
  genesisChestInvulnerabilityTurnsRemaining?: number;
  voidChestLastCooldownReductionTurn?: number;
  omniscientChestStacks?: number;
  eternalFortressRockStacks?: number;
  starCreationGlowTurnsRemaining?: number;
  actionLockTurns?: number;
  shopElixirIds?: string[];
  shopElixirUsedIds?: string[];
  shopShield?: number;
  shopShieldTurnsRemaining?: number;
  monsterStatuses: BattleStatus[];
  playerStatuses: BattleStatus[];
  monsterSkillCooldown?: number;
  activeBuff: TimedBattleBuff | null;
  activeBuffs?: TimedBattleBuff[];
  xpReward: number;
  lootDrop: LootItem | null;
  lootDrops?: LootItem[];
  outcome: "fighting" | "victory" | "defeat";
};

function getBattleBuffLayers(
  battle: Pick<BattleState, "activeBuff" | "activeBuffs">
) {
  return battle.activeBuffs?.length
    ? battle.activeBuffs
    : battle.activeBuff
      ? [battle.activeBuff]
      : [];
}

function combineBattleBuffs(
  buffLayers: TimedBattleBuff[]
): TimedBattleBuff | null {
  if (buffLayers.length === 0) return null;
  return {
    skillId: buffLayers.map(buff => buff.skillId).join(","),
    turnsRemaining: Math.max(...buffLayers.map(buff => buff.turnsRemaining)),
    damageBonusPercent: capCombinedDamageModifierPercent(
      buffLayers.map(buff => buff.damageBonusPercent)
    ),
    damageReductionPercent: capCombinedDamageModifierPercent(
      buffLayers.map(buff => buff.damageReductionPercent)
    ),
    healPercentMaxHealth: buffLayers.reduce(
      (total, buff) => total + buff.healPercentMaxHealth,
      0
    ),
    dodgeRateBonusPercent: buffLayers.reduce(
      (total, buff) => total + buff.dodgeRateBonusPercent,
      0
    ),
  };
}

function tickBattleBuffLayers(buffLayers: TimedBattleBuff[]) {
  return buffLayers
    .map(buff => ({ ...buff, turnsRemaining: buff.turnsRemaining - 1 }))
    .filter(buff => buff.turnsRemaining > 0);
}

type BattleStatus = {
  kind: SkillStatusKind;
  element: SkillStatusEffect["element"];
  turnsRemaining: number;
  damagePerTurn: number;
  targetMonsterMemberId?: string;
  attackPowerReductionFlat?: number;
  damageReductionPercent?: number;
  breakDamageThreshold?: number;
  breakDamage?: number;
  armorReductionPercent?: number;
  defenseBonusPercent?: number;
  outgoingDamageReductionPercent?: number;
  healingReceivedReductionPercent?: number;
  accuracyReductionPercent?: number;
  magicResistanceReductionPercent?: number;
  incomingDamageTakenBonusPercent?: number;
  critDamageTakenBonusPercent?: number;
  skipTickOnce?: boolean;
};
type BattleFx = {
  id: number;
  action: "attack" | "skill" | "idle";
  monsterDamage: number;
  playerDamage: number;
  healing: number;
  critical: boolean;
  monsterDodged: boolean;
  playerDodged: boolean;
  monsterDefeated: boolean;
  playerDefeated: boolean;
};
function applyBattleStatusEffects(
  current: BattleStatus[],
  effects: (SkillStatusEffect | undefined)[],
  sourceDamage = 0
) {
  const next = [...current];
  for (const effect of effects) {
    if (!effect || Math.random() > effect.chance) continue;
    const damagePerTurn = effect.damagePercentOfSkill
      ? Math.max(
          1,
          Math.round((sourceDamage * effect.damagePercentOfSkill) / 100)
        )
      : effect.damagePerTurn;
    const existing = next.find(
      status =>
        status.kind === effect.kind &&
        status.targetMonsterMemberId === effect.targetMonsterMemberId
    );
    if (existing) {
      existing.turnsRemaining = Math.max(
        existing.turnsRemaining,
        effect.durationTurns
      );
      existing.damagePerTurn = Math.max(existing.damagePerTurn, damagePerTurn);
      existing.attackPowerReductionFlat =
        (existing.attackPowerReductionFlat ?? 0) +
        (effect.attackPowerReductionFlat ?? 0);
      existing.armorReductionPercent = Math.max(
        existing.armorReductionPercent ?? 0,
        effect.armorReductionPercent ?? 0
      );
      existing.defenseBonusPercent = Math.max(
        existing.defenseBonusPercent ?? 0,
        effect.defenseBonusPercent ?? 0
      );
      existing.outgoingDamageReductionPercent = Math.max(
        existing.outgoingDamageReductionPercent ?? 0,
        effect.outgoingDamageReductionPercent ?? 0
      );
      existing.healingReceivedReductionPercent = Math.max(
        existing.healingReceivedReductionPercent ?? 0,
        effect.healingReceivedReductionPercent ?? 0
      );
      existing.accuracyReductionPercent = Math.max(
        existing.accuracyReductionPercent ?? 0,
        effect.accuracyReductionPercent ?? 0
      );
      existing.magicResistanceReductionPercent = Math.max(
        existing.magicResistanceReductionPercent ?? 0,
        effect.magicResistanceReductionPercent ?? 0
      );
      existing.incomingDamageTakenBonusPercent = Math.max(
        existing.incomingDamageTakenBonusPercent ?? 0,
        effect.incomingDamageTakenBonusPercent ?? 0
      );
      existing.critDamageTakenBonusPercent = Math.max(
        existing.critDamageTakenBonusPercent ?? 0,
        effect.critDamageTakenBonusPercent ?? 0
      );
      existing.skipTickOnce = existing.skipTickOnce || effect.skipTickOnce;
    } else {
      next.push({
        kind: effect.kind,
        element: effect.element,
        turnsRemaining: effect.durationTurns,
        damagePerTurn,
        targetMonsterMemberId: effect.targetMonsterMemberId,
        attackPowerReductionFlat: effect.attackPowerReductionFlat,
        damageReductionPercent: effect.damageReductionPercent,
        breakDamageThreshold: effect.breakDamageThreshold,
        breakDamage: effect.breakDamage,
        armorReductionPercent: effect.armorReductionPercent,
        defenseBonusPercent: effect.defenseBonusPercent,
        outgoingDamageReductionPercent: effect.outgoingDamageReductionPercent,
        healingReceivedReductionPercent: effect.healingReceivedReductionPercent,
        accuracyReductionPercent: effect.accuracyReductionPercent,
        magicResistanceReductionPercent: effect.magicResistanceReductionPercent,
        incomingDamageTakenBonusPercent: effect.incomingDamageTakenBonusPercent,
        critDamageTakenBonusPercent: effect.critDamageTakenBonusPercent,
        skipTickOnce: effect.skipTickOnce,
      });
    }
  }
  return next;
}

function tickBattleStatuses(statuses: BattleStatus[]) {
  let damage = 0;
  let frozen = false;
  let controlLabel: "冰凍" | "石化" | "暈眩" | "麻痺" | null = null;
  const labels: string[] = [];
  const nextStatuses = statuses
    .map(status => {
      if (status.skipTickOnce) {
        return { ...status, skipTickOnce: false };
      }
      if (
        status.kind === "冰凍" ||
        status.kind === "石化" ||
        status.kind === "暈眩" ||
        status.kind === "麻痺" ||
        status.kind === "霜月遲緩"
      ) {
        frozen = true;
        controlLabel = status.kind === "霜月遲緩" ? "冰凍" : status.kind;
      }
      if (status.damagePerTurn > 0) {
        damage += status.damagePerTurn;
        labels.push(
          `${status.element}·${status.kind}造成 ${status.damagePerTurn} 傷害`
        );
      } else {
        labels.push(`${status.element}·${status.kind}持續中`);
      }
      return { ...status, turnsRemaining: status.turnsRemaining - 1 };
    })
    .filter(status => status.turnsRemaining > 0);
  return { damage, frozen, controlLabel, labels, statuses: nextStatuses };
}

const BACKGROUND_THEME_STORAGE_KEY = "questboard-background-theme";
type Task = {
  id: string;
  slot: number;
  title: string;
  category: Category;
  icon: string;
  difficulty: TaskDifficulty;
  xp: number;
  coins: number;
  completed: boolean;
  awardedXp?: number;
  completionReceipt?: TaskCompletionReceipt;
  repeat?: TaskRepeat;
  completedPeriodKey?: string;
};

type Reward = {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  custom?: boolean;
};

type RewardRedemption = {
  id: string;
  rewardId: string;
  title: string;
  cost: number;
  redeemedAt: number;
};

type ShopItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "growth" | "potion" | "elixir" | "equipment";
  icon: LucideIcon;
  equipment?: EquipmentItem;
};

const EXPERIENCE_BOTTLE_ID = "experience-bottle";
const EXPERIENCE_BOTTLE_DAILY_LIMIT = 3;
const ABILITY_RESET_SCROLL_ID = "ability-reset-scroll";

const SHOP_EQUIPMENT_BASE_PRICES: Record<string, number> = {
  頭盔: 40,
  護腿: 60,
  護身符: 50,
  胸甲: 65,
  武器: 75,
};
const SHOP_EQUIPMENT_RARITY_MULTIPLIERS: Partial<Record<LootRarity, number>> = {
  普通: 1,
  精良: 2,
  稀有: 3,
  史詩: 5,
};

function getShopEquipmentPrice(equipment: Pick<EquipmentItem, "slot" | "rarity">) {
  const basePrice = SHOP_EQUIPMENT_BASE_PRICES[equipment.slot];
  const multiplier = SHOP_EQUIPMENT_RARITY_MULTIPLIERS[equipment.rarity];
  return basePrice && multiplier ? basePrice * multiplier : null;
}

const SHOP_ITEMS: ShopItem[] = [
  {
    id: "ability-point",
    name: "能力點數 ×1",
    description: "立即獲得 1 點能力點，可自由分配至角色屬性。",
    price: 150,
    category: "growth",
    icon: Brain,
  },
  {
    id: ABILITY_RESET_SCROLL_ID,
    name: "能力點數重製卷軸",
    description: "清空已分配的能力與戰鬥屬性點數，退還全部已使用能力點數。",
    price: 1000,
    category: "growth",
    icon: RotateCcw,
  },
  {
    id: "skill-point",
    name: "技能點數 ×1",
    description: "立即獲得 1 點技能升級點，可強化已解鎖技能。",
    price: 250,
    category: "growth",
    icon: Sparkles,
  },
  {
    id: EXPERIENCE_BOTTLE_ID,
    name: "經驗瓶",
    description: "使用後立即升級 1 等。每日限購 3 瓶。",
    price: 500,
    category: "growth",
    icon: FlaskConical,
  },
  {
    id: "small-potion",
    name: "小型治療藥水",
    description: "使用後恢復 10% 最大生命值，戰鬥中與戰鬥外皆可使用。",
    price: 50,
    category: "potion",
    icon: HeartPulse,
  },
  {
    id: "medium-potion",
    name: "中型治療藥水",
    description: "使用後恢復 20% 最大生命值，戰鬥中與戰鬥外皆可使用。",
    price: 100,
    category: "potion",
    icon: HeartPulse,
  },
  {
    id: "large-potion",
    name: "大型治療藥水",
    description: "使用後恢復 30% 最大生命值，戰鬥中與戰鬥外皆可使用。",
    price: 200,
    category: "potion",
    icon: HeartPulse,
  },
  {
    id: "holy-elixir",
    name: "治療聖劑",
    description: "恢復 50% 最大生命值，並獲得最大生命值 10% 護盾，持續 2 回合。",
    price: 1000,
    category: "potion",
    icon: Sparkles,
  },
  {
    id: "strength-elixir",
    name: "力量藥劑",
    description: "本場戰鬥物理傷害提高 10%。",
    price: 100,
    category: "elixir",
    icon: FlaskConical,
  },
  {
    id: "spell-elixir",
    name: "法術藥劑",
    description: "本場戰鬥魔法傷害提高 10%。",
    price: 100,
    category: "elixir",
    icon: FlaskConical,
  },
  {
    id: "guard-elixir",
    name: "鐵壁藥劑",
    description: "本場戰鬥受到的傷害降低 10%。",
    price: 100,
    category: "elixir",
    icon: FlaskConical,
  },
];

const SHOP_EQUIPMENT_ITEMS: ShopItem[] = RPG_EQUIPMENT_TEMPLATES.flatMap(
  (template, index) => {
    const price = getShopEquipmentPrice(template);
    if (price === null) return [];
    const equipment: EquipmentItem = {
      ...template,
      id: `shop-template-${index}`,
      kind: "equipment",
    };
    return [{
      id: `shop-equipment-${index}`,
      name: equipment.name,
      description: `${equipment.description}商城可購買，購買後會加入戰利品庫。`,
      price,
      category: "equipment" as const,
      icon: ShieldCheck,
      equipment,
    }];
  }
);

const DAILY_SHOP_EQUIPMENT_COUNT = 6;
const DAILY_SHOP_RARITY_CHANCES: Array<[LootRarity, number]> = [
  ["普通", 55],
  ["精良", 30],
  ["稀有", 10],
  ["史詩", 5],
];

function getShopDayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function createDailyShopEquipmentOfferIds(dayKey: string) {
  let seed = Array.from(dayKey).reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    2166136261
  );
  const nextRandom = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const selectedIds: string[] = [];
  for (let index = 0; index < DAILY_SHOP_EQUIPMENT_COUNT; index += 1) {
    const rarityRoll = nextRandom() * 100;
    let cumulative = 0;
    let rarity: LootRarity = "普通";
    for (const [candidateRarity, chance] of DAILY_SHOP_RARITY_CHANCES) {
      cumulative += chance;
      if (rarityRoll < cumulative) {
        rarity = candidateRarity;
        break;
      }
    }
    const sameRarity = SHOP_EQUIPMENT_ITEMS.filter(
      item => item.equipment?.rarity === rarity && !selectedIds.includes(item.id)
    );
    const available = sameRarity.length
      ? sameRarity
      : SHOP_EQUIPMENT_ITEMS.filter(item => !selectedIds.includes(item.id));
    if (!available.length) break;
    selectedIds.push(available[Math.floor(nextRandom() * available.length)].id);
  }
  return selectedIds;
}

type AppState = {
  tasks: Task[];
  totalTasksCompleted: number;
  rewards: Reward[];
  rewardRedemptions: RewardRedemption[];
  shopInventory: Record<string, number>;
  shopEquipmentPeriodKey: string;
  shopEquipmentOfferIds: string[];
  shopEquipmentPurchasedIds: string[];
  shopExperienceBottlePeriodKey: string;
  shopExperienceBottlePurchasedCount: number;
  weeklyStats: WeeklyStats;
  timerActivities: TimerActivity[];
  runningTimer: RunningTimer | null;
  totalXp: number;
  coins: number;
  streak: number;
  abilities: CharacterAbilities;
  abilityPoints: number;
  abilityPointRulesVersion: number;
  abilityPointRebalanceNoticePending: boolean;
  abilityLevel: number;
  abilityAutoGrowthApplied: boolean;
  defeatedMonsterIds: string[];
  totalMonstersDefeated: number;
  currentHealth: number;
  nextHealthRecoveryAt: number;
  combatCooldownUntil: number;
  soulTrialCooldownUntil: number;
  combatStats: CombatStats;
  archerDodgeFailStacks: number;
  allTasksBonusClaimed: boolean;
  dailyQuestChestClaims?: number[];
  dailyQuestChestPeriodKey?: string;
  inventory: LootItem[];
  equippedItemIds: string[];
  skillUpgradePoints: number;
  skillUpgradeLevels: SkillUpgradeLevels;
  specialization: SpecializationId;
  achievementClaimedIds: string[];
  equippedTitleId: string | null;
  dailyResetMinutes: number;
  pomodoroSettings: PomodoroSettings;
  boardRefreshPeriodKey?: string;
  userName: string;
  jobClass: JobClass;
};
type SaveProfile = { id: string; name: string; state: AppState };

type TaskDraft = {
  title: string;
  category: Category;
  difficulty: TaskDifficulty;
  icon: string;
  slot: number;
  repeat: TaskRepeat;
};

type RewardDraft = {
  title: string;
  description: string;
  cost: string;
  icon: string;
};

type NotificationSettings = {
  enabled: boolean;
  dailyTaskReminder: boolean;
};

type PomodoroSettings = {
  enabled: boolean;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  autoStartNextPhase: boolean;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type ScreenWakeLock = {
  release: () => Promise<void>;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: "screen") => Promise<ScreenWakeLock>;
  };
};

type ModalState =
  | { kind: "task"; taskId?: string; slot?: number }
  | { kind: "reward"; rewardId?: string }
  | { kind: "adventurer" }
  | { kind: "profile" }
  | { kind: "refresh" }
  | { kind: "notifications" }
  | { kind: "saves" }
  | null;

type PageKey =
  | "dashboard"
  | "shop"
  | "abilities"
  | "skills"
  | "monsters"
  | "soulTrial"
  | "loot"
  | "codex"
  | "monsterCodex"
  | "rewards"
  | "timers"
  | "achievements";

const specializationVisuals: Record<
  SpecializationId,
  { icon: string; subtitle: string; colorClass: string }
> = {
  "warrior-guardian": {
    icon: "shield-check",
    subtitle: "鋼鐵壁壘 · 守護隊友",
    colorClass: "guardian",
  },
  "warrior-berserker": {
    icon: "flame",
    subtitle: "狂怒戰意 · 以傷換傷",
    colorClass: "berserker",
  },
  "archer-ranger": {
    icon: "leaf",
    subtitle: "荒野獵手 · 靈活追擊",
    colorClass: "ranger",
  },
  "archer-sniper": {
    icon: "target",
    subtitle: "致命瞄準 · 一擊破局",
    colorClass: "sniper",
  },
  "mage-elementalist": {
    icon: "sparkles",
    subtitle: "元素共鳴 · 掌控災厄",
    colorClass: "elementalist",
  },
  "mage-frostguard": {
    icon: "moon",
    subtitle: "寒霜結界 · 凍結戰場",
    colorClass: "frostguard",
  },
  "rogue-assassin": {
    icon: "sword",
    subtitle: "暗影獵殺 · 穿透要害",
    colorClass: "assassin",
  },
  "rogue-shadowdancer": {
    icon: "zap",
    subtitle: "幻影舞步 · 閃避連擊",
    colorClass: "shadowdancer",
  },
};

const LOOT_CATEGORY_KEYS = [...EQUIPMENT_SLOTS, "寶物"] as const;
type LootCategory = (typeof LOOT_CATEGORY_KEYS)[number];

const lootCategoryMeta: Record<
  LootCategory,
  { description: string; icon: LucideIcon }
> = {
  頭盔: { description: "頭部防具", icon: ShieldCheck },
  胸甲: { description: "身體防具", icon: ShieldCheck },
  武器: { description: "主要攻擊裝備", icon: Sword },
  護腿: { description: "腿部防具", icon: Shuffle },
  護身符: { description: "飾品與特殊加成", icon: Star },
  寶物: { description: "可出售的冒險寶物", icon: Gift },
};


const STORAGE_KEY = "questboard-rpg-state-v1";
const PROFILES_STORAGE_KEY = "questboard-rpg-profiles-v1";
const DISCOVERED_EQUIPMENT_STORAGE_KEY = "questboard-equipment-codex-discovered-v1";
const LOCAL_SAVE_UPDATED_AT_KEY = "questboard-save-updated-at-v1";
const NOTIFICATION_SETTINGS_KEY = "questboard-notification-settings-v1";
const NOTIFICATION_LAST_REMINDER_KEY =
  "questboard-notification-last-reminder-v1";
const BOARD_SIZE_KEY = "questboard-board-size-v1";
const ACTIVE_PROFILE_KEY = "questboard-active-profile-v1";
const GLOBAL_PERMANENT_STAT_ACHIEVEMENTS_KEY =
  "questboard-global-permanent-stat-achievements-v1";
const SHARED_REWARD_VAULT_STORAGE_KEY = "questboard-shared-reward-vault-v1";
const HEALTH_RECOVERY_INTERVAL_MINUTES =
  GAME_RULES.health.recoveryIntervalMinutes;
const HEALTH_RECOVERY_INTERVAL_MS =
  HEALTH_RECOVERY_INTERVAL_MINUTES * 60 * 1000;
const HEALTH_RECOVERY_PERCENT = GAME_RULES.health.recoveryPercent;
const POMODORO_ROUND_XP = GAME_RULES.activityTimer.pomodoroRoundXp;
const defaultPomodoroSettings: PomodoroSettings = {
  enabled: false,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
  autoStartNextPhase: true,
};

function normalizePomodoroSettings(value: unknown): PomodoroSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return defaultPomodoroSettings;
  }
  const candidate = value as Partial<PomodoroSettings>;
  const integerInRange = (
    input: unknown,
    fallback: number,
    min: number,
    max: number
  ) =>
    typeof input === "number" && Number.isFinite(input)
      ? Math.min(max, Math.max(min, Math.floor(input)))
      : fallback;
  return {
    enabled: candidate.enabled === true,
    focusMinutes: integerInRange(candidate.focusMinutes, 25, 1, 180),
    shortBreakMinutes: integerInRange(candidate.shortBreakMinutes, 5, 1, 60),
    longBreakMinutes: integerInRange(candidate.longBreakMinutes, 15, 1, 120),
    roundsBeforeLongBreak: integerInRange(
      candidate.roundsBeforeLongBreak,
      4,
      1,
      12
    ),
    autoStartNextPhase: candidate.autoStartNextPhase !== false,
  };
}

function pomodoroPhaseLabel(phase: PomodoroPhase) {
  return phase === "focus"
    ? "專注"
    : phase === "shortBreak"
      ? "短休息"
      : "長休息";
}

function getPomodoroPhaseElapsed(runtime: PomodoroRuntime, now: number) {
  return Math.min(
    runtime.phaseDurationSeconds,
    Math.max(0, Math.floor((now - runtime.phaseStartedAt) / 1000))
  );
}

function advancePomodoroRuntime(
  runtime: PomodoroRuntime,
  settings: PomodoroSettings,
  now: number
): PomodoroRuntime {
  if (runtime.phase === "focus") {
    const completedRounds = runtime.completedRounds + 1;
    const longBreak = completedRounds % settings.roundsBeforeLongBreak === 0;
    return {
      phase: longBreak ? "longBreak" : "shortBreak",
      phaseStartedAt: now,
      phaseDurationSeconds:
        (longBreak ? settings.longBreakMinutes : settings.shortBreakMinutes) *
        60,
      completedRounds,
      focusSecondsAccumulated:
        runtime.focusSecondsAccumulated + runtime.phaseDurationSeconds,
    };
  }
  return {
    phase: "focus",
    phaseStartedAt: now,
    phaseDurationSeconds: settings.focusMinutes * 60,
    completedRounds: runtime.completedRounds,
    focusSecondsAccumulated: runtime.focusSecondsAccumulated,
  };
}

function getTodayFocusSeconds(
  activity: TimerActivity,
  running: RunningTimer | null,
  now: number
) {
  const dayStart = getTimerDayStart(now);
  const stoppedSeconds = activity.sessions.reduce(
    (total, session) =>
      session.startedAt >= dayStart ? total + session.durationSeconds : total,
    0
  );
  if (running?.activityId !== activity.id) return stoppedSeconds;
  if (!running.pomodoro) return getTimerTodaySeconds(activity, running, now);
  const runtime = running.pomodoro;
  const focusBeforeToday =
    running.startedAt >= dayStart ? runtime.focusSecondsAccumulated : 0;
  const currentFocus =
    runtime.phase === "focus" ? getPomodoroPhaseElapsed(runtime, now) : 0;
  return stoppedSeconds + focusBeforeToday + currentFocus;
}

function normalizeAchievementIds(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === "string"))]
    : [];
}

function normalizeDailyQuestChestClaims(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.filter(
        (milestone): milestone is number =>
          milestone === 3 || milestone === 6 || milestone === 9
      )
    ),
  ];
}

const defaultNotificationSettings: NotificationSettings = {
  enabled: false,
  dailyTaskReminder: true,
};

function loadNotificationSettings(): NotificationSettings {
  if (typeof window === "undefined") return defaultNotificationSettings;
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(NOTIFICATION_SETTINGS_KEY) ?? "null"
    ) as Partial<NotificationSettings> | null;
    return {
      enabled: parsed?.enabled === true,
      dailyTaskReminder: parsed?.dailyTaskReminder !== false,
    };
  } catch {
    return defaultNotificationSettings;
  }
}

function getNotificationPermission(): NotificationPermission | "unsupported" {
  return typeof Notification === "undefined"
    ? "unsupported"
    : Notification.permission;
}

async function showQuestNotification(
  title: string,
  body: string,
  tag: string,
  extraOptions: NotificationOptions = {}
) {
  if (
    typeof Notification === "undefined" ||
    Notification.permission !== "granted"
  ) {
    return false;
  }
  const options: NotificationOptions = {
    body,
    icon: "/questboard-logo.svg",
    badge: "/questboard-logo.svg",
    tag,
    ...extraOptions,
  };
  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
      return true;
    }
  } catch {
    // Fall back to the page notification when the service worker is unavailable.
  }
  new Notification(title, options);
  return true;
}

const iconMap: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  mail: Mail,
  book: BookOpen,
  dumbbell: Dumbbell,
  droplets: Droplets,
  inbox: Inbox,
  pen: ScrollText,
  check: CheckSquare2,
  leaf: Leaf,
  heart: HeartPulse,
  moon: Moon,
  brain: Brain,
  target: Target,
  sword: Sword,
  star: Star,
  "shield-check": ShieldCheck,
  clock: Clock3,
  flame: Flame,
  skull: Skull,
  zap: Zap,
  award: Award,
  trophy: Trophy,
  coins: Coins,
};

const categoryTone: Record<Category, string> = {
  工作: "violet",
  學習: "blue",
  健康: "green",
  生活: "orange",
  心情: "pink",
};

const defaultTasks: Task[] = [
  {
    id: "task-1",
    slot: 0,
    title: "整理工作桌面",
    category: "生活",
    icon: "sparkles",
    difficulty: "輕量",
    xp: 40,
    coins: 25,
    completed: true,
  },
  {
    id: "task-2",
    slot: 1,
    title: "回覆重要訊息",
    category: "工作",
    icon: "mail",
    difficulty: "標準",
    xp: 55,
    coins: 30,
    completed: true,
  },
  {
    id: "task-3",
    slot: 2,
    title: "閱讀 20 分鐘",
    category: "學習",
    icon: "book",
    difficulty: "標準",
    xp: 60,
    coins: 35,
    completed: true,
  },
  {
    id: "task-4",
    slot: 3,
    title: "完成伸展運動",
    category: "健康",
    icon: "dumbbell",
    difficulty: "輕量",
    xp: 35,
    coins: 20,
    completed: true,
  },
  {
    id: "task-5",
    slot: 4,
    title: "喝滿今日 2000ml",
    category: "健康",
    icon: "droplets",
    difficulty: "標準",
    xp: 50,
    coins: 30,
    completed: true,
  },
  {
    id: "task-6",
    slot: 5,
    title: "整理收件匣",
    category: "工作",
    icon: "inbox",
    difficulty: "標準",
    xp: 50,
    coins: 30,
    completed: false,
  },
  {
    id: "task-7",
    slot: 6,
    title: "寫下今日反思",
    category: "心情",
    icon: "pen",
    difficulty: "輕量",
    xp: 40,
    coins: 25,
    completed: false,
  },
  {
    id: "task-8",
    slot: 7,
    title: "清空待辦 3 項",
    category: "工作",
    icon: "check",
    difficulty: "挑戰",
    xp: 85,
    coins: 45,
    completed: false,
  },
  {
    id: "task-9",
    slot: 8,
    title: "準備明日行程",
    category: "生活",
    icon: "calendar",
    difficulty: "標準",
    xp: 55,
    coins: 30,
    completed: true,
  },
  {
    id: "task-10",
    slot: 9,
    title: "散步 15 分鐘",
    category: "健康",
    icon: "leaf",
    difficulty: "輕量",
    xp: 35,
    coins: 20,
    completed: false,
  },
  {
    id: "task-11",
    slot: 10,
    title: "關閉未使用分頁",
    category: "工作",
    icon: "target",
    difficulty: "輕量",
    xp: 25,
    coins: 15,
    completed: true,
  },
  {
    id: "task-12",
    slot: 11,
    title: "睡前遠離螢幕",
    category: "健康",
    icon: "moon",
    difficulty: "挑戰",
    xp: 75,
    coins: 40,
    completed: false,
  },
];

const defaultRewards: Reward[] = [
  {
    id: "reward-1",
    title: "咖啡店放空 30 分鐘",
    description: "給今天努力的自己一段無任務時間",
    cost: 180,
    icon: "coffee",
  },
  {
    id: "reward-2",
    title: "看一集喜歡的影集",
    description: "把今晚的娛樂變成值得期待的獎勵",
    cost: 260,
    icon: "star",
  },
  {
    id: "reward-3",
    title: "買一份小點心",
    description: "解鎖一份你收藏已久的小確幸",
    cost: 320,
    icon: "gift",
  },
];
const dailyMonsterTones: Monster["tone"][] = [
  "mint",
  "orange",
  "violet",
  "gold",
  "blue",
  "orange",
  "violet",
  "blue",
  "red",
];
const dailyMonsterOffsets = [-10, -6, -2, 2, 6, 10];
function generateDailyMonsters(
  playerLevel: number,
  dateKey: string
): Monster[] {
  return selectDailyMonsterDefinitions(
    dateKey,
    GAME_RULES.monsters.dailySmallMonsterCount
  ).map(
    ({ definition, catalogIndex }, index) => {
      const offset = dailyMonsterOffsets[index] ?? 0;
      const level = Math.max(1, playerLevel + offset);
      const statMultiplier = getSmallMonsterStatMultiplier(level);
      const { critRate, critDamage } = getSmallMonsterCritStats(
        dateKey,
        catalogIndex
      );
      const scaleStat = (value: number) => Math.round(value * statMultiplier);
      const reward = Math.min(100, Math.max(20, 20 + Math.round(level * 3.2)));
      const monsterDefinition: MonsterMechanicDefinition = definition;
      const baseDodgeRate = Math.min(28, 5 + level * 0.35);
      return {
        id: getDailyMonsterId(dateKey, catalogIndex),
        ...monsterDefinition,
        level,
        health: scaleStat(60 + level * 30),
        reward,
        damage: scaleStat(10 + level * 3),
        defense: getSmallMonsterDefense(level),
        critRate,
        critDamage,
        dodgeRate: baseDodgeRate,
        ...(monsterDefinition.explosionDamage !== undefined
          ? { explosionDamage: scaleStat(monsterDefinition.explosionDamage) }
          : {}),
        ...(monsterDefinition.reflectDamage !== undefined
          ? { reflectDamage: scaleStat(monsterDefinition.reflectDamage) }
          : {}),
        risk:
          level <= playerLevel - 5
            ? "低風險"
            : level <= playerLevel + 3
              ? "中風險"
              : "高風險",
        requirements: {
          health: scaleStat(100 + level * 8),
          strength: scaleStat(Math.max(5, Math.round(level * 1.2))),
          defense: scaleStat(Math.max(5, Math.round(level * 1.05))),
        },
        icon: Skull,
        tone: dailyMonsterTones[index % dailyMonsterTones.length],
      };
    }
  );
}

const soulTrialMonsterNames = [
  ["記憶碎片獸", "從未完成的記憶裡誕生的試煉小怪"],
  ["心念吞噬者", "吞食冒險者雜念的幽暗生物"],
  ["夢境獵犬", "追逐靈魂深處恐懼的狩獵者"],
  ["回聲魔偶", "重複播放所有錯過機會的回聲"],
  ["執念藤蔓", "纏繞決心、阻止前進的古老藤蔓"],
  ["迷失旅人", "在靈魂迷宮裡等待下一個挑戰者"],
  ["沉默書吏", "記錄每一次放棄的神秘書吏"],
  ["裂心蝙蝠", "以動搖意志為食的夜行魔物"],
  ["試煉守門犬", "守護靈魂試煉最後一段路的看門者"],
] as const;
const soulTrialMonsterTones: Monster["tone"][] = [
  "violet",
  "blue",
  "red",
  "orange",
  "mint",
  "gold",
  "violet",
  "crimson",
  "red",
];
const soulTrialMonsterOffsets = [-10, -8, -6, -4, -2, 0, 2, 4, 10];

function generateSoulTrialMonsters(soulLevel: number, refreshKey: string) {
  return soulTrialMonsterOffsets.map((offset, index): Monster => {
    const level = Math.max(1, soulLevel + offset);
    const [name, description] = soulTrialMonsterNames[index];
    const { critRate, critDamage } = getSmallMonsterCritStats(
      `soul-trial:${refreshKey}`,
      index
    );
    return {
      id: `soul-trial-${refreshKey}-${index}`,
      name,
      description,
      level,
      health: 80 + level * 34,
      reward: Math.min(180, Math.max(30, 30 + Math.round(level * 4))),
      damage: 14 + level * 3,
      defense: 6 + Math.round(level * 0.9),
      critRate,
      critDamage,
      dodgeRate: Math.min(32, 6 + level * 0.35),
      risk:
        level <= soulLevel - 5
          ? "低風險"
          : level <= soulLevel + 3
            ? "中風險"
            : "高風險",
      requirements: {
        health: 120 + level * 9,
        strength: Math.max(8, Math.round(level * 1.3)),
        defense: Math.max(8, Math.round(level * 1.1)),
        intelligence: Math.max(5, Math.round(level * 0.7)),
      },
      icon: Sparkles,
      tone: soulTrialMonsterTones[index],
      levelGate: "soul",
    };
  });
}

function generateSoulTrialBosses(refreshKey: string): Monster[] {
  return [100, 150, 200].map((level, index) => {
    const names = ["靈魂審判者", "永劫記憶龍", "終焉自我"];
    const descriptions = [
      "以靈魂的重量衡量冒險者決心的第一位魔王",
      "盤踞於深層記憶、吞噬歲月的高階魔王",
      "只有直面真正自我的冒險者才能挑戰的終焉魔王",
    ];
    return {
      id: `soul-trial-boss-${refreshKey}-${level}`,
      name: names[index],
      description: descriptions[index],
      level,
      health: 3600 + index * 2800,
      reward: 2200 + index * 1800,
      damage: 320 + index * 120,
      defense: 135 + index * 55,
      critRate: 30 + index * 5,
      critDamage: 260 + index * 30,
      dodgeRate: 25 + index * 5,
      risk: index === 0 ? "靈魂風險" : index === 1 ? "絕境風險" : "終焉風險",
      requirements: {
        health: 900 + index * 350,
        strength: 120 + index * 50,
        defense: 110 + index * 45,
        intelligence: 100 + index * 40,
      },
      icon: Sparkles,
      tone: index === 0 ? "violet" : index === 1 ? "gold" : "crimson",
      isBoss: true,
      levelGate: "soul" as const,
    };
  });
}
const bosses: Monster[] = [
  {
    id: "boss-shadow-king",
    name: "暗影區域魔王",
    description: "只有準備充分的冒險者，才能撼動牠的王座",
    level: 50,
    health: 4000,
    reward: 1000,
    damage: 450,
    defense: 200,
    critRate: 35,
    critDamage: 200,
    dodgeRate: 18,
    risk: "致命風險",
    requirements: { health: 350, strength: 45, defense: 35, intelligence: 25 },
    icon: Skull,
    tone: "red",
    isBoss: true,
  },
  {
    id: "boss-abyss-dragon",
    name: "深淵古龍",
    description:
      "盤踞在高階區域的終極守門者，會交替施展普通攻擊與火焰灼燒技能。",
    level: 75,
    health: 7000,
    reward: 2000,
    damage: 860,
    defense: 210,
    critRate: 22,
    critDamage: 150,
    dodgeRate: 35,
    elementalAttack: {
      element: "火焰",
      damagePercent: 5,
      durationTurns: 3,
      skillDamagePercent: 75,
      damageReductionPercent: 20,
      cooldownTurns: 5,
    },
    risk: "極高風險",
    requirements: { health: 550, strength: 70, defense: 60, intelligence: 50 },
    icon: Skull,
    tone: "gold",
    isBoss: true,
  },
  {
    id: "boss-time-eater",
    name: "時間吞噬者",
    description: `以無盡拖延吞噬整個冒險日誌。每回合有 ${TIME_EATER_SKIP_TURN_CHANCE_PERCENT}% 機率使對手停滯一回合。`,
    level: 100,
    health: 18000,
    reward: 3000,
    damage: 1550,
    defense: 800,
    critRate: 30,
    critDamage: 225,
    dodgeRate: TIME_EATER_DODGE_RATE_PERCENT,
    risk: "傳說風險",
    requirements: { health: 800, strength: 100, defense: 90, intelligence: 80 },
    icon: Skull,
    tone: "crimson",
    isBoss: true,
  },
  {
    id: "boss-final",
    name: "最終魔王",
    description:
      "站在所有區域盡頭的終焉支配者，只有完成最後試煉的冒險者才能挑戰。每攻擊兩回合後休整一回合；休整期間受到傷害降低 50%，並於回合結束恢復最大生命值 5%。成功閃避牠的攻擊後，牠下回合受到的傷害提高 30%。",
    level: 200,
    health: 35000,
    reward: 6000,
    damage: 2200,
    defense: 2200,
    intelligence: 600,
    critRate: 30,
    critDamage: 225,
    dodgeRate: 0,
    physicalResistancePercent: 20,
    magicResistancePercent: 20,
    risk: "終焉風險",
    requirements: {
      health: 1800,
      strength: 270,
      defense: 270,
      intelligence: 270,
    },
    icon: Skull,
    tone: "crimson",
    isBoss: true,
  },
  {
    id: "boss-vampire-lord",
    name: "吸血鬼領主",
    description: "以古老血契支配夜幕的區域魔王，能從每次攻擊中奪回生命。",
    level: 125,
    health: 24500,
    reward: 5000,
    damage: 1800,
    defense: 420,
    critRate: 30,
    critDamage: 180,
    dodgeRate: 35,
    lifestealPercent: 35,
    magicResistancePercent: 25,
    physicalResistancePercent: -10,
    risk: "極高風險",
    requirements: {
      health: 1200,
      strength: 150,
      defense: 135,
      intelligence: 105,
    },
    icon: Skull,
    tone: "violet",
    isBoss: true,
  },
];

const BOSS_IDS = bosses.map(boss => boss.id);

const defaultAbilities: CharacterAbilities = {
  health: 100,
  strength: 5,
  defense: 5,
  intelligence: 5,
};
const defaultCombatStats: CombatStats = {
  critRate: 1,
  critDamage: 150,
  dodgeRate: 3,
  castSpeedPercent: 0,
};
function combatStatsBase(
  value?: Partial<CombatStats>,
  jobClass: JobClass = "warrior"
): CombatStats {
  return {
    critRate:
      typeof value?.critRate === "number"
        ? capPlayerCombatStatUpgradeValue("critRate", value.critRate)
        : defaultCombatStats.critRate,
    critDamage:
      typeof value?.critDamage === "number"
        ? capPlayerCombatStatUpgradeValue(
            "critDamage",
            value.critDamage,
            jobClass
          )
        : defaultCombatStats.critDamage,
    dodgeRate:
      typeof value?.dodgeRate === "number"
        ? capPlayerCombatStatUpgradeValue("dodgeRate", value.dodgeRate)
        : defaultCombatStats.dodgeRate,
    castSpeedPercent:
      typeof value?.castSpeedPercent === "number"
        ? Math.min(80, Math.max(0, value.castSpeedPercent))
        : defaultCombatStats.castSpeedPercent,
  };
}

function normalizeShopInventory(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([, amount]) => typeof amount === "number" && Number.isFinite(amount))
      .map(([id, amount]) => [id, Math.max(0, Math.floor(amount as number))])
  );
}

function getEquipmentBonuses(items: EquipmentItem[]) {
  const abilities: CharacterAbilities = {
    health: 0,
    strength: 0,
    defense: 0,
    intelligence: 0,
  };
  const combat: Partial<CombatStats> = {};
  for (const item of items) {
    const bonus = item.bonus;
    const value = (label: string) =>
      Number(
        bonus.match(new RegExp(`${label} \\+(\\d+(?:\\.\\d+)?)`))?.[1] ?? 0
      );
    if (bonus.includes("全能力")) {
      const all = value("全能力");
      abilities.health += all;
      abilities.strength += all;
      abilities.defense += all;
      abilities.intelligence += all;
    }
    abilities.health += value("生命");
    abilities.strength += value("力量");
    abilities.defense += value("防禦");
    abilities.intelligence += value("智力");
    if (bonus.includes("暴擊率"))
      combat.critRate = (combat.critRate ?? 0) + value("暴擊率");
    if (bonus.includes("暴擊傷害"))
      combat.critDamage = (combat.critDamage ?? 0) + value("暴擊傷害");
    if (bonus.includes("閃避率"))
      combat.dodgeRate = (combat.dodgeRate ?? 0) + value("閃避率");
    if (bonus.includes("施法速度"))
      combat.castSpeedPercent =
        (combat.castSpeedPercent ?? 0) + value("施法速度");
    if (bonus.includes("魔法穿透"))
      combat.magicPenetrationPercent =
        (combat.magicPenetrationPercent ?? 0) + value("魔法穿透");
  }
  const affixBonuses = getEquipmentAffixBonuses(items);
  abilities.health += affixBonuses.health;
  abilities.strength += affixBonuses.strength;
  abilities.defense += affixBonuses.defense;
  abilities.intelligence += affixBonuses.intelligence;
  combat.critRate = (combat.critRate ?? 0) + affixBonuses.critRate;
  combat.critDamage = (combat.critDamage ?? 0) + affixBonuses.critDamage;
  combat.dodgeRate = (combat.dodgeRate ?? 0) + affixBonuses.dodgeRate;
  const setBonuses = getEquipmentSetBonuses(items);
  abilities.health += setBonuses.abilities.health;
  abilities.strength += setBonuses.abilities.strength;
  abilities.defense += setBonuses.abilities.defense;
  abilities.intelligence += setBonuses.abilities.intelligence;
  combat.critRate = (combat.critRate ?? 0) + setBonuses.combat.critRate;
  combat.critDamage = (combat.critDamage ?? 0) + setBonuses.combat.critDamage;
  combat.dodgeRate = (combat.dodgeRate ?? 0) + setBonuses.combat.dodgeRate;
  combat.castSpeedPercent =
    (combat.castSpeedPercent ?? 0) + setBonuses.combat.castSpeedPercent;
  combat.damageReductionPercent =
    (combat.damageReductionPercent ?? 0) +
    setBonuses.combat.damageReductionPercent;
  combat.magicPenetrationPercent =
    (combat.magicPenetrationPercent ?? 0) +
    setBonuses.combat.magicPenetrationPercent;
  return { abilities, combat, activeSets: setBonuses.activeSets };
}

function getEffectiveHealthCap(
  abilities: CharacterAbilities,
  jobClass: JobClass,
  inventory: LootItem[],
  equippedItemIds: string[]
): number {
  const equippedIds = new Set(equippedItemIds);
  const equippedItems = inventory.filter(
    (item): item is EquipmentItem =>
      item.kind === "equipment" && equippedIds.has(item.id)
  );
  const classHealthBonus = (jobClasses[jobClass] ?? jobClasses.warrior).bonuses
    .health;
  const equipmentHealthBonus =
    getEquipmentBonuses(equippedItems).abilities.health;
  return Math.max(
    1,
    abilities.health + classHealthBonus + equipmentHealthBonus
  );
}

function getAttackDamage(
  abilities: CharacterAbilities,
  jobClass: JobClass = "warrior"
) {
  return calculateAttributeAttackDamage(abilities, jobClass);
}
function getPhysicalAttackDamage(abilities: CharacterAbilities) {
  return calculatePhysicalAttackDamage(abilities);
}
function getMagicAttackDamage(abilities: CharacterAbilities) {
  return calculateMagicAttackDamage(abilities);
}
function getDefenseReduction(defense: number) {
  return calculateDefenseReduction(defense);
}
const abilityLabels: Record<AbilityKey, string> = {
  health: "生命",
  strength: "力量",
  defense: "防禦",
  intelligence: "智力",
};
function getAutoGrowth(level: number): CharacterAbilities {
  const levelUps = Math.max(0, level - 1);
  return {
    health: levelUps * 10,
    strength: levelUps,
    defense: levelUps,
    intelligence: levelUps,
  };
}

type LevelGrowth = {
  abilities: CharacterAbilities;
  combat: Partial<CombatStats>;
};

function getLevelGrowth(jobClass: JobClass, levelUps: number): LevelGrowth {
  const safeLevelUps = Math.max(0, levelUps);
  const growth: LevelGrowth = {
    abilities: {
      health:
        jobClass === "warrior"
          ? getWarriorTotalHealthGrowth(safeLevelUps)
          : safeLevelUps * 10,
      strength: safeLevelUps,
      defense: safeLevelUps,
      intelligence: safeLevelUps,
    },
    combat: {},
  };

  if (jobClass === "warrior") {
    growth.abilities.strength += safeLevelUps;
  }
  if (jobClass === "archer") {
    growth.abilities.strength += safeLevelUps;
    growth.combat = {
      critRate: safeLevelUps * 0.5,
      critDamage: safeLevelUps,
    };
  }
  if (jobClass === "mage") {
    growth.abilities.defense += safeLevelUps;
    growth.abilities.intelligence += safeLevelUps * 2;
  }
  if (jobClass === "rogue") {
    growth.combat = {
      critRate: safeLevelUps,
      critDamage: getRogueExtraCritDamage(safeLevelUps),
    };
  }
  return growth;
}

function getLevelGrowthWithCombatStatCaps(
  jobClass: JobClass,
  levelUps: number,
  currentCombatStats: CombatStats
): LevelGrowth {
  const growth = getLevelGrowth(jobClass, levelUps);
  const critRateGrowth = growth.combat.critRate ?? 0;
  const upgradedCritRate =
    critRateGrowth > 0
      ? applyCritRateUpgradeWithStrengthOverflow(
          currentCombatStats.critRate,
          critRateGrowth
        )
      : { critRate: currentCombatStats.critRate, strengthGain: 0 };
  const critDamageGrowth = getCappedPlayerCombatStatUpgradeGrowth(
    "critDamage",
    currentCombatStats.critDamage,
    growth.combat.critDamage ?? 0,
    jobClass
  );
  return {
    abilities: {
      ...growth.abilities,
      strength: growth.abilities.strength + upgradedCritRate.strengthGain,
    },
    combat: {
      ...growth.combat,
      critRate: upgradedCritRate.critRate - currentCombatStats.critRate,
      critDamage: critDamageGrowth,
    },
  };
}

function formatLevelGrowth(
  jobClass: JobClass,
  levelUps: number,
  currentCombatStats: CombatStats = defaultCombatStats
) {
  const growth = getLevelGrowthWithCombatStatCaps(
    jobClass,
    levelUps,
    currentCombatStats
  );
  const currentCritDamage = capPlayerCombatStatUpgradeValue(
    "critDamage",
    currentCombatStats.critDamage,
    jobClass
  );
  const actualCritRateGrowth = Math.max(0, growth.combat.critRate ?? 0);
  const actualCritDamageGrowth =
    capPlayerCombatStatUpgradeValue(
      "critDamage",
      currentCritDamage + (growth.combat.critDamage ?? 0),
      jobClass
    ) - currentCritDamage;
  const parts = [
    growth.abilities.health ? `生命 +${growth.abilities.health}` : "",
    growth.abilities.strength ? `力量 +${growth.abilities.strength}` : "",
    growth.abilities.defense ? `防禦 +${growth.abilities.defense}` : "",
    growth.abilities.intelligence
      ? `智力 +${growth.abilities.intelligence}`
      : "",
    actualCritRateGrowth ? `暴擊率 +${actualCritRateGrowth}%` : "",
    actualCritDamageGrowth ? `暴擊傷害 +${actualCritDamageGrowth}%` : "",
  ].filter(Boolean);
  return parts.join("、");
}

function getAbilityResetBaseline(
  jobClass: JobClass,
  abilityLevel: number,
  rules: "current" | "version2" | "version3" = "current"
) {
  const levelUps = Math.max(0, abilityLevel - 1);
  const growth =
    rules === "current"
      ? getLevelGrowthWithCombatStatCaps(
          jobClass,
          levelUps,
          defaultCombatStats
        )
      : getLevelGrowth(jobClass, levelUps);
  return {
    abilities: {
      health: defaultAbilities.health + growth.abilities.health,
      strength: defaultAbilities.strength + growth.abilities.strength,
      defense: defaultAbilities.defense + growth.abilities.defense,
      intelligence: defaultAbilities.intelligence + growth.abilities.intelligence,
    },
    combatStats: {
      ...defaultCombatStats,
      critRate:
        rules === "version2"
          ? Math.min(
              100,
              defaultCombatStats.critRate + (growth.combat.critRate ?? 0)
            )
          : capPlayerCombatStatUpgradeValue(
              "critRate",
              defaultCombatStats.critRate + (growth.combat.critRate ?? 0)
            ),
      critDamage: capPlayerCombatStatUpgradeValue(
        "critDamage",
        defaultCombatStats.critDamage + (growth.combat.critDamage ?? 0),
        jobClass
      ),
      dodgeRate: defaultCombatStats.dodgeRate,
      castSpeedPercent: defaultCombatStats.castSpeedPercent ?? 0,
    },
  };
}

function getUsedAbilityPointCount(
  state: AppState,
  rules: "current" | "version1" | "version2" | "version3" | "legacy" =
    "current"
) {
  const baseline = getAbilityResetBaseline(
    state.jobClass,
    state.abilityLevel,
    rules === "current"
      ? "current"
      : rules === "version3"
        ? "version3"
        : "version2"
  );
  const getAttributeGain = (key: AbilityPointAttribute) =>
    rules === "legacy"
      ? getLegacyAbilityPointAttributeGain(key)
      : rules === "version1"
        ? getVersion1AbilityPointAttributeGain(key)
        : getAbilityPointAttributeGain(key);
  const abilityPointGains: Record<AbilityPointAttribute, number> = {
    health: getAttributeGain("health"),
    strength: getAttributeGain("strength"),
    defense: getAttributeGain("defense"),
    intelligence: getAttributeGain("intelligence"),
  };
  const attributePoints = (
    Object.keys(abilityPointGains) as AbilityPointAttribute[]
  ).reduce(
    (total, key) =>
      total +
      getInvestedAbilityPointCount(
        state.abilities[key],
        baseline.abilities[key],
        abilityPointGains[key]
      ),
    0
  );
  const combatKeys: AbilityPointCombatStat[] = [
    "critRate",
    "critDamage",
    "dodgeRate",
    "castSpeedPercent",
  ];
  const combatPoints = combatKeys.reduce(
    (total, key) => {
      const gain =
        rules === "legacy"
          ? getLegacyAbilityPointCombatGain(key)
          : rules === "current"
            ? getAbilityPointCombatGain(key, state.jobClass)
            : getVersion2AbilityPointCombatGain(key, state.jobClass);
      return (
        total +
        getInvestedAbilityPointCount(
          state.combatStats[key] ?? 0,
          baseline.combatStats[key] ?? 0,
          gain
        )
      );
    },
    0
  );
  return attributePoints + combatPoints;
}

function migrateAbilityPointSystem(state: AppState): AppState {
  if (state.abilityPointRulesVersion >= ABILITY_POINT_SYSTEM_VERSION) {
    return state;
  }
  const abilityLevel = Math.max(
    1,
    Math.floor(
      Number.isFinite(state.abilityLevel)
        ? Math.max(state.abilityLevel, getPlayerStats(state.totalXp).level)
        : getPlayerStats(state.totalXp).level
    )
  );
  const stateAtCurrentLevel = { ...state, abilityLevel };
  const baseline = getAbilityResetBaseline(state.jobClass, abilityLevel);
  const previousRulesVersion = Math.max(
    0,
    Math.floor(state.abilityPointRulesVersion)
  );
  const spentPointsBeforeMigration = getUsedAbilityPointCount(
    stateAtCurrentLevel,
    previousRulesVersion >= 3
      ? "version3"
      : previousRulesVersion >= 2
        ? "version2"
        : previousRulesVersion >= 1
          ? "version1"
          : "legacy"
  );
  const abilityPoints = getAbilityPointBudgetAfterMigration({
    previousRulesVersion,
    level: abilityLevel,
    spentPoints: spentPointsBeforeMigration,
    availablePoints: state.abilityPoints,
  });
  const maxHealth = getEffectiveHealthCap(
    baseline.abilities,
    state.jobClass,
    state.inventory,
    state.equippedItemIds
  );
  return {
    ...state,
    abilityLevel,
    abilities: baseline.abilities,
    combatStats: baseline.combatStats,
    abilityPoints,
    abilityPointRulesVersion: ABILITY_POINT_SYSTEM_VERSION,
    abilityPointRebalanceNoticePending: true,
    currentHealth: clampCurrentHealth(state.currentHealth, maxHealth),
  };
}

function applyExperienceToState(state: AppState, xpDelta: number): AppState {
  const safeXpDelta = Math.max(0, Math.floor(xpDelta));
  if (safeXpDelta === 0) return state;
  const nextTotalXp = state.totalXp + safeXpDelta;
  const nextLevel = getPlayerLevelStats(nextTotalXp).level;
  const levelUps = Math.max(0, nextLevel - state.abilityLevel);
  const growth = getLevelGrowthWithCombatStatCaps(
    state.jobClass,
    levelUps,
    state.combatStats
  );
  const weeklyStats = addWeeklyStats(
    state.weeklyStats,
    {
      levelsGained: levelUps,
      abilitiesGained: growth.abilities,
    },
    new Date()
  );
  return {
    ...state,
    totalXp: nextTotalXp,
    abilityPoints:
      state.abilityPoints +
      levelUps * GAME_RULES.progression.abilityPointsPerLevel,
    skillUpgradePoints:
      state.skillUpgradePoints + getSkillUpgradePointsForLevelUps(levelUps),
    abilityLevel: Math.max(state.abilityLevel, nextLevel),
    abilities: {
      health: state.abilities.health + growth.abilities.health,
      strength: state.abilities.strength + growth.abilities.strength,
      defense: state.abilities.defense + growth.abilities.defense,
      intelligence:
        state.abilities.intelligence + growth.abilities.intelligence,
    },
    combatStats: {
      ...state.combatStats,
      critRate: state.combatStats.critRate + (growth.combat.critRate ?? 0),
      critDamage: capPlayerCombatStatUpgradeValue(
        "critDamage",
        state.combatStats.critDamage + (growth.combat.critDamage ?? 0),
        state.jobClass
      ),
    },
    currentHealth: state.currentHealth + growth.abilities.health,
    weeklyStats,
  };
}

function normalizeRewardRedemptions(value: unknown): RewardRedemption[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => {
      if (!entry || typeof entry !== "object") return false;
      return (
        typeof entry.id === "string" &&
        typeof entry.rewardId === "string" &&
        typeof entry.title === "string" &&
        typeof entry.cost === "number" &&
        Number.isFinite(entry.cost) &&
        entry.cost >= 0 &&
        typeof entry.redeemedAt === "number" &&
        Number.isFinite(entry.redeemedAt) &&
        entry.redeemedAt > 0
      );
    })
    .map(entry => ({
      id: entry.id as string,
      rewardId: entry.rewardId as string,
      title: entry.title as string,
      cost: Math.floor(entry.cost as number),
      redeemedAt: Math.floor(entry.redeemedAt as number),
    }));
}

function formatRewardRedemptionDate(timestamp: number) {
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

const initialState: AppState = {
  tasks: defaultTasks,
  totalTasksCompleted: 0,
  rewards: defaultRewards,
  rewardRedemptions: [],
  shopInventory: {},
  shopEquipmentPeriodKey: getShopDayKey(new Date()),
  shopEquipmentOfferIds: createDailyShopEquipmentOfferIds(getShopDayKey(new Date())),
  shopEquipmentPurchasedIds: [],
  shopExperienceBottlePeriodKey: getShopDayKey(new Date()),
  shopExperienceBottlePurchasedCount: 0,
  weeklyStats: createWeeklyStats(new Date()),
  timerActivities: [],
  runningTimer: null,
  totalXp: 3480,
  coins: 460,
  streak: 6,
  abilities: { health: 230, strength: 18, defense: 18, intelligence: 18 },
  abilityPoints: 39,
  abilityPointRulesVersion: ABILITY_POINT_SYSTEM_VERSION,
  abilityPointRebalanceNoticePending: false,
  abilityLevel: 14,
  abilityAutoGrowthApplied: true,
  defeatedMonsterIds: [],
  totalMonstersDefeated: 0,
  currentHealth: 230,
  nextHealthRecoveryAt: 0,
  combatCooldownUntil: 0,
  soulTrialCooldownUntil: 0,
  combatStats: defaultCombatStats,
  archerDodgeFailStacks: 0,
  allTasksBonusClaimed: false,
  dailyQuestChestClaims: [],
  dailyQuestChestPeriodKey: getRepeatPeriodKey("daily", new Date(), 240),
  inventory: [],
  equippedItemIds: [],
  skillUpgradePoints: 14,
  skillUpgradeLevels: {},
  specialization: "warrior-guardian",
  achievementClaimedIds: [],
  equippedTitleId: null,
  dailyResetMinutes: 240,
  pomodoroSettings: defaultPomodoroSettings,
  boardRefreshPeriodKey: getRepeatPeriodKey("daily", new Date(), 240),
  userName: "Mira Chen",
  jobClass: "warrior",
};

const jobClasses: Record<
  JobClass,
  {
    name: string;
    icon: string;
    description: string;
    levelUpSummary: string;
    bonuses: CharacterAbilities;
    combat: Partial<CombatStats>;
  }
> = {
  warrior: {
    name: "戰士",
    icon: "sword",
    description: "堅韌的前線守護者，擅長生命與防禦。",
    levelUpSummary: "每次升級額外獲得生命 +20、力量 +1",
    bonuses: { health: 20, strength: 2, defense: 3, intelligence: 0 },
    combat: {},
  },
  archer: {
    name: "弓箭手",
    icon: "target",
    description: "敏捷的遠程獵手，擅長閃避與暴擊。",
    levelUpSummary: "每次升級額外獲得攻擊 +1、暴擊率 +0.5%、暴擊傷害 +1%",
    bonuses: { health: 0, strength: 2, defense: 0, intelligence: 1 },
    combat: { critRate: 3, dodgeRate: 4 },
  },
  mage: {
    name: "法師",
    icon: "brain",
    description: "操縱知識與魔力，以智力造成法術傷害且無法暴擊。",
    levelUpSummary: "每次升級額外獲得智力 +2、防禦 +1；法術無法暴擊",
    bonuses: { health: 0, strength: 0, defense: 0, intelligence: 4 },
    combat: { critDamage: 15 },
  },
  rogue: {
    name: "盜賊",
    icon: "star",
    description: "靈巧的暗影行者，擅長速度與致命一擊。",
    levelUpSummary: "每次升級額外獲得暴擊率 +1%、暴擊傷害 +1.5%",
    bonuses: { health: 0, strength: 3, defense: 1, intelligence: 1 },
    combat: { critRate: 5, dodgeRate: 6 },
  },
};

const iconOptions = [
  "sparkles",
  "mail",
  "book",
  "dumbbell",
  "droplets",
  "inbox",
  "pen",
  "check",
  "leaf",
  "heart",
  "moon",
  "brain",
  "target",
  "sword",
  "star",
];

function loadState(): AppState {
  if (typeof window === "undefined") return initialState;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved) as Partial<AppState>;
    const savedAbilities = parsed.abilities as
      | Partial<CharacterAbilities>
      | undefined;
    const totalXp =
      typeof parsed.totalXp === "number"
        ? parsed.totalXp
        : initialState.totalXp;
    const playerLevel = getPlayerStats(totalXp).level;
    const hasStoredAbilityLevel = typeof parsed.abilityLevel === "number";
    const storedAbilityLevel = hasStoredAbilityLevel
      ? Math.max(0, parsed.abilityLevel as number)
      : 0;
    const storedAbilityPointRulesVersion =
      typeof parsed.abilityPointRulesVersion === "number"
        ? Math.max(0, Math.floor(parsed.abilityPointRulesVersion))
        : 0;
    const pointsPerLevelForSave =
      storedAbilityPointRulesVersion >= 1
        ? GAME_RULES.progression.abilityPointsPerLevel
        : LEGACY_ABILITY_POINTS_PER_LEVEL;
    const legacyGrowth = parsed.abilityAutoGrowthApplied
      ? { health: 0, strength: 0, defense: 0, intelligence: 0 }
      : getAutoGrowth(playerLevel);
    const levelGrowth = hasStoredAbilityLevel
      ? getAutoGrowth(Math.max(0, playerLevel - storedAbilityLevel + 1))
      : { health: 0, strength: 0, defense: 0, intelligence: 0 };
    const levelUpsSinceSave = hasStoredAbilityLevel
      ? Math.max(0, playerLevel - storedAbilityLevel)
      : 0;
    const abilities: CharacterAbilities = {
      health:
        (typeof savedAbilities?.health === "number"
          ? savedAbilities.health
          : defaultAbilities.health) +
        legacyGrowth.health +
        levelGrowth.health,
      strength:
        (typeof savedAbilities?.strength === "number"
          ? savedAbilities.strength
          : defaultAbilities.strength) +
        legacyGrowth.strength +
        levelGrowth.strength,
      defense:
        (typeof savedAbilities?.defense === "number"
          ? savedAbilities.defense
          : defaultAbilities.defense) +
        legacyGrowth.defense +
        levelGrowth.defense,
      intelligence:
        (typeof savedAbilities?.intelligence === "number"
          ? savedAbilities.intelligence
          : defaultAbilities.intelligence) +
        legacyGrowth.intelligence +
        levelGrowth.intelligence,
    };
    const tasks = (
      Array.isArray(parsed.tasks) ? parsed.tasks : defaultTasks
    ).map(task => ({
      ...task,
      repeat:
        task.repeat === "daily" || task.repeat === "weekly"
          ? task.repeat
          : ("none" as TaskRepeat),
    }));
    const inventory = parseLootInventory(parsed.inventory);
    const jobClass =
      parsed.jobClass && parsed.jobClass in jobClasses
        ? (parsed.jobClass as JobClass)
        : initialState.jobClass;
    const specialization = normalizeSpecialization(
      parsed.specialization,
      jobClass
    );
    const equippedItemIds = normalizeEquippedItemIds(
      inventory,
      parsed.equippedItemIds,
      jobClass
    );
    const normalizedSkillUpgrades = normalizeSkillUpgradeState(
      parsed.skillUpgradeLevels
    );
    const skillUpgradeLevels = normalizedSkillUpgrades.levels;
    const skillUpgradePoints =
      typeof parsed.skillUpgradePoints === "number"
        ? Math.max(
            0,
            Math.floor(parsed.skillUpgradePoints) +
              levelUpsSinceSave +
              normalizedSkillUpgrades.refundedPoints
          )
        : playerLevel + normalizedSkillUpgrades.refundedPoints;
    const timerState = normalizeTimerSaveState(
      parsed.timerActivities,
      parsed.runningTimer
    );
    const maxHealth = getEffectiveHealthCap(
      abilities,
      jobClass,
      inventory,
      equippedItemIds
    );
    const currentHealth =
      typeof parsed.currentHealth === "number"
        ? clampCurrentHealth(parsed.currentHealth, maxHealth)
        : maxHealth;
    const dailyResetMinutes =
      typeof parsed.dailyResetMinutes === "number"
        ? normalizeResetMinutes(parsed.dailyResetMinutes)
        : initialState.dailyResetMinutes;
    const shopEquipmentPeriodKey = getShopDayKey(new Date());
    const storedShopPeriodKey =
      typeof parsed.shopEquipmentPeriodKey === "string"
        ? parsed.shopEquipmentPeriodKey
        : "";
    const storedShopOfferIds = Array.isArray(parsed.shopEquipmentOfferIds)
      ? parsed.shopEquipmentOfferIds.filter(id =>
          SHOP_EQUIPMENT_ITEMS.some(item => item.id === id)
        )
      : [];
    const shopEquipmentOfferIds =
      storedShopPeriodKey === shopEquipmentPeriodKey &&
      storedShopOfferIds.length === DAILY_SHOP_EQUIPMENT_COUNT
        ? storedShopOfferIds
        : createDailyShopEquipmentOfferIds(shopEquipmentPeriodKey);
    const shopEquipmentPurchasedIds =
      storedShopPeriodKey === shopEquipmentPeriodKey &&
      Array.isArray(parsed.shopEquipmentPurchasedIds)
        ? parsed.shopEquipmentPurchasedIds.filter(id =>
            shopEquipmentOfferIds.includes(id)
          )
        : [];
    const storedExperienceBottlePeriodKey =
      typeof parsed.shopExperienceBottlePeriodKey === "string"
        ? parsed.shopExperienceBottlePeriodKey
        : "";
    const shopExperienceBottlePurchasedCount =
      storedExperienceBottlePeriodKey === shopEquipmentPeriodKey
        ? Math.min(
            EXPERIENCE_BOTTLE_DAILY_LIMIT,
            Math.max(
              0,
              Math.floor(Number(parsed.shopExperienceBottlePurchasedCount) || 0)
            )
          )
        : 0;
    return migrateAbilityPointSystem({
      ...initialState,
      ...parsed,
      totalXp,
      abilities,
      abilityPointRulesVersion: storedAbilityPointRulesVersion,
      abilityPoints:
        typeof parsed.abilityPoints === "number"
          ? Math.max(
              0,
              parsed.abilityPoints + levelUpsSinceSave * pointsPerLevelForSave
            )
          : Math.max(0, (playerLevel - 1) * pointsPerLevelForSave),
      abilityLevel: Math.max(storedAbilityLevel, playerLevel),
      abilityAutoGrowthApplied: true,
      defeatedMonsterIds: normalizeDefeatedMonsterIds(
        parsed.defeatedMonsterIds
      ),
      totalMonstersDefeated: normalizeTotalMonsterDefeats(
        parsed.totalMonstersDefeated,
        parsed.defeatedMonsterIds
      ),
      currentHealth,
      nextHealthRecoveryAt:
        typeof parsed.nextHealthRecoveryAt === "number"
          ? Math.max(0, parsed.nextHealthRecoveryAt)
          : initialState.nextHealthRecoveryAt,
      combatCooldownUntil:
        typeof parsed.combatCooldownUntil === "number"
          ? Math.max(0, parsed.combatCooldownUntil)
          : 0,
      soulTrialCooldownUntil:
        typeof parsed.soulTrialCooldownUntil === "number"
          ? Math.max(0, parsed.soulTrialCooldownUntil)
          : 0,
      combatStats: {
        critRate:
          typeof parsed.combatStats?.critRate === "number"
            ? capPlayerCombatStatUpgradeValue(
                "critRate",
                parsed.combatStats.critRate
              )
            : defaultCombatStats.critRate,
        critDamage:
          typeof parsed.combatStats?.critDamage === "number"
            ? capPlayerCombatStatUpgradeValue(
                "critDamage",
                parsed.combatStats.critDamage,
                jobClass
              )
            : defaultCombatStats.critDamage,
        dodgeRate:
          typeof parsed.combatStats?.dodgeRate === "number"
            ? capPlayerCombatStatUpgradeValue(
                "dodgeRate",
                parsed.combatStats.dodgeRate
              )
            : defaultCombatStats.dodgeRate,
      },
      archerDodgeFailStacks: normalizeArcherDodgeFailStacks(
        parsed.archerDodgeFailStacks
      ),
      allTasksBonusClaimed: parsed.allTasksBonusClaimed === true,
      dailyQuestChestClaims: normalizeDailyQuestChestClaims(
        parsed.dailyQuestChestClaims
      ),
      dailyQuestChestPeriodKey:
        typeof parsed.dailyQuestChestPeriodKey === "string"
          ? parsed.dailyQuestChestPeriodKey
          : getRepeatPeriodKey("daily", new Date(), dailyResetMinutes),
      inventory,
      equippedItemIds,
      skillUpgradePoints,
      skillUpgradeLevels,
      specialization,
      achievementClaimedIds: Array.isArray(parsed.achievementClaimedIds)
        ? parsed.achievementClaimedIds.filter(
            (id): id is string => typeof id === "string"
          )
        : [],
      equippedTitleId:
        typeof parsed.equippedTitleId === "string" &&
        ACHIEVEMENTS.some(achievement => achievement.id === parsed.equippedTitleId) &&
        Array.isArray(parsed.achievementClaimedIds) &&
        parsed.achievementClaimedIds.includes(parsed.equippedTitleId)
          ? parsed.equippedTitleId
          : null,
      dailyResetMinutes,
      pomodoroSettings: normalizePomodoroSettings(parsed.pomodoroSettings),
      boardRefreshPeriodKey:
        typeof parsed.boardRefreshPeriodKey === "string"
          ? parsed.boardRefreshPeriodKey
          : getRepeatPeriodKey("daily", new Date(), dailyResetMinutes),
      userName:
        typeof parsed.userName === "string" && parsed.userName.trim()
          ? parsed.userName.trim().slice(0, 24)
          : initialState.userName,
      jobClass,
      timerActivities: timerState.activities,
      runningTimer: timerState.runningTimer,
      tasks,
      totalTasksCompleted: normalizeCompletedTaskCount(
        parsed.totalTasksCompleted,
        tasks.filter(task => task.completed).length
      ),
      rewards: Array.isArray(parsed.rewards) ? parsed.rewards : defaultRewards,
      rewardRedemptions: normalizeRewardRedemptions(parsed.rewardRedemptions),
      shopInventory: normalizeShopInventory(parsed.shopInventory),
      shopEquipmentPeriodKey,
      shopEquipmentOfferIds,
      shopEquipmentPurchasedIds,
      shopExperienceBottlePeriodKey: shopEquipmentPeriodKey,
      shopExperienceBottlePurchasedCount,
      weeklyStats: normalizeWeeklyStats(parsed.weeklyStats, new Date()),
    });
  } catch {
    return initialState;
  }
}

function loadBoardSize(): BoardSize {
  if (typeof window === "undefined") return 4;
  const saved = window.localStorage.getItem(BOARD_SIZE_KEY);
  return saved === "3" || saved === "5" ? (Number(saved) as BoardSize) : 4;
}

function normalizeProfileLoot(profileState: AppState): AppState {
  const inventory = parseLootInventory(profileState.inventory);
  const jobClass =
    profileState.jobClass && profileState.jobClass in jobClasses
      ? profileState.jobClass
      : initialState.jobClass;
  const equippedItemIds = normalizeEquippedItemIds(
    inventory,
    profileState.equippedItemIds,
    jobClass
  );
  const abilities = {
    ...initialState.abilities,
    ...(profileState.abilities ?? {}),
  };
  const timerState = normalizeTimerSaveState(
    profileState.timerActivities,
    profileState.runningTimer
  );
  const normalizedSkillUpgrades = normalizeSkillUpgradeState(
    profileState.skillUpgradeLevels
  );
  return migrateAbilityPointSystem({
    ...profileState,
    totalTasksCompleted: normalizeCompletedTaskCount(
      profileState.totalTasksCompleted,
      Array.isArray(profileState.tasks)
        ? profileState.tasks.filter(task => task.completed).length
        : 0
    ),
    defeatedMonsterIds: normalizeDefeatedMonsterIds(
      profileState.defeatedMonsterIds
    ),
    totalMonstersDefeated: normalizeTotalMonsterDefeats(
      profileState.totalMonstersDefeated,
      profileState.defeatedMonsterIds
    ),
    abilities,
    jobClass,
    abilityPointRulesVersion: profileState.abilityPointRulesVersion ?? 0,
    timerActivities: timerState.activities,
    runningTimer: timerState.runningTimer,
    archerDodgeFailStacks: normalizeArcherDodgeFailStacks(
      profileState.archerDodgeFailStacks
    ),
    rewardRedemptions: normalizeRewardRedemptions(
      profileState.rewardRedemptions
    ),
    weeklyStats: normalizeWeeklyStats(profileState.weeklyStats, new Date()),
    inventory,
    equippedItemIds,
    shopInventory: normalizeShopInventory(profileState.shopInventory),
    skillUpgradePoints: Math.max(
      0,
      Math.floor(profileState.skillUpgradePoints ?? profileState.abilityLevel ?? 0) +
        normalizedSkillUpgrades.refundedPoints
    ),
    skillUpgradeLevels: normalizedSkillUpgrades.levels,
    specialization: normalizeSpecialization(
      profileState.specialization,
      jobClass
    ),
    equippedTitleId:
      typeof profileState.equippedTitleId === "string" &&
      ACHIEVEMENTS.some(
        achievement =>
          achievement.id === profileState.equippedTitleId &&
          isTitleAchievement(achievement)
      ) &&
      normalizeAchievementIds(profileState.achievementClaimedIds).includes(
        profileState.equippedTitleId
      )
        ? profileState.equippedTitleId
        : null,
    achievementClaimedIds: Array.isArray(profileState.achievementClaimedIds)
      ? profileState.achievementClaimedIds.filter(
          (id): id is string => typeof id === "string"
        )
      : [],
    currentHealth: clampCurrentHealth(
      profileState.currentHealth,
      getEffectiveHealthCap(abilities, jobClass, inventory, equippedItemIds)
    ),
  });
}

function loadProfiles(): SaveProfile[] {
  if (typeof window === "undefined") return [];

  const migrateLegacyProfile = (): SaveProfile[] => {
    let legacySave: string | null;
    try {
      legacySave = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return [];
    }
    const legacyCandidate = getLegacyProfileCandidate(legacySave);
    if (!legacyCandidate) return [];

    const profile = makeProfile(
      legacyCandidate.name,
      normalizeProfileLoot(loadState())
    );
    const migratedProfiles = [profile];
    try {
      window.localStorage.setItem(
        PROFILES_STORAGE_KEY,
        JSON.stringify(migratedProfiles)
      );
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
    } catch {
      // Keep the in-memory migrated profile and the untouched legacy save.
    }
    return migratedProfiles;
  };

  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return migrateLegacyProfile();
    const parsed = JSON.parse(raw);
    const profiles = Array.isArray(parsed)
      ? parsed
          .filter((profile): profile is SaveProfile =>
            Boolean(
              profile &&
                typeof profile.id === "string" &&
                typeof profile.name === "string" &&
                profile.state &&
                typeof profile.state.totalXp === "number"
            )
          )
          .map(profile => ({
            ...profile,
            state: normalizeProfileLoot(profile.state),
          }))
      : [];
    return profiles.length > 0 ? profiles : migrateLegacyProfile();
  } catch {
    return migrateLegacyProfile();
  }
}

function loadSharedRewardVault(): SharedRewardVault {
  if (typeof window === "undefined") {
    return mergeRewardVaults([], defaultRewards);
  }

  try {
    const stored = window.localStorage.getItem(SHARED_REWARD_VAULT_STORAGE_KEY);
    if (stored !== null) {
      const parsed: unknown = JSON.parse(stored);
      if (
        parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as Record<string, unknown>).rewards) &&
        Array.isArray((parsed as Record<string, unknown>).redemptions)
      ) {
        return normalizeSharedRewardVault(parsed);
      }
    }
  } catch {
    // Invalid or unavailable shared data falls back to the profile migration.
  }

  const activeProfileId = loadActiveProfileId();
  const profiles = loadProfiles().sort((left, right) =>
    left.id === activeProfileId ? -1 : right.id === activeProfileId ? 1 : 0
  );
  const sources = profiles.map(profile => ({
    rewards: profile.state.rewards,
    rewardRedemptions: profile.state.rewardRedemptions,
  }));
  if (sources.length === 0) {
    const legacyState = loadState();
    sources.push({
      rewards: legacyState.rewards,
      rewardRedemptions: legacyState.rewardRedemptions,
    });
  }
  return mergeRewardVaults(sources, defaultRewards);
}

function getGlobalPermanentStatAchievementIdsFromProfiles(
  profiles: SaveProfile[]
) {
  return normalizeGlobalPermanentStatAchievementIds(
    profiles.flatMap(profile =>
      normalizeAchievementIds(profile.state.achievementClaimedIds)
    )
  );
}

function mergeGlobalPermanentStatAchievementIds(
  currentIds: unknown,
  importedIds: unknown,
  profiles: SaveProfile[]
) {
  return normalizeGlobalPermanentStatAchievementIds([
    ...(Array.isArray(currentIds) ? currentIds : []),
    ...(Array.isArray(importedIds) ? importedIds : []),
    ...getGlobalPermanentStatAchievementIdsFromProfiles(profiles),
  ]);
}

function loadGlobalPermanentStatAchievementIds() {
  if (typeof window === "undefined") return [];
  let storedIds: unknown = [];
  try {
    storedIds = JSON.parse(
      window.localStorage.getItem(GLOBAL_PERMANENT_STAT_ACHIEVEMENTS_KEY) ??
        "[]"
    );
  } catch {
    storedIds = [];
  }
  return mergeGlobalPermanentStatAchievementIds(
    storedIds,
    [],
    loadProfiles()
  );
}

function loadActiveProfileId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_PROFILE_KEY);
}

function makeProfile(name: string, profileState: AppState): SaveProfile {
  return {
    id: `save-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    name: name.trim().slice(0, 24) || "未命名冒險",
    state: profileState,
  };
}

function getSoulMemory(profiles: SaveProfile[], currentState: AppState) {
  const states = profiles.length
    ? profiles.map(profile => profile.state)
    : [currentState];
  const totalXp = Math.floor(
    states.reduce((sum, item) => sum + Math.max(0, item.totalXp), 0) * 0.1
  );
  const abilities = (Object.keys(defaultAbilities) as AbilityKey[]).reduce(
    (result, key) => {
      result[key] = Math.floor(
        states.reduce(
          (sum, item) =>
            sum + Math.max(0, item.abilities?.[key] ?? defaultAbilities[key]),
          0
        ) * 0.1
      );
      return result;
    },
    {
      health: 0,
      strength: 0,
      defense: 0,
      intelligence: 0,
    } as CharacterAbilities
  );
  const abilityLevel = Math.floor(
    states.reduce((sum, item) => sum + Math.max(0, item.abilityLevel ?? 0), 0) *
      0.1
  );
  return {
    totalXp,
    level: getPlayerStats(totalXp).level,
    abilities,
    abilityLevel,
    roleCount: states.length,
  };
}

const getPlayerStats = getPlayerLevelStats;

function formatCooldown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getWeeklyBossRefreshKey(date: Date) {
  const refreshStart = new Date(date);
  const day = refreshStart.getDay();
  refreshStart.setDate(refreshStart.getDate() - (day === 0 ? 6 : day - 1));
  refreshStart.setHours(0, 0, 0, 0);
  return `boss-${refreshStart.getFullYear()}-${refreshStart.getMonth() + 1}-${refreshStart.getDate()}`;
}

function getNextWeeklyBossRefreshAt(timestamp: number) {
  const next = new Date(timestamp);
  const day = next.getDay();
  next.setDate(next.getDate() + (day === 0 ? 1 : 8 - day));
  next.setHours(0, 0, 0, 0);
  return next.getTime();
}

function formatRefreshDate(timestamp: number) {
  return new Intl.DateTimeFormat("zh-TW", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

function formatRefreshCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  if (totalSeconds < 60) return `${totalSeconds} 秒`;
  const totalMinutes = Math.ceil(totalSeconds / 60);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days} 天 ${hours} 小時`;
  if (hours > 0) return `${hours} 小時 ${minutes} 分`;
  return `${minutes} 分`;
}

function getBingoLines(tasks: Task[], size: BoardSize) {
  const completed = new Set(
    tasks.filter(task => task.completed).map(task => task.slot)
  );
  const lines: number[][] = [];
  for (let row = 0; row < size; row += 1)
    lines.push(
      Array.from({ length: size }, (_, column) => row * size + column)
    );
  for (let column = 0; column < size; column += 1)
    lines.push(Array.from({ length: size }, (_, row) => row * size + column));
  lines.push(Array.from({ length: size }, (_, index) => index * size + index));
  lines.push(
    Array.from(
      { length: size },
      (_, index) => index * size + (size - 1 - index)
    )
  );
  return lines.filter(line => line.every(slot => completed.has(slot)));
}

function getTaskIcon(name: string, size = 18) {
  const Icon = iconMap[name] ?? Sparkles;
  return <Icon size={size} strokeWidth={2.2} />;
}

function formatDate() {
  return new Intl.DateTimeFormat("zh-TW", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date());
}

function normalizeResetMinutes(value: number) {
  return Math.min(1439, Math.max(0, Math.round(value)));
}

function getRefreshAnchor(date: Date, resetMinutes: number) {
  const anchor = new Date(date);
  const safeMinutes = normalizeResetMinutes(resetMinutes);
  anchor.setHours(Math.floor(safeMinutes / 60), safeMinutes % 60, 0, 0);
  if (date.getTime() < anchor.getTime()) anchor.setDate(anchor.getDate() - 1);
  return anchor;
}

function getRepeatPeriodKey(
  repeat: TaskRepeat,
  date: Date,
  resetMinutes: number
) {
  if (repeat === "none") return "none";
  const anchor = getRefreshAnchor(date, resetMinutes);
  if (repeat === "daily")
    return `daily-${anchor.getFullYear()}-${anchor.getMonth() + 1}-${anchor.getDate()}`;
  const monday = new Date(anchor);
  const day = monday.getDay();
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));
  return `weekly-${monday.getFullYear()}-${monday.getMonth() + 1}-${monday.getDate()}`;
}

function formatResetTime(minutes: number) {
  const safeMinutes = normalizeResetMinutes(minutes);
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, "0")}:${String(safeMinutes % 60).padStart(2, "0")}`;
}

function getRepeatLabel(repeat?: TaskRepeat) {
  return repeat === "daily" ? "每日" : repeat === "weekly" ? "每週" : "不重複";
}

function getInitials(name: string) {
  const trimmed = name.trim();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length > 1)
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  return trimmed.slice(0, 2).toUpperCase() || "MC";
}

function formatDropChance(chance: number) {
  return `${Number((chance * 100).toFixed(2))}%`;
}

function LootProbabilityGuide({
  monsterLevels,
  bossLevels,
}: {
  monsterLevels: number[];
  bossLevels: number[];
}) {
  const bossLevel = bossLevels[0] ?? 50;
  const levelRows = [...new Set(monsterLevels)]
    .sort((left, right) => left - right)
    .map(level => ({
      label: `小怪 Lv.${level}`,
      summary: getLootProbabilitySummary({ level }),
    }));
  const bossRows = [...new Set(bossLevels)]
    .sort((left, right) => left - right)
    .map(level => ({
      label: `區域魔王 Lv.${level}`,
      summary: getLootProbabilitySummary({ level, isBoss: true }),
    }));
  const rows = [...levelRows, ...bossRows];
  const summaryCards = [
    {
      label: "普通小怪 · 單次挑戰",
      summary: getLootProbabilitySummary({ level: monsterLevels[0] ?? 1 }),
    },
    {
      label: "區域魔王 · 單次挑戰",
      summary: getLootProbabilitySummary({ level: bossLevel, isBoss: true }),
    },
  ];

  const renderRarityTable = (kind: "equipment" | "treasure") => (
    <div className={`loot-probability-table-card loot-probability-${kind}`}>
      <h4>{kind === "equipment" ? "裝備" : "可販售寶藏"}</h4>
      <div className="loot-probability-table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">怪物</th>
              {LOOT_RARITIES.map(rarity => (
                <th
                  className={`rarity-${LOOT_RARITY_CLASS[rarity]}`}
                  key={`${kind}-header-${rarity}`}
                  scope="col"
                >
                  {rarity}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, summary }) => {
              const itemChance =
                kind === "equipment"
                  ? summary.equipmentChance
                  : summary.treasureChance;
              const rarities =
                kind === "equipment"
                  ? summary.equipmentRarities
                  : summary.treasureRarities;
              return (
                <tr key={`${kind}-${label}`}>
                  <th scope="row">{label}</th>
                  {LOOT_RARITIES.map(rarity => {
                    const chance = itemChance * rarities[rarity];
                    return (
                      <td
                        className={chance > 0 ? "has-chance" : "no-chance"}
                        key={`${kind}-${label}-${rarity}`}
                      >
                        {formatDropChance(chance)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <section
      className="loot-probability-panel panel-card"
      aria-labelledby="loot-probability-title"
    >
      <div className="loot-probability-heading">
        <div>
          <div className="section-kicker">
            <Sparkles size={14} /> LOOT CHANCES
          </div>
          <h3 id="loot-probability-title">戰利品掉落機率</h3>
          <p>
            掉落率以每次挑戰計；下方品質表列出單次挑戰取得該品質物品的機率。
            寶藏可在戰利品庫出售換取金幣。
          </p>
        </div>
      </div>

      <div className="loot-drop-summary-grid">
        {summaryCards.map(({ label, summary }) => (
          <div className="loot-drop-summary-card" key={label}>
            <strong>{label}</strong>
            <div className="loot-drop-summary-rates">
              <span>
                <small>任意掉落</small>
                <b>{formatDropChance(summary.dropChance)}</b>
              </span>
              <span>
                <small>裝備</small>
                <b>{formatDropChance(summary.equipmentChance)}</b>
              </span>
              <span>
                <small>可販售寶藏</small>
                <b>{formatDropChance(summary.treasureChance)}</b>
              </span>
              <span>
                <small>無掉落</small>
                <b>{formatDropChance(summary.noDropChance)}</b>
              </span>
            </div>
          </div>
        ))}
      </div>

      <p className="loot-probability-note">
        稀有度表中的百分比也是「每次挑戰」的總機率，不是先掉落後的條件機率；裝備品質已計入裝備模板的最低品質。
      </p>
      <div className="loot-probability-tables">
        {renderRarityTable("equipment")}
        {renderRarityTable("treasure")}
      </div>
      <div className="loot-probability-footnote">
        普通小怪每次挑戰有 70% 機率掉落物品，其中裝備 40%、寶藏 30%；區域魔王必定掉落 1 件寶藏及至少 1 件裝備，裝備數量為 1 件機率 60%、2 件機率 30%、3 件機率 10%。寶藏依怪物等級抽取品質。
      </div>
    </section>
  );
}

export default function Home() {
  const {
    user: accountUser,
    loading: accountLoading,
    logout: logoutAccount,
  } = useAuth();
  const cloudSaveQuery = trpc.gameSave.get.useQuery(undefined, {
    enabled: Boolean(accountUser),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const cloudSaveMutation = trpc.gameSave.save.useMutation();
  type QueuedCloudSave = {
    archive: ReturnType<typeof createSaveArchive>;
    generation: number;
  };
  const cloudSaveGenerationRef = useRef(0);
  const cloudSaveQueueRef = useRef<LatestSaveQueue<QueuedCloudSave> | null>(null);
  const [state, setState] = useState<AppState>(() =>
    normalizeProfileLoot(loadState())
  );
  const [profiles, setProfiles] = useState<SaveProfile[]>(() => loadProfiles());
  const [sharedRewardVault, setSharedRewardVault] =
    useState<SharedRewardVault>(() => loadSharedRewardVault());
  const [globalPermanentStatAchievementIds, setGlobalPermanentStatAchievementIds] =
    useState<string[]>(() => loadGlobalPermanentStatAchievementIds());
  const [permanentlyDiscoveredEquipmentNames, setPermanentlyDiscoveredEquipmentNames] =
    useState<string[]>(() => {
      if (typeof window === "undefined") return [];
      try {
        return parseDiscoveredEquipmentNames(
          JSON.parse(
            window.localStorage.getItem(DISCOVERED_EQUIPMENT_STORAGE_KEY) ?? "null"
          )
        );
      } catch {
        return [];
      }
    });
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(() => loadNotificationSettings());
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => getNotificationPermission());
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    loadActiveProfileId()
  );
  const [boardSize, setBoardSize] = useState<BoardSize>(() => loadBoardSize());
  const [modal, setModal] = useState<ModalState>(null);
  const [taskDraft, setTaskDraft] = useState<TaskDraft>({
    title: "",
    category: "工作",
    difficulty: "標準",
    icon: "sparkles",
    slot: 0,
    repeat: "none",
  });
  const [taskCategoryFilter, setTaskCategoryFilter] =
    useState<TaskCategoryFilter>("all");
  const [taskDifficultyFilter, setTaskDifficultyFilter] =
    useState<TaskDifficultyFilter>("all");
  const [rewardDraft, setRewardDraft] = useState<RewardDraft>({
    title: "",
    description: "",
    cost: "200",
    icon: "gift",
  });
  const [rewardHistoryQuery, setRewardHistoryQuery] = useState("");
  const [weeklyReportOpen, setWeeklyReportOpen] = useState(false);
  const [refreshDraft, setRefreshDraft] = useState("04:00");
  const [profileDraft, setProfileDraft] = useState("");
  const [timerNameDraft, setTimerNameDraft] = useState("");
  const [timerLockOwned, setTimerLockOwned] = useState(false);
  const [floatingTimerExpanded, setFloatingTimerExpanded] = useState(false);
  const timerLeaseRef = useRef<ActivityTimerLockLease | null>(null);
  const timerLeaseRunIdRef = useRef<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const activeProfileIdRef = useRef(activeProfileId);
  activeProfileIdRef.current = activeProfileId;
  const getStoredProfiles = () => loadProfiles();
  const getLatestProfiles = () => {
    const currentProfileId = activeProfileIdRef.current;
    const currentState = stateRef.current;
    return getStoredProfiles().map(profile =>
      profile.id === currentProfileId
        ? { ...profile, state: currentState }
        : profile
    );
  };
  const [toast, setToast] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<{
    label: string;
    restore: () => void;
  } | null>(null);
  const undoTimeoutRef = useRef<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const wakeLockRef = useRef<ScreenWakeLock | null>(null);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [battleFx, setBattleFx] = useState<BattleFx | null>(null);
  const battleFxIdRef = useRef(0);
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [backgroundThemeId, setBackgroundThemeId] = useState<BackgroundThemeId>(
    () => {
      if (typeof window === "undefined") return "midnight";
      return normalizeBackgroundTheme(
        window.localStorage.getItem(BACKGROUND_THEME_STORAGE_KEY)
      );
    }
  );
  const [selectedLootCategory, setSelectedLootCategory] =
    useState<LootCategory>("頭盔");
  const [selectedEquipmentForComparison, setSelectedEquipmentForComparison] =
    useState<EquipmentItem | null>(null);
  const [codexRarity, setCodexRarity] = useState<"all" | LootRarity>("all");
  const [codexSlot, setCodexSlot] = useState<
    "all" | (typeof EQUIPMENT_SLOTS)[number]
  >("all");
  const [monsterCodexSearch, setMonsterCodexSearch] = useState("");
  const [monsterCodexRegion, setMonsterCodexRegion] = useState("all");
  const [selectedFusionItemIds, setSelectedFusionItemIds] = useState<string[]>(
    []
  );
  const [saveNameDraft, setSaveNameDraft] = useState("");
  const [setupName, setSetupName] = useState("");
  const [setupJobClass, setSetupJobClass] = useState<JobClass>("warrior");
  const [setupOpen, setSetupOpen] = useState(() => loadProfiles().length === 0);
  const [newProfileSetupOpen, setNewProfileSetupOpen] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<
    "local" | "loading" | "synced" | "error"
  >("local");
  const [persistenceReady, setPersistenceReady] = useState(false);
  const saveImportInputRef = useRef<HTMLInputElement | null>(null);
  const cloudHydratedRef = useRef(false);

  const backgroundTheme =
    BACKGROUND_THEMES.find(theme => theme.id === backgroundThemeId) ??
    BACKGROUND_THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--quest-app-bg", backgroundTheme.color);
    root.style.setProperty("--quest-panel", backgroundTheme.panel);
    root.style.setProperty("--quest-panel-2", backgroundTheme.panel2);
    root.style.setProperty("--quest-panel-3", backgroundTheme.panel3);
    root.style.setProperty("--quest-line", backgroundTheme.line);
    root.style.setProperty("--quest-line-bright", backgroundTheme.lineBright);
    root.style.setProperty("--line", backgroundTheme.line);
    root.style.setProperty("--line-bright", backgroundTheme.lineBright);
    root.style.setProperty("--quest-accent", backgroundTheme.accent);
    root.style.setProperty("--quest-accent-strong", backgroundTheme.accentStrong);
    root.style.setProperty("--violet", backgroundTheme.accent);
    root.style.setProperty("--violet-bright", backgroundTheme.accentStrong);
    root.style.setProperty("--quest-accent-rgb", backgroundTheme.accentRgb);
    window.localStorage.setItem(
      BACKGROUND_THEME_STORAGE_KEY,
      backgroundTheme.id
    );
  }, [backgroundTheme]);

  const cycleBackgroundTheme = () => {
    const currentIndex = BACKGROUND_THEMES.findIndex(
      theme => theme.id === backgroundThemeId
    );
    const nextTheme =
      BACKGROUND_THEMES[(currentIndex + 1) % BACKGROUND_THEMES.length];
    setBackgroundThemeId(nextTheme.id);
    showToast(`背景已切換為「${nextTheme.label}」`);
  };

  const makeFreshState = (name: string, jobClass: JobClass): AppState => ({
    ...initialState,
    tasks: initialState.tasks.map(task => ({
      ...task,
      completed: false,
      awardedXp: undefined,
      completionReceipt: undefined,
      completedPeriodKey: undefined,
    })),
    totalTasksCompleted: 0,
    totalXp: 0,
    coins: 0,
    weeklyStats: createWeeklyStats(new Date()),
    streak: 0,
    abilities: { ...defaultAbilities },
    abilityPoints: 0,
    abilityLevel: 0,
    abilityAutoGrowthApplied: true,
    skillUpgradePoints: 0,
    skillUpgradeLevels: {},
    specialization: getDefaultSpecialization(jobClass),
    defeatedMonsterIds: [],
    totalMonstersDefeated: 0,
    currentHealth: defaultAbilities.health,
    nextHealthRecoveryAt: 0,
    combatCooldownUntil: 0,
    soulTrialCooldownUntil: 0,
    combatStats: { ...defaultCombatStats },
    allTasksBonusClaimed: false,
    inventory: [],
    equippedItemIds: [],
    shopInventory: {},
    userName: name.slice(0, 24),
    jobClass,
  });

  const player = useMemo(() => getPlayerStats(state.totalXp), [state.totalXp]);
  const filteredRewardRedemptions = useMemo(() => {
    const query = rewardHistoryQuery.trim().toLowerCase();
    return sharedRewardVault.redemptions
      .filter(entry => !query || entry.title.toLowerCase().includes(query))
      .slice()
      .sort((a, b) => b.redeemedAt - a.redeemedAt);
  }, [rewardHistoryQuery, sharedRewardVault.redemptions]);
  const soulMemory = useMemo(
    () => getSoulMemory(profiles, state),
    [profiles, state]
  );
  const userInitials = useMemo(
    () => getInitials(state.userName),
    [state.userName]
  );
  const totalTimerSeconds = state.timerActivities.reduce(
    (total, activity) =>
      total + getTodayFocusSeconds(activity, state.runningTimer, currentTime),
    0
  );
  const todayTimerDayStart = getTimerDayStart(currentTime);
  const todayPomodoroRounds =
    state.timerActivities.reduce(
      (total, activity) =>
        total +
        activity.sessions.reduce(
          (sessionTotal, session) =>
            session.startedAt >= todayTimerDayStart
              ? sessionTotal + (session.pomodoroRoundsCompleted ?? 0)
              : sessionTotal,
          0
        ),
      0
    ) + (state.runningTimer?.pomodoro?.completedRounds ?? 0);
  const totalTimerAbilityPoints = state.timerActivities.reduce(
    (total, activity) => total + activity.abilityPointsEarned,
    0
  );
  const totalTimerXp = state.timerActivities.reduce(
    (total, activity) => total + activity.xpEarned,
    0
  );
  const runningTimerActivity = state.runningTimer
    ? (state.timerActivities.find(
        activity => activity.id === state.runningTimer?.activityId
      ) ?? null)
    : null;
  const activeTimerProfile = profiles.find(
    profile => profile.state.runningTimer !== null
  );
  const activeTimerProfileActivity =
    activeTimerProfile?.state.timerActivities.find(
      activity =>
        activity.id === activeTimerProfile.state.runningTimer?.activityId
    );
  const anyProfileTimerRunning = Boolean(activeTimerProfile);
  const smallMonsterRefreshKey = useMemo(
    () => getDailyMonsterRefreshKey(new Date(currentTime)),
    [currentTime]
  );
  const weeklyBossRefreshKey = useMemo(
    () => getWeeklyBossRefreshKey(new Date(currentTime)),
    [currentTime]
  );
  const dailyMonsters = useMemo(
    () => generateDailyMonsters(player.level, smallMonsterRefreshKey),
    [player.level, smallMonsterRefreshKey]
  );
  const soulTrialMonsters = useMemo(
    () => generateSoulTrialMonsters(soulMemory.level, smallMonsterRefreshKey),
    [soulMemory.level, smallMonsterRefreshKey]
  );
  const activeBosses = useMemo(
    () =>
      bosses
        .map(boss => ({
          ...boss,
          id: `${boss.id}-${weeklyBossRefreshKey}`,
        }))
        .sort((firstBoss, secondBoss) => firstBoss.level - secondBoss.level),
    [weeklyBossRefreshKey]
  );
  const activeSoulTrialBosses = useMemo(
    () => generateSoulTrialBosses(weeklyBossRefreshKey),
    [weeklyBossRefreshKey]
  );
  const allAvailableMonsters = useMemo(
    () => [
      ...dailyMonsters,
      ...activeBosses,
      ...soulTrialMonsters,
      ...activeSoulTrialBosses,
    ],
    [dailyMonsters, activeBosses, soulTrialMonsters, activeSoulTrialBosses]
  );
  const nextSmallMonsterRefreshAt = useMemo(
    () => getNextDailyMonsterRefreshAt(currentTime),
    [currentTime]
  );
  const nextWeeklyBossRefreshAt = useMemo(
    () => getNextWeeklyBossRefreshAt(currentTime),
    [currentTime]
  );
  const boardSlotCount = boardSize * boardSize;
  const boardTasks = useMemo(
    () => state.tasks.filter(task => task.slot < boardSlotCount),
    [state.tasks, boardSlotCount]
  );
  const bingoLines = useMemo(
    () => getBingoLines(boardTasks, boardSize),
    [boardTasks, boardSize]
  );
  const activeTasks = boardTasks.length;
  const completedTasks = boardTasks.filter(task => task.completed).length;
  const dailyChestPeriodKey = getRepeatPeriodKey(
    "daily",
    new Date(currentTime),
    state.dailyResetMinutes
  );
  const dailyChestClaims =
    state.dailyQuestChestPeriodKey === dailyChestPeriodKey
      ? normalizeDailyQuestChestClaims(state.dailyQuestChestClaims)
      : [];
  const completionPercent = activeTasks
    ? Math.round((completedTasks / activeTasks) * 100)
    : 0;
  const filteredTaskCount = useMemo(
    () =>
      boardTasks.filter(
        task =>
          (taskCategoryFilter === "all" ||
            task.category === taskCategoryFilter) &&
          (taskDifficultyFilter === "all" ||
            task.difficulty === taskDifficultyFilter)
      ).length,
    [boardTasks, taskCategoryFilter, taskDifficultyFilter]
  );
  const hasTaskFilters =
    taskCategoryFilter !== "all" || taskDifficultyFilter !== "all";
  const taskBySlot = useMemo(
    () => new Map(boardTasks.map(task => [task.slot, task])),
    [boardTasks]
  );
  const firstEmptySlot = useMemo(
    () =>
      Array.from({ length: boardSlotCount }, (_, slot) => slot).find(
        slot => !taskBySlot.has(slot)
      ) ?? -1,
    [boardSlotCount, taskBySlot]
  );
  const defeatedMonsterIds = useMemo(
    () => normalizeDefeatedMonsterIds(state.defeatedMonsterIds),
    [state.defeatedMonsterIds]
  );
  const inventory = Array.isArray(state.inventory) ? state.inventory : [];
  const getLootCategoryItems = (category: LootCategory) =>
    inventory.filter(item =>
      category === "寶物"
        ? item.kind === "treasure"
        : item.kind === "equipment" && item.slot === category
    );
  const selectedLootItems = getLootCategoryItems(selectedLootCategory);
  const equippedItemIds = normalizeEquippedItemIds(
    inventory,
    state.equippedItemIds,
    state.jobClass
  );
  const equippedItems = equippedItemIds
    .map(id => inventory.find(item => item.id === id))
    .filter((item): item is EquipmentItem => item?.kind === "equipment");
  const equipmentComparison = selectedEquipmentForComparison
    ? (() => {
        const currentItem = equippedItems.find(
          item => item.slot === selectedEquipmentForComparison.slot
        );
        const replacementItems = [
          ...equippedItems.filter(
            item => item.slot !== selectedEquipmentForComparison.slot
          ),
          selectedEquipmentForComparison,
        ];
        const currentBonuses = getEquipmentBonuses(equippedItems);
        const replacementBonuses = getEquipmentBonuses(replacementItems);
        const abilitiesWith = (
          bonuses: ReturnType<typeof getEquipmentBonuses>
        ) => ({
          health: state.abilities.health + bonuses.abilities.health,
          strength: state.abilities.strength + bonuses.abilities.strength,
          defense: state.abilities.defense + bonuses.abilities.defense,
          intelligence:
            state.abilities.intelligence + bonuses.abilities.intelligence,
        });
        const currentAbilities = abilitiesWith(currentBonuses);
        const replacementAbilities = abilitiesWith(replacementBonuses);
        const currentCombat = {
          critRate:
            (state.combatStats.critRate ?? 0) +
            (currentBonuses.combat.critRate ?? 0),
          critDamage:
            (state.combatStats.critDamage ?? 0) +
            (currentBonuses.combat.critDamage ?? 0),
          dodgeRate:
            (state.combatStats.dodgeRate ?? 0) +
            (currentBonuses.combat.dodgeRate ?? 0),
        };
        const replacementCombat = {
          critRate:
            (state.combatStats.critRate ?? 0) +
            (replacementBonuses.combat.critRate ?? 0),
          critDamage:
            (state.combatStats.critDamage ?? 0) +
            (replacementBonuses.combat.critDamage ?? 0),
          dodgeRate:
            (state.combatStats.dodgeRate ?? 0) +
            (replacementBonuses.combat.dodgeRate ?? 0),
        };
        const currentMagicPenetration = Number(
          currentItem?.bonus.match(/魔法穿透 \+(\d+(?:\.\d+)?)%?/)?.[1] ?? 0
        );
        const replacementMagicPenetration = Number(
          selectedEquipmentForComparison.bonus.match(
            /魔法穿透 \+(\d+(?:\.\d+)?)%?/
          )?.[1] ?? 0
        );
        return {
          currentItem,
          stats: [
            {
              label: "物理攻擊",
              unit: "",
              current: getPhysicalAttackDamage(currentAbilities),
              replacement: getPhysicalAttackDamage(replacementAbilities),
            },
            {
              label: "魔法攻擊",
              unit: "",
              current: getMagicAttackDamage(currentAbilities),
              replacement: getMagicAttackDamage(replacementAbilities),
            },
            {
              label: "生命",
              unit: "",
              current: currentAbilities.health,
              replacement: replacementAbilities.health,
            },
            {
              label: "防禦",
              unit: "",
              current: currentAbilities.defense,
              replacement: replacementAbilities.defense,
            },
            {
              label: "暴擊率",
              unit: "%",
              current: currentCombat.critRate,
              replacement: replacementCombat.critRate,
            },
            {
              label: "暴擊傷害",
              unit: "%",
              current: currentCombat.critDamage,
              replacement: replacementCombat.critDamage,
            },
            {
              label: "閃避率",
              unit: "%",
              current: currentCombat.dodgeRate,
              replacement: replacementCombat.dodgeRate,
            },
            {
              label: "魔法穿透",
              unit: "%",
              current: currentMagicPenetration,
              replacement: replacementMagicPenetration,
            },
          ],
        };
      })()
    : null;
  const codexItems = EQUIPMENT_CODEX_TEMPLATES.filter(
    item =>
      (codexRarity === "all" || item.rarity === codexRarity) &&
      (codexSlot === "all" || item.slot === codexSlot)
  );
  const discoveredEquipmentNames = new Set(permanentlyDiscoveredEquipmentNames);
  const codexDiscoveredCount = EQUIPMENT_CODEX_TEMPLATES.filter(item =>
    discoveredEquipmentNames.has(item.name)
  ).length;
  const codexCompletionPercent = EQUIPMENT_CODEX_TEMPLATES.length
    ? Math.round(
        (codexDiscoveredCount / EQUIPMENT_CODEX_TEMPLATES.length) * 100
      )
    : 0;
  const defeatedIdsByProfile = useMemo(() => {
    let activeProfileFound = false;
    const profileIds = profiles.map(profile => {
      if (profile.id !== activeProfileId) return profile.state.defeatedMonsterIds;
      activeProfileFound = true;
      return defeatedMonsterIds;
    });
    if (!activeProfileFound) profileIds.push(defeatedMonsterIds);
    return profileIds;
  }, [profiles, activeProfileId, defeatedMonsterIds]);
  const monsterCodexIdentities = useMemo(
    () => getSharedMonsterCodexIdentities(defeatedIdsByProfile, BOSS_IDS),
    [defeatedIdsByProfile]
  );
  const distinctDefeatedMonsterCount = useMemo(
    () => getUniqueDefeatedMonsterCount(defeatedMonsterIds, BOSS_IDS),
    [defeatedMonsterIds]
  );
  const monsterCodexEntries = [
    ...DAILY_MONSTER_CATALOG.map((monster, index) => ({
      id: `catalog-${index}`,
      name: monster.name,
      description: monster.description,
      region: monster.region,
      icon: Skull,
      isBoss: false,
      mechanicLabels: getMonsterMechanicLabels(monster),
      encounterType: monster.encounterType,
      discovered: monsterCodexIdentities.has(`daily:${index}`),
    })),
    ...bosses.map(boss => ({
      id: boss.id,
      name: boss.name,
      description: boss.description,
      region: "區域魔王",
      icon: boss.icon,
      isBoss: true,
      encounterType: undefined,
      mechanicLabels: getMonsterMechanicLabels(boss),
      discovered: monsterCodexIdentities.has(`boss:${boss.id}`),
    })),
    ...soulTrialMonsters.map((monster, index) => ({
      id: `soul-catalog-${index}`,
      name: monster.name,
      description: monster.description,
      region: "靈魂試煉",
      icon: monster.icon,
      isBoss: false,
      encounterType: undefined,
      mechanicLabels: getMonsterMechanicLabels(monster),
      discovered: monsterCodexIdentities.has(`soul-trial:${index}`),
    })),
    ...activeSoulTrialBosses.map(boss => ({
      id: `soul-boss-catalog-${boss.level}`,
      name: boss.name,
      description: boss.description,
      region: "靈魂試煉",
      icon: boss.icon,
      isBoss: true,
      encounterType: undefined,
      mechanicLabels: getMonsterMechanicLabels(boss),
      discovered: monsterCodexIdentities.has(
        `soul-trial-boss:${boss.level}`
      ),
    })),
  ];
  const monsterCodexRegions = Array.from(
    new Set(monsterCodexEntries.map(monster => monster.region))
  );
  const filteredMonsterCodexEntries = monsterCodexEntries.filter(monster => {
    const query = monsterCodexSearch.trim().toLowerCase();
    return (
      (monsterCodexRegion === "all" || monster.region === monsterCodexRegion) &&
      (!query ||
        `${monster.name} ${monster.description} ${monster.region}`
          .toLowerCase()
          .includes(query))
    );
  });
  const monsterCodexDiscoveredCount = monsterCodexEntries.filter(
    monster => monster.discovered
  ).length;
  const selectedFusionItems = selectedFusionItemIds
    .map(id =>
      inventory.find(
        (item): item is EquipmentItem =>
          item.id === id && item.kind === "equipment"
      )
    )
    .filter(
      (item): item is EquipmentItem =>
        item !== undefined && !equippedItemIds.includes(item.id)
    );
  const selectedFusionRarity = selectedFusionItems[0]?.rarity ?? null;
  const selectableFusionItems = inventory.filter(
    (item): item is EquipmentItem =>
      item.kind === "equipment" &&
      !equippedItemIds.includes(item.id) &&
      (!selectedFusionRarity || item.rarity === selectedFusionRarity)
  );
  const classDefinition = jobClasses[state.jobClass] ?? jobClasses.warrior;
  const isMage = state.jobClass === "mage";
  const isArcher = state.jobClass === "archer";
  const getEquippedSpecialAbility = (slot: EquipmentItem["slot"]) => {
    const item = equippedItems.find(equippedItem => equippedItem.slot === slot);
    return item
      ? getEquipmentSpecialAbility(
          item.name,
          item.rarity,
          item.specialAbilityId
        )
      : undefined;
  };
  const equippedHelmetAbility = getEquippedSpecialAbility("頭盔");
  const equippedChestAbility = getEquippedSpecialAbility("胸甲");
  const equippedLeggingsAbility = getEquippedSpecialAbility("護腿");
  const equippedAmuletAbility = getEquippedSpecialAbility("護身符");
  const activeLegendarySetBonuses = getActiveLegendaryEquipmentSetBonuses(
    equippedHelmetAbility?.id,
    equippedChestAbility?.id,
    equippedLeggingsAbility?.id
  );
  const getSetPieceCount = (familyId: string) =>
    equippedItems.filter(
      item => getEquipmentSetFamilyId(item.setId) === familyId
    ).length;
  const astralSageSetPieceCount = getSetPieceCount("astral-sage");
  const astralSageActiveSets =
    astralSageSetPieceCount >= 2
      ? [{ equippedCount: astralSageSetPieceCount }]
      : [];
  const astralSageTwoPieceActive = astralSageActiveSets.length > 0;
  const astralSageFourPieceActive = astralSageActiveSets.some(
    set => set.equippedCount >= 4
  );
  const dawnWardenSetPieceCount = getSetPieceCount("dawn-warden");
  const dawnWardenActiveSets =
    dawnWardenSetPieceCount >= 2
      ? [{ equippedCount: dawnWardenSetPieceCount }]
      : [];
  const dawnWardenTwoPieceActive = dawnWardenActiveSets.length > 0;
  const dawnWardenFourPieceActive = dawnWardenActiveSets.some(
    set => set.equippedCount >= 4
  );
  const moonStalkerSetPieceCount = getSetPieceCount("moon-stalker");
  const moonStalkerActiveSets =
    moonStalkerSetPieceCount >= 2
      ? [{ equippedCount: moonStalkerSetPieceCount }]
      : [];
  const moonStalkerTwoPieceActive = moonStalkerActiveSets.length > 0;
  const moonStalkerFourPieceActive = moonStalkerActiveSets.some(
    set => set.equippedCount >= 4
  );
  const titanBastionSetPieceCount = getSetPieceCount("titan-bastion");
  const titanBastionActiveSets =
    titanBastionSetPieceCount >= 2
      ? [{ equippedCount: titanBastionSetPieceCount }]
      : [];
  const titanBastionTwoPieceActive = titanBastionActiveSets.length > 0;
  const titanBastionFourPieceActive = titanBastionActiveSets.some(
    set => set.equippedCount >= 4
  );
  const stormSwordSoulSetPieceCount = getSetPieceCount("storm-sword");
  const stormSwordSoulActiveSets =
    stormSwordSoulSetPieceCount >= 2
      ? [{ equippedCount: stormSwordSoulSetPieceCount }]
      : [];
  const stormSwordSoulTwoPieceActive = stormSwordSoulActiveSets.length > 0;
  const stormSwordSoulFourPieceActive = stormSwordSoulActiveSets.some(
    set => set.equippedCount >= 4
  );
  const azureDragonSetPieceCount = getSetPieceCount("azure-dragon");
  const azureDragonActiveSets =
    azureDragonSetPieceCount >= 2
      ? [{ equippedCount: azureDragonSetPieceCount }]
      : [];
  const azureDragonTwoPieceActive = azureDragonActiveSets.length > 0;
  const azureDragonFourPieceActive = azureDragonActiveSets.some(
    set => set.equippedCount >= 4
  );
  const titanBastionAnyFourPieceActive = titanBastionSetPieceCount >= 4;
  const activeLegendarySpecialSetEntries = [
    ...dawnWardenActiveSets.map(set => ({
      active: true,
      name: "曙光聖衛套裝",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description: `${set.equippedCount >= 2 ? "2 件【聖光護體】：受到傷害時有 20% 機率生成持續 2 回合、可吸收該次傷害 50% 的護盾。" : ""}${set.equippedCount >= 4 ? " 4 件【曙光反噬】：受到傷害時，將該次實際承受傷害的 10% 以真實傷害反彈給攻擊者。" : ""}`,
    })),
    ...moonStalkerActiveSets.map(set => ({
      active: true,
      name: "影月獵行套裝",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description: `${set.equippedCount >= 2 ? "2 件【影化步法】：每次成功閃避後，下一擊物理／魔法傷害 +15%，並無視目標 10% 防禦。" : ""}${set.equippedCount >= 4 ? " 4 件【月影殘響】：暴擊時有 30% 機率將該次暴擊傷害的 25% 擴散至周圍敵人，並獲得 1 層閃避率 +5%（持續 2 回合，最多 3 層）。" : ""}`,
    })),
    {
      active: activeLegendarySetBonuses.asura,
      name: "阿修羅戰神套裝",
      description: "受到傷害 +20% · 吸血 +20%",
    },
    {
      active: activeLegendarySetBonuses.night,
      name: "夜魔主宰套裝",
      description: "閃避率 +10% · 每 3 回合追加自身攻擊力 × 當前閃避率的傷害",
    },
    ...astralSageActiveSets.map(set => ({
      active: true,
      name: "星界賢者｜星能效果",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description: `${set.equippedCount >= 2 ? "2 件【星能湧動】：每次施放技能獲得 1 層星能（最多 5 層），每層提升魔法傷害 3% 與技能傷害 2%。" : ""}${set.equippedCount >= 4 ? " 4 件【星辰隕落】：星能滿 5 層後，下次施放傷害技能額外召喚星辰隕石，對目標及周圍敵人造成智力 100% 的範圍奧術傷害。" : ""}`,
    })),
    ...titanBastionActiveSets.map(set => ({
      active: true,
      name: "鐵壁巨神套裝",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description: `${set.equippedCount >= 2 ? "2 件【鐵壁防護】：受到傷害降低 20%；首次受到致命傷害時啟動 1 回合無敵（每場戰鬥 1 次）。" : ""}${set.equippedCount >= 4 ? " 4 件【不動震懾】：受到攻擊時有 30% 機率使攻擊者造成傷害降低 20%，持續 2 回合；並有 50% 機率使其暈眩 1 回合。" : ""}`,
    })),
    ...stormSwordSoulActiveSets.map(set => ({
      active: true,
      name: "風暴劍魂套裝",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description: `${set.equippedCount >= 2 ? "2 件【雷霆感應】：攻擊命中時有 20% 機率使目標感電，受到的所有傷害提高 15%，持續 3 回合。" : ""}${set.equippedCount >= 4 ? " 4 件【風暴連擊】：每次暴擊使自身攻擊 +5%、暴擊傷害 +4%，最多 5 層，持續 3 回合。" : ""}`,
    })),
    ...azureDragonActiveSets.map(set => ({
      active: true,
      name: "蒼龍天命套裝",
      pieceCount: set.equippedCount >= 4 ? 4 : 2,
      description:
        set.equippedCount >= 4
          ? "4 件【原初聖龍】（取代 2 件效果）：生命、力量、防禦、智力提升 8%；每項能力各有 3 次獨立 15% 機率額外提升 8%，成功加成持續至戰鬥結束。"
          : set.equippedCount >= 2
            ? "2 件【龍脊加護】：生命、力量、防禦、智力提升 5%。"
            : "",
    })),
    {
      active: activeLegendarySetBonuses.mountain,
      name: "永恆山脈套裝",
      description:
        `受到傷害減少 ${MOUNTAIN_SET_BONUS.damageReductionPercent}% · 物理／魔法抗性 +${MOUNTAIN_SET_BONUS.resistancePercent}% · 每回合恢復最大生命 ${MOUNTAIN_SET_BONUS.healingPercentMaxHealth}%`,
    },
    {
      active: activeLegendarySetBonuses.gale,
      name: "疾風劍聖套裝",
      description: "每 5 回合必定閃避一次傷害，並使下次攻擊傷害 +50%",
    },
  ].filter(set => set.active);
  const equipmentBonuses = useMemo(
    () => getEquipmentBonuses(equippedItems),
    [equippedItems]
  );
  const intelligenceBeforeLegendarySet =
    state.abilities.intelligence +
    classDefinition.bonuses.intelligence +
    equipmentBonuses.abilities.intelligence;
  const strengthBeforeLegendarySet =
    state.abilities.strength +
    classDefinition.bonuses.strength +
    equipmentBonuses.abilities.strength;
  const achievementStatBonus = getAchievementStatBonus(
    globalPermanentStatAchievementIds
  );
  const titanBastionDefenseBeforeAmulet = Math.round(
    (state.abilities.defense +
      achievementStatBonus.defense +
      classDefinition.bonuses.defense +
      equipmentBonuses.abilities.defense) *
      (equippedLeggingsAbility?.id === "titan-bastion-leggings"
        ? 1 +
          (equippedLeggingsAbility.effects.titanLeggingsDefenseBonusPercent ??
            10) /
            100
        : 1)
  );
  const titanBastionConvertedDefense =
    equippedAmuletAbility?.id === "titan-bastion-amulet"
      ? Math.floor(
          titanBastionDefenseBeforeAmulet *
            ((equippedAmuletAbility.effects.titanAmuletDefenseToAttackPercent ??
              10) /
              100)
        )
      : 0;
  const effectiveAbilities: CharacterAbilities = {
    health:
      state.abilities.health +
      achievementStatBonus.health +
      classDefinition.bonuses.health +
      equipmentBonuses.abilities.health,
    strength:
      state.abilities.strength +
      achievementStatBonus.strength +
      classDefinition.bonuses.strength +
      equipmentBonuses.abilities.strength +
      titanBastionConvertedDefense,
    defense: titanBastionDefenseBeforeAmulet,
    intelligence:
      intelligenceBeforeLegendarySet +
      achievementStatBonus.intelligence +
      titanBastionConvertedDefense,
  };
  const archerTalentBonuses = getArcherTalentBonuses(
    state.archerDodgeFailStacks
  );
  const skillUpgradeLevels = state.skillUpgradeLevels ?? {};
  const currentSpecialization = getSpecialization(
    state.jobClass,
    state.specialization
  );
  const currentSpecializationVisual =
    specializationVisuals[currentSpecialization.id];
  const specializationUnlocked = player.level >= SPECIALIZATION_UNLOCK_LEVEL;
  const specializationSelected = specializationUnlocked;
  const unlockedSpecializationSkillsForStats = specializationUnlocked
    ? getUnlockedSpecializationSkills(currentSpecialization, player.level)
    : [];
  const specializationPassiveBonuses = unlockedSpecializationSkillsForStats
    .filter(skill => skill.effectType === "passive")
    .reduce(
      (total, skill) => ({
        critRate: total.critRate + (skill.critRateBonusPercent ?? 0),
        critDamage: total.critDamage + (skill.critDamageBonusPercent ?? 0),
        dodgeRate: total.dodgeRate + (skill.dodgeRateBonusPercent ?? 0),
      }),
      { critRate: 0, critDamage: 0, dodgeRate: 0 }
    );
  const normalDodgeRate = getEffectiveCombatStatWithBonuses(
    "dodgeRate",
    state.combatStats.dodgeRate,
    [
      classDefinition.combat.dodgeRate ?? 0,
      equipmentBonuses.combat.dodgeRate ?? 0,
      activeLegendarySetBonuses.night ? 10 : 0,
      specializationPassiveBonuses.dodgeRate,
    ]
  );
  const archerSkillCritDamageBonus =
    isArcher && state.abilities.intelligence >= 5
      ? 30
      : 0;
  const effectiveCombatStats: CombatStats = {
    critRate: isMage
      ? 0
      : Math.min(
          100,
          getEffectiveCombatStatWithBonuses(
            "critRate",
            state.combatStats.critRate,
            [
              classDefinition.combat.critRate ?? 0,
              equipmentBonuses.combat.critRate ?? 0,
              specializationPassiveBonuses.critRate,
            ]
          )
        ),
    critDamage: getEffectiveCombatStatWithBonuses(
      "critDamage",
      state.combatStats.critDamage,
      [
        classDefinition.combat.critDamage ?? 0,
        equipmentBonuses.combat.critDamage ?? 0,
        archerSkillCritDamageBonus,
        specializationPassiveBonuses.critDamage,
      ],
      state.jobClass
    ),
    dodgeRate: isArcher
      ? getArcherEffectiveDodgeRate(
          normalDodgeRate,
          state.archerDodgeFailStacks
        )
      : capEffectiveDodgeRate(normalDodgeRate),
    castSpeedPercent: Math.min(
      80,
      (combatStatsBase(state.combatStats, state.jobClass).castSpeedPercent ?? 0) +
        (equipmentBonuses.combat.castSpeedPercent ?? 0)
    ),
    damageReductionPercent: Math.min(
      80,
      equipmentBonuses.combat.damageReductionPercent ?? 0
    ),
    magicPenetrationPercent: Math.min(
      100,
      equipmentBonuses.combat.magicPenetrationPercent ?? 0
    ),
  };
  const unlockedSpecialSkills = getUnlockedSpecialSkills(
    state.jobClass,
    state.abilities.strength,
    state.abilities.intelligence,
    effectiveCombatStats.critRate,
    effectiveCombatStats.critDamage
  ).map(skill =>
    applySkillUpgrade(
      specializationUnlocked
        ? applySpecializationToSkill(skill, currentSpecialization)
        : skill,
      skillUpgradeLevels[skill.id] ?? 0
    )
  );
  const specializationSkills = specializationUnlocked
    ? getUnlockedSpecializationSkills(currentSpecialization, player.level).map(
        skill => applySkillUpgrade(skill, skillUpgradeLevels[skill.id] ?? 0)
      )
    : [];
  const allSpecialSkillsBase = [
    ...getAllSpecialSkills(state.jobClass).map(skill =>
      specializationUnlocked
        ? applySpecializationToSkill(skill, currentSpecialization)
        : skill
    ),
    ...(specializationUnlocked
      ? getAllSpecializationSkills(currentSpecialization)
      : []),
  ];
  const allSpecialSkills = allSpecialSkillsBase.map(skill =>
    applySkillUpgrade(skill, skillUpgradeLevels[skill.id] ?? 0)
  );
  const battleSpecialSkills = [
    ...unlockedSpecialSkills,
    ...specializationSkills,
  ];
  const achievementContext: AchievementContext = {
    completedTasks: state.totalTasksCompleted,
    totalXp: state.totalXp,
    timerSeconds:
      state.timerActivities.reduce(
        (total, activity) => total + activity.totalSeconds,
        0
      ) +
      (state.runningTimer
        ? getTimerElapsedSeconds(0, state.runningTimer.startedAt, currentTime)
        : 0),
    streak: state.streak,
    defeatedMonsters: state.totalMonstersDefeated,
    distinctDefeatedMonsters: distinctDefeatedMonsterCount,
    inventoryItems: state.inventory.length,
    unlockedSkills: battleSpecialSkills.length,
    skillUpgradeLevels: Object.values(state.skillUpgradeLevels).reduce(
      (total, level) => total + level,
      0
    ),
    playerLevel: player.level,
    coins: state.coins,
    defeatedFinalBoss: state.defeatedMonsterIds.some(
      id => id === "boss-final" || id.startsWith("boss-final-")
    ),
  };
  const claimedAchievementIds = normalizeAchievementIds(
    state.achievementClaimedIds
  );
  const achievementStatuses = ACHIEVEMENTS.map(achievement => ({
    achievement,
    progress: getAchievementProgress(achievement, achievementContext),
    claimed: claimedAchievementIds.includes(achievement.id),
    globalStatBonusClaimed: globalPermanentStatAchievementIds.includes(
      achievement.id
    ),
  }));
  const equippedTitle = ACHIEVEMENTS.find(
    achievement => achievement.id === state.equippedTitleId
  );
  const nextSkillUnlockThreshold = getNextSkillUnlockThreshold(
    state.jobClass,
    state.abilities.strength,
    state.abilities.intelligence,
    effectiveCombatStats.critRate,
    effectiveCombatStats.critDamage
  );
  const nextSpecializationSkillLevel = specializationUnlocked
    ? getNextSpecializationSkillLevel(currentSpecialization, player.level)
    : SPECIALIZATION_SKILL_UNLOCK_LEVELS[0];
  const hasClassSkills =
    state.jobClass === "warrior" ||
    state.jobClass === "archer" ||
    state.jobClass === "mage" ||
    state.jobClass === "rogue";
  const skillAttributeName =
    state.jobClass === "rogue"
      ? "暴擊傷害"
      : state.jobClass === "warrior"
        ? "力量"
        : "智力";
  const skillAttributeValue =
    state.jobClass === "rogue"
      ? effectiveCombatStats.critDamage
      : state.jobClass === "warrior"
        ? state.abilities.strength
        : state.abilities.intelligence;
  const combatStats = combatStatsBase(state.combatStats, state.jobClass);
  const abilityStats = [
    {
      key: "health" as const,
      label: "生命",
      value: effectiveAbilities.health,
      tone: "mint",
      icon: HeartPulse,
      description: "手動每點 +10 · 每級 +10",
    },
    {
      key: "strength" as const,
      label: "力量",
      value: effectiveAbilities.strength,
      tone: "orange",
      icon: Sword,
      description: isMage
        ? "法師攻擊以智力計算；每點力量 +1 物理傷害"
        : `造成 ${getAttackDamage(effectiveAbilities, state.jobClass)} 物理傷害 · 每點力量 +1`,
    },
    {
      key: "defense" as const,
      label: "防禦",
      value: effectiveAbilities.defense,
      tone: "blue",
      icon: ShieldCheck,
      description: `減免 ${getDefenseReduction(effectiveAbilities.defense)} 傷害 · 每點防禦 −1`,
    },
    {
      key: "intelligence" as const,
      label: "智力",
      value: effectiveAbilities.intelligence,
      tone: "violet",
      icon: Brain,
      description: isMage
        ? "每點智力 +1 魔法傷害 · 每級自動 +1"
        : "每級自動 +1 · 僅法師以智力計算魔法傷害",
    },
  ];
  const classAbilities: CharacterAbilities = {
    health: state.abilities.health + classDefinition.bonuses.health,
    strength: state.abilities.strength + classDefinition.bonuses.strength,
    defense: state.abilities.defense + classDefinition.bonuses.defense,
    intelligence:
      state.abilities.intelligence + classDefinition.bonuses.intelligence,
  };
  const attributeBreakdownAbilities: CharacterAbilities = {
    health: effectiveAbilities.health,
    strength: effectiveAbilities.strength,
    defense: effectiveAbilities.defense,
    intelligence: effectiveAbilities.intelligence,
  };
  const physicalAttackBase = getPhysicalAttackDamage(state.abilities);
  const physicalAttackWithClass = getPhysicalAttackDamage(classAbilities);
  const magicAttackBase = getMagicAttackDamage(state.abilities);
  const magicAttackWithClass = getMagicAttackDamage(classAbilities);
  const temporaryBattleBuff = battle?.activeBuff ?? null;
  const attributeBreakdowns = [
    {
      key: "physical-attack",
      label: "物理攻擊",
      total: getPhysicalAttackDamage(attributeBreakdownAbilities),
      unit: "",
      icon: Sword,
      tone: "orange",
      base: physicalAttackBase,
      classBonus: physicalAttackWithClass - physicalAttackBase,
      equipmentBonus:
        getPhysicalAttackDamage(attributeBreakdownAbilities) -
        getPhysicalAttackDamage(classAbilities),
      specializationBonus: 0,
      note: "力量／智力換算；專精技能倍率另計",
    },
    {
      key: "magic-attack",
      label: "魔法攻擊",
      total: getMagicAttackDamage(attributeBreakdownAbilities),
      unit: "",
      icon: Sparkles,
      tone: "violet",
      base: magicAttackBase,
      classBonus: magicAttackWithClass - magicAttackBase,
      equipmentBonus:
        getMagicAttackDamage(attributeBreakdownAbilities) -
        getMagicAttackDamage(classAbilities),
      specializationBonus: 0,
      note: "智力換算；法師戰鬥使用此傷害",
    },
    {
      key: "defense",
      label: "防禦",
      total: effectiveAbilities.defense,
      unit: "",
      icon: ShieldCheck,
      tone: "blue",
      base: state.abilities.defense,
      classBonus: classDefinition.bonuses.defense,
      equipmentBonus: equipmentBonuses.abilities.defense,
      specializationBonus: 0,
      note: `約減免 ${getDefenseReduction(effectiveAbilities.defense)} 點傷害`,
    },
    {
      key: "magic-resistance",
      label: "魔法抗性",
      total: 0,
      unit: "%",
      icon: ShieldCheck,
      tone: "blue",
      base: 0,
      classBonus: 0,
      equipmentBonus: 0,
      specializationBonus: 0,
      note: "目前角色沒有全域魔法抗性加成",
    },
    {
      key: "physical-penetration",
      label: "物理穿透",
      total: 0,
      unit: "%",
      icon: Sword,
      tone: "orange",
      base: 0,
      classBonus: 0,
      equipmentBonus: 0,
      specializationBonus: 0,
      note: "穿透數值依技能顯示，不是角色全域屬性",
    },
    {
      key: "magic-penetration",
      label: "魔法穿透",
      total: effectiveCombatStats.magicPenetrationPercent ?? 0,
      unit: "%",
      icon: Sparkles,
      tone: "violet",
      base: 0,
      classBonus: 0,
      equipmentBonus: equipmentBonuses.combat.magicPenetrationPercent ?? 0,
      specializationBonus: 0,
      note: "降低魔法攻擊套用的魔法抗性",
    },
    {
      key: "crit-rate",
      label: "暴擊率",
      total: effectiveCombatStats.critRate,
      unit: "%",
      icon: Target,
      tone: "mint",
      base: combatStatsBase(state.combatStats, state.jobClass).critRate,
      classBonus: classDefinition.combat.critRate ?? 0,
      equipmentBonus: equipmentBonuses.combat.critRate ?? 0,
      specializationBonus: specializationPassiveBonuses.critRate,
      note: isMage ? "法師固定不可暴擊" : "未含技能觸發的瞬時效果",
    },
    {
      key: "crit-damage",
      label: "暴擊傷害",
      total: effectiveCombatStats.critDamage,
      unit: "%",
      icon: Flame,
      tone: "orange",
      base: combatStatsBase(state.combatStats, state.jobClass).critDamage,
      classBonus: classDefinition.combat.critDamage ?? 0,
      equipmentBonus: equipmentBonuses.combat.critDamage ?? 0,
      specializationBonus:
        specializationPassiveBonuses.critDamage + archerSkillCritDamageBonus,
      note: isMage ? "法師不會觸發暴擊" : "暴擊時套用的傷害倍率",
    },
    {
      key: "dodge-rate",
      label: "閃避率",
      total: effectiveCombatStats.dodgeRate,
      unit: "%",
      icon: Shuffle,
      tone: "mint",
      base: combatStatsBase(state.combatStats, state.jobClass).dodgeRate,
      classBonus: classDefinition.combat.dodgeRate ?? 0,
      equipmentBonus: equipmentBonuses.combat.dodgeRate ?? 0,
      specializationBonus: specializationPassiveBonuses.dodgeRate,
      note: isArcher
        ? `遊俠天賦目前額外 +${archerTalentBonuses.dodgePercent}%`
        : "未含技能觸發的瞬時效果",
    },
  ];
  const experienceBonusPercent = getIntelligenceExperienceBonusPercent(
    effectiveAbilities.intelligence
  );
  const combatCooldownRemaining = Math.max(
    0,
    state.combatCooldownUntil - currentTime
  );
  const combatLocked = combatCooldownRemaining > 0;
  const soulTrialCooldownRemaining = Math.max(
    0,
    state.soulTrialCooldownUntil - currentTime
  );
  const soulTrialCombatLocked = soulTrialCooldownRemaining > 0;
  const healthRecoveryRemaining =
    state.nextHealthRecoveryAt > 0
      ? Math.max(0, state.nextHealthRecoveryAt - currentTime)
      : 0;
  const healthRecoveryLabel =
    state.currentHealth >= effectiveAbilities.health
      ? "生命已滿"
      : state.nextHealthRecoveryAt > 0
        ? `下次回復 ${formatRefreshCountdown(healthRecoveryRemaining)}`
        : "回復計時準備中";
  const activeBattleMonster = battle
    ? (battle.monsterSnapshot ??
      allAvailableMonsters.find(monster => monster.id === battle.monsterId) ??
      null)
    : null;
  const isSoulTrialBattle = Boolean(
    battle?.monsterId.startsWith("soul-trial-")
  );
  const battleJobClass = isSoulTrialBattle
    ? SOUL_TRIAL_JOB_CLASS
    : state.jobClass;
  const battleIsMage = battleJobClass === "mage";
  const battleIsArcher = battleJobClass === "archer";
  // A trial keeps its soul snapshot for the entire fight, even after XP rewards.
  const battleCombatant =
    battle?.soulCombatant ??
    getCombatantForBattle(
      false,
      { level: player.level, abilities: effectiveAbilities },
      soulMemory,
      state.currentHealth
    );
  const azureDragonSetAbilityBonusPercent =
    battle?.azureDragonSetAbilityBonusPercent;
  const scaleBattleAbility = (key: AbilityKey) =>
    Math.floor(
      battleCombatant.abilities[key] *
        (1 + (azureDragonSetAbilityBonusPercent?.[key] ?? 0) / 100) *
        (1 + getCosmicHeartBonuses(battle?.cosmicHeartMythicCount ?? 0).statBonusPercent / 100)
    );
  const battleAbilities: CharacterAbilities = {
    health: scaleBattleAbility("health"),
    strength: scaleBattleAbility("strength"),
    defense: scaleBattleAbility("defense"),
    intelligence: scaleBattleAbility("intelligence"),
  };
  const battleLevel = battleCombatant.level;
  const battleArcherDodgeFailStacks = isSoulTrialBattle
    ? (battle?.archerDodgeFailStacks ?? 0)
    : state.archerDodgeFailStacks;
  const battleArcherTalentBonuses = getArcherTalentBonuses(
    battleArcherDodgeFailStacks
  );
  const battleEquippedItems = isSoulTrialBattle ? [] : equippedItems;
  const battleEquipmentBonuses = isSoulTrialBattle
    ? getEquipmentBonuses([])
    : equipmentBonuses;
  const battleActiveLegendarySetBonuses = isSoulTrialBattle
    ? getActiveLegendaryEquipmentSetBonuses()
    : activeLegendarySetBonuses;
  const battleAstralSageTwoPieceActive =
    !isSoulTrialBattle && astralSageTwoPieceActive;
  const battleAstralSageFourPieceActive =
    !isSoulTrialBattle && astralSageFourPieceActive;
  const battleDawnWardenTwoPieceActive =
    !isSoulTrialBattle && dawnWardenTwoPieceActive;
  const battleDawnWardenFourPieceActive =
    !isSoulTrialBattle && dawnWardenFourPieceActive;
  const battleMoonStalkerTwoPieceActive =
    !isSoulTrialBattle && moonStalkerTwoPieceActive;
  const battleMoonStalkerFourPieceActive =
    !isSoulTrialBattle && moonStalkerFourPieceActive;
  const battleTitanBastionTwoPieceActive =
    !isSoulTrialBattle && titanBastionTwoPieceActive;
  const battleTitanBastionFourPieceActive =
    !isSoulTrialBattle && titanBastionFourPieceActive;
  const battleStormSwordSoulTwoPieceActive =
    !isSoulTrialBattle && stormSwordSoulTwoPieceActive;
  const battleStormSwordSoulFourPieceActive =
    !isSoulTrialBattle && stormSwordSoulFourPieceActive;
  const battleTitanBastionAnyFourPieceActive =
    !isSoulTrialBattle && titanBastionAnyFourPieceActive;
  const battleEquippedHelmetAbility = isSoulTrialBattle
    ? undefined
    : equippedHelmetAbility;
  const battleEquippedChestAbility = isSoulTrialBattle
    ? undefined
    : equippedChestAbility;
  const battleEquippedLeggingsAbility = isSoulTrialBattle
    ? undefined
    : equippedLeggingsAbility;
  const battleEquippedAmuletAbility = isSoulTrialBattle
    ? undefined
    : equippedAmuletAbility;
  const currentBattle = battle?.outcome === "fighting" ? battle : null;
  const battlePassiveEquipmentBuffs = currentBattle
    ? [
        { slot: "頭盔" as const, ability: battleEquippedHelmetAbility },
        { slot: "胸甲" as const, ability: battleEquippedChestAbility },
        { slot: "護腿" as const, ability: battleEquippedLeggingsAbility },
      ].flatMap(({ slot, ability }) => {
        if (!ability) return [];
        const activeEffects = getActiveEquipmentSpecialEffects(
          ability,
          currentBattle.playerHealth,
          battleAbilities.health,
          currentBattle.turn,
          slot === "胸甲" ? (currentBattle.galeStacks ?? 0) : 0,
          slot === "護腿"
            ? (currentBattle.leggingsPassiveState?.asuraCritStackTurns.length ?? 0)
            : 0
        );
        const details = [
          {
            value: activeEffects.attackDamageBonusPercent,
            label: "攻擊傷害",
          },
          { value: activeEffects.defenseBonusPercent, label: "防禦" },
          { value: activeEffects.lifestealPercent, label: "吸血" },
          { value: activeEffects.physicalResistancePercent, label: "物理抗性" },
          { value: activeEffects.magicResistancePercent, label: "魔法抗性" },
          {
            value: activeEffects.enemyDamageReductionPercent,
            label: "敵方傷害減少",
          },
          { value: activeEffects.dodgeRateBonusPercent, label: "閃避率" },
          {
            value: activeEffects.physicalDamageBonusPercent,
            label: "物理傷害",
          },
        ]
          .filter(effect => effect.value > 0)
          .map(effect => {
            const percent = Number.isInteger(effect.value)
              ? String(effect.value)
              : effect.value.toFixed(1);
            return `${effect.label} +${percent}%`;
          });
        return details.length > 0
          ? [{ id: `${slot}-${ability.id}`, name: ability.name, details }]
          : [];
      })
    : [];
  const battleRecentEquipmentTriggers = (battle?.logs ?? [])
    .slice(-3)
    .flatMap(log => log.match(/【[^】]+】[^；]*/g) ?? [])
    .slice(-6);
  const soulSpecializationSkills = getUnlockedSpecializationSkills(
    SOUL_TRIAL_SPECIALIZATION,
    battleLevel
  );
  // Soul memory has no allocated critical/dodge stats or equipment of its own.
  // Use the game's fixed baseline rather than importing the selected role's stats.
  const battleCombatStats: CombatStats = isSoulTrialBattle
    ? {
        ...defaultCombatStats,
        critRate: battleIsMage
          ? 0
          : Math.min(
              100,
              30 +
                soulSpecializationSkills.reduce(
                  (total, skill) =>
                    total +
                    (skill.effectType === "passive"
                      ? (skill.critRateBonusPercent ?? 0)
                      : 0),
                  0
                )
            ),
        critDamage:
          200 +
          soulSpecializationSkills.reduce(
            (total, skill) =>
              total +
              (skill.effectType === "passive"
                ? (skill.critDamageBonusPercent ?? 0)
                : 0),
            0
          ),
        dodgeRate: getArcherEffectiveDodgeRate(
          15 +
            soulSpecializationSkills.reduce(
              (total, skill) =>
                total +
                (skill.effectType === "passive"
                  ? (skill.dodgeRateBonusPercent ?? 0)
                  : 0),
              0
            ),
          battleIsArcher ? battleArcherDodgeFailStacks : 0
        ),
      }
    : effectiveCombatStats;
  const activeCombatSkills = isSoulTrialBattle
    ? [
        ...getUnlockedSpecialSkills(
          SOUL_TRIAL_JOB_CLASS,
          battleAbilities.strength,
          battleAbilities.intelligence,
          battleCombatStats.critRate,
          battleCombatStats.critDamage
        ).map(skill =>
          applySpecializationToSkillAtLevel(
            skill,
            SOUL_TRIAL_SPECIALIZATION,
            battleLevel
          )
        ),
        ...soulSpecializationSkills,
      ]
    : battleSpecialSkills;
  const skillPreviewMonster =
    activeBattleMonster ?? dailyMonsters[0] ?? allAvailableMonsters[0] ?? null;
  const getSkillDamagePreview = (skill: (typeof allSpecialSkills)[number]) => {
    if (skill.effectType !== "damage" || !skillPreviewMonster) return null;
    const rawPlayerDamage =
      equippedAmuletAbility?.id === "azure-dragon-amulet"
        ? calculateAzureDragonAmuletBaseDamage(
            battleAbilities.strength,
            battleAbilities.intelligence,
            equippedAmuletAbility.effects.azureDragonAmuletDamageStatMultiplier ??
              1.5
          )
        : getAttackDamage(battleAbilities, battleJobClass);
    const basePlayerDamage = battleIsArcher
      ? applyArcherAttackBonus(rawPlayerDamage, battleArcherDodgeFailStacks)
      : rawPlayerDamage;
    const previewBuff = combineBattleBuffs(
      battle ? getBattleBuffLayers(battle) : []
    );
    const buffedPlayerDamage = Math.round(
      basePlayerDamage *
        getCappedDamageBonusMultiplier([
          previewBuff?.damageBonusPercent ?? 0,
        ])
    );
    const normalDamage = calculateSpecialSkillDamage(
      buffedPlayerDamage,
      skillPreviewMonster.defense,
      skill
    );
    const canCrit = !battleIsMage && battleCombatStats.critRate > 0;
    const criticalBaseDamage = canCrit
      ? Math.round((buffedPlayerDamage * battleCombatStats.critDamage) / 100)
      : buffedPlayerDamage;
    const criticalDamage = canCrit
      ? calculateSpecialSkillDamage(
          criticalBaseDamage,
          skillPreviewMonster.defense,
          skill
        )
      : normalDamage;
    const resistancePercent =
      skill.damageType === "魔法"
        ? Math.max(
            0,
            (skillPreviewMonster.magicResistancePercent ?? 0) -
              (battleCombatStats.magicPenetrationPercent ?? 0)
          )
        : (skillPreviewMonster.physicalResistancePercent ?? 0);
    const afterResistance = (damage: number) =>
      Math.max(1, Math.round(damage * (1 - resistancePercent / 100)));
    const minimumDamage = Math.min(normalDamage, criticalDamage);
    const maximumDamage = Math.max(normalDamage, criticalDamage);
    return {
      damageType: skill.damageType,
      penetration:
        skill.defensePiercePercent +
        (skill.damageType === "魔法"
          ? (battleCombatStats.magicPenetrationPercent ?? 0)
          : 0),
      resistancePercent,
      minimumDamage,
      maximumDamage,
      minimumAfterResistance: afterResistance(minimumDamage),
      maximumAfterResistance: afterResistance(maximumDamage),
      monsterName: skillPreviewMonster.name,
    };
  };
  const repeatPeriodSignature = useMemo(() => {
    const date = new Date(currentTime);
    return `${getRepeatPeriodKey("daily", date, state.dailyResetMinutes)}|${getRepeatPeriodKey("weekly", date, state.dailyResetMinutes)}`;
  }, [currentTime, state.dailyResetMinutes]);

  const createCurrentSaveArchive = () =>
    createSaveArchive({
      savedAt: Date.now(),
      profiles: profiles.map(profile =>
        profile.id === activeProfileId ? { ...profile, state } : profile
      ),
      activeProfileId,
      globalPermanentStatAchievementIds,
      sharedRewards: sharedRewardVault.rewards,
      sharedRewardRedemptions: sharedRewardVault.redemptions,
      boardSize,
      discoveredEquipmentNames: permanentlyDiscoveredEquipmentNames,
      notificationSettings,
      backgroundThemeId,
    });

  useEffect(() => {
    if (accountLoading) {
      setCloudSyncStatus("loading");
      return;
    }
    if (!accountUser) {
      cloudHydratedRef.current = false;
      setPersistenceReady(true);
      setCloudSyncStatus("local");
      return;
    }
    if (cloudSaveQuery.isLoading || cloudHydratedRef.current) return;

    cloudHydratedRef.current = true;
    if (cloudSaveQuery.error) {
      setPersistenceReady(true);
      setCloudSyncStatus("error");
      return;
    }

    const remoteSave = cloudSaveQuery.data;
    const localSavedAt = Number(
      window.localStorage.getItem(LOCAL_SAVE_UPDATED_AT_KEY) ?? 0
    );
    let hydrationFailed = false;

    if (remoteSave && remoteSave.updatedAt > localSavedAt) {
      try {
        const archive = parseSaveArchive(remoteSave.payload);
        const importedProfiles = archive.profiles
          .filter(profile => {
            const candidate = profile as {
              id?: unknown;
              name?: unknown;
              state?: unknown;
            };
            return (
              typeof candidate.id === "string" &&
              typeof candidate.name === "string" &&
              candidate.state &&
              typeof (candidate.state as Partial<AppState>).totalXp === "number"
            );
          })
          .map(profile => {
            const candidate = profile as {
              id: string;
              name: string;
              state: AppState;
            };
            return {
              id: candidate.id,
              name: candidate.name.slice(0, 24),
              state: normalizeProfileLoot(candidate.state),
            };
          });

        if (importedProfiles.length > 0) {
          const nextActiveProfileId = importedProfiles.some(
            profile => profile.id === archive.activeProfileId
          )
            ? archive.activeProfileId
            : importedProfiles[0].id;
          const nextActiveProfile = importedProfiles.find(
            profile => profile.id === nextActiveProfileId
          )!;
          setGlobalPermanentStatAchievementIds(previous =>
            mergeGlobalPermanentStatAchievementIds(
              previous,
              archive.globalPermanentStatAchievementIds,
              importedProfiles
            )
          );
          setProfiles(importedProfiles);
          setActiveProfileId(nextActiveProfileId);
          setState(nextActiveProfile.state);
          setSharedRewardVault(
            normalizeSharedRewardVault({
              rewards: archive.sharedRewards,
              redemptions: archive.sharedRewardRedemptions,
            })
          );
          setBoardSize(archive.boardSize);
          setPermanentlyDiscoveredEquipmentNames(
            parseDiscoveredEquipmentNames(archive.discoveredEquipmentNames)
          );
          const importedNotifications =
            archive.notificationSettings as Partial<NotificationSettings> | null;
          setNotificationSettings({
            enabled: importedNotifications?.enabled === true,
            dailyTaskReminder: importedNotifications?.dailyTaskReminder !== false,
          });
          setBackgroundThemeId(normalizeBackgroundTheme(archive.backgroundThemeId));
          window.localStorage.setItem(
            LOCAL_SAVE_UPDATED_AT_KEY,
            String(remoteSave.updatedAt)
          );
        }
      } catch {
        hydrationFailed = true;
      }
    }

    setPersistenceReady(true);
    setCloudSyncStatus(hydrationFailed ? "error" : "synced");
  }, [
    accountLoading,
    accountUser,
    cloudSaveQuery.data,
    cloudSaveQuery.error,
    cloudSaveQuery.isLoading,
  ]);

  useEffect(() => {
    const queue = createLatestSaveQueue<QueuedCloudSave>(
      async ({ archive }) => {
        await cloudSaveMutation.mutateAsync({
          schemaVersion: archive.schemaVersion,
          payload: JSON.stringify(archive),
        });
      },
      ({ archive, generation }) => {
        if (generation !== cloudSaveGenerationRef.current) return;
        window.localStorage.setItem(
          LOCAL_SAVE_UPDATED_AT_KEY,
          String(archive.savedAt)
        );
        setCloudSyncStatus("synced");
      },
      (_error, { generation }) => {
        if (generation === cloudSaveGenerationRef.current) {
          setCloudSyncStatus("error");
        }
      }
    );
    cloudSaveQueueRef.current = queue;
    return () => {
      queue.dispose();
      if (cloudSaveQueueRef.current === queue) cloudSaveQueueRef.current = null;
    };
  }, [accountUser?.id, cloudSaveMutation.mutateAsync]);

  useEffect(() => {
    if (!persistenceReady || !accountUser || !cloudHydratedRef.current) return;
    const generation = ++cloudSaveGenerationRef.current;
    const timeout = window.setTimeout(() => {
      const archive = createCurrentSaveArchive();
      cloudSaveQueueRef.current?.enqueue({ archive, generation });
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [
    accountUser,
    activeProfileId,
    backgroundThemeId,
    boardSize,
    globalPermanentStatAchievementIds,
    notificationSettings,
    permanentlyDiscoveredEquipmentNames,
    persistenceReady,
    profiles,
    sharedRewardVault,
    state,
  ]);

  useEffect(() => {
    if (!persistenceReady) return;
    const savedAt = Date.now();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem(LOCAL_SAVE_UPDATED_AT_KEY, String(savedAt));
    if (activeProfileId) {
      setProfiles(previous =>
        previous.map(profile =>
          profile.id === activeProfileId ? { ...profile, state } : profile
        )
      );
    }
  }, [state, activeProfileId, persistenceReady]);

  useEffect(() => {
    if (!persistenceReady) return;
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    if (activeProfileId)
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId);
  }, [profiles, activeProfileId, persistenceReady]);

  useEffect(() => {
    if (!persistenceReady) return;
    window.localStorage.setItem(
      SHARED_REWARD_VAULT_STORAGE_KEY,
      JSON.stringify(sharedRewardVault)
    );
  }, [persistenceReady, sharedRewardVault]);

  useEffect(() => {
    if (!persistenceReady) return;
    const rewards = sharedRewardVault.rewards as Reward[];
    const rewardRedemptions = sharedRewardVault.redemptions as RewardRedemption[];
    setState(previous =>
      JSON.stringify(previous.rewards) === JSON.stringify(rewards) &&
      JSON.stringify(previous.rewardRedemptions) === JSON.stringify(rewardRedemptions)
        ? previous
        : { ...previous, rewards, rewardRedemptions }
    );
    setProfiles(previous => {
      let changed = false;
      const next = previous.map(profile => {
        if (
          JSON.stringify(profile.state.rewards) === JSON.stringify(rewards) &&
          JSON.stringify(profile.state.rewardRedemptions) ===
            JSON.stringify(rewardRedemptions)
        ) {
          return profile;
        }
        changed = true;
        return {
          ...profile,
          state: { ...profile.state, rewards, rewardRedemptions },
        };
      });
      return changed ? next : previous;
    });
  }, [persistenceReady, sharedRewardVault]);

  useEffect(() => {
    if (!persistenceReady) return;
    window.localStorage.setItem(
      GLOBAL_PERMANENT_STAT_ACHIEVEMENTS_KEY,
      JSON.stringify(
        normalizeGlobalPermanentStatAchievementIds(
          globalPermanentStatAchievementIds
        )
      )
    );
  }, [globalPermanentStatAchievementIds, persistenceReady]);

  useEffect(() => {
    const mergedNames = mergeDiscoveredEquipmentNames(
      permanentlyDiscoveredEquipmentNames,
      [state.inventory, ...profiles.map(profile => profile.state.inventory)]
    );
    if (
      mergedNames.length !== permanentlyDiscoveredEquipmentNames.length ||
      mergedNames.some((name, index) => name !== permanentlyDiscoveredEquipmentNames[index])
    ) {
      setPermanentlyDiscoveredEquipmentNames(mergedNames);
    }
    window.localStorage.setItem(
      DISCOVERED_EQUIPMENT_STORAGE_KEY,
      JSON.stringify(mergedNames)
    );
  }, [state.inventory, profiles, permanentlyDiscoveredEquipmentNames]);

  useEffect(() => {
    window.localStorage.setItem(
      NOTIFICATION_SETTINGS_KEY,
      JSON.stringify(notificationSettings)
    );
  }, [notificationSettings]);

  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    return () =>
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
  }, []);

  useEffect(() => {
    if (
      !notificationSettings.enabled ||
      !notificationSettings.dailyTaskReminder ||
      notificationPermission !== "granted"
    ) {
      return;
    }
    const date = new Date(currentTime);
    const currentMinute = date.getHours() * 60 + date.getMinutes();
    if (currentMinute !== state.dailyResetMinutes) return;
    const reminderKey = getRepeatPeriodKey(
      "daily",
      date,
      state.dailyResetMinutes
    );
    if (
      window.localStorage.getItem(NOTIFICATION_LAST_REMINDER_KEY) ===
      reminderKey
    ) {
      return;
    }
    showQuestNotification(
      "QuestBoard · 每日任務刷新",
      state.tasks.some(task => !task.completed)
        ? "新的每日冒險已準備好，還有任務等待完成。"
        : "今日任務已刷新，準備開始新的冒險吧。",
      "daily-task-reminder"
    ).then(sent => {
      if (sent)
        window.localStorage.setItem(
          NOTIFICATION_LAST_REMINDER_KEY,
          reminderKey
        );
    });
  }, [
    currentTime,
    notificationPermission,
    notificationSettings,
    state.dailyResetMinutes,
    state.tasks,
  ]);

  useEffect(() => {
    const syncStoredProfiles = (event: StorageEvent) => {
      if (event.key !== PROFILES_STORAGE_KEY) return;
      const latestProfiles = loadProfiles();
      setProfiles(previous =>
        JSON.stringify(previous) === JSON.stringify(latestProfiles)
          ? previous
          : latestProfiles
      );
      if (!activeProfileId) return;
      const activeProfile = latestProfiles.find(
        profile => profile.id === activeProfileId
      );
      if (!activeProfile) return;
      const latestState = normalizeProfileLoot(activeProfile.state);
      setState(previous =>
        JSON.stringify(previous) === JSON.stringify(latestState)
          ? previous
          : latestState
      );
    };
    window.addEventListener("storage", syncStoredProfiles);
    return () => window.removeEventListener("storage", syncStoredProfiles);
  }, [activeProfileId]);

  useEffect(() => {
    const syncSharedRewardVault = (event: StorageEvent) => {
      if (event.key !== SHARED_REWARD_VAULT_STORAGE_KEY || !event.newValue) return;
      try {
        setSharedRewardVault(normalizeSharedRewardVault(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed updates from another tab.
      }
    };
    window.addEventListener("storage", syncSharedRewardVault);
    return () => window.removeEventListener("storage", syncSharedRewardVault);
  }, []);

  useEffect(() => {
    const syncGlobalAchievementBonuses = (event: StorageEvent) => {
      if (event.key !== GLOBAL_PERMANENT_STAT_ACHIEVEMENTS_KEY) return;
      let storedIds: unknown;
      try {
        storedIds = JSON.parse(event.newValue ?? "[]");
      } catch {
        return;
      }
      setGlobalPermanentStatAchievementIds(previous =>
        normalizeGlobalPermanentStatAchievementIds([
          ...previous,
          ...(Array.isArray(storedIds) ? storedIds : []),
        ])
      );
    };
    window.addEventListener("storage", syncGlobalAchievementBonuses);
    return () =>
      window.removeEventListener("storage", syncGlobalAchievementBonuses);
  }, []);

  useEffect(() => {
    const syncDiscoveredEquipment = (event: StorageEvent) => {
      if (event.key !== DISCOVERED_EQUIPMENT_STORAGE_KEY) return;
      let storedNames: string[] = [];
      try {
        storedNames = parseDiscoveredEquipmentNames(
          JSON.parse(event.newValue ?? "null")
        );
      } catch {
        return;
      }
      setPermanentlyDiscoveredEquipmentNames(previous =>
        mergeDiscoveredEquipmentNames(previous, [
          storedNames.map(name => ({ kind: "equipment", name })),
        ])
      );
    };
    window.addEventListener("storage", syncDiscoveredEquipment);
    return () => window.removeEventListener("storage", syncDiscoveredEquipment);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(BOARD_SIZE_KEY, String(boardSize));
  }, [boardSize]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!undoAction) return;
    if (undoTimeoutRef.current !== null) {
      window.clearTimeout(undoTimeoutRef.current);
    }
    undoTimeoutRef.current = window.setTimeout(() => {
      setUndoAction(null);
      undoTimeoutRef.current = null;
    }, 5000);
    return () => {
      if (undoTimeoutRef.current !== null) {
        window.clearTimeout(undoTimeoutRef.current);
        undoTimeoutRef.current = null;
      }
    };
  }, [undoAction]);

  useEffect(() => {
    const updateClock = () => setCurrentTime(Date.now());
    const interval = window.setInterval(updateClock, 1000);
    window.addEventListener("focus", updateClock);
    document.addEventListener("visibilitychange", updateClock);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", updateClock);
      document.removeEventListener("visibilitychange", updateClock);
    };
  }, []);

  useEffect(() => {
    const refreshDailyShop = () => {
      const periodKey = getShopDayKey(new Date());
      if (
        state.shopEquipmentPeriodKey === periodKey &&
        state.shopExperienceBottlePeriodKey === periodKey
      )
        return;
      setState(previous => ({
        ...previous,
        shopEquipmentPeriodKey: periodKey,
        shopEquipmentOfferIds: createDailyShopEquipmentOfferIds(periodKey),
        shopEquipmentPurchasedIds: [],
        shopExperienceBottlePeriodKey: periodKey,
        shopExperienceBottlePurchasedCount: 0,
      }));
    };
    refreshDailyShop();
    const interval = window.setInterval(refreshDailyShop, 1000);
    return () => window.clearInterval(interval);
  }, [state.shopEquipmentPeriodKey, state.shopExperienceBottlePeriodKey]);

  useEffect(() => {
    const running = state.runningTimer;
    const lockId = running
      ? `${running.activityId}:${running.startedAt}`
      : null;
    if (!lockId) {
      timerLeaseRef.current?.release();
      timerLeaseRef.current = null;
      timerLeaseRunIdRef.current = null;
      setTimerLockOwned(false);
      return;
    }

    let cancelled = false;
    let acquiring = false;
    const acquireForRunningTimer = async () => {
      if (cancelled || acquiring) return;
      if (timerLeaseRef.current && timerLeaseRunIdRef.current === lockId) {
        setTimerLockOwned(true);
        return;
      }
      if (timerLeaseRef.current) {
        timerLeaseRef.current.release();
        timerLeaseRef.current = null;
        timerLeaseRunIdRef.current = null;
      }
      acquiring = true;
      let lease: ActivityTimerLockLease | null = null;
      try {
        lease = await acquireActivityTimerLock(() => {
          if (timerLeaseRunIdRef.current !== lockId) return;
          timerLeaseRef.current = null;
          timerLeaseRunIdRef.current = null;
          setTimerLockOwned(false);
          showToast("計時鎖已失效；請確認此分頁是否仍在管理計時");
        });
      } catch {
        lease = null;
      } finally {
        acquiring = false;
      }
      if (cancelled) {
        lease?.release();
        return;
      }
      const latestRunning = stateRef.current.runningTimer;
      const latestLockId = latestRunning
        ? `${latestRunning.activityId}:${latestRunning.startedAt}`
        : null;
      if (!lease || latestLockId !== lockId) {
        lease?.release();
        setTimerLockOwned(false);
        return;
      }
      timerLeaseRef.current = lease;
      timerLeaseRunIdRef.current = lockId;
      setTimerLockOwned(true);
    };

    void acquireForRunningTimer();
    const retry = window.setInterval(() => void acquireForRunningTimer(), 5000);
    return () => {
      cancelled = true;
      window.clearInterval(retry);
    };
  }, [state.runningTimer?.activityId, state.runningTimer?.startedAt]);

  useEffect(
    () => () => {
      timerLeaseRef.current?.release();
      timerLeaseRef.current = null;
      timerLeaseRunIdRef.current = null;
    },
    []
  );

  useEffect(() => {
    const running = state.runningTimer;
    if (
      !running ||
      !timerLockOwned ||
      !timerLeaseRef.current ||
      timerLeaseRunIdRef.current !==
        `${running.activityId}:${running.startedAt}`
    )
      return;
    const activity = state.timerActivities.find(
      item => item.id === running.activityId
    );
    if (!activity) return;
    const pomodoro = running.pomodoro;
    const phaseElapsed = pomodoro
      ? getPomodoroPhaseElapsed(pomodoro, currentTime)
      : 0;
    const elapsedTotal = pomodoro
      ? activity.totalSeconds +
        pomodoro.focusSecondsAccumulated +
        (pomodoro.phase === "focus" ? phaseElapsed : 0)
      : getTimerElapsedSeconds(
          activity.totalSeconds,
          running.startedAt,
          currentTime
        );
    const targetCompletedMinutes = getCompletedTimerMinutes(elapsedTotal);
    const pendingXp = Math.max(0, targetCompletedMinutes - activity.xpEarned);
    const pendingRewardChecks = Math.max(
      0,
      targetCompletedMinutes - activity.rewardChecks
    );
    const phaseComplete = Boolean(
      pomodoro && phaseElapsed >= pomodoro.phaseDurationSeconds
    );
    const shouldAdvancePhase = Boolean(
      pomodoro && phaseComplete && state.pomodoroSettings.autoStartNextPhase
    );
    if (pendingXp === 0 && pendingRewardChecks === 0 && !shouldAdvancePhase)
      return;
    const rewardOutcomes = rollAbilityPointOutcomes(pendingRewardChecks);
    const awardedPoints = rewardOutcomes.filter(Boolean).length;

    setState(previous => {
      const previousRunning = previous.runningTimer;
      const previousActivity = previous.timerActivities.find(
        item => item.id === running.activityId
      );
      if (
        !previousRunning ||
        previousRunning.activityId !== running.activityId ||
        previousRunning.startedAt !== running.startedAt ||
        !previousActivity ||
        previousActivity.rewardChecks !== activity.rewardChecks ||
        previousActivity.xpEarned !== activity.xpEarned
      ) {
        return previous;
      }
      const latestPomodoro = previousRunning.pomodoro;
      const latestPhaseElapsed = latestPomodoro
        ? getPomodoroPhaseElapsed(latestPomodoro, currentTime)
        : 0;
      const latestElapsedTotal = latestPomodoro
        ? previousActivity.totalSeconds +
          latestPomodoro.focusSecondsAccumulated +
          (latestPomodoro.phase === "focus" ? latestPhaseElapsed : 0)
        : getTimerElapsedSeconds(
            previousActivity.totalSeconds,
            previousRunning.startedAt,
            currentTime
          );
      const latestPendingChecks = Math.max(
        0,
        getCompletedTimerMinutes(latestElapsedTotal) -
          previousActivity.rewardChecks
      );
      const latestPendingXp = Math.max(
        0,
        getCompletedTimerMinutes(latestElapsedTotal) - previousActivity.xpEarned
      );
      const latestPhaseComplete = Boolean(
        latestPomodoro &&
          latestPhaseElapsed >= latestPomodoro.phaseDurationSeconds
      );
      const latestShouldAdvance = Boolean(
        latestPomodoro &&
          latestPhaseComplete &&
          previous.pomodoroSettings.autoStartNextPhase
      );
      if (
        latestPendingChecks !== pendingRewardChecks ||
        latestPendingXp !== pendingXp ||
        latestShouldAdvance !== shouldAdvancePhase
      )
        return previous;

      const latestRoundCompleted = Boolean(
        latestPomodoro &&
          latestPomodoro.phase === "focus" &&
          latestPhaseComplete
      );
      const nextState = applyExperienceToState(
        previous,
        pendingXp + (latestRoundCompleted ? POMODORO_ROUND_XP : 0)
      );
      const nextPomodoro =
        latestPomodoro && latestShouldAdvance
          ? advancePomodoroRuntime(
              latestPomodoro,
              previous.pomodoroSettings,
              currentTime
            )
          : latestPomodoro;

      return {
        ...nextState,
        abilityPoints: nextState.abilityPoints + awardedPoints,
        timerActivities: nextState.timerActivities.map(item =>
          item.id === previousActivity.id
            ? {
                ...item,
                xpEarned: item.xpEarned + pendingXp,
                rewardChecks: item.rewardChecks + pendingRewardChecks,
                abilityPointsEarned: item.abilityPointsEarned + awardedPoints,
                pomodoroRoundsCompleted:
                  (item.pomodoroRoundsCompleted ?? 0) +
                  (latestRoundCompleted ? 1 : 0),
              }
            : item
        ),
        runningTimer: {
          ...previousRunning,
          xpEarned: previousRunning.xpEarned + pendingXp,
          rewardChecks: previousRunning.rewardChecks + pendingRewardChecks,
          abilityPointsEarned:
            previousRunning.abilityPointsEarned + awardedPoints,
          pomodoro: nextPomodoro,
        },
      };
    });
  }, [currentTime, state.runningTimer, state.timerActivities, timerLockOwned]);

  useEffect(() => {
    const running = state.runningTimer;
    const activity = running
      ? state.timerActivities.find(item => item.id === running.activityId)
      : null;

    if (!running || !activity) {
      document.title = "QuestBoard";
      return;
    }

    const elapsedSeconds = running.pomodoro
      ? getPomodoroPhaseElapsed(running.pomodoro, currentTime)
      : getTimerElapsedSeconds(
          activity.totalSeconds,
          running.startedAt,
          currentTime
        );
    const phaseLabel = running.pomodoro
      ? `${pomodoroPhaseLabel(running.pomodoro.phase)} `
      : "";
    document.title = `${phaseLabel}${formatTimerDuration(elapsedSeconds)} · ${activity.name} · QuestBoard`;
  }, [currentTime, state.runningTimer, state.timerActivities]);

  useEffect(() => {
    const running = state.runningTimer;
    const navigatorWithWakeLock = window.navigator as NavigatorWithWakeLock;
    let disposed = false;

    const releaseWakeLock = async () => {
      const lock = wakeLockRef.current;
      wakeLockRef.current = null;
      if (lock) await lock.release().catch(() => undefined);
    };

    const requestWakeLock = async () => {
      if (
        disposed ||
        !running ||
        document.visibilityState !== "visible" ||
        !navigatorWithWakeLock.wakeLock ||
        wakeLockRef.current
      )
        return;
      try {
        wakeLockRef.current =
          await navigatorWithWakeLock.wakeLock.request("screen");
        if (disposed) await releaseWakeLock();
      } catch {
        // Some browsers require a user gesture or do not support Wake Lock.
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void requestWakeLock();
      else void releaseWakeLock();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (running) void requestWakeLock();
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      void releaseWakeLock();
    };
  }, [state.runningTimer?.activityId, state.runningTimer?.startedAt]);

  useEffect(() => {
    setState(previous => {
      const maxHealth = effectiveAbilities.health;
      if (previous.currentHealth >= maxHealth) {
        return previous.nextHealthRecoveryAt === 0
          ? previous
          : { ...previous, nextHealthRecoveryAt: 0 };
      }
      const firstRecoveryAt =
        previous.nextHealthRecoveryAt > 0
          ? previous.nextHealthRecoveryAt
          : currentTime + HEALTH_RECOVERY_INTERVAL_MS;
      if (currentTime < firstRecoveryAt) {
        return previous.nextHealthRecoveryAt === firstRecoveryAt
          ? previous
          : { ...previous, nextHealthRecoveryAt: firstRecoveryAt };
      }
      const recoveryCycles =
        Math.floor(
          (currentTime - firstRecoveryAt) / HEALTH_RECOVERY_INTERVAL_MS
        ) + 1;
      const recoveryAmount =
        Math.ceil(maxHealth * HEALTH_RECOVERY_PERCENT) * recoveryCycles;
      const nextHealth = Math.min(
        maxHealth,
        previous.currentHealth + recoveryAmount
      );
      return {
        ...previous,
        currentHealth: nextHealth,
        nextHealthRecoveryAt:
          nextHealth >= maxHealth
            ? 0
            : firstRecoveryAt + recoveryCycles * HEALTH_RECOVERY_INTERVAL_MS,
      };
    });
  }, [currentTime]);

  useEffect(() => {
    const now = new Date();
    setState(previous => {
      let changed = false;
      const dailyPeriodKey = getRepeatPeriodKey(
        "daily",
        now,
        previous.dailyResetMinutes
      );
      const boardPeriodChanged =
        previous.boardRefreshPeriodKey !== dailyPeriodKey;
      const boardSlotCount = boardSize * boardSize;
      const tasksToRefresh = boardPeriodChanged
        ? previous.tasks.filter(task => task.repeat === "daily")
        : [];
      const dailyTaskIds = new Set(tasksToRefresh.map(task => task.id));
      const refreshSourceTasks = boardPeriodChanged
        ? [
            ...previous.tasks.filter(
              task => task.slot >= boardSlotCount && !dailyTaskIds.has(task.id)
            ),
            ...tasksToRefresh.map((task, index) => ({
              ...task,
              slot: index,
              completed: false,
              awardedXp: undefined,
              completionReceipt: undefined,
              completedPeriodKey: undefined,
            })),
          ]
        : previous.tasks;
      if (boardPeriodChanged) changed = true;
      const tasks = refreshSourceTasks.map(task => {
        const repeat: TaskRepeat =
          task.repeat === "daily" || task.repeat === "weekly"
            ? task.repeat
            : "none";
        if (repeat === "none") {
          if (task.repeat !== repeat) {
            changed = true;
            return { ...task, repeat };
          }
          return task;
        }
        const periodKey = getRepeatPeriodKey(
          repeat,
          now,
          previous.dailyResetMinutes
        );
        if (task.completed && !task.completedPeriodKey) {
          changed = true;
          return { ...task, repeat, completedPeriodKey: periodKey };
        }
        if (task.completed && task.completedPeriodKey !== periodKey) {
          changed = true;
          return {
            ...task,
            repeat,
            completed: false,
            awardedXp: undefined,
            completionReceipt: undefined,
            completedPeriodKey: undefined,
          };
        }
        if (task.repeat !== repeat) {
          changed = true;
          return { ...task, repeat };
        }
        return task;
      });
      return changed || boardPeriodChanged
        ? {
            ...previous,
            tasks,
            boardRefreshPeriodKey: dailyPeriodKey,
            allTasksBonusClaimed: false,
            dailyQuestChestClaims: [],
            dailyQuestChestPeriodKey: dailyPeriodKey,
          }
        : previous;
    });
  }, [boardSize, repeatPeriodSignature]);

  useEffect(() => {
    const now = new Date(currentTime);
    setState(previous => {
      const weeklyStats = normalizeWeeklyStats(previous.weeklyStats, now);
      return weeklyStats.weekKey === previous.weeklyStats.weekKey
        ? previous
        : { ...previous, weeklyStats };
    });
    if (
      isWeeklyReportTime(now) &&
      state.weeklyStats.reportShownWeekKey !== state.weeklyStats.weekKey
    ) {
      setWeeklyReportOpen(true);
    }
  }, [
    currentTime,
    state.weeklyStats.weekKey,
    state.weeklyStats.reportShownWeekKey,
  ]);

  const showToast = (message: string) => setToast(message);
  useEffect(() => {
    if (!state.abilityPointRebalanceNoticePending) return;
    setToast(
      `能力點規則已更新：舊的手動分配已重置，按新規則退還 ${state.abilityPoints} 點，請重新分配。`
    );
    setState(previous => ({
      ...previous,
      abilityPointRebalanceNoticePending: false,
    }));
  }, [state.abilityPointRebalanceNoticePending, state.abilityPoints]);
  const showUndoToast = (message: string, restore: () => void) => {
    setToast(message);
    setUndoAction({ label: "復原", restore });
  };
  const clearUndoAction = () => {
    setUndoAction(null);
    if (undoTimeoutRef.current !== null) {
      window.clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
  };

  const clearTaskFilters = () => {
    setTaskCategoryFilter("all");
    setTaskDifficultyFilter("all");
  };

  const resetCharacter = () => {
    const savedCurrentProfile = getStoredProfiles().find(
      profile => profile.id === activeProfileIdRef.current
    );
    if (
      stateRef.current.runningTimer ||
      savedCurrentProfile?.state.runningTimer
    ) {
      showToast("請先停止目前的事務計時，再重製角色");
      return;
    }
    const confirmed = window.confirm(
      "確定要重製角色嗎？金幣、等級、連續完成天數與九宮格任務完成狀態都會清零，但任務內容會保留。此操作無法復原。\n\n按「確定」繼續。 "
    );
    if (!confirmed) return;
    setState(previous => ({
      ...previous,
      tasks: previous.tasks.map(task =>
        task.slot < 9
          ? {
              ...task,
              completed: false,
              awardedXp: undefined,
              completionReceipt: undefined,
              completedPeriodKey: undefined,
            }
          : task
      ),
      totalXp: 0,
      coins: 0,
      weeklyStats: createWeeklyStats(new Date()),
      streak: 0,
      abilities: defaultAbilities,
      abilityPoints: 0,
      abilityLevel: 0,
      abilityAutoGrowthApplied: true,
      defeatedMonsterIds: [],
      totalMonstersDefeated: 0,
      currentHealth: defaultAbilities.health,
      nextHealthRecoveryAt: 0,
      combatCooldownUntil: 0,
      soulTrialCooldownUntil: 0,
      combatStats: defaultCombatStats,
      allTasksBonusClaimed: false,
      dailyQuestChestClaims: [],
      dailyQuestChestPeriodKey: getRepeatPeriodKey(
        "daily",
        new Date(),
        previous.dailyResetMinutes
      ),
      inventory: [],
      equippedItemIds: [],
      jobClass: previous.jobClass,
    }));
    showToast("角色已重製：任務、能力、金幣、等級、連勝與戰利品已清空");
  };

  const allocateAbilityPoint = (key: AbilityKey, label: string) => {
    if (state.abilityPoints <= 0) {
      showToast("目前沒有可用的能力點數，繼續升級來獲得更多點數");
      return;
    }
    const increment = getAbilityPointAttributeGain(key);
    setState(previous => ({
      ...previous,
      abilityPoints: previous.abilityPoints - 1,
      abilities: {
        ...previous.abilities,
        [key]: previous.abilities[key] + increment,
      },
      currentHealth:
        previous.currentHealth + (key === "health" ? increment : 0),
      weeklyStats: addWeeklyStats(
        previous.weeklyStats,
        { abilitiesGained: { [key]: increment } },
        new Date()
      ),
    }));
    showToast(
      `${label} +${increment}${key === "health" ? " HP" : ""}，能力點數已使用`
    );
  };

  const upgradeCombatStat = (
    key: "critRate" | "critDamage" | "dodgeRate",
    label: string
  ) => {
    const currentValue = combatStats[key] ?? 0;
    if (state.jobClass === "mage" && key === "critRate") {
      showToast("法師的法術無法暴擊，暴擊率不可升級");
      return;
    }
    const increment = getAbilityPointCombatGain(key, state.jobClass);
    const nextValue = getNextPlayerCombatStatUpgradeValue(
      key,
      currentValue,
      increment,
      state.jobClass
    );
    if (nextValue === currentValue) {
      showToast(
        `${label} 已達升級上限 ${getPlayerCombatStatUpgradeCap(key, state.jobClass)}%`
      );
      return;
    }
    if (state.abilityPoints <= 0) {
      showToast("目前沒有可用的能力點數，繼續升級來獲得更多點數");
      return;
    }
    const actualIncrease = Number((nextValue - currentValue).toFixed(1));
    setState(previous => ({
      ...previous,
      abilityPoints: previous.abilityPoints - 1,
      combatStats: {
        ...(previous.combatStats ?? defaultCombatStats),
        [key]: nextValue,
      },
    }));
    showToast(
      `${label} +${actualIncrease}%（每點提升），能力點數已使用`
    );
  };

  const toggleEquipItem = (item: EquipmentItem) => {
    const currentlyEquipped = equippedItemIds.includes(item.id);
    if (!currentlyEquipped && !canEquipEquipment(item, state.jobClass)) {
      const requiredClass = getEquipmentRequiredJobClassName(item);
      showToast(`${item.name}只能由${requiredClass}裝備`);
      return;
    }
    const replacedItem = currentlyEquipped
      ? undefined
      : equippedItems.find(
          equipped => equipped.slot === item.slot && equipped.id !== item.id
        );
    const previousEquippedItemIds = equippedItemIds;
    const previousCurrentHealth = state.currentHealth;
    setState(previous => {
      const nextEquippedItemIds = toggleEquippedItemIds(
        previous.inventory,
        previous.equippedItemIds,
        item.id,
        previous.jobClass
      );
      return {
        ...previous,
        equippedItemIds: nextEquippedItemIds,
        currentHealth: clampCurrentHealth(
          previous.currentHealth,
          getEffectiveHealthCap(
            previous.abilities,
            previous.jobClass,
            previous.inventory,
            nextEquippedItemIds
          )
        ),
      };
    });
    showToast(
      currentlyEquipped
        ? `已卸下${item.name}`
        : replacedItem
          ? `已以${item.name}替換${replacedItem.name}`
          : `已裝備${item.name}`
    );
    showUndoToast("裝備變更已套用", () => {
      setState(previous => ({
        ...previous,
        equippedItemIds: previousEquippedItemIds,
        currentHealth: previousCurrentHealth,
      }));
      clearUndoAction();
      showToast("裝備變更已復原");
    });
  };

  const sellTreasure = (item: TreasureItem) => {
    if (!inventory.some(candidate => candidate.id === item.id && candidate.kind === "treasure")) {
      return;
    }
    setState(previous => {
      const sale = removeTreasureFromInventory(previous.inventory, item.id);
      if (!sale.treasure) return previous;
      return {
        ...previous,
        coins: previous.coins + sale.coinsEarned,
        weeklyStats: addWeeklyStats(
          previous.weeklyStats,
          { coinsEarned: sale.coinsEarned },
          new Date()
        ),
        inventory: sale.inventory,
      };
    });
    showToast(`${item.name}已售出，獲得 ${item.sellValue} 金幣`);
  };

  const toggleFusionMaterial = (item: EquipmentItem) => {
    const currentSelectedIds = selectedFusionItems.map(selected => selected.id);
    if (currentSelectedIds.includes(item.id)) {
      setSelectedFusionItemIds(currentSelectedIds.filter(id => id !== item.id));
      return;
    }
    if (currentSelectedIds.length >= 3) {
      showToast("最多只能選擇 3 件合成素材");
      return;
    }
    if (selectedFusionRarity && item.rarity !== selectedFusionRarity) {
      showToast("合成素材必須是相同品質");
      return;
    }
    setSelectedFusionItemIds([...currentSelectedIds, item.id]);
  };

  const fuseSelectedEquipment = () => {
    const selectedIds = selectedFusionItems.map(item => item.id);
    const selectedItems = selectedIds
      .map(id =>
        inventory.find(
          (item): item is EquipmentItem =>
            item.id === id && item.kind === "equipment"
        )
      )
      .filter((item): item is EquipmentItem => Boolean(item));
    const rarity = selectedItems[0]?.rarity;
    if (selectedItems.length !== 3 || !rarity) {
      showToast("請選擇 3 件同品質的未裝備裝備");
      return;
    }
    if (!nextLootRarity(rarity)) {
      showToast("神話品質已達最高級，無法再合成");
      return;
    }
    const fusion = prepareEquipmentFusion(
      inventory,
      equippedItemIds,
      rarity,
      Math.random,
      Date.now,
      selectedIds
    );
    if (!fusion) {
      showToast("所選素材已不可用，請重新選擇裝備");
      setSelectedFusionItemIds([]);
      return;
    }

    const consumedIds = new Set(fusion.consumedIds);
    setState(previous => {
      const activeIds = new Set(
        normalizeEquippedItemIds(
          previous.inventory,
          previous.equippedItemIds,
          previous.jobClass
        )
      );
      const ingredientsStillAvailable = fusion.consumedIds.every(
        id =>
          !activeIds.has(id) &&
          previous.inventory.some(
            item =>
              item.id === id &&
              item.kind === "equipment" &&
              item.rarity === rarity
          )
      );
      if (!ingredientsStillAvailable) return previous;
      return {
        ...previous,
        inventory: [
          ...previous.inventory.filter(item => !consumedIds.has(item.id)),
          fusion.result,
        ],
      };
    });
    setSelectedFusionItemIds([]);
    showToast(`合成成功：${fusion.result.rarity} ${fusion.result.name}`);
  };

  const showBattleFx = (effect: Omit<BattleFx, "id">) => {
    battleFxIdRef.current += 1;
    setBattleFx({ ...effect, id: battleFxIdRef.current });
  };
  const startBattle = (monster: Monster) => {
    if (
      state.runningTimer?.pomodoro?.phase !== undefined &&
      state.runningTimer.pomodoro.phase !== "focus"
    ) {
      showToast("番茄鐘休息期間不能開始戰鬥，先回到專注階段吧");
      return;
    }
    const isSoulTrialMonster = monster.id.startsWith("soul-trial-");
    const cooldownUntil = isSoulTrialMonster
      ? state.soulTrialCooldownUntil
      : state.combatCooldownUntil;
    if (cooldownUntil > Date.now()) {
      showToast(
        `${isSoulTrialMonster ? "靈魂試煉" : "角色"}正在恢復中，還有 ${formatCooldown(cooldownUntil - Date.now())} 無法再次挑戰`
      );
      return;
    }
    if (defeatedMonsterIds.includes(monster.id)) {
      showToast(`${monster.name} 已被擊倒，金幣獎勵已領取`);
      return;
    }
    const groupMembers =
      monster.encounterType === "swarm"
        ? createMonsterGroupMembers(monster.id, monster.health, 3, {
            damage: monster.damage,
            defense: monster.defense,
            critRate: monster.critRate,
            critDamage: monster.critDamage,
            dodgeRate: monster.dodgeRate,
            physicalResistancePercent: monster.physicalResistancePercent,
            magicResistancePercent: monster.magicResistancePercent,
            lifestealPercent: monster.lifestealPercent,
            reflectDamage: monster.reflectDamage,
            explosionDamage: monster.explosionDamage,
          })
        : undefined;
    const combatant = getCombatantForBattle(
      isSoulTrialMonster,
      { level: player.level, abilities: effectiveAbilities },
      soulMemory,
      state.currentHealth
    );
    const azureDragonSetStatBonusPercent = resolveAzureDragonSetAbilityBonusPercent(
      !isSoulTrialMonster && azureDragonTwoPieceActive,
      !isSoulTrialMonster && azureDragonFourPieceActive,
      !isSoulTrialMonster && azureDragonFourPieceActive
        ? Array.from({ length: 4 }, () =>
            Array.from({ length: 3 }, () => Math.random())
          )
          : []
    );
    const cosmicHeartEquipped = battleEquippedItems.some(item =>
      getEquipmentSpecialAbility(item.name, item.rarity, item.specialAbilityId)?.id === "cosmic-heart-authority"
    );
    const cosmicHeartBonuses = getCosmicHeartBonuses(
      cosmicHeartEquipped ? battleEquippedItems.filter(item => item.rarity === "神話").length : 0
    );
    const cosmicHeartMythicCount = cosmicHeartBonuses.count;
    const cosmicHeartStatMultiplier = 1 + cosmicHeartBonuses.statBonusPercent / 100;
    const azureDragonHealthMultiplier =
      (1 + azureDragonSetStatBonusPercent.health / 100) * cosmicHeartStatMultiplier;
    const battleMaximumHealth = Math.floor(
      combatant.abilities.health * azureDragonHealthMultiplier
    );
    const battleStartingHealth = Math.min(
      battleMaximumHealth,
      Math.floor(combatant.currentHealth * azureDragonHealthMultiplier)
    );
    setBattle({
      monsterId: monster.id,
      monsterSnapshot: monster,
      soulCombatant: isSoulTrialMonster ? combatant : undefined,
      archerDodgeFailStacks: 0,
      groupMembers,
      targetMonsterMemberId: groupMembers?.[0]?.id,
      playerHealth: battleStartingHealth,
      monsterHealth: groupMembers
        ? groupMembers.reduce((total, member) => total + member.maxHealth, 0)
        : monster.health,
      turn: 1,
      finalBossAttacksSinceRest: 0,
      finalBossDamageVulnerabilityTurnsRemaining: 0,
      logs: [
        `你與${monster.name}遭遇了！選擇「進行回合」開始攻擊。`,
        ...(!isSoulTrialMonster && azureDragonTwoPieceActive
          ? [
              `【蒼龍天命】${azureDragonFourPieceActive ? "原初聖龍" : "龍脊加護"}：生命 +${azureDragonSetStatBonusPercent.health}%、力量 +${azureDragonSetStatBonusPercent.strength}%、防禦 +${azureDragonSetStatBonusPercent.defense}%、智力 +${azureDragonSetStatBonusPercent.intelligence}%，持續至戰鬥結束。`,
            ]
          : []),
      ],
      damageDealt: 0,
      damageTaken: 0,
      criticalHits: 0,
      dodges: 0,
      usedSkillIds: [],
      skillCooldowns: {},
      lethalProtectionUsed: false,
      nextAttackLifestealPercent: 0,
      nextAttackGuaranteedCrit: false,
      nextAttackDamageBonusPercent: 0,
      nextAttackCritRateBonusPercent: 0,
      nextAttackDefensePiercePercent: 0,
      nextSkillCritRateBonusPercent: 0,
      galeStacks: 0,
      divineShield: {
        charge: 0,
        remainingAbsorb: 0,
        turnsRemaining: 0,
        used: false,
      },
      weaponPassiveState: { ...INITIAL_WEAPON_PASSIVE_BATTLE_STATE },
      weaponTimedBuffs: [],
      leggingsPassiveState: {
        asuraCritStackTurns: [],
        nextGaleAttackBonusDamage: 0,
        stormNextAttackBonusDamage: 0,
        azureDragonNextAttackBonusDamage: 0,
      },
      mythicLeggingsState: structuredClone(initialMythicLeggingsState),
      mythicRelicState: structuredClone(initialMythicRelicState),
      cosmicHeartMythicCount,
      galeSetLastEvasionTurn: 0,
      timeReversalUsed: false,
      starCoreShield: 0,
      astralSageShield: 0,
      dawnWardenShield: 0,
      dawnWardenShieldTurnsRemaining: 0,
      azureDragonShield: 0,
      azureDragonShieldTurnsRemaining: 0,
      azureDragonShieldLastTriggeredTurn: 0,
      azureDragonSetAbilityBonusPercent: azureDragonSetStatBonusPercent,
      titanBastionState: {
        helmetShield: 0,
        helmetShieldTurnsRemaining: 0,
        guardianHitCount: 0,
        guardianCooldownTurnsRemaining: 0,
        guardianShield: 0,
        guardianShieldTurnsRemaining: 0,
        staffShield: 0,
        staffShieldTurnsRemaining: 0,
        staffFieldTurnsRemaining: 0,
        setInvincibilityTurnsRemaining: 0,
        setLethalProtectionUsed: false,
      },
      stormSwordSoulGuaranteedCritsRemaining: 0,
      stormSwordSoulChestStacks: 0,
      stormSwordSoulAmuletStacks: [],
      stormSwordSoulSetStacks: [],
      mythicHelmetShield: 0,
      mythicHelmetCalibrationStacks: 0,
      mythicHelmetCalibrationLastTurn: 0,
      mythicHelmetFrenzyStacks: 0,
      mythicHelmetAweTurnsRemaining: 0,
      genesisChestReviveUsed: false,
      genesisChestInvulnerabilityTurnsRemaining: 0,
      omniscientChestStacks: 0,
      eternalFortressRockStacks: 0,
      starCreationGlowTurnsRemaining: 0,
      shopElixirIds: [],
      shopElixirUsedIds: [],
      moonStalkerSetDodgeStacks: 0,
      moonStalkerSetDodgeTurnsRemaining: 0,
      astralEnergyStacks: 0,
      deepSeaStarCoreUsed: false,
      dawnArmorStacks: 0,
      shadowmoonAttackBonusPercent: 0,
      shadowmoonAttackBonusFlat: 0,
      shadowmoonAttackBonusTurns: 0,
      shadowmoonAfterimageTurns: 0,
      shadowmoonStealthUsed: false,
      shadowmoonStealthActive: false,
      shadowmoonStealthTurnsRemaining: 0,
      moonStalkerCounterStacks: 0,
      moonStalkerGuaranteedHitsRemaining: 0,
      moonStalkerStaffDamageTurns: 0,
      actionLockTurns: 0,
      shopShield: 0,
      shopShieldTurnsRemaining: 0,
      monsterStatuses: [],
      playerStatuses: [],
      monsterSkillCooldown: 0,
      activeBuff: null,
      activeBuffs: [],
      xpReward: 0,
      lootDrop: null,
      lootDrops: [],
      outcome: "fighting",
    });
    setBattleFx(null);
  };

  const runBattleTurn = (
    skillId?: string,
    action: "attack" | "escape" = "attack"
  ) => {
    if (!battle || !activeBattleMonster || battle.outcome !== "fighting")
      return;
    const escapeAttempt = action === "escape";
    if (escapeAttempt && isEscapeSuccessful(Math.random())) {
      if (!isSoulTrialBattle) {
        setState(previous => ({
          ...previous,
          currentHealth: Math.max(
            0,
            Math.min(battle.playerHealth, battleAbilities.health)
          ),
        }));
      }
      setBattle(null);
      showToast(`成功逃離${activeBattleMonster.name}，不會獲得這場戰鬥的獎勵。`);
      return;
    }
    const actionAlreadyLocked =
      escapeAttempt || (battle.actionLockTurns ?? 0) > 0;
    if (actionAlreadyLocked && skillId) {
      showToast("終焉狙殺的反噬尚未結束，這一回合不能使用技能");
      return;
    }
    const requestedSkill = skillId
      ? activeCombatSkills.find(skill => skill.id === skillId)
      : undefined;
    if (skillId && !requestedSkill) {
      showToast("目前職業或能力尚未解鎖這項技能");
      return;
    }
    if (
      requestedSkill &&
      (battle.skillCooldowns[requestedSkill.id] ?? 0) > 0
    ) {
      showToast(
        `「${requestedSkill.name}」還要 ${battle.skillCooldowns[requestedSkill.id]} 回合才能使用`
      );
      return;
    }
    const timeEaterSkippedTurn = Boolean(
      !escapeAttempt &&
        activeBattleMonster.id === "boss-time-eater" &&
        shouldTimeEaterSkipOpponentTurn()
    );
    const actionLocked = actionAlreadyLocked || timeEaterSkippedTurn;
    const selectedSkill = timeEaterSkippedTurn ? undefined : requestedSkill;
    const astralEnergyResolution = resolveAstralEnergyAction(
      battle.astralEnergyStacks ?? 0,
      Boolean(selectedSkill && !actionLocked),
      Boolean(
        selectedSkill?.effectType === "damage" &&
          selectedSkill.damageMultiplier > 0
      ),
      battleAstralSageTwoPieceActive,
      battleAstralSageFourPieceActive
    );
    const astralEnergyStacksForAction =
      astralEnergyResolution.energyStacksForAction;
    const astralMeteorTriggered = astralEnergyResolution.meteorTriggered;
    const helmetItem = battleEquippedItems.find(item => item.slot === "頭盔");
    const helmetAbility = helmetItem
      ? getEquipmentSpecialAbility(
          helmetItem.name,
          helmetItem.rarity,
          helmetItem.specialAbilityId
        )
      : undefined;
    const chestItem = battleEquippedItems.find(item => item.slot === "胸甲");
    const chestAbility = chestItem
      ? getEquipmentSpecialAbility(
          chestItem.name,
          chestItem.rarity,
          chestItem.specialAbilityId
        )
      : undefined;
    const omniscientChestStacksAtStart = chestAbility?.id === "omniscient-elemental-chest"
      ? Math.min(chestAbility.effects.omniscientChestMaxStacks ?? 3, battle.omniscientChestStacks ?? 0)
      : 0;
    const eternalFortressRockStacksForTurn = chestAbility?.id === "eternal-fortress-chest"
      ? Math.min(chestAbility.effects.eternalFortressMaxStacks ?? 10, (battle.eternalFortressRockStacks ?? 0) + 1)
      : 0;
    const genesisChestInvulnerableAtStart = chestAbility?.id === "genesis-immortal-chest" && (battle.genesisChestInvulnerabilityTurnsRemaining ?? 0) > 0;
    const weaponItem = battleEquippedItems.find(item => item.slot === "武器");
    const weaponAbility = weaponItem
      ? getEquipmentSpecialAbility(
          weaponItem.name,
          weaponItem.rarity,
          weaponItem.specialAbilityId
        )
      : undefined;
    const leggingsItem = battleEquippedItems.find(item => item.slot === "護腿");
    const leggingsAbility = leggingsItem
      ? getEquipmentSpecialAbility(
          leggingsItem.name,
          leggingsItem.rarity,
          leggingsItem.specialAbilityId
        )
      : undefined;
    const amuletItem = battleEquippedItems.find(item => item.slot === "護身符");
    const amuletAbility = amuletItem
      ? getEquipmentSpecialAbility(
          amuletItem.name,
          amuletItem.rarity,
          amuletItem.specialAbilityId
        )
      : undefined;
    const mythicCalibrationTriggered = Boolean(
      helmetAbility?.id === "law-calibration" &&
        battle.turn > 1 &&
        battle.turn % (helmetAbility.effects.lawCalibrationIntervalTurns ?? 3) === 0 &&
        battle.mythicHelmetCalibrationLastTurn !== battle.turn
    );
    const mythicCalibrationStacks = Math.min(
      helmetAbility?.effects.lawCalibrationMaxStacks ?? 3,
      (battle.mythicHelmetCalibrationStacks ?? 0) +
        (mythicCalibrationTriggered ? 1 : 0)
    );
    const myriadShieldAtStart =
      helmetAbility?.id === "myriad-cosmos"
        ? battle.turn === 1 && (battle.mythicHelmetShield ?? 0) <= 0
          ? Math.floor(
              battleAbilities.intelligence *
                ((helmetAbility.effects.myriadShieldIntelligencePercent ?? 60) /
                  100)
            )
          : battle.mythicHelmetShield ?? 0
        : 0;
    const omniscientVisionTriggered = Boolean(
      helmetAbility?.id === "omniscient-vision" &&
        selectedSkill &&
        !actionLocked &&
        rollPercentChance(
          helmetAbility.effects.omniscientSkillRefreshChancePercent ?? 20
        )
    );
    const mythicFrenzyStacks =
      helmetAbility?.id === "blood-god-frenzy"
        ? Math.min(
            helmetAbility.effects.bloodFrenzyMaxStacks ?? 5,
            Math.floor(
              ((battleAbilities.health - battle.playerHealth) * 100) /
                battleAbilities.health /
                (helmetAbility.effects.bloodFrenzyLifeLossStepPercent ?? 15)
            )
          )
        : 0;
    const azureDragonShieldTriggeredAtStart = Boolean(
      helmetAbility?.id === "azure-dragon-helmet" &&
        battle.playerHealth <
          battleAbilities.health *
            ((helmetAbility.effects
              .azureDragonShieldBelowHealthThresholdPercent ?? 40) /
              100) &&
        battle.azureDragonShieldLastTriggeredTurn !== battle.turn
    );
    const azureDragonShieldTurnsAtStart = azureDragonShieldTriggeredAtStart
      ? (helmetAbility?.effects.azureDragonShieldDurationTurns ?? 3)
      : Math.max(0, battle.azureDragonShieldTurnsRemaining ?? 0);
    const azureDragonShieldAtStart =
      (azureDragonShieldTurnsAtStart > 0
        ? (battle.azureDragonShield ?? 0)
        : 0) +
      (azureDragonShieldTriggeredAtStart
        ? Math.floor(
            battleAbilities.health *
              ((helmetAbility?.effects
                .azureDragonShieldBelow40HealthPercentMaxHealth ?? 10) /
                100)
          )
        : 0);
    const titanBastionState = battle.titanBastionState ?? {
      helmetShield: 0,
      helmetShieldTurnsRemaining: 0,
      guardianHitCount: 0,
      guardianCooldownTurnsRemaining: 0,
      guardianShield: 0,
      guardianShieldTurnsRemaining: 0,
      staffShield: 0,
      staffShieldTurnsRemaining: 0,
      staffFieldTurnsRemaining: 0,
      setInvincibilityTurnsRemaining: 0,
      setLethalProtectionUsed: false,
    };
    const titanBastionInvincibleAtStart =
      titanBastionState.setInvincibilityTurnsRemaining > 0;
    const titanBastionTotalDefense = battleAbilities.defense;
    const titanBastionStaffCast = Boolean(
      weaponAbility?.id === "titan-bastion-staff" &&
        selectedSkill &&
        !actionLocked
    );
    const stormSwordSoulChestStacksAtStart =
      chestAbility?.id === "storm-sword-soul-chest"
        ? Math.min(
            chestAbility.effects.stormChestMaxStacks ?? 5,
            battle.stormSwordSoulChestStacks ?? 0
          )
        : 0;
    const stormSwordSoulAmuletStacksAtStart =
      amuletAbility?.id === "storm-sword-soul-amulet"
        ? (battle.stormSwordSoulAmuletStacks ?? []).filter(turns => turns > 0)
        : [];
    const stormSwordSoulSetStacksAtStart = battleStormSwordSoulFourPieceActive
      ? (battle.stormSwordSoulSetStacks ?? []).filter(turns => turns > 0)
      : [];
    const stormPhoenixCritsAtStart =
      helmetAbility?.id === "storm-sword-soul-helmet"
        ? (battle.stormSwordSoulGuaranteedCritsRemaining ?? 0)
        : 0;
    const leggingsPassiveState = battle.leggingsPassiveState ?? {
      asuraCritStackTurns: [],
      nextGaleAttackBonusDamage: 0,
      stormNextAttackBonusDamage: 0,
      azureDragonNextAttackBonusDamage: 0,
    };
    const mythicLeggingsState = battle.mythicLeggingsState ?? structuredClone(initialMythicLeggingsState);
    const creationSkyStacks =
      leggingsAbility?.id === "creation-sky-leggings"
        ? mythicLeggingsState.creationSky.stacks
        : 0;
    const starChartStateThisTurn =
      leggingsAbility?.id === "omniscient-star-chart-leggings"
        ? advanceStarChartTurnStart(
            mythicLeggingsState.starChart,
            battle.playerHealth,
            battleAbilities.health
          )
        : mythicLeggingsState.starChart;
    const starChartBonuses =
      leggingsAbility?.id === "omniscient-star-chart-leggings"
        ? getStarChartBonuses(starChartStateThisTurn.stacks)
        : { critPercent: 0, damagePercent: 0 };
    const weaponPassiveState = battle.weaponPassiveState ?? {
      ...INITIAL_WEAPON_PASSIVE_BATTLE_STATE,
    };
    const activeWeaponBuffs = battle.weaponTimedBuffs ?? [];
    const activeWeaponBuffBonuses =
      getWeaponTimedBuffBonuses(activeWeaponBuffs);
    const mageStaff = battleIsMage
      ? battleEquippedItems.find(
          item => item.slot === "武器" && item.weaponType === "法杖"
        )
      : undefined;
    const staffStatusEffect: SkillStatusEffect | undefined = mageStaff?.element
      ? {
          element: mageStaff.element,
          kind:
            mageStaff.element === "自然"
              ? "中毒"
              : mageStaff.element === "冰霜"
                ? "冰凍"
                : mageStaff.element === "火焰"
                  ? "燃燒"
                  : "感電",
          chance: mageStaff.element === "冰霜" ? 0.45 : 0.65,
          durationTurns: mageStaff.element === "冰霜" ? 1 : 3,
          damagePerTurn:
            mageStaff.element === "冰霜"
              ? 0
              : mageStaff.element === "雷電"
                ? 8
                : 5,
        }
      : undefined;
    const arcaneEchoTriggered = canTriggerArcaneEcho(
      weaponAbility?.id,
      Boolean(selectedSkill),
      selectedSkill?.effectType,
      weaponPassiveState.arcaneEchoReady
    );
    const arcaneEchoThreshold =
      weaponAbility?.id === "astral-sage-staff"
        ? (weaponAbility.effects.astralSageStaffCastsPerEcho ?? 2)
        : (weaponAbility?.effects.starlightStaffCastsPerEcho ?? 3);
    const moonstringArrowReady = Boolean(
      weaponAbility?.id === "moonstring-bow" &&
        (weaponPassiveState.moonstringArrowReady ||
          battle.turn %
            (weaponAbility.effects.moonstringChargeIntervalTurns ?? 3) ===
            0)
    );
    const astralSkillResolution =
      leggingsAbility?.id === "astral-leggings" && selectedSkill
        ? resolveAstralLeggingsSkillEffect(
            leggingsAbility,
            battleAbilities.health,
            true
          )
        : {
            triggered: false,
            healing: 0,
            nextSkillCritRateBonusPercent: 0,
          };
    const nextSkillCritRateBonusAfterAction = astralSkillResolution.triggered
      ? astralSkillResolution.nextSkillCritRateBonusPercent
      : selectedSkill?.effectType === "damage"
        ? 0
        : (battle.nextSkillCritRateBonusPercent ?? 0);
    const truthDoubleCastTriggered = Boolean(
      selectedSkill &&
        selectedSkill.effectType !== "buff" &&
        selectedSkill.damageMultiplier > 0 &&
        (chestAbility?.effects.doubleCastSkillChancePercent ?? 0) > 0 &&
        rollTruthDoubleCast(chestAbility)
    );
    const astralSageVisionTriggered = Boolean(
      helmetAbility?.id === "astral-sage-vision" &&
        selectedSkill &&
        !actionLocked &&
        rollPercentChance(
          helmetAbility.effects.astralSageSkillProcChancePercent ?? 30
        )
    );
    const usedSkillIds = battle.usedSkillIds;
    const relicStateAtStart = battle.mythicRelicState ?? structuredClone(initialMythicRelicState);
    const chronoTriggered = Boolean(
      amuletAbility?.id === "chrono-resonance" && selectedSkill && relicStateAtStart.chrono.ready
    );
    const chronoResolution = resolveChronoCast(
      relicStateAtStart.chrono,
      Boolean(amuletAbility?.id === "chrono-resonance" && selectedSkill && !actionLocked),
      amuletAbility?.effects.chronoCastsRequired ?? 2
    );
    const nextSkillCooldowns = Object.fromEntries(
      Object.entries(battle.skillCooldowns).map(([id, turns]) => [
        id,
        Math.max(0, turns - 1),
      ])
    );
    const skillCooldownProcTriggered = Boolean(
      selectedSkill &&
        selectedSkill.cooldownTurns > 0 &&
        helmetAbility?.id === "skill-cooldown" &&
        rollPercentChance(
          helmetAbility.effects.cooldownReductionOnSkillChancePercent ?? 60
        )
    );
    if (selectedSkill && selectedSkill.cooldownTurns > 0) {
      const passiveCooldownReduction = skillCooldownProcTriggered
        ? (helmetAbility?.effects.cooldownReductionOnSkill ?? 1)
        : 0;
      const cooldownReduction =
        (selectedSkill.damageType === "魔法"
          ? Math.floor((battleCombatStats.castSpeedPercent ?? 0) / 10)
          : 0) +
        passiveCooldownReduction +
        (astralSageVisionTriggered
          ? (helmetAbility?.effects.astralSageCooldownReductionTurns ?? 1)
          : 0);
      nextSkillCooldowns[selectedSkill.id] = arcaneEchoTriggered || omniscientVisionTriggered
        ? 0
        : Math.max(
            passiveCooldownReduction > 0 || astralSageVisionTriggered ? 0 : 1,
            selectedSkill.cooldownTurns - cooldownReduction
          );
    }
    if (chronoTriggered) {
      Object.assign(
        nextSkillCooldowns,
        reduceSkillCooldownsByTurns(
          nextSkillCooldowns,
          amuletAbility?.effects.chronoCooldownReductionTurns ?? 1
        )
      );
    }
    const activeBuffLayers = getBattleBuffLayers(battle);
    const newActiveBuff =
      selectedSkill &&
      (selectedSkill.effectType === "buff" ||
        selectedSkill.damageBonusPercent > 0 ||
        selectedSkill.damageReductionPercent !== 0 ||
        (selectedSkill.healPercentMaxHealth ?? 0) > 0 ||
        (selectedSkill.dodgeRateBonusPercent ?? 0) > 0)
        ? {
            skillId: selectedSkill.id,
            turnsRemaining: selectedSkill.durationTurns,
            damageBonusPercent: selectedSkill.damageBonusPercent,
            damageReductionPercent: selectedSkill.damageReductionPercent,
            healPercentMaxHealth: selectedSkill.healPercentMaxHealth ?? 0,
            dodgeRateBonusPercent: selectedSkill.dodgeRateBonusPercent ?? 0,
          }
        : null;
    const addedActiveBuffLayers = newActiveBuff
      ? Array.from({ length: arcaneEchoTriggered ? 2 : 1 }, () => newActiveBuff)
      : [];
    const activeBuff = combineBattleBuffs([
      ...activeBuffLayers,
      ...addedActiveBuffLayers,
    ]);
    const nextActiveBuffLayers = tickBattleBuffLayers([
      ...activeBuffLayers,
      ...addedActiveBuffLayers,
    ]);
    const nextActiveBuff = combineBattleBuffs(nextActiveBuffLayers);
    const monster = activeBattleMonster;
    const isFinalBoss = monster.id === FINAL_BOSS_ID;
    const finalBossRestingThisTurn =
      isFinalBoss && isFinalBossResting(battle.finalBossAttacksSinceRest ?? 0);
    const finalBossDamageVulnerabilityActive =
      isFinalBoss && (battle.finalBossDamageVulnerabilityTurnsRemaining ?? 0) > 0;
    const targetGroupMember =
      battle.groupMembers?.find(
        member =>
          member.id === battle.targetMonsterMemberId && member.health > 0
      ) ?? battle.groupMembers?.find(member => member.health > 0);
    const targetMonsterStatuses = getMonsterStatusesForTarget(
      battle.monsterStatuses ?? [],
      targetGroupMember?.id
    );
    const targetMonsterHealth =
      targetGroupMember?.health ?? battle.monsterHealth;
    const targetMonsterMaxHealth =
      targetGroupMember?.maxHealth ?? monster.health;
    const targetMonsterDefense = targetGroupMember?.defense ?? monster.defense;
    const targetMonsterDodgeRate =
      targetGroupMember?.dodgeRate ?? monster.dodgeRate;
    const targetPhysicalResistance =
      targetGroupMember?.physicalResistancePercent ??
      monster.physicalResistancePercent ??
      0;
    const targetMagicResistance = Math.max(
      0,
      (targetGroupMember?.magicResistancePercent ??
        monster.magicResistancePercent ??
        0) -
        targetMonsterStatuses.reduce(
          (total, status) =>
            total + (status.magicResistanceReductionPercent ?? 0),
          0
        )
    );
    const dawnArmorStacksAtStart = Math.min(
      chestAbility?.effects.dawnArmorMaxStacks ?? 0,
      battle.dawnArmorStacks ?? 0
    );
    const monsterDisarmed = (battle.monsterStatuses ?? []).some(
      status => status.kind === "繳械"
    );
    const monsterStunned = (battle.monsterStatuses ?? []).some(
      status => status.kind === "暈眩" || status.kind === "麻痺"
    );
    const playerStatusTick = tickBattleStatuses(
      leggingsAbility?.id === "titan-bastion-leggings" ||
        titanBastionInvincibleAtStart
        ? []
        : (battle.playerStatuses ?? [])
    );
    const creationCoreShieldAtStart =
      amuletAbility?.id === "creation-core-source" && relicStateAtStart.creationCoreShield.turnsRemaining > 0
        ? relicStateAtStart.creationCoreShield.amount
        : 0;
    const titanHelmetShieldAtStart =
      titanBastionState.helmetShieldTurnsRemaining > 0
        ? titanBastionState.helmetShield
        : 0;
    const titanGuardianShieldAtStart =
      titanBastionState.guardianShieldTurnsRemaining > 0
        ? titanBastionState.guardianShield
        : 0;
    const titanStaffShieldAtStart =
      titanBastionState.staffShieldTurnsRemaining > 0
        ? titanBastionState.staffShield
        : 0;
    const titanStaffShieldGain = titanBastionStaffCast
      ? Math.floor(
          titanBastionTotalDefense *
            ((weaponAbility?.effects.titanStaffShieldDefensePercent ?? 15) /
              100)
        )
      : 0;
    const statusDamageBeforeTitanReduction = Math.min(
      playerStatusTick.damage,
      battle.playerHealth
    );
    const statusDamageTaken = battleTitanBastionTwoPieceActive
      ? Math.floor(statusDamageBeforeTitanReduction * 0.8)
      : statusDamageBeforeTitanReduction;
    const azureDragonStatusShieldResolution = resolveStarCoreShieldDamage(
      azureDragonShieldAtStart,
      statusDamageTaken
    );
    const titanHelmetStatusShieldResolution = resolveStarCoreShieldDamage(
      titanHelmetShieldAtStart,
      azureDragonStatusShieldResolution.damageRemaining
    );
    const titanGuardianStatusShieldResolution = resolveStarCoreShieldDamage(
      titanGuardianShieldAtStart,
      titanHelmetStatusShieldResolution.damageRemaining
    );
    const titanStaffStatusShieldResolution = resolveStarCoreShieldDamage(
      titanStaffShieldAtStart,
      titanGuardianStatusShieldResolution.damageRemaining
    );
    const starCoreStatusShieldResolution = resolveStarCoreShieldDamage(
      battle.starCoreShield ?? 0,
      titanStaffStatusShieldResolution.damageRemaining
    );
    const astralStatusShieldResolution = resolveStarCoreShieldDamage(
      battle.astralSageShield ?? 0,
      starCoreStatusShieldResolution.damageRemaining
    );
    const creationCoreStatusShieldResolution = resolveStarCoreShieldDamage(
      creationCoreShieldAtStart, astralStatusShieldResolution.damageRemaining
    );
    const statusDamageAfterStarCoreShield =
      creationCoreStatusShieldResolution.damageRemaining;
    const titanHelmetShieldAfterStatus =
      titanHelmetStatusShieldResolution.shieldRemaining;
    const titanGuardianShieldAfterStatus =
      titanGuardianStatusShieldResolution.shieldRemaining;
    const titanStaffShieldAfterStatus =
      titanStaffStatusShieldResolution.shieldRemaining;
    const azureDragonShieldAfterStatus =
      azureDragonStatusShieldResolution.shieldRemaining;
    const astralSageShieldAfterStatus =
      astralStatusShieldResolution.shieldRemaining;
    const starCoreShieldGain = getStarCoreShieldGain(
      amuletAbility,
      battleAbilities.intelligence,
      Boolean(selectedSkill)
    );
    const starCoreShieldAfterSkillCast =
      starCoreStatusShieldResolution.shieldRemaining + starCoreShieldGain;
    const initialDivineShieldState = battle.divineShield ?? {
      charge: 0,
      remainingAbsorb: 0,
      turnsRemaining: 0,
      used: false,
    };
    const statusShieldResolution = resolveDivineShieldDamage(
      chestAbility,
      initialDivineShieldState,
      battle.playerHealth,
      battleAbilities.health,
      statusDamageAfterStarCoreShield
    );
    const healthAfterPlayerStatus = statusShieldResolution.health;
    const statusDamageActuallyTaken = statusShieldResolution.damageTaken;
    const shadowmoonStealthTriggered = Boolean(
      leggingsAbility?.id === "moon-stalker-leggings" &&
        healthAfterPlayerStatus <
          battleAbilities.health *
            ((leggingsAbility.effects
              .moonStalkerLeggingsHealthThresholdPercent ?? 40) /
              100) &&
        !battle.shadowmoonStealthUsed
    );
    const shadowmoonStealthActive = Boolean(
      (battle.shadowmoonStealthTurnsRemaining ?? 0) > 0 || shadowmoonStealthTriggered
    );
    const activeHelmetEffects = getActiveEquipmentSpecialEffects(
      helmetAbility,
      healthAfterPlayerStatus,
      battleAbilities.health,
      battle.turn
    );
    const activeChestEffects = getActiveEquipmentSpecialEffects(
      chestAbility,
      healthAfterPlayerStatus,
      battleAbilities.health,
      battle.turn,
      battle.galeStacks ?? 0
    );
    const activeLeggingsEffects = getActiveEquipmentSpecialEffects(
      leggingsAbility,
      healthAfterPlayerStatus,
      battleAbilities.health,
      battle.turn,
      0,
      leggingsPassiveState.asuraCritStackTurns.length
    );
    const failedRequirement = findFailedAbilityRequirement(
      battleAbilities,
      monster.requirements
    );
    const damageType = selectedSkill?.damageType ?? (battleIsMage ? "魔法" : "物理");
    const isDamageAction = Boolean(
      !actionLocked &&
      selectedSkill?.effectType !== "buff" &&
      (!selectedSkill || selectedSkill.damageMultiplier > 0)
    );
    const dawnWardenSanctuaryTriggered = Boolean(
      weaponAbility?.id === "dawn-warden-staff" && selectedSkill && !actionLocked
    );
    const moonstringArrowShot = Boolean(
      moonstringArrowReady && battleIsArcher && isDamageAction
    );
    const targetArmorReductionPercent = Math.min(
      80,
      targetMonsterStatuses.reduce(
        (total, status) => total + (status.armorReductionPercent ?? 0),
        0
      )
    );
    const targetDefenseBonusPercent = targetMonsterStatuses.reduce(
      (total, status) => total + (status.defenseBonusPercent ?? 0),
      0
    );
    const targetIsMoonMarked = targetMonsterStatuses.some(
      status => status.kind === "月蝕印記"
    );
    const targetDefenseAfterDebuff = Math.max(
      0,
      targetMonsterDefense *
        (1 + targetDefenseBonusPercent / 100) *
        (1 - targetArmorReductionPercent / 100) *
        (1 -
          (targetIsMoonMarked
            ? (amuletAbility?.effects.moonStalkerMarkDefensePiercePercent ?? 20)
            : 0) /
            100) *
        (1 -
          (helmetAbility?.effects.dawnGuardianDefensePiercePercent ?? 0) / 100)
    );
    const targetIsDawnMarked = targetMonsterStatuses.some(
      status => status.kind === "太陽印記"
    );
    const targetIsFrozen = targetMonsterStatuses.some(
      status => status.kind === "冰凍"
    );
    const targetIsPetrified = targetMonsterStatuses.some(
      status => status.kind === "石化"
    );
    const targetIncomingDamageTakenBonusPercent = (
      battle.monsterStatuses ?? []
    ).reduce(
      (total, status) => total + (status.incomingDamageTakenBonusPercent ?? 0),
      0
    );
    const targetCritDamageTakenBonusPercent = (
      battle.monsterStatuses ?? []
    ).reduce(
      (total, status) => total + (status.critDamageTakenBonusPercent ?? 0),
      0
    );
    const hunterFangHighHealthTarget = Boolean(
      amuletAbility?.id === "hunter-king-fang" &&
        targetMonsterHealth >
          targetMonsterMaxHealth *
            ((amuletAbility.effects.hunterFangHighHealthThresholdPercent ??
              70) /
              100)
    );
    const hunterFangCritRateBonus = hunterFangHighHealthTarget
      ? (amuletAbility?.effects.hunterFangCritRateBonusPercent ?? 15)
      : 0;
    const medusaEyeDamageBonusPercent =
      amuletAbility?.id === "medusa-eye" && targetIsPetrified
        ? (amuletAbility.effects.medusaEyeDamageBonusVsPetrifiedPercent ?? 25)
        : 0;
    const forestwindDamageBonusPercent =
      weaponAbility?.id === "forestwind-bow"
        ? Math.min(
            weaponAbility.effects.forestwindMaxDamageBonusPercent ?? 30,
            battle.turn *
              (weaponAbility.effects.forestwindDamageBonusPerTurnPercent ?? 5)
          )
        : 0;
    const hunterCritBonusPercent =
      weaponAbility?.id === "hunter-dagger"
        ? weaponPassiveState.hunterCritStacks *
          (weaponAbility.effects.hunterCritRateBonusPerCriticalPercent ?? 15)
        : 0;
    const hunterCritDamageBonusPercent =
      weaponAbility?.id === "hunter-dagger"
        ? weaponPassiveState.hunterCritStacks *
          (weaponAbility.effects.hunterCritDamageBonusPerCriticalPercent ?? 15)
        : 0;
    const kingSwordCritDamageBonusPercent =
      weaponAbility?.id === "kings-sword" &&
      targetMonsterHealth <
        targetMonsterMaxHealth *
          ((weaponAbility.effects.kingsSwordTargetHealthBelowPercent ?? 50) /
            100)
        ? (weaponAbility.effects.kingsSwordCritDamageBonusPercent ?? 25)
        : 0;
    const pendingSkillCritRateBonusPercent =
      selectedSkill?.effectType === "damage"
        ? (battle.nextSkillCritRateBonusPercent ?? 0)
        : 0;
    const pendingAttackCritRateBonusPercent =
      battle.nextAttackCritRateBonusPercent ?? 0;
    const effectiveCritRate = Math.min(
      100,
      battleCombatStats.critRate +
        activeWeaponBuffBonuses.critRateBonusPercent +
        hunterCritBonusPercent +
        hunterFangCritRateBonus +
        (targetIsMoonMarked
          ? (amuletAbility?.effects.moonStalkerMarkCritRateBonusPercent ?? 10)
          : 0) +
        (weaponAbility?.id === "moon-stalker-bow" &&
        (battle.moonStalkerGuaranteedHitsRemaining ?? 0) > 0
          ? (weaponAbility.effects.moonStalkerBowCritRateBonusPercent ?? 5)
          : 0) +
        (leggingsAbility?.id === "azure-dragon-leggings" &&
        leggingsPassiveState.azureDragonNextAttackBonusDamage > 0
          ? (leggingsAbility.effects
              .azureDragonLeggingsCritRateBonusOnDodgePercent ?? 10)
          : 0) +
        pendingAttackCritRateBonusPercent +
        pendingSkillCritRateBonusPercent
        + starChartBonuses.critPercent
    );
    const effectiveCritDamage =
      battleCombatStats.critDamage +
      hunterCritDamageBonusPercent +
      kingSwordCritDamageBonusPercent +
      targetCritDamageTakenBonusPercent +
      stormSwordSoulSetStacksAtStart.length * 4 +
      (helmetAbility?.id === "moon-stalker-vision"
        ? (helmetAbility.effects.moonStalkerCriticalDamageBonusPercent ?? 20)
        : 0) +
      (amuletAbility?.id === "abyssal-eye-terror"
        ? Math.min(
            amuletAbility.effects.abyssalEyeCritDamageMaxBonusPercent ?? 60,
            new Set([
              ...(battle.playerStatuses ?? []).map(status => status.kind),
              ...(battle.monsterStatuses ?? []).map(status => status.kind),
            ]).size *
              (amuletAbility.effects.abyssalEyeCritDamagePerStatusPercent ?? 12)
          )
        : 0);
    const extraDefensePiercePercent = Math.min(
      100,
      (battle.nextAttackDefensePiercePercent ?? 0) +
        (hunterFangHighHealthTarget
          ? (amuletAbility?.effects.hunterFangDefensePiercePercent ?? 20)
          : 0) +
        (moonstringArrowShot
          ? (weaponAbility?.effects.moonstringDefensePiercePercent ?? 25)
          : 0)
    );
    const physicalDamageReductionPercent =
      damageType === "物理"
        ? Math.min(
            80,
            (battle.playerStatuses ?? []).reduce(
              (total, status) => total + (status.damageReductionPercent ?? 0),
              0
            )
          )
        : 0;
    const monsterUsesSkill = Boolean(
      !monsterStunned &&
      monster.elementalAttack &&
      (battle.monsterSkillCooldown ?? 0) <= 0
    );
    const incomingMonsterDamageType = monsterUsesSkill
      ? monster.elementalAttack?.damageType ?? "魔法"
      : "物理";
    const monsterAttackMultiplier = monsterUsesSkill
      ? (monster.elementalAttack?.skillDamagePercent ?? 100) / 100
      : 1;
    const nextMonsterSkillCooldown = monsterUsesSkill
      ? (monster.elementalAttack?.cooldownTurns ?? 0)
      : Math.max(0, (battle.monsterSkillCooldown ?? 0) - 1);
    const monsterDodges = actionLocked
      ? false
      : selectedSkill?.effectType === "buff"
        ? false
        : weaponAbility?.id === "dawn-warden-bow" ||
            (weaponAbility?.id === "moon-stalker-bow" &&
              (battle.moonStalkerGuaranteedHitsRemaining ?? 0) > 0)
          ? false
          : Math.random() < capEffectiveDodgeRate(targetMonsterDodgeRate) / 100;
    const dawnWardenSwordTriggered = Boolean(
      weaponAbility?.id === "dawn-warden-sword" &&
        !selectedSkill &&
        isDamageAction &&
        !monsterDodges &&
        rollPercentChance(
          weaponAbility.effects.dawnWardenSwordProcChancePercent ?? 20
        )
    );
    const dawnWardenDaggerTriggered = Boolean(
      weaponAbility?.id === "dawn-warden-dagger" &&
        isDamageAction &&
        !monsterDodges &&
        rollPercentChance(
          weaponAbility.effects.dawnWardenDaggerProcChancePercent ?? 25
        )
    );
    const dawnProcTriggered = Boolean(
      weaponAbility?.id === "dawn-sword" &&
        isDamageAction &&
        !monsterDodges &&
        rollPercentChance(weaponAbility.effects.dawnProcChancePercent ?? 20)
    );
    const astralSageSwordBurstTriggered = Boolean(
      weaponAbility?.id === "astral-sage-sword" &&
        isDamageAction &&
        !monsterDodges &&
        rollPercentChance(
          weaponAbility.effects.astralSageSwordBurstChancePercent ?? 25
        )
    );
    const attackCanCrit =
      !actionLocked && !monsterDodges && selectedSkill?.effectType !== "buff";
    const guaranteedCounterCritical =
      (Boolean(battle.nextAttackGuaranteedCrit) ||
        stormPhoenixCritsAtStart > 0) &&
      attackCanCrit;
    const criticalHit =
      attackCanCrit &&
      (guaranteedCounterCritical ||
        ((!battleIsMage ||
          (targetIsMoonMarked && amuletAbility?.id === "moon-stalker-amulet") ||
          pendingSkillCritRateBonusPercent > 0) &&
          Math.random() < effectiveCritRate / 100));
    const rawPlayerDamage =
      (amuletAbility?.id === "azure-dragon-amulet"
        ? calculateAzureDragonAmuletBaseDamage(
            battleAbilities.strength,
            battleAbilities.intelligence,
            amuletAbility.effects.azureDragonAmuletDamageStatMultiplier ?? 1.5
          )
        : getAttackDamage(battleAbilities, battleJobClass)) +
      ((battle.shadowmoonAttackBonusTurns ?? 0) > 0
        ? (battle.shadowmoonAttackBonusFlat ?? 0)
        : 0);
    const basePlayerDamage = battleIsArcher
      ? applyArcherAttackBonus(rawPlayerDamage, battleArcherDodgeFailStacks)
      : rawPlayerDamage;
    const nightSetTargetAccuracyReduction = Math.min(
      80,
      (battle.monsterStatuses ?? []).reduce(
        (total, status) => total + (status.accuracyReductionPercent ?? 0),
        0
      )
    );
    const nightSetCurrentDodgeRate =
      capEffectiveDodgeRate(
        battleCombatStats.dodgeRate +
          (activeBuff?.dodgeRateBonusPercent ?? 0) +
          activeChestEffects.dodgeRateBonusPercent +
          activeLeggingsEffects.dodgeRateBonusPercent +
          creationSkyStacks * (leggingsAbility?.effects.creationSkyDodgeBonusPerStackPercent ?? 4) +
          getVoidRiftDodgeBonus(mythicLeggingsState.voidRift) +
          activeWeaponBuffBonuses.dodgeRateBonusPercent +
          nightSetTargetAccuracyReduction +
          weaponPassiveState.nextEnemyAttackDodgeBonusPercent +
          weaponPassiveState.enemyAccuracyReductionNextPercent
      ) *
      (1 - (monster.dodgeIgnorePercent ?? 0) / 100);
    const nightSetBonusRawDamage =
      battleActiveLegendarySetBonuses.night && battle.turn % 3 === 0 && isDamageAction
        ? Math.round(basePlayerDamage * (nightSetCurrentDodgeRate / 100))
        : 0;
    const windComboTargetId = battle.targetMonsterMemberId ?? monster.id;
    const windComboWillTrigger = Boolean(
      leggingsAbility?.id === "slaying-wind-combo-leggings" &&
        mythicLeggingsState.windCombo.targetId === windComboTargetId &&
        mythicLeggingsState.windCombo.successfulHits >= 2 &&
        isDamageAction &&
        !monsterDodges
    );
    const damageBeforeDefense = criticalHit
      ? Math.round((basePlayerDamage * effectiveCritDamage) / 100)
      : basePlayerDamage;
    const counterDamageBonusPercent = battle.nextAttackDamageBonusPercent ?? 0;
    const omniscientChestSkillDamageBonusPercent = selectedSkill && selectedSkill.effectType !== "buff"
      ? Math.min(chestAbility?.effects.omniscientChestMaxStacks ?? 3, omniscientChestStacksAtStart + 1) * (chestAbility?.effects.omniscientChestSkillDamageBonusPerStackPercent ?? 8)
      : 0;
    const equipmentAttackBonusPercent =
      activeHelmetEffects.attackDamageBonusPercent +
      activeChestEffects.attackDamageBonusPercent +
      omniscientChestSkillDamageBonusPercent +
      (selectedSkill?.effectType === "damage" && battleAstralSageTwoPieceActive
        ? astralEnergyStacksForAction * 2
        : 0) +
      counterDamageBonusPercent +
      activeWeaponBuffBonuses.attackDamageBonusPercent +
      (helmetAbility?.id === "moon-stalker-vision" &&
      (battle.shadowmoonAttackBonusTurns ?? 0) > 0
        ? (battle.shadowmoonAttackBonusPercent ?? 10)
        : 0) +
      (weaponAbility?.id === "moon-stalker-staff" &&
      (battle.moonStalkerStaffDamageTurns ?? 0) > 0
        ? (weaponAbility.effects.moonStalkerStaffBonusDamagePercent ?? 30)
        : 0) +
      (shadowmoonStealthActive
        ? (leggingsAbility?.effects.moonStalkerStealthDamageBonusPercent ?? 30)
        : 0) +
      (helmetAbility?.id === "azure-dragon-helmet" &&
      healthAfterPlayerStatus > battleAbilities.health * 0.6
        ? (helmetAbility.effects.azureDragonAttackBonusAbove60HealthPercent ??
          10)
        : 0) +
      stormSwordSoulAmuletStacksAtStart.length *
        (amuletAbility?.effects.stormAmuletAttackBonusPercent ?? 10) +
      stormSwordSoulSetStacksAtStart.length * 5 +
      targetIncomingDamageTakenBonusPercent +
      (amuletAbility?.id === "titan-bastion-amulet" &&
      targetMonsterHealth / targetMonsterMaxHealth >
        healthAfterPlayerStatus / battleAbilities.health
        ? (amuletAbility.effects.titanAmuletDamageBonusHigherHealthPercent ??
          18)
        : 0) +
      (battleEquipmentBonuses.combat.damageBonusPercent ?? 0) +
      starChartBonuses.damagePercent +
      creationSkyStacks * (leggingsAbility?.effects.creationSkyDamageBonusPerStackPercent ?? 12) +
      (leggingsAbility?.id === "sun-ember-leggings" ? (leggingsAbility.effects.sunEmberDamageBonusPercent ?? 8) : 0) +
      (windComboWillTrigger ? (leggingsAbility?.effects.slayingWindComboBonusDamagePercent ?? 22) : 0) +
      forestwindDamageBonusPercent +
      medusaEyeDamageBonusPercent +
      (targetIsDawnMarked
        ? (amuletAbility?.effects.dawnMarkDamageBonusPercent ?? 12)
        : 0) +
      (damageType === "魔法" && starCoreShieldAfterSkillCast > 0
        ? (amuletAbility?.effects.starCoreMagicDamageBonusPercent ?? 15)
        : 0) +
      (damageType === "魔法" && battleAstralSageTwoPieceActive
        ? astralEnergyStacksForAction * 3
        : 0) +
      (weaponAbility?.id === "astral-sage-staff" && arcaneEchoTriggered
        ? 30
        : 0) +
      (arcaneEchoTriggered && weaponAbility?.id === "starlight-staff"
        ? (weaponAbility?.effects.starlightStaffEchoDamageBonusPercent ?? 30)
        : 0) +
      mythicCalibrationStacks *
        (helmetAbility?.effects.lawCalibrationStatBonusPercent ?? 10) +
      (omniscientVisionTriggered
        ? (helmetAbility?.effects.omniscientSkillDamageBonusPercent ?? 15)
        : 0);
    const physicalDamageBonusPercent =
      damageType === "物理"
        ? activeChestEffects.physicalDamageBonusPercent +
          activeLeggingsEffects.physicalDamageBonusPercent +
          mythicFrenzyStacks *
            (helmetAbility?.effects.bloodFrenzyDamagePerStepPercent ?? 5)
        : 0;
    const frozenTargetDamageBonusPercent =
      damageType === "魔法" &&
      targetIsFrozen &&
      weaponAbility?.id === "sapphire-staff"
        ? (weaponAbility.effects.sapphireStaffDamageBonusVsFrozenPercent ?? 20)
        : 0;
    const shopElixirDamageBonusPercent =
      (damageType === "物理" && (battle.shopElixirIds ?? []).includes("strength-elixir")) ||
      (damageType === "魔法" && (battle.shopElixirIds ?? []).includes("spell-elixir"))
        ? 10
        : 0;
    const titanBowTriggered = Boolean(
      weaponAbility?.id === "titan-bastion-bow" &&
        isDamageAction &&
        !monsterDodges &&
        rollPercentChance(weaponAbility.effects.titanBowProcChancePercent ?? 30)
    );
    const buffedPlayerDamage = Math.round(
      (damageBeforeDefense +
        (damageType === "魔法" && weaponAbility?.id === "astral-sage-sword"
          ? battleAbilities.strength *
            ((weaponAbility.effects.astralSageSwordStrengthToMagicPercent ??
              30) /
              100)
          : 0) +
        (titanBowTriggered
          ? titanBastionTotalDefense *
            ((weaponAbility?.effects.titanBowDamageBonusDefensePercent ?? 80) /
              100)
          : 0)) *
        getCappedDamageBonusMultiplier([
          equipmentAttackBonusPercent,
          physicalDamageBonusPercent,
          frozenTargetDamageBonusPercent,
          shopElixirDamageBonusPercent,
          activeBuff?.damageBonusPercent ?? 0,
        ]) *
        (1 - physicalDamageReductionPercent / 100) *
        (amuletAbility?.id === "ragnarok-destruction-chain"
          ? getRagnarokDamageMultiplier(
              relicStateAtStart.ragnarok.stacks,
              amuletAbility.effects.ragnarokFinalDamageBonusPerTriggerPercent ?? 5
            )
          : 1)
    );
    const dawnBowGroupSplitActive = shouldDawnWardenBowDistributeDamage(
      weaponAbility?.id === "dawn-warden-bow",
      battle.groupMembers
        ? getLivingMonsterGroupMembers(battle.groupMembers).length
        : 1
    );
    const instantExecute = Boolean(
      !dawnBowGroupSplitActive &&
        selectedSkill?.executeBelowHealthPercent &&
        targetMonsterHealth <
          targetMonsterMaxHealth *
            (selectedSkill.executeBelowHealthPercent / 100)
    );
    const skillHitCount =
      selectedSkill?.hitCountMin && selectedSkill.hitCountMax
        ? selectedSkill.hitCountMin +
          Math.floor(
            Math.random() *
              (selectedSkill.hitCountMax - selectedSkill.hitCountMin + 1)
          )
        : 1;
    const skillCastCount =
      truthDoubleCastTriggered ||
      (weaponAbility?.id === "astral-sage-staff" && arcaneEchoTriggered)
        ? 2
        : 1;
    const skillWithWeaponPierce = selectedSkill
      ? {
          ...selectedSkill,
          defensePiercePercent: Math.min(
            100,
            selectedSkill.defensePiercePercent + extraDefensePiercePercent
          ),
        }
      : undefined;
    const dawnBowLivingTargets = battle.groupMembers
      ? getLivingMonsterGroupMembers(battle.groupMembers)
      : [];
    const dawnBowHitOrder = targetGroupMember
      ? [
          targetGroupMember,
          ...dawnBowLivingTargets.filter(
            member => member.id !== targetGroupMember.id
          ),
        ]
      : dawnBowLivingTargets;
    const dawnBowTargetCount = Math.max(
      1,
      battle.groupMembers ? dawnBowLivingTargets.length : 1
    );
    const dawnBowDamageAgainst = (member?: MonsterGroupMember) => {
      const targetIndex = member
        ? Math.max(
            0,
            dawnBowHitOrder.findIndex(candidate => candidate.id === member.id)
          )
        : 0;
      const targetDefense = member
        ? (member.defense ?? targetMonsterDefense) *
          (1 - targetArmorReductionPercent / 100) *
          (1 -
            (helmetAbility?.effects.dawnGuardianDefensePiercePercent ?? 0) /
              100)
        : targetDefenseAfterDebuff;
      const dividedAttack = getDawnWardenBowSharedDamage(
        buffedPlayerDamage,
        dawnBowTargetCount,
        targetIndex,
        weaponAbility?.effects.dawnWardenBowDamageBonusPerTargetPercent ?? 10,
        weaponAbility?.effects.dawnWardenBowMaxDamageBonusPercent ?? 30
      );
      const rawDamage = selectedSkill
        ? calculateSpecialSkillDamage(
            dividedAttack,
            targetDefense,
            skillWithWeaponPierce ?? selectedSkill
          ) *
          skillHitCount *
          skillCastCount
        : Math.max(
            1,
            dividedAttack -
              getDefenseReduction(
                targetDefense * (1 - extraDefensePiercePercent / 100)
              )
          );
      const targetResistance =
        (damageType === "魔法"
          ? (member?.magicResistancePercent ?? targetMagicResistance)
          : (member?.physicalResistancePercent ?? targetPhysicalResistance)) -
        (damageType === "魔法"
          ? (battleCombatStats.magicPenetrationPercent ?? 0)
          : 0) -
        (helmetAbility?.effects.dawnGuardianResistancePiercePercent ?? 0);
      return applyMonsterResistanceToDamage(rawDamage, targetResistance);
    };
    const baseRawDamageDealt = instantExecute
      ? targetMonsterHealth
      : actionLocked
        ? 0
        : monsterDodges
          ? 0
          : selectedSkill?.effectType === "buff"
            ? 0
            : selectedSkill
              ? calculateSpecialSkillDamage(
                  buffedPlayerDamage,
                  targetDefenseAfterDebuff,
                  skillWithWeaponPierce ?? selectedSkill
                ) *
                skillHitCount *
                skillCastCount
              : Math.max(
                  1,
                  buffedPlayerDamage -
                    getDefenseReduction(
                      targetDefenseAfterDebuff *
                        (1 - extraDefensePiercePercent / 100)
                    )
                );
    const sunEmberBurnTickDamage =
      leggingsAbility?.id === "sun-ember-leggings"
        ? getSunEmberBurnDamage(
            battleAbilities.strength,
            mythicLeggingsState.burnByEnemy[windComboTargetId] ?? 0
          )
        : 0;
    const solarEyeTriggered = Boolean(
      amuletAbility?.id === "solar-eye" &&
        baseRawDamageDealt > 0 &&
        !instantExecute &&
        rollSolarEyeProc(amuletAbility, true)
    );
    const solarEyeBonusRawDamage = solarEyeTriggered
      ? Math.round(
          (battleAbilities.strength + battleAbilities.intelligence) *
            ((amuletAbility?.effects.solarEyeHybridDamagePercent ?? 50) / 100)
        )
      : 0;
    const solarEyeBonusAfterDefense = Math.max(
      0,
      solarEyeBonusRawDamage -
        getDefenseReduction(
          targetDefenseAfterDebuff * (1 - extraDefensePiercePercent / 100)
        )
    );
    const dawnBonusDamage = dawnProcTriggered
      ? Math.round(
          basePlayerDamage *
            ((weaponAbility?.effects.dawnBonusDamagePercentAttack ?? 25) / 100)
        )
      : 0;
    const firmamentBonusDamage =
      criticalHit &&
      isDamageAction &&
      baseRawDamageDealt > 0 &&
      weaponAbility?.id === "firmament-bow" &&
      rollPercentChance(
        weaponAbility.effects.firmamentProcChancePercent ?? 50
      )
        ? Math.round(
            battleAbilities.strength *
              ((weaponAbility.effects.firmamentBonusDamagePercentStrength ??
                50) /
                100)
          )
        : 0;
    const firmamentBonusPhysicalDamage =
      firmamentBonusDamage > 0
        ? applyMonsterResistanceToDamage(
            Math.max(
              0,
              firmamentBonusDamage - getDefenseReduction(targetDefenseAfterDebuff)
            ),
            targetPhysicalResistance
          )
        : 0;
    const galeLeggingBonusRawDamage =
      isDamageAction && damageType === "物理"
        ? leggingsPassiveState.nextGaleAttackBonusDamage
        : 0;
    const stormLeggingsBonusRawDamage =
      isDamageAction &&
      damageType === "物理" &&
      leggingsAbility?.id === "storm-sword-soul-leggings"
        ? leggingsPassiveState.stormNextAttackBonusDamage
        : 0;
    const azureDragonLeggingsBonusRawDamage =
      isDamageAction &&
      leggingsAbility?.id === "azure-dragon-leggings"
        ? leggingsPassiveState.azureDragonNextAttackBonusDamage
        : 0;
    const galeLeggingBonusAfterDefense = Math.max(
      0,
      galeLeggingBonusRawDamage -
        getDefenseReduction(
          targetDefenseAfterDebuff * (1 - extraDefensePiercePercent / 100)
        )
    );
    const stormLeggingsBonusAfterDefense = Math.max(
      0,
      stormLeggingsBonusRawDamage -
        getDefenseReduction(
          targetDefenseAfterDebuff * (1 - extraDefensePiercePercent / 100)
        )
    );
    const azureDragonLeggingsBonusAfterDefense = Math.max(
      0,
      azureDragonLeggingsBonusRawDamage -
        getDefenseReduction(
          targetDefenseAfterDebuff * (1 - extraDefensePiercePercent / 100)
        )
    );
    const nightSetBonusAfterDefense = Math.max(
      0,
      nightSetBonusRawDamage -
        getDefenseReduction(
          targetDefenseAfterDebuff * (1 - extraDefensePiercePercent / 100)
        )
    );
    const rawDamageDealt =
      baseRawDamageDealt > 0 && !instantExecute
        ? baseRawDamageDealt +
          dawnBonusDamage +
          galeLeggingBonusAfterDefense +
          stormLeggingsBonusAfterDefense +
          azureDragonLeggingsBonusAfterDefense +
          nightSetBonusAfterDefense +
          solarEyeBonusAfterDefense
        : baseRawDamageDealt;
    const moonStalkerDaggerDoubleStrikeTriggered = Boolean(
      weaponAbility?.id === "moon-stalker-dagger" &&
        criticalHit &&
        rawDamageDealt > 0 &&
        rollPercentChance(
          weaponAbility.effects.moonStalkerDaggerDoubleStrikeChancePercent ?? 35
        )
    );
    const moonStalkerDaggerOriginalDamageBeforeDefense = selectedSkill
      ? calculateSpecialSkillDamage(
          buffedPlayerDamage,
          0,
          skillWithWeaponPierce ?? selectedSkill
        ) *
        skillHitCount *
        skillCastCount
      : buffedPlayerDamage;
    const moonStalkerDaggerBonusDamage = moonStalkerDaggerDoubleStrikeTriggered
      ? calculateMoonStalkerDaggerBonusPhysicalDamage(
          moonStalkerDaggerOriginalDamageBeforeDefense,
          weaponAbility?.effects.moonStalkerDaggerBonusDamagePercent ?? 25,
          targetDefenseAfterDebuff,
          weaponAbility?.effects.moonStalkerDaggerDefensePiercePercent ?? 10,
          targetPhysicalResistance
        )
      : 0;
    const rawDamageWithMoonStalkerBonus = rawDamageDealt;
    const resistancePercent =
      damageType === "魔法"
        ? Math.max(0, targetMagicResistance - (battleCombatStats.magicPenetrationPercent ?? 0) -
          (helmetAbility?.effects.dawnGuardianResistancePiercePercent ?? 0) -
          (chronoTriggered ? (amuletAbility?.effects.chronoResistancePiercePercent ?? 20) : 0))
        : Math.max(0, targetPhysicalResistance -
          (helmetAbility?.effects.dawnGuardianResistancePiercePercent ?? 0) -
          (chronoTriggered ? (amuletAbility?.effects.chronoResistancePiercePercent ?? 20) : 0));
    const astralSageSwordArcaneDamage = astralSageSwordBurstTriggered
      ? Math.max(
          1,
          Math.round(
            baseRawDamageDealt *
              ((weaponAbility?.effects
                .astralSageSwordBurstDamagePercentStrength ?? 50) /
                100) *
              (1 -
                Math.max(
                  0,
                  targetMagicResistance -
                    (battleCombatStats.magicPenetrationPercent ?? 0)
                ) /
                  100)
          )
        )
      : 0;
    const astralSageBowArcaneDamage =
      weaponAbility?.id === "astral-sage-bow" &&
      !selectedSkill &&
      baseRawDamageDealt > 0
        ? Math.max(
            1,
            Math.round(
              battleAbilities.intelligence *
                ((weaponAbility.effects
                  .astralSageBowBonusDamagePercentIntelligence ?? 60) /
                  100) *
                (1 -
                  Math.max(
                    0,
                    targetMagicResistance -
                      (battleCombatStats.magicPenetrationPercent ?? 0) -
                      (weaponAbility.effects
                        .astralSageBowMagicResistancePiercePercent ?? 10)
                  ) /
                    100)
            )
          )
        : 0;
    const titanSwordTriggered = Boolean(
      weaponAbility?.id === "titan-bastion-sword" &&
        baseRawDamageDealt > 0 &&
        rollPercentChance(
          weaponAbility.effects.titanSwordProcChancePercent ?? 50
        )
    );
    const titanSwordTrueDamage =
      titanSwordTriggered
        ? Math.max(
            1,
            Math.round(
              titanBastionTotalDefense *
                ((weaponAbility?.effects.titanSwordTrueDamageDefensePercent ??
                  60) /
                  100) *
                getCappedDamageBonusMultiplier([
                  battleEquipmentBonuses.combat.damageBonusPercent ?? 0,
                ])
            )
          )
        : 0;
    const stormDaggerExtraHitTriggered = Boolean(
      weaponAbility?.id === "storm-sword-soul-dagger" &&
        criticalHit &&
        baseRawDamageDealt > 0 &&
        rollPercentChance(
          weaponAbility.effects.stormDaggerProcChancePercent ?? 30
        )
    );
    const stormDaggerTrueDamage = stormDaggerExtraHitTriggered
      ? Math.max(
          1,
          Math.round(
            buffedPlayerDamage *
              ((weaponAbility?.effects.stormDaggerTrueDamagePercentAttack ??
                50) /
                100)
          )
        )
      : 0;
    const omniscientChestTrueDamage = Boolean(
      selectedSkill && selectedSkill.effectType !== "buff" &&
      chestAbility?.id === "omniscient-elemental-chest" &&
      omniscientChestStacksAtStart >= (chestAbility.effects.omniscientChestMaxStacks ?? 3) &&
      baseRawDamageDealt > 0
    )
      ? Math.max(1, Math.round(baseRawDamageDealt * ((chestAbility?.effects.omniscientChestNextSkillTrueDamagePercent ?? 60) / 100)))
      : 0;
    const slayingArmorBonusDamage = chestAbility?.id === "slaying-armor-chest" && isDamageAction && !monsterDodges
      ? Math.max(1, Math.round(Math.max(1, battleAbilities.health * ((chestAbility.effects.slayingArmorBonusDamageMaxHealthPercent ?? 5) / 100) - getDefenseReduction(targetDefenseAfterDebuff)) * (1 - targetPhysicalResistance / 100)))
      : 0;
    const damageDealt = instantExecute
      ? battle.monsterHealth
      : rawDamageDealt === 0
        ? 0
        : (weaponAbility?.id === "dawn-warden-bow"
            ? dawnBowDamageAgainst(targetGroupMember)
            : applyMonsterResistanceToDamage(
                rawDamageWithMoonStalkerBonus,
                resistancePercent
              )) +
          firmamentBonusPhysicalDamage +
          moonStalkerDaggerBonusDamage +
          astralSageSwordArcaneDamage +
          astralSageBowArcaneDamage +
          titanSwordTrueDamage +
          stormDaggerTrueDamage +
          omniscientChestTrueDamage +
          slayingArmorBonusDamage;
    const weaponHitLanded = isDamageAction && damageDealt > 0;
    const titanSwordStunTriggered = Boolean(
      weaponAbility?.id === "titan-bastion-sword" &&
        criticalHit &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.titanSwordStunChanceOnCriticalPercent ?? 20
        )
    );
    const stormSwordAoeTriggered = Boolean(
      weaponAbility?.id === "storm-sword-soul-sword" &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.stormSwordProcChancePercent ?? 30
        )
    );
    const stormBowTrueAoeTriggered = Boolean(
      weaponAbility?.id === "storm-sword-soul-bow" &&
        weaponHitLanded &&
        rollPercentChance(weaponAbility.effects.stormBowProcChancePercent ?? 25)
    );
    const azureDragonBowTriggered = Boolean(
      weaponAbility?.id === "azure-dragon-bow" &&
        criticalHit &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.azureDragonBowProcChancePercent ?? 35
        )
    );
    const stormStaffChainTriggered = Boolean(
      weaponAbility?.id === "storm-sword-soul-staff" &&
        selectedSkill?.effectType === "damage" &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.stormStaffProcChancePercent ?? 30
        )
    );
    const stormLeggingsParalysisTriggered = Boolean(
      leggingsAbility?.id === "storm-sword-soul-leggings" &&
        stormLeggingsBonusRawDamage > 0 &&
        weaponHitLanded &&
        rollPercentChance(
          leggingsAbility.effects.stormLeggingsParalysisChancePercent ?? 50
        )
    );
    const stormLeggingsStunTriggered = Boolean(
      stormLeggingsParalysisTriggered &&
        rollPercentChance(
          leggingsAbility?.effects.stormLeggingsStunChancePercent ?? 50
        )
    );
    const stormSwordSoulShockTriggered = Boolean(
      battleStormSwordSoulTwoPieceActive && weaponHitLanded && rollPercentChance(20)
    );
    const stormSwordSoulSetStackTriggered = Boolean(
      battleStormSwordSoulFourPieceActive && criticalHit && weaponHitLanded
    );
    const stormSwordSoulAmuletTriggered = Boolean(
      amuletAbility?.id === "storm-sword-soul-amulet" &&
        criticalHit &&
        weaponHitLanded &&
        rollPercentChance(
          amuletAbility.effects.stormAmuletProcChancePercent ?? 25
        )
    );
    const stormSwordSoulChestStacksAfterAction =
      chestAbility?.id === "storm-sword-soul-chest"
        ? Math.min(
            chestAbility.effects.stormChestMaxStacks ?? 5,
            stormSwordSoulChestStacksAtStart +
              (selectedSkill && !actionLocked ? 1 : isDamageAction ? 1 : 0)
          )
        : 0;
    const stormSwordSoulAmuletStacksAfterAction =
      amuletAbility?.id === "storm-sword-soul-amulet"
        ? [
            ...stormSwordSoulAmuletStacksAtStart
              .map(turns => Math.max(0, turns - 1))
              .filter(turns => turns > 0),
            ...(stormSwordSoulAmuletTriggered
              ? [amuletAbility.effects.stormAmuletDurationTurns ?? 3]
              : []),
          ].slice(-(amuletAbility.effects.stormAmuletMaxStacks ?? 3))
        : [];
    const stormSwordSoulSetStacksAfterAction = battleStormSwordSoulFourPieceActive
      ? [
          ...stormSwordSoulSetStacksAtStart
            .map(turns => Math.max(0, turns - 1))
            .filter(turns => turns > 0),
          ...(stormSwordSoulSetStackTriggered ? [3] : []),
        ].slice(-5)
      : [];
    const stormPhoenixCritsAfterPlayerAction = Math.max(
      0,
      stormPhoenixCritsAtStart - (isDamageAction ? 1 : 0)
    );
    if (stormSwordSoulAmuletTriggered) {
      for (const [cooldownSkillId, turnsRemaining] of Object.entries(
        nextSkillCooldowns
      )) {
        if (turnsRemaining > 0) {
          nextSkillCooldowns[cooldownSkillId] = Math.max(0, turnsRemaining - 1);
        }
      }
    }
    const moonStalkerVisionTriggered = Boolean(
      helmetAbility?.id === "moon-stalker-vision" && weaponHitLanded
    );
    const moonStalkerMarkTriggered = Boolean(
      amuletAbility?.id === "moon-stalker-amulet" &&
        weaponHitLanded &&
        !targetIsMoonMarked &&
        rollPercentChance(
          amuletAbility.effects.moonStalkerMarkChancePercent ?? 20
        )
    );
    const moonStalkerBowTriggered = Boolean(
      weaponAbility?.id === "moon-stalker-bow" && criticalHit && weaponHitLanded
    );
    const moonStalkerStaffFreezeTriggered = Boolean(
      weaponAbility?.id === "moon-stalker-staff" &&
        selectedSkill &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.moonStalkerStaffFrostChancePercent ?? 30
        )
    );
    const shadowmoonAttackBonusTurnsAfterAction =
      helmetAbility?.id === "moon-stalker-vision"
        ? moonStalkerVisionTriggered
          ? (helmetAbility.effects.moonStalkerEffectDurationTurns ?? 3)
          : Math.max(0, (battle.shadowmoonAttackBonusTurns ?? 0) - 1)
        : 0;
    const shadowmoonStolenAttackPower = moonStalkerVisionTriggered
      ? getMoonStalkerStolenAttackPower(
          targetGroupMember?.damage ?? monster.damage,
          helmetAbility?.effects.moonStalkerEnemyAttackStealPercent ?? 5
        )
      : 0;
    const shadowmoonAttackBonusFlatAfterAction =
      helmetAbility?.id === "moon-stalker-vision" &&
      shadowmoonAttackBonusTurnsAfterAction > 0
        ? (battle.shadowmoonAttackBonusFlat ?? 0) + shadowmoonStolenAttackPower
        : 0;
    const shadowmoonAttackBonusPercentAfterAction =
      helmetAbility?.id === "moon-stalker-vision"
        ? moonStalkerVisionTriggered
          ? (helmetAbility.effects.moonStalkerAttackBonusPercent ?? 10)
          : shadowmoonAttackBonusTurnsAfterAction > 0
            ? (battle.shadowmoonAttackBonusPercent ?? 10)
            : 0
        : 0;
    const moonStalkerGuaranteedHitsAfterAction =
      weaponAbility?.id === "moon-stalker-bow"
        ? moonStalkerBowTriggered
          ? (weaponAbility.effects.moonStalkerBowGuaranteedHits ?? 3)
          : Math.max(
              0,
              (battle.moonStalkerGuaranteedHitsRemaining ?? 0) -
                (isDamageAction &&
                (battle.moonStalkerGuaranteedHitsRemaining ?? 0) > 0
                  ? 1
                  : 0)
            )
        : 0;
    const moonStalkerStaffDamageTurnsAfterAction =
      weaponAbility?.id === "moon-stalker-staff"
        ? moonStalkerStaffFreezeTriggered
          ? (weaponAbility.effects.moonStalkerEffectDurationTurns ?? 2)
          : Math.max(0, (battle.moonStalkerStaffDamageTurns ?? 0) - 1)
        : 0;
    const medusaEyeAttackTriggered = Boolean(
      amuletAbility?.id === "medusa-eye" &&
        weaponHitLanded &&
        rollMedusaEyeProc(amuletAbility, true)
    );
    const moonshadowTriggered = Boolean(
      weaponAbility?.id === "moonshadow-sword" &&
        criticalHit &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.moonshadowProcChancePercent ?? 30
        )
    );
    const swiftfangTriggered = Boolean(
      weaponAbility?.id === "swiftfang-dagger" && criticalHit && weaponHitLanded
    );
    const hunterCriticalTriggered = Boolean(
      weaponAbility?.id === "hunter-dagger" &&
        weaponHitLanded &&
        rollHunterCritStack(
          weaponAbility.effects.hunterCritProcChancePercent ?? 50,
          criticalHit
        )
    );
    const starrealmCritStacks =
      weaponAbility?.id === "starrealm-sword" && criticalHit && weaponHitLanded
        ? (weaponPassiveState.starrealmCritStacks + 1) %
          (weaponAbility.effects.starrealmMaxStacks ?? 3)
        : weaponPassiveState.starrealmCritStacks;
    const starrealmBurstTriggered = Boolean(
      weaponAbility?.id === "starrealm-sword" &&
        criticalHit &&
        weaponHitLanded &&
        weaponPassiveState.starrealmCritStacks + 1 >=
          (weaponAbility.effects.starrealmMaxStacks ?? 3)
    );
    const fireVeinMarkCount =
      weaponAbility?.id === "fire-vein-staff" &&
      selectedSkill?.effectType === "damage" &&
      weaponHitLanded
        ? weaponPassiveState.fireVeinMarks + 1
        : weaponPassiveState.fireVeinMarks;
    const fireVeinBurstTriggered = Boolean(
      weaponAbility?.id === "fire-vein-staff" &&
        fireVeinMarkCount >= (weaponAbility.effects.fireVeinMarksToBurst ?? 5)
    );
    const genesisChainTriggered = Boolean(
      weaponAbility?.id === "genesis-staff" &&
        mageStaff?.element === "雷電" &&
        selectedSkill?.damageType === "魔法" &&
        weaponHitLanded &&
        rollPercentChance(
          weaponAbility.effects.genesisStaffProcChancePercent ?? 25
        )
    );
    const genesisChainTargetCount = Math.min(
      battle.groupMembers
        ? getLivingMonsterGroupMembers(battle.groupMembers).length
        : 1,
      1 + (weaponAbility?.effects.genesisStaffMaxAdditionalTargets ?? 3)
    );
    const genesisChainTargetMemberIds = battle.groupMembers
      ? [
          ...(targetGroupMember ? [targetGroupMember] : []),
          ...getLivingMonsterGroupMembers(battle.groupMembers).filter(
            member => member.id !== targetGroupMember?.id
          ),
        ]
          .slice(0, genesisChainTargetCount)
          .map(member => member.id)
      : [];
    const sunwheelTriggered = Boolean(
      weaponAbility?.id === "sunwheel-bow" &&
        weaponHitLanded &&
        rollPercentChance(weaponAbility.effects.sunwheelProcChancePercent ?? 30)
    );
    const natureHealTriggered = Boolean(
      weaponAbility?.id === "nature-staff" &&
        selectedSkill &&
        !actionLocked &&
        rollPercentChance(
          weaponAbility.effects.natureStaffHealChancePercent ?? 35
        )
    );
    const triggeredWeaponTimedBuffs: WeaponTimedBuff[] = [];
    if (swiftfangTriggered) {
      triggeredWeaponTimedBuffs.push({
        id: "swiftfang-dagger",
        turnsRemaining: weaponAbility?.effects.swiftfangDurationTurns ?? 2,
        attackDamageBonusPercent:
          weaponAbility?.effects.swiftfangAttackBonusPercent ?? 20,
        dodgeRateBonusPercent:
          weaponAbility?.effects.swiftfangDodgeRateBonusPercent ?? 5,
      });
    }
    if (sunwheelTriggered) {
      triggeredWeaponTimedBuffs.push({
        id: "sunwheel-bow",
        turnsRemaining: weaponAbility?.effects.sunwheelDurationTurns ?? 2,
        critRateBonusPercent:
          weaponAbility?.effects.sunwheelCritRateBonusPercent ?? 10,
      });
    }
    const astralSageLeggingsTriggered = Boolean(
      leggingsAbility?.id === "astral-sage-leggings" &&
        isDamageAction &&
        weaponHitLanded &&
        rollPercentChance(
          leggingsAbility.effects.astralSageLeggingsProcChancePercent ?? 40
        )
    );
    if (astralSageLeggingsTriggered) {
      triggeredWeaponTimedBuffs.push({
        id: "astral-sage-leggings",
        turnsRemaining: leggingsAbility?.effects.astralSageLeggingsDotDurationTurns ?? 3,
        attackDamageBonusPercent: leggingsAbility?.effects.astralSageLeggingsAttackBonusPercent ?? 10,
        maxStacks: leggingsAbility?.effects.astralSageLeggingsMaxStacks ?? 3,
      });
    }
    const weaponStatusEffects: SkillStatusEffect[] = [];
    if (dawnWardenSanctuaryTriggered) {
      weaponStatusEffects.push({
        kind: "聖光陣界",
        element: "光系",
        chance: 1,
        durationTurns:
          weaponAbility?.effects.dawnWardenStaffDotDurationTurns ?? 3,
        damagePerTurn: 0,
        outgoingDamageReductionPercent:
          weaponAbility?.effects.dawnWardenStaffDamageReductionPercent ?? 20,
      });
    }
    if (
      weaponAbility?.id === "astral-sage-dagger" &&
      criticalHit &&
      weaponHitLanded
    ) {
      weaponStatusEffects.push({
        kind: "星毒",
        element: "奧術",
        chance: 1,
        durationTurns:
          weaponAbility.effects.astralSageDaggerPoisonDurationTurns ?? 3,
        damagePerTurn: Math.max(
          1,
          Math.round(
            targetMonsterMaxHealth *
              ((weaponAbility.effects.astralSageDaggerPoisonMaxHealthPercent ??
                5) /
                100)
          )
        ),
        armorReductionPercent:
          weaponAbility.effects.astralSageDaggerDefenseReductionPercent ?? 10,
      });
    }
    if (
      astralSageLeggingsTriggered
    ) {
      weaponStatusEffects.push({
        kind: "星光殘留",
        element: "奧術",
        chance: 1,
        durationTurns:
          leggingsAbility?.effects.astralSageLeggingsDotDurationTurns ?? 3,
        damagePerTurn: Math.max(
          1,
          Math.round(
            battleAbilities.intelligence *
              ((leggingsAbility?.effects
                .astralSageLeggingsDotDamagePercentIntelligence ?? 30) /
                100)
          )
        ),
      });
    }
    if (moonStalkerVisionTriggered) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "奧術",
        chance: 1,
        durationTurns:
          helmetAbility?.effects.moonStalkerEffectDurationTurns ?? 3,
        damagePerTurn: 0,
        targetMonsterMemberId: targetGroupMember?.id,
        attackPowerReductionFlat: shadowmoonStolenAttackPower,
      });
    }
    if (moonStalkerMarkTriggered) {
      weaponStatusEffects.push({
        kind: "月蝕印記",
        element: "奧術",
        chance: 1,
        durationTurns: 9999,
        damagePerTurn: 0,
        targetMonsterMemberId: targetGroupMember?.id,
      });
    }
    if (moonStalkerBowTriggered) {
      weaponStatusEffects.push({
        kind: "致盲",
        element: "自然",
        chance: 1,
        durationTurns:
          weaponAbility?.effects.moonStalkerBowBlindDurationTurns ?? 1,
        damagePerTurn: 0,
        accuracyReductionPercent:
          weaponAbility?.effects.moonStalkerBowBlindAccuracyReductionPercent ??
          20,
      });
    }
    if (moonStalkerStaffFreezeTriggered) {
      weaponStatusEffects.push({
        kind: "結霜",
        element: "冰霜",
        chance: 1,
        durationTurns:
          weaponAbility?.effects.moonStalkerStaffFrostDurationTurns ?? 2,
        damagePerTurn: 0,
        targetMonsterMemberId: targetGroupMember?.id,
        outgoingDamageReductionPercent:
          weaponAbility?.effects.moonStalkerStaffEnemyDamageReductionPercent ??
          20,
        defenseBonusPercent:
          weaponAbility?.effects.moonStalkerStaffEnemyDefenseBonusPercent ?? 20,
      });
    }
    if (amuletAbility?.id === "dawn-guardian-sunmark" && weaponHitLanded) {
      weaponStatusEffects.push({
        kind: "太陽印記",
        element: "火焰",
        chance: 1,
        durationTurns: 9999,
        damagePerTurn: 0,
        targetMonsterMemberId: targetGroupMember?.id,
      });
    }
    if (solarEyeTriggered) {
      weaponStatusEffects.push({
        kind: "致盲",
        element: "自然",
        chance: 1,
        durationTurns:
          amuletAbility?.effects.solarEyeAccuracyReductionDurationTurns ?? 2,
        damagePerTurn: 0,
        accuracyReductionPercent:
          amuletAbility?.effects.solarEyeAccuracyReductionPercent ?? 15,
      });
    }
    if (medusaEyeAttackTriggered) {
      weaponStatusEffects.push({
        kind: "石化",
        element: "自然",
        chance: 1,
        durationTurns: 1,
        damagePerTurn: 0,
      });
    }
    if (dawnWardenSwordTriggered) {
      weaponStatusEffects.push({
        kind: "暈眩",
        element: "火焰",
        chance: 1,
        durationTurns:
          weaponAbility?.effects.dawnWardenSwordStunDurationTurns ?? 1,
        damagePerTurn: 0,
      });
    }
    if (
      weaponAbility?.id === "starfire-bow" &&
      criticalHit &&
      weaponHitLanded
    ) {
      weaponStatusEffects.push({
        kind: "燃燒",
        element: "火焰",
        chance: 1,
        durationTurns: weaponAbility.effects.starfireDurationTurns ?? 3,
        damagePerTurn: Math.max(
          1,
          Math.round(
            damageDealt *
              ((weaponAbility.effects.starfireBurnPercentOfCriticalDamage ??
                15) /
                100)
          )
        ),
        armorReductionPercent:
          weaponAbility.effects.starfireArmorReductionPercent ?? 10,
      });
    }
    if (
      weaponAbility?.id === "poison-thorn-dagger" &&
      criticalHit &&
      weaponHitLanded
    ) {
      weaponStatusEffects.push({
        kind: "中毒",
        element: "自然",
        chance: 1,
        durationTurns: weaponAbility.effects.poisonThornDurationTurns ?? 3,
        damagePerTurn: Math.max(
          1,
          Math.round(
            damageDealt *
              ((weaponAbility.effects.poisonThornDamagePercentOfHit ?? 3) / 100)
          )
        ),
        healingReceivedReductionPercent:
          weaponAbility.effects.poisonThornHealingReceivedReductionPercent ??
          15,
      });
    }
    if (
      weaponAbility?.id === "void-dagger" &&
      criticalHit &&
      weaponHitLanded &&
      rollPercentChance(weaponAbility.effects.voidDaggerProcChancePercent ?? 25)
    ) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "奧術",
        chance: 1,
        durationTurns: weaponAbility.effects.voidDaggerDurationTurns ?? 2,
        damagePerTurn: 0,
        outgoingDamageReductionPercent:
          weaponAbility.effects.voidDaggerOutgoingDamageReductionPercent ?? 15,
      });
    }
    if (
      weaponAbility?.id === "sandfeather-bow" &&
      weaponHitLanded &&
      rollPercentChance(
        weaponAbility.effects.sandfeatherProcChancePercent ?? 25
      )
    ) {
      weaponStatusEffects.push({
        kind: "致盲",
        element: "自然",
        chance: 1,
        durationTurns: weaponAbility.effects.sandfeatherDurationTurns ?? 2,
        damagePerTurn: 0,
        accuracyReductionPercent:
          weaponAbility.effects.sandfeatherAccuracyReductionPercent ?? 25,
      });
    }
    if (sunwheelTriggered) {
      weaponStatusEffects.push({
        kind: "燃燒",
        element: "火焰",
        chance: 1,
        durationTurns: weaponAbility?.effects.sunwheelDurationTurns ?? 2,
        damagePerTurn: Math.max(
          1,
          Math.round(
            basePlayerDamage *
              ((weaponAbility?.effects.sunwheelBurnPercentAttack ?? 5) / 100)
          )
        ),
      });
    }
    if (
      weaponAbility?.id === "sapphire-staff" &&
      weaponHitLanded &&
      rollPercentChance(
        weaponAbility.effects.sapphireStaffFreezeChancePercent ?? 20
      )
    ) {
      weaponStatusEffects.push({
        kind: "冰凍",
        element: "冰霜",
        chance: 1,
        durationTurns:
          weaponAbility.effects.sapphireStaffFreezeDurationTurns ?? 2,
        damagePerTurn: 0,
      });
    }
    if (genesisChainTriggered) {
      for (let index = 0; index < genesisChainTargetCount; index += 1) {
        if (
          rollPercentChance(
            weaponAbility?.effects.genesisStaffParalysisChancePercent ?? 15
          )
        ) {
          weaponStatusEffects.push({
            kind: "麻痺",
            element: "雷電",
            chance: 1,
            durationTurns:
              (weaponAbility?.effects.genesisStaffParalysisDurationTurns ?? 1) +
              1,
            damagePerTurn: 0,
            targetMonsterMemberId: genesisChainTargetMemberIds[index],
          });
        }
      }
    }
    if (stormSwordSoulShockTriggered) {
      weaponStatusEffects.push({
        kind: "感電",
        element: "雷電",
        chance: 1,
        durationTurns: 3,
        damagePerTurn: 0,
        incomingDamageTakenBonusPercent: 15,
      });
    }
    if (stormDaggerExtraHitTriggered) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "奧術",
        chance: 1,
        durationTurns: weaponAbility?.effects.stormDaggerDurationTurns ?? 2,
        damagePerTurn: 0,
        critDamageTakenBonusPercent:
          weaponAbility?.effects.stormDaggerCriticalDamageTakenBonusPercent ??
          20,
      });
    }
    if (titanSwordStunTriggered) {
      weaponStatusEffects.push({
        kind: "暈眩",
        element: "雷電",
        chance: 1,
        durationTurns: weaponAbility?.effects.titanSwordStunDurationTurns ?? 1,
        damagePerTurn: 0,
      });
    }
    if (titanBowTriggered && weaponHitLanded) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "雷電",
        chance: 1,
        durationTurns: weaponAbility?.effects.titanBowEffectDurationTurns ?? 2,
        damagePerTurn: 0,
        outgoingDamageReductionPercent:
          weaponAbility?.effects.titanBowEnemyDamageReductionPercent ?? 12,
      });
    }
    if (stormBowTrueAoeTriggered) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "雷電",
        chance: 1,
        durationTurns: 2,
        damagePerTurn: 0,
        critDamageTakenBonusPercent: 20,
      });
    }
    if (azureDragonBowTriggered) {
      weaponStatusEffects.push({
        kind: "虛弱",
        element: "火焰",
        chance: 1,
        durationTurns:
          (weaponAbility?.effects.azureDragonBowDurationTurns ?? 2) + 1,
        damagePerTurn: 0,
        critDamageTakenBonusPercent:
          weaponAbility?.effects.azureDragonBowCritDamageTakenBonusPercent ??
          30,
      });
    }
    const arcaneSkillCastThisTurn =
      !actionLocked &&
      isArcaneEchoEligibleSkill(
        weaponAbility?.id,
        Boolean(selectedSkill),
        selectedSkill?.effectType
      );
    const arcaneNextCastCount =
      weaponPassiveState.arcaneSkillCastsSinceEcho +
      (arcaneSkillCastThisTurn && !arcaneEchoTriggered ? 1 : 0);
    const weaponPassiveStateAfterPlayerAction: WeaponPassiveBattleState = {
      ...weaponPassiveState,
      moonstringArrowReady:
        weaponAbility?.id === "moonstring-bow"
          ? moonstringArrowShot
            ? false
            : moonstringArrowReady
          : weaponPassiveState.moonstringArrowReady,
      hunterCritStacks:
        Math.min(
          weaponAbility?.effects.hunterCritMaxStacks ?? 2,
          weaponPassiveState.hunterCritStacks + Number(hunterCriticalTriggered)
        ),
      starrealmCritStacks,
      arcaneSkillCastsSinceEcho:
        weaponAbility?.id === "starlight-staff" ||
        weaponAbility?.id === "astral-sage-staff"
          ? arcaneEchoTriggered
            ? 0
            : arcaneNextCastCount >= arcaneEchoThreshold
              ? 0
              : arcaneNextCastCount
          : weaponPassiveState.arcaneSkillCastsSinceEcho,
      arcaneEchoReady:
        weaponAbility?.id === "starlight-staff" ||
        weaponAbility?.id === "astral-sage-staff"
          ? arcaneEchoTriggered
            ? false
            : arcaneNextCastCount >= arcaneEchoThreshold
              ? true
              : weaponPassiveState.arcaneEchoReady
          : weaponPassiveState.arcaneEchoReady,
      fireVeinMarks:
        weaponAbility?.id === "fire-vein-staff"
          ? fireVeinBurstTriggered
            ? 0
            : fireVeinMarkCount
          : weaponPassiveState.fireVeinMarks,
    };
    const weaponTimedBuffsAfterPlayerAction = advanceWeaponTimedBuffs(
      activeWeaponBuffs,
      triggeredWeaponTimedBuffs
    );
    const leggingsPassiveStateAfterPlayerAction: LeggingPassiveBattleState = {
      ...leggingsPassiveState,
      asuraCritStackTurns:
        leggingsAbility?.id === "asura-leggings"
          ? advanceAsuraCritStackTurns(
              leggingsPassiveState.asuraCritStackTurns,
              criticalHit && weaponHitLanded,
              leggingsAbility.effects.asuraMaxCritStacks ?? 3,
              leggingsAbility.effects.asuraCritStackDurationTurns ?? 3
            )
          : leggingsPassiveState.asuraCritStackTurns,
      nextGaleAttackBonusDamage:
        isDamageAction && damageType === "物理"
          ? 0
          : leggingsPassiveState.nextGaleAttackBonusDamage,
      stormNextAttackBonusDamage:
        isDamageAction && damageType === "物理"
          ? 0
          : leggingsPassiveState.stormNextAttackBonusDamage,
      azureDragonNextAttackBonusDamage:
        isDamageAction && damageType === "物理"
          ? 0
          : leggingsPassiveState.azureDragonNextAttackBonusDamage,
    };
    const nextMonsterStatuses = applyBattleStatusEffects(
      battle.monsterStatuses,
      [
        ...(damageDealt > 0 && damageType === "魔法"
          ? [selectedSkill?.statusEffect, staffStatusEffect]
          : []),
        ...weaponStatusEffects,
      ],
      damageDealt
    );
    const petrifyBroken =
      damageDealt > 200 &&
      nextMonsterStatuses.some(
        status =>
          status.kind === "石化" && status.breakDamageThreshold !== undefined
      );
    const statusesBeforeTick = petrifyBroken
      ? nextMonsterStatuses.filter(status => status.kind !== "石化")
      : nextMonsterStatuses;
    const dawnWardenSanctuaryActiveThisTurn = statusesBeforeTick.some(
      status => status.kind === "聖光陣界"
    );
    const statusTick = tickBattleStatuses(statusesBeforeTick);
    const petrifyBreakDamage = petrifyBroken ? 25 : 0;
    const statusDamage = Math.min(
      statusTick.damage + petrifyBreakDamage,
      Math.max(0, battle.monsterHealth - damageDealt)
    );
    const groupDamageResult = battle.groupMembers
      ? applyMonsterGroupSkillDamage(
          battle.groupMembers,
          damageDealt + statusDamage,
          selectedSkill?.targetMode === "all" &&
            weaponAbility?.id !== "dawn-warden-bow"
            ? "all"
            : "single",
          battle.targetMonsterMemberId
        )
      : undefined;
    let nextGroupMembers = groupDamageResult?.members;
    const primaryAppliedDamage =
      groupDamageResult?.totalDamageApplied ?? damageDealt + statusDamage;
    const actualDamageDealtBeforeArea = groupDamageResult
      ? Math.min(damageDealt, primaryAppliedDamage)
      : damageDealt;
    const moonStalkerEchoStacksAtStart =
      (battle.moonStalkerSetDodgeTurnsRemaining ?? 0) > 0
        ? (battle.moonStalkerSetDodgeStacks ?? 0)
        : 0;
    const moonStalkerEchoTriggered = Boolean(
      battleMoonStalkerFourPieceActive &&
        criticalHit &&
        actualDamageDealtBeforeArea > 0 &&
        rollPercentChance(30)
    );
    const moonStalkerEchoTurnsRemainingAfterTurn = moonStalkerEchoTriggered
      ? 2
      : Math.max(0, (battle.moonStalkerSetDodgeTurnsRemaining ?? 0) - 1);
    const moonStalkerEchoStacksAfterTurn = moonStalkerEchoTriggered
      ? Math.min(3, moonStalkerEchoStacksAtStart + 1)
      : moonStalkerEchoTurnsRemainingAfterTurn > 0
        ? moonStalkerEchoStacksAtStart
        : 0;
    const moonStalkerEchoStacksForEnemyTurn = moonStalkerEchoTriggered
      ? moonStalkerEchoStacksAfterTurn
      : moonStalkerEchoStacksAtStart;
    const moonStalkerEchoSplashDamage = moonStalkerEchoTriggered
      ? Math.floor(actualDamageDealtBeforeArea * 0.25)
      : 0;
    const weaponAreaDamageType =
      astralMeteorTriggered ||
      fireVeinBurstTriggered ||
      genesisChainTriggered ||
      azureDragonBowTriggered ||
      stormStaffChainTriggered
        ? "魔法"
        : "物理";
    const weaponAreaRawDamage = astralMeteorTriggered
      ? Math.round(battleAbilities.intelligence)
      : dawnWardenSwordTriggered
        ? Math.round(
            basePlayerDamage *
              ((weaponAbility?.effects.dawnWardenSwordAoeDamagePercentAttack ??
                150) /
                100)
          )
        : starrealmBurstTriggered
          ? Math.round(
              basePlayerDamage *
                ((weaponAbility?.effects.starrealmAoeAttackPercent ?? 80) / 100)
            )
            : fireVeinBurstTriggered
              ? Math.round(
                  getMagicAttackDamage(battleAbilities) *
                    ((weaponAbility?.effects.fireVeinAoeMagicAttackPercent ??
                    100) /
                    100)
              )
            : stormSwordAoeTriggered
              ? Math.round(
                  battleAbilities.strength *
                    ((weaponAbility?.effects
                      .stormSwordAoeDamagePercentStrength ?? 60) /
                      100)
                )
              : stormStaffChainTriggered
                ? Math.round(
                    buffedPlayerDamage *
                      ((weaponAbility?.effects
                        .stormStaffChainDamagePercentSkill ?? 50) /
                        100)
                  )
                : azureDragonBowTriggered
                  ? Math.round(
                      (battleAbilities.strength +
                        battleAbilities.intelligence) *
                        ((weaponAbility?.effects
                          .azureDragonBowAoeDamagePercentStrengthAndIntelligence ??
                          60) /
                          100)
                    )
                  : genesisChainTriggered
                  ? (weaponAbility?.effects.genesisStaffBonusMagicDamage ?? 30)
                  : 0;
    const weaponAreaResistancePercent =
      weaponAreaDamageType === "魔法"
        ? Math.max(
            0,
            targetMagicResistance -
              (battleCombatStats.magicPenetrationPercent ?? 0) -
              (helmetAbility?.effects.dawnGuardianResistancePiercePercent ?? 0)
          )
        : targetPhysicalResistance -
          (helmetAbility?.effects.dawnGuardianResistancePiercePercent ?? 0);
    const weaponAreaDamagePerTarget =
      weaponAreaRawDamage > 0
        ? Math.max(
            1,
            Math.round(
              (astralMeteorTriggered || genesisChainTriggered
                ? weaponAreaRawDamage
                : Math.max(
                    1,
                    weaponAreaRawDamage -
                      getDefenseReduction(targetDefenseAfterDebuff)
                  )) *
                (1 - weaponAreaResistancePercent / 100)
            )
          )
        : 0;
    const weaponAreaTargetLimit = stormStaffChainTriggered
      ? 1 + (weaponAbility?.effects.stormStaffMaxAdditionalBounces ?? 2)
      : genesisChainTriggered
        ? 1 + (weaponAbility?.effects.genesisStaffMaxAdditionalTargets ?? 3)
        : Number.POSITIVE_INFINITY;
    let weaponAreaDamageApplied = 0;
    let dawnBowAreaTargetsHit = 0;
    let titanStaffFieldDamageApplied = 0;
    if (azureDragonBowTriggered && nextGroupMembers) {
      const azureDragonAreaResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member => {
          const memberMagicResistance = Math.max(
            0,
            (member.magicResistancePercent ??
              monster.magicResistancePercent ??
              0) - (battleCombatStats.magicPenetrationPercent ?? 0)
          );
          const rawDamage = Math.max(
            1,
            weaponAreaRawDamage -
              getDefenseReduction(member.defense ?? targetMonsterDefense)
          );
          return applyMonsterResistanceToDamage(
            rawDamage,
            memberMagicResistance
          );
        }
      );
      nextGroupMembers = azureDragonAreaResult.members;
      weaponAreaDamageApplied = azureDragonAreaResult.totalDamageApplied;
    } else if (astralMeteorTriggered && nextGroupMembers) {
      const meteorResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member => {
          const memberMagicResistance = Math.max(
            0,
            (member.magicResistancePercent ??
              monster.magicResistancePercent ??
              0) - (battleCombatStats.magicPenetrationPercent ?? 0)
          );
          return Math.max(
            1,
            Math.round(weaponAreaRawDamage * (1 - memberMagicResistance / 100))
          );
        }
      );
      nextGroupMembers = meteorResult.members;
      weaponAreaDamageApplied = meteorResult.totalDamageApplied;
    } else if (astralMeteorTriggered && !battle.groupMembers) {
      weaponAreaDamageApplied = weaponAreaDamagePerTarget;
    } else if (genesisChainTriggered && nextGroupMembers) {
      const genesisAreaResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member => {
          if (!genesisChainTargetMemberIds.includes(member.id)) return 0;
          const memberMagicResistance = Math.max(
            0,
            (member.magicResistancePercent ??
              monster.magicResistancePercent ??
              0) - (battleCombatStats.magicPenetrationPercent ?? 0)
          );
          return applyMonsterResistanceToDamage(
            weaponAreaRawDamage,
            memberMagicResistance
          );
        }
      );
      nextGroupMembers = genesisAreaResult.members;
      weaponAreaDamageApplied = genesisAreaResult.totalDamageApplied;
    } else if (genesisChainTriggered && !battle.groupMembers) {
      weaponAreaDamageApplied = Math.min(
        applyMonsterResistanceToDamage(
          weaponAreaRawDamage,
          Math.max(
            0,
            targetMagicResistance -
              (battleCombatStats.magicPenetrationPercent ?? 0)
          )
        ),
        Math.max(0, battle.monsterHealth - primaryAppliedDamage)
      );
    } else if (weaponAreaDamagePerTarget > 0 && nextGroupMembers) {
      const areaDamageResult = applyMonsterGroupAreaDamage(
        nextGroupMembers,
        weaponAreaDamagePerTarget,
        weaponAreaTargetLimit
      );
      nextGroupMembers = areaDamageResult.members;
      weaponAreaDamageApplied = areaDamageResult.totalDamageApplied;
    } else if (weaponAreaDamagePerTarget > 0 && !battle.groupMembers) {
      weaponAreaDamageApplied = Math.min(
        weaponAreaDamagePerTarget,
        Math.max(0, battle.monsterHealth - primaryAppliedDamage)
      );
    }
    const titanStaffFieldActive = Boolean(
      weaponAbility?.id === "titan-bastion-staff" &&
        (titanBastionStaffCast ||
          titanBastionState.staffFieldTurnsRemaining > 0)
    );
    const titanStaffFieldRawDamage = titanStaffFieldActive
      ? Math.round(
          (titanBastionTotalDefense + battleAbilities.intelligence) *
            ((weaponAbility?.effects
              .titanStaffAoeDamagePercentDefenseAndIntelligence ?? 25) /
              100)
        )
      : 0;
    if (titanStaffFieldRawDamage > 0 && nextGroupMembers) {
      const staffFieldResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member => {
          const resistance = Math.max(
            0,
            (member.magicResistancePercent ??
              monster.magicResistancePercent ??
              0) - (battleCombatStats.magicPenetrationPercent ?? 0)
          );
          return Math.max(
            1,
            Math.round(titanStaffFieldRawDamage * (1 - resistance / 100))
          );
        }
      );
      nextGroupMembers = staffFieldResult.members;
      titanStaffFieldDamageApplied = staffFieldResult.totalDamageApplied;
      weaponAreaDamageApplied += staffFieldResult.totalDamageApplied;
    } else if (titanStaffFieldRawDamage > 0 && !battle.groupMembers) {
      const resistance = Math.max(
        0,
        targetMagicResistance -
          (battleCombatStats.magicPenetrationPercent ?? 0)
      );
      const fieldDamage = Math.max(
        1,
        Math.round(titanStaffFieldRawDamage * (1 - resistance / 100))
      );
      titanStaffFieldDamageApplied = Math.min(
        fieldDamage,
        Math.max(
          0,
          battle.monsterHealth - primaryAppliedDamage - weaponAreaDamageApplied
        )
      );
      weaponAreaDamageApplied += titanStaffFieldDamageApplied;
    }
    if (stormBowTrueAoeTriggered && nextGroupMembers) {
      const stormBowAreaResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        () =>
          Math.max(
            1,
            Math.round(
              buffedPlayerDamage *
                ((weaponAbility?.effects.stormBowTrueDamagePercentAttack ??
                  50) /
                  100)
            )
          )
      );
      nextGroupMembers = stormBowAreaResult.members;
      weaponAreaDamageApplied += stormBowAreaResult.totalDamageApplied;
    } else if (stormBowTrueAoeTriggered && !battle.groupMembers) {
      weaponAreaDamageApplied += Math.min(
        Math.max(
          1,
          Math.round(
            buffedPlayerDamage *
              ((weaponAbility?.effects.stormBowTrueDamagePercentAttack ?? 50) /
                100)
          )
        ),
        Math.max(
          0,
          battle.monsterHealth - primaryAppliedDamage - weaponAreaDamageApplied
        )
      );
    }
    const stormStaffSingleTargetExplosion = Boolean(
      stormStaffChainTriggered &&
        (!battle.groupMembers ||
          getLivingMonsterGroupMembers(battle.groupMembers).length === 1)
    );
    if (stormStaffSingleTargetExplosion) {
      const resistance = Math.max(
        0,
        targetMagicResistance -
          (battleCombatStats.magicPenetrationPercent ?? 0)
      );
      const explosionDamage = Math.max(
        1,
        Math.round(
          battleAbilities.intelligence *
            ((weaponAbility?.effects
              .stormStaffSingleTargetExplosionPercentIntelligence ?? 60) /
              100) *
            (1 - resistance / 100)
        )
      );
      if (nextGroupMembers && targetGroupMember?.id) {
        const soloExplosionResult = applyMonsterGroupDamage(
          nextGroupMembers,
          explosionDamage,
          targetGroupMember.id
        );
        nextGroupMembers = soloExplosionResult.members;
        weaponAreaDamageApplied += soloExplosionResult.totalDamageApplied;
      } else if (!battle.groupMembers) {
        weaponAreaDamageApplied += Math.min(
          explosionDamage,
          Math.max(
            0,
            battle.monsterHealth -
              primaryAppliedDamage -
              weaponAreaDamageApplied
          )
        );
      }
    }
    if (weaponAbility?.id === "dawn-warden-bow" && nextGroupMembers) {
      const bowAreaResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member => dawnBowDamageAgainst(member),
        targetGroupMember?.id
      );
      nextGroupMembers = bowAreaResult.members;
      weaponAreaDamageApplied += bowAreaResult.totalDamageApplied;
      dawnBowAreaTargetsHit = Object.keys(bowAreaResult.damageByMember).length;
    }
    if (
      moonStalkerEchoSplashDamage > 0 &&
      nextGroupMembers &&
      targetGroupMember?.id
    ) {
      const echoAreaResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        () => moonStalkerEchoSplashDamage,
        targetGroupMember.id
      );
      nextGroupMembers = echoAreaResult.members;
      weaponAreaDamageApplied += echoAreaResult.totalDamageApplied;
    }
    const starCreationTriggered = chestAbility?.id === "star-creation-chest" && battle.turn % (chestAbility.effects.starCreationIntervalTurns ?? 3) === 0;
    const starCreationRawDamage = starCreationTriggered
      ? Math.round(battleAbilities.defense * ((chestAbility?.effects.starCreationDefenseDamagePercent ?? 40) / 100) + battleAbilities.strength * ((chestAbility?.effects.starCreationStrengthDamagePercent ?? 30) / 100))
      : 0;
    let starCreationDamageApplied = 0;
    if (starCreationRawDamage > 0 && nextGroupMembers) {
      const starfieldResult = applyMonsterGroupMappedAreaDamage(nextGroupMembers, member => {
        const defense = member.defense ?? monster.defense;
        const resistance = member.physicalResistancePercent ?? monster.physicalResistancePercent ?? 0;
        return Math.max(1, Math.round(Math.max(1, starCreationRawDamage - getDefenseReduction(defense)) * (1 - resistance / 100)));
      });
      nextGroupMembers = starfieldResult.members;
      starCreationDamageApplied = starfieldResult.totalDamageApplied;
    } else if (starCreationRawDamage > 0 && !battle.groupMembers) {
      const resistance = targetPhysicalResistance;
      const fieldDamage = Math.max(1, Math.round(Math.max(1, starCreationRawDamage - getDefenseReduction(targetDefenseAfterDebuff)) * (1 - resistance / 100)));
      starCreationDamageApplied = Math.min(fieldDamage, Math.max(0, battle.monsterHealth - primaryAppliedDamage - weaponAreaDamageApplied));
    }
    let dawnWardenSanctuaryDamageApplied = 0;
    let dawnWardenSanctuaryTargetsHit = 0;
    if (dawnWardenSanctuaryActiveThisTurn && nextGroupMembers) {
      const sanctuaryResult = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        member =>
          getDawnWardenSanctuaryDamage(
            member.maxHealth,
            weaponAbility?.effects.dawnWardenStaffDotMaxHealthPercent ?? 3
          )
      );
      nextGroupMembers = sanctuaryResult.members;
      dawnWardenSanctuaryDamageApplied = sanctuaryResult.totalDamageApplied;
      dawnWardenSanctuaryTargetsHit = Object.keys(
        sanctuaryResult.damageByMember
      ).length;
    } else if (dawnWardenSanctuaryActiveThisTurn && !battle.groupMembers) {
      const sanctuaryDamage = getDawnWardenSanctuaryDamage(
        targetMonsterMaxHealth,
        weaponAbility?.effects.dawnWardenStaffDotMaxHealthPercent ?? 3
      );
      dawnWardenSanctuaryDamageApplied = Math.min(
        sanctuaryDamage,
        Math.max(
          0,
          battle.monsterHealth -
            primaryAppliedDamage -
            weaponAreaDamageApplied -
            starCreationDamageApplied
        )
      );
      dawnWardenSanctuaryTargetsHit = dawnWardenSanctuaryDamageApplied > 0 ? 1 : 0;
    }
    let relicExtraDamageApplied = 0;
    const endrealmTriggered = Boolean(
      weaponAbility?.id === "endrealm-sunder" &&
        canEndrealmSunder(
          battle.turn, relicStateAtStart.endrealmLastProcTurn,
          targetMonsterHealth, healthAfterPlayerStatus,
          weaponAbility.effects.endrealmTriggerIntervalTurns ?? 2
        )
    );
    if (endrealmTriggered) {
      const sunderDamage = getEndrealmSunderDamage(
        targetMonsterMaxHealth, weaponAbility?.effects.endrealmTargetMaxHealthDamagePercent ?? 3
      );
      if (nextGroupMembers && targetGroupMember?.id) {
        const result = applyMonsterGroupDamage(nextGroupMembers, sunderDamage, targetGroupMember.id);
        nextGroupMembers = result.members;
        relicExtraDamageApplied += result.totalDamageApplied;
      } else if (!battle.groupMembers) {
        relicExtraDamageApplied += Math.min(
          sunderDamage, Math.max(0, battle.monsterHealth - primaryAppliedDamage - weaponAreaDamageApplied - starCreationDamageApplied - dawnWardenSanctuaryDamageApplied)
        );
      }
    }
    const ragnarokKillCount = battle.groupMembers && nextGroupMembers
      ? battle.groupMembers.filter(previous => previous.health > 0 &&
          (nextGroupMembers?.find(current => current.id === previous.id)?.health ?? 1) <= 0).length
      : Number(primaryAppliedDamage + weaponAreaDamageApplied + starCreationDamageApplied + dawnWardenSanctuaryDamageApplied + relicExtraDamageApplied >= battle.monsterHealth);
    const ragnarokTriggerCount = amuletAbility?.id === "ragnarok-destruction-chain"
      ? Number(criticalHit && damageDealt > 0) + ragnarokKillCount
      : 0;
    const ragnarokAoeBaseDamage = ragnarokTriggerCount > 0
      ? Math.max(1, Math.floor(damageDealt * (amuletAbility?.effects.ragnarokAoeDamagePercent ?? 30) / 100) * ragnarokTriggerCount)
      : 0;
    if (ragnarokAoeBaseDamage > 0 && nextGroupMembers) {
      const result = applyMonsterGroupMappedAreaDamage(
        nextGroupMembers,
        () => ragnarokAoeBaseDamage
      );
      nextGroupMembers = result.members;
      relicExtraDamageApplied += result.totalDamageApplied;
    } else if (ragnarokAoeBaseDamage > 0 && !battle.groupMembers) {
      relicExtraDamageApplied += Math.min(
        ragnarokAoeBaseDamage,
        Math.max(0, battle.monsterHealth - primaryAppliedDamage - weaponAreaDamageApplied - starCreationDamageApplied - dawnWardenSanctuaryDamageApplied - relicExtraDamageApplied)
      );
    }
    const rawAppliedDamage =
      primaryAppliedDamage +
      weaponAreaDamageApplied +
      starCreationDamageApplied +
      dawnWardenSanctuaryDamageApplied +
      relicExtraDamageApplied;
    const appliedDamage = applyFinalBossDamageModifiers(
      rawAppliedDamage,
      finalBossRestingThisTurn,
      finalBossDamageVulnerabilityActive
    );
    const hunterFangKillTriggered = Boolean(
      amuletAbility?.id === "hunter-king-fang" &&
        (nextGroupMembers
          ? nextGroupMembers.find(
              member => member.id === battle.targetMonsterMemberId
            )?.health === 0
          : primaryAppliedDamage >= battle.monsterHealth)
    );
    if (hunterFangKillTriggered) {
      for (const skill of activeCombatSkills) {
        if (skill.effectType === "damage" && nextSkillCooldowns[skill.id] > 0) {
          nextSkillCooldowns[skill.id] = Math.max(
            0,
            nextSkillCooldowns[skill.id] -
              (amuletAbility?.effects.hunterFangCooldownReductionOnKill ?? 1)
          );
        }
      }
    }
    const rawActualDamageDealt = groupDamageResult
      ? Math.min(damageDealt, primaryAppliedDamage)
      : damageDealt;
    const actualDamageDealt = applyFinalBossDamageModifiers(
      rawActualDamageDealt,
      finalBossRestingThisTurn,
      finalBossDamageVulnerabilityActive
    );
    const actualStatusDamage = applyFinalBossDamageModifiers(
      Math.max(0, primaryAppliedDamage - rawActualDamageDealt),
      finalBossRestingThisTurn,
      finalBossDamageVulnerabilityActive
    );
    const nextTargetMonsterMemberId =
      nextGroupMembers?.find(
        member =>
          member.id === battle.targetMonsterMemberId && member.health > 0
      )?.id ?? nextGroupMembers?.find(member => member.health > 0)?.id;
    const remainingGroupCount = nextGroupMembers
      ? getLivingMonsterGroupMembers(nextGroupMembers).length
      : 0;
    const targetMemberNumber =
      nextGroupMembers && groupDamageResult?.targetMemberId
        ? nextGroupMembers.findIndex(
            member => member.id === groupDamageResult.targetMemberId
          ) + 1
        : 0;
    const groupDamageLog = nextGroupMembers
      ? weaponAbility?.id === "dawn-warden-bow"
        ? `；追光箭矢命中 ${Object.keys(groupDamageResult?.damageByMember ?? {}).length + dawnBowAreaTargetsHit} 隻群聚魔物，${remainingGroupCount} 隻仍在戰鬥`
        : selectedSkill?.targetMode === "all"
        ? `；全體技能命中 ${Object.keys(groupDamageResult?.damageByMember ?? {}).length} 隻群聚魔物，${remainingGroupCount} 隻仍在戰鬥`
        : `；集中攻擊群聚成員 ${targetMemberNumber || "目標"}，${remainingGroupCount} 隻仍在戰鬥`
      : "";
    const statusLabels = [
      ...statusTick.labels,
      ...(petrifyBroken ? ["石化被高額傷害提前解除，受到 25 點石化傷害"] : []),
    ];
    const statusLogs =
      statusLabels.length > 0 ? `；${statusLabels.join("；")}` : "";
    const pendingAttackLifestealPercent =
      battle.nextAttackLifestealPercent ?? 0;
    const helmetLifestealPercent =
      activeHelmetEffects.lifestealPercent +
      (battleActiveLegendarySetBonuses.asura ? 20 : 0) +
      (damageType === "物理"
        ? mythicFrenzyStacks *
          (helmetAbility?.effects.bloodFrenzyLifestealPerStepPercent ?? 5)
        : 0) +
      (actualDamageDealt > 0 ? pendingAttackLifestealPercent : 0);
    const helmetLifestealHealing =
      actualDamageDealt > 0
        ? Math.floor((actualDamageDealt * helmetLifestealPercent) / 100)
        : 0;
    const lifestealHealing = helmetLifestealHealing;
    const slayingArmorHealing = chestAbility?.id === "slaying-armor-chest" && actualDamageDealt > 0
      ? Math.floor(actualDamageDealt * ((chestAbility.effects.slayingArmorLifestealPercent ?? 5) / 100))
      : 0;
    const starCreationHealing = starCreationDamageApplied > 0
      ? Math.floor(starCreationDamageApplied * ((chestAbility?.effects.starCreationHealingPercent ?? 5) / 100))
      : 0;
    const reflectedDamage =
      actualDamageDealt > 0
        ? (targetGroupMember?.reflectDamage ?? monster.reflectDamage ?? 0)
        : 0;
    const reactiveDamageOnDeath =
      reflectedDamage +
      (targetGroupMember?.explosionDamage ?? monster.explosionDamage ?? 0);
    const activeBuffHealing = Math.floor(
      (battleAbilities.health * (activeBuff?.healPercentMaxHealth ?? 0)) /
        100
    );
    const natureHealing = natureHealTriggered
      ? Math.max(
          1,
          Math.floor(
            battleAbilities.intelligence *
              ((weaponAbility?.effects.natureStaffHealPercentIntelligence ??
                30) /
                100)
          )
        )
      : 0;
    const leggingsSkillHealing = astralSkillResolution.healing;
    const titanLeggingsHealing =
      leggingsAbility?.id === "titan-bastion-leggings"
        ? Math.floor(
            battleAbilities.health *
              ((leggingsAbility.effects.titanLeggingsHealMaxHealthPercent ??
                3) /
                100)
          )
        : 0;
    const mountainSetHealing = battleActiveLegendarySetBonuses.mountain
      ? Math.max(
          1,
          Math.floor(
            (battleAbilities.health *
              MOUNTAIN_SET_BONUS.healingPercentMaxHealth) /
              100
          )
        )
      : 0;
    const leviathanLowHealth = Boolean(
      amuletAbility?.id === "leviathan-heart" &&
        healthAfterPlayerStatus <
          battleAbilities.health *
            ((amuletAbility.effects.leviathanLowHealthThresholdPercent ?? 30) /
              100)
    );
    const leviathanHealing = getLeviathanHealing(
      amuletAbility,
      battleAbilities.health,
      healthAfterPlayerStatus,
      battle.turn
    );
    const dawnMarkLifestealHealing =
      amuletAbility?.id === "dawn-guardian-sunmark" &&
      targetIsDawnMarked &&
      actualDamageDealt > 0
        ? Math.floor(
            actualDamageDealt *
              ((amuletAbility.effects.dawnMarkLifestealPercent ?? 8) / 100)
          )
        : 0;
    const azureDragonAmuletTriggered = Boolean(
      amuletAbility?.id === "azure-dragon-amulet" &&
        (Boolean(selectedSkill) || criticalHit) &&
        rollPercentChance(
          amuletAbility.effects.azureDragonAmuletHealChancePercent ?? 25
        )
    );
    const azureDragonAmuletHealing = azureDragonAmuletTriggered
      ? Math.floor(
          battleAbilities.health *
            ((amuletAbility?.effects.azureDragonAmuletHealMaxHealthPercent ??
              3) /
              100)
        )
      : 0;
    const healingBeforeDawnArmorBonus =
      lifestealHealing +
      slayingArmorHealing +
      starCreationHealing +
      dawnMarkLifestealHealing +
      activeBuffHealing +
      natureHealing +
      leggingsSkillHealing +
      titanLeggingsHealing +
      mountainSetHealing +
      leviathanHealing +
      azureDragonAmuletHealing;
    const dawnArmorHealingReceivedBonus =
      chestAbility?.id === "dawn-guardian-armor"
        ? Math.floor(
            (healingBeforeDawnArmorBonus *
              (dawnArmorStacksAtStart *
                (chestAbility.effects.dawnArmorHealingReceivedPercentPerStack ??
                  2))) /
              100
          )
        : 0;
    const dawnArmorFullStackHealing =
      chestAbility?.id === "dawn-guardian-armor" &&
      dawnArmorStacksAtStart >= (chestAbility.effects.dawnArmorMaxStacks ?? 5)
        ? Math.floor(
            battleAbilities.health *
              ((chestAbility.effects.dawnArmorFullStackHealMaxHealthPercent ??
                3) /
                100)
          )
        : 0;
    const specialAbilityActionLogs = [
      activeHelmetEffects.attackDamageBonusPercent > 0
        ? `【${helmetAbility?.name}】傷害 +${activeHelmetEffects.attackDamageBonusPercent}%`
        : "",
      activeChestEffects.attackDamageBonusPercent > 0
        ? `【${chestAbility?.name}】攻擊 +${activeChestEffects.attackDamageBonusPercent}%`
        : "",
      chestAbility?.id === "omniscient-elemental-chest" && selectedSkill
        ? `【元素共鳴】技能傷害 +${omniscientChestSkillDamageBonusPercent}%${omniscientChestTrueDamage > 0 ? `，追加 ${omniscientChestTrueDamage} 點真實傷害` : ""}`
        : "",
      slayingArmorBonusDamage > 0
        ? `【血肉獻祭】額外造成 ${slayingArmorBonusDamage} 點物理傷害`
        : "",
      slayingArmorHealing > 0
        ? `【血肉獻祭】吸血恢復 ${slayingArmorHealing} 生命`
        : "",
      chestAbility?.id === "slaying-armor-chest"
        ? `【血肉獻祭】本回合消耗 ${Math.floor(battleAbilities.health * ((chestAbility.effects.slayingArmorSelfDamageMaxHealthPercent ?? 8) / 100))} 生命`
        : "",
      starCreationTriggered
        ? `【星辰力場】星輝造成 ${starCreationDamageApplied} 點範圍傷害，恢復 ${starCreationHealing} 生命`
        : "",
      activeChestEffects.defenseBonusPercent > 0
        ? `【${chestAbility?.name}】防禦 +${activeChestEffects.defenseBonusPercent}%`
        : "",
      activeLeggingsEffects.defenseBonusPercent > 0
        ? `【${leggingsAbility?.name}】防禦 +${activeLeggingsEffects.defenseBonusPercent}%`
        : "",
      activeLeggingsEffects.dodgeRateBonusPercent > 0
        ? `【${leggingsAbility?.name}】閃避率 +${activeLeggingsEffects.dodgeRateBonusPercent}%`
        : "",
      activeLeggingsEffects.physicalDamageBonusPercent > 0
        ? `【${leggingsAbility?.name}】物理傷害 +${activeLeggingsEffects.physicalDamageBonusPercent}%`
        : "",
      nightSetBonusAfterDefense > 0
        ? `【夜魔主宰套裝】第 ${battle.turn} 回合追加 ${nightSetBonusAfterDefense} 點傷害（閃避率 ${nightSetCurrentDodgeRate.toFixed(1)}%）`
        : "",
      activeChestEffects.enemyDamageReductionPercent > 0
        ? `【${chestAbility?.name}】敵人造成的傷害 -${activeChestEffects.enemyDamageReductionPercent}%`
        : "",
      activeChestEffects.physicalDamageBonusPercent > 0
        ? `【${chestAbility?.name}】滿層物理傷害 +${activeChestEffects.physicalDamageBonusPercent}%`
        : "",
      truthDoubleCastTriggered
        ? `【${chestAbility?.name}】真理開悟：技能同回合施放兩次`
        : "",
      astralSageVisionTriggered
        ? `【${helmetAbility?.name}】星辰啟示：技能冷卻 -${helmetAbility?.effects.astralSageCooldownReductionTurns ?? 1} 回合，下一擊傷害 +${helmetAbility?.effects.astralSageNextAttackDamageBonusPercent ?? 10}%`
        : "",
      guaranteedCounterCritical && actualDamageDealt > 0
        ? `【${chestAbility?.name}】深淵反擊：必定暴擊，傷害 +${counterDamageBonusPercent}%`
        : "",
      azureDragonShieldTriggeredAtStart
        ? `【${helmetAbility?.name}】天命護盾觸發，獲得 ${Math.floor(battleAbilities.health * ((helmetAbility?.effects.azureDragonShieldBelow40HealthPercentMaxHealth ?? 10) / 100))} 點護盾`
        : "",
      azureDragonAmuletHealing > 0
        ? `【${amuletAbility?.name}】恢復 ${azureDragonAmuletHealing} 生命`
        : "",
      helmetLifestealHealing > 0
        ? `【${helmetAbility?.name}】吸血回復 ${helmetLifestealHealing} 生命`
        : "",
      selectedSkill &&
      skillCooldownProcTriggered
        ? `【${helmetAbility?.name}】技能冷卻額外減少 ${helmetAbility?.effects.cooldownReductionOnSkill} 回合`
        : "",
      selectedSkill && battleAstralSageTwoPieceActive
        ? `【星界賢者】星能 ${astralEnergyResolution.nextEnergyStacks}/5${astralMeteorTriggered ? `；星辰隕落造成 ${weaponAreaDamageApplied} 點範圍奧術傷害` : ""}`
        : "",
      dawnProcTriggered
        ? `【${weaponAbility?.name}】額外造成 ${dawnBonusDamage} 點曙光傷害`
        : "",
      astralSageSwordBurstTriggered
        ? `【${weaponAbility?.name}】星輝魔刃觸發，追加 ${astralSageSwordArcaneDamage} 點奧術傷害`
        : "",
      astralSageBowArcaneDamage > 0
        ? `【${weaponAbility?.name}】月弦星箭追加 ${astralSageBowArcaneDamage} 點魔法傷害`
        : "",
      firmamentBonusDamage > 0
        ? `【${weaponAbility?.name}】天穹之箭額外造成 ${firmamentBonusDamage} 點傷害`
        : "",
      moonshadowTriggered
        ? `【${weaponAbility?.name}】月影隱匿：閃避 +${weaponAbility?.effects.moonshadowDodgeRateBonusPercent ?? 10}%，下次攻擊傷害 +${weaponAbility?.effects.moonshadowNextAttackDamageBonusPercent ?? 20}%`
        : "",
      swiftfangTriggered
        ? `【${weaponAbility?.name}】攻擊 +${weaponAbility?.effects.swiftfangAttackBonusPercent ?? 20}%、閃避 +${weaponAbility?.effects.swiftfangDodgeRateBonusPercent ?? 5}%`
        : "",
      hunterCriticalTriggered
        ? `【${weaponAbility?.name}】暴擊率與暴擊傷害永久各提高 ${weaponAbility?.effects.hunterCritRateBonusPerCriticalPercent ?? 15}%（本場戰鬥）`
        : "",
      starrealmBurstTriggered
        ? `【${weaponAbility?.name}】星界能量滿層，範圍造成 ${weaponAreaDamageApplied} 點傷害`
        : "",
      fireVeinBurstTriggered
        ? `【${weaponAbility?.name}】五層灼燒印記爆發，造成 ${weaponAreaDamageApplied} 點範圍傷害`
        : weaponAbility?.id === "fire-vein-staff" &&
            weaponHitLanded &&
            selectedSkill?.effectType === "damage"
          ? `【${weaponAbility.name}】灼燒印記 ${fireVeinMarkCount}/${weaponAbility.effects.fireVeinMarksToBurst ?? 5}`
          : "",
      genesisChainTriggered
        ? `【${weaponAbility?.name}】彈跳雷擊造成 ${weaponAreaDamageApplied} 點傷害`
        : "",
      arcaneEchoTriggered
        ? weaponAbility?.id === "astral-sage-staff"
          ? `【${weaponAbility.name}】奧術共鳴：${selectedSkill?.name}（傷害或治療技能）連續施放兩次，不進入冷卻`
          : `【${weaponAbility?.name}】星語共鳴：本次技能傷害 +${weaponAbility?.effects.starlightStaffEchoDamageBonusPercent ?? 30}%，不進入冷卻`
        : "",
      moonstringArrowShot
        ? `【${weaponAbility?.name}】月華穿透：無視防禦 ${weaponAbility?.effects.moonstringDefensePiercePercent ?? 25}%，敵人下次攻擊命中率降低`
        : "",
      natureHealing > 0
        ? `【${weaponAbility?.name}】自然復甦恢復 ${natureHealing} 生命`
        : "",
      astralSkillResolution.triggered
        ? `【${leggingsAbility?.name}】恢復 ${leggingsSkillHealing} 生命，下一次傷害技能暴擊率 +${astralSkillResolution.nextSkillCritRateBonusPercent}%`
        : "",
      astralSageLeggingsTriggered
        ? `【${leggingsAbility?.name}】星軌步履留下星光殘留：攻擊 +${leggingsAbility?.effects.astralSageLeggingsAttackBonusPercent ?? 10}%（最多 ${leggingsAbility?.effects.astralSageLeggingsMaxStacks ?? 3} 層），奧術持續傷害已施加`
        : "",
      weaponAbility?.id === "astral-sage-dagger" &&
      criticalHit &&
      weaponHitLanded
        ? `【${weaponAbility.name}】星毒已施加：每回合造成目標最大生命 5% 傷害，防禦 -10%`
        : "",
      leggingsAbility?.id === "asura-leggings" && criticalHit && weaponHitLanded
        ? `【${leggingsAbility.name}】阿修羅戰意堆疊 ${leggingsPassiveStateAfterPlayerAction.asuraCritStackTurns.length}/3，物理傷害 +${leggingsPassiveStateAfterPlayerAction.asuraCritStackTurns.length * (leggingsAbility.effects.asuraPhysicalDamageBonusPerCritPercent ?? 10)}%`
        : "",
      mountainSetHealing > 0
        ? `【永恆山脈套裝】回復 ${mountainSetHealing} 生命`
        : "",
      solarEyeTriggered
        ? `【${amuletAbility?.name}】雙修爆發：額外造成 ${solarEyeBonusAfterDefense} 點傷害，敵人命中率降低 ${amuletAbility?.effects.solarEyeAccuracyReductionPercent ?? 15}%`
        : "",
      medusaEyeAttackTriggered
        ? `【${amuletAbility?.name}】命中觸發石化，目標無法行動 1 回合`
        : "",
      hunterFangHighHealthTarget
        ? `【${amuletAbility?.name}】獵王優勢：穿透防禦 ${amuletAbility?.effects.hunterFangDefensePiercePercent ?? 20}%`
        : "",
      hunterFangKillTriggered
        ? `【${amuletAbility?.name}】獵殺成功：傷害技能冷卻減少 ${amuletAbility?.effects.hunterFangCooldownReductionOnKill ?? 1} 回合`
        : "",
      leviathanHealing > 0
        ? `【${amuletAbility?.name}】深海回潮恢復 ${leviathanHealing} 生命`
        : "",
      dawnMarkLifestealHealing > 0
        ? `【${amuletAbility?.name}】太陽印記吸血恢復 ${dawnMarkLifestealHealing} 生命`
        : "",
      dawnArmorFullStackHealing > 0
        ? `【${chestAbility?.name}】聖光滿層回春 ${dawnArmorFullStackHealing} 生命`
        : "",
      starCoreShieldGain > 0
        ? `【${amuletAbility?.name}】技能凝聚 ${starCoreShieldGain} 點星核護盾，魔法傷害提升 ${amuletAbility?.effects.starCoreMagicDamageBonusPercent ?? 15}%`
        : "",
      helmetAbility?.id === "dawn-guardian-vision" && actualDamageDealt > 0
        ? `【${helmetAbility.name}】神聖視界穿透防禦與抗性 ${helmetAbility.effects.dawnGuardianDefensePiercePercent ?? 15}%`
        : "",
      amuletAbility?.id === "dawn-guardian-sunmark" && weaponHitLanded
        ? targetIsDawnMarked
          ? "【太陽印記】目標仍受印記強化"
          : "【太陽印記】已在目標身上留下印記"
        : "",
      dawnWardenSwordTriggered
        ? `【${weaponAbility?.name}】巨型光劍命中所有敵人，造成 ${weaponAreaDamageApplied} 點範圍傷害並暈眩`
        : "",
      dawnWardenDaggerTriggered && weaponHitLanded
        ? "【光束殘影】殘影已留下，將於下回合爆炸造成真實傷害"
        : "",
      weaponAbility?.id === "dawn-warden-bow" && weaponHitLanded
        ? `【${weaponAbility.name}】追光箭矢必定命中所有敵人（${dawnBowTargetCount} 個目標）`
        : "",
      weaponAbility?.id === "dawn-warden-staff" &&
      dawnWardenSanctuaryTriggered
        ? `【${weaponAbility.name}】聖光陣界已展開：每回合造成敵人最大生命 3% 傷害，敵方傷害 -20%`
        : "",
      dawnWardenSanctuaryDamageApplied > 0
        ? `【聖光陣界】本回合對 ${dawnWardenSanctuaryTargetsHit} 個敵人造成 ${dawnWardenSanctuaryDamageApplied} 點光系傷害`
        : "",
      azureDragonBowTriggered
        ? `【${weaponAbility?.name}】蒼龍火焰命中全體，造成 ${weaponAreaDamageApplied} 點魔法傷害，敵人受到的暴擊傷害提高 ${weaponAbility?.effects.azureDragonBowCritDamageTakenBonusPercent ?? 30}%`
        : "",
      titanStaffFieldDamageApplied > 0
        ? `【炎脈盾壁】熔岩陣對敵人造成 ${titanStaffFieldDamageApplied} 點火焰魔法傷害`
        : "",
    ].filter(Boolean);
    const specialAbilityActionLog =
      specialAbilityActionLogs.length > 0
        ? `；${specialAbilityActionLogs.join("；")}`
        : "";
    const healedPlayerHealthBeforeSacrifice = Math.min(
      battleAbilities.health,
      healthAfterPlayerStatus + healingBeforeDawnArmorBonus + dawnArmorHealingReceivedBonus + dawnArmorFullStackHealing
    );
    const slayingSelfDamage = chestAbility?.id === "slaying-armor-chest"
      ? Math.min(
          Math.floor(battleAbilities.health * ((chestAbility.effects.slayingArmorSelfDamageMaxHealthPercent ?? 8) / 100)),
          Math.max(0, healedPlayerHealthBeforeSacrifice - 1)
        )
      : 0;
    const healedPlayerHealth = Math.max(1, healedPlayerHealthBeforeSacrifice - slayingSelfDamage);
    const actionLabel = escapeAttempt
      ? "逃跑"
      : actionLocked
        ? "停滯"
        : selectedSkill
          ? `「${selectedSkill.name}」`
          : "攻擊";
    const monsterHealthAfterPlayerDamage = Math.max(
      0,
      battle.monsterHealth - appliedDamage
    );
    const finalBossRestHealing = getFinalBossRestHealing(
      monsterHealthAfterPlayerDamage,
      monster.health,
      finalBossRestingThisTurn
    );
    const monsterHealth = Math.min(
      monster.health,
      monsterHealthAfterPlayerDamage + finalBossRestHealing
    );
    const logs = [
      ...battle.logs,
      `第 ${battle.turn} 回合：${escapeAttempt ? "逃跑失敗，未能脫離戰鬥；本回合無法攻擊或施放技能" : timeEaterSkippedTurn ? "時間吞噬者吞噬了你的時間，你停滯一回合，無法攻擊或使用技能" : actionLocked ? "你因終焉狙殺的反噬停滯一回合，無法攻擊或使用技能" : monsterDodges ? `${monster.name}閃避了你的${actionLabel}！` : `${selectedSkill ? `你使出${actionLabel}` : "你"}造成 ${actualDamageDealt} 傷害${criticalHit ? "（暴擊！）" : ""}${statusLogs}${groupDamageLog}${specialAbilityActionLog}`}`,
    ];
    const criticalHits = battle.criticalHits + (criticalHit ? 1 : 0);
    const dodges = battle.dodges + (monsterDodges ? 1 : 0);
    if (monsterHealth <= 0) {
      const baseMonsterXp = 30 + Math.floor(Math.random() * 21);
      const xpReward = Math.max(
        1,
        Math.round(
          baseMonsterXp *
            (1 +
              getIntelligenceExperienceBonusPercent(battleAbilities.intelligence) /
                100)
        )
      );
      const lootDrops = monster.isBoss
        ? rollBossLoot(monster)
        : [rollLoot(monster)].filter(
            (item): item is LootItem => item !== null
          );
      const lootDrop = lootDrops[0] ?? null;
      const lootSummary = lootDrops
        .map(
          item =>
            `${item.kind === "equipment" ? "裝備" : "寶藏"}「${item.name}」（${item.rarity}${item.affixes?.length ? ` · 詞綴 ${item.affixes.map(affix => affix.name).join("、")}` : ""}）`
        )
        .join("、");
      const nextTotalXp = state.totalXp + xpReward;
      const nextLevel = getPlayerStats(nextTotalXp).level;
      const levelUps = Math.max(0, nextLevel - state.abilityLevel);
      const nextBattle = {
        ...battle,
        monsterHealth: 0,
        groupMembers: nextGroupMembers,
        targetMonsterMemberId: nextTargetMonsterMemberId,
        playerHealth: Math.max(0, healedPlayerHealth - reactiveDamageOnDeath),
        usedSkillIds,
        skillCooldowns: nextSkillCooldowns,
        nextAttackGuaranteedCrit:
          actualDamageDealt > 0
            ? false
            : Boolean(battle.nextAttackGuaranteedCrit),
        nextAttackDamageBonusPercent:
          (actualDamageDealt > 0
            ? 0
            : (battle.nextAttackDamageBonusPercent ?? 0)) +
          (moonshadowTriggered
            ? (weaponAbility?.effects.moonshadowNextAttackDamageBonusPercent ??
              20)
            : 0) +
          (astralSageVisionTriggered
            ? (helmetAbility?.effects.astralSageNextAttackDamageBonusPercent ??
              15)
            : 0),
        nextAttackCritRateBonusPercent:
          actualDamageDealt > 0
            ? 0
            : (battle.nextAttackCritRateBonusPercent ?? 0),
        nextAttackDefensePiercePercent:
          actualDamageDealt > 0
            ? 0
            : (battle.nextAttackDefensePiercePercent ?? 0),
        nextSkillCritRateBonusPercent: nextSkillCritRateBonusAfterAction,
        weaponPassiveState: weaponPassiveStateAfterPlayerAction,
        weaponTimedBuffs: weaponTimedBuffsAfterPlayerAction,
        leggingsPassiveState: leggingsPassiveStateAfterPlayerAction,
        divineShield: statusShieldResolution.state,
        starCoreShield: expireStarCoreShieldAtTurnEnd(
          starCoreShieldAfterSkillCast,
          amuletAbility?.effects.starCoreShieldDurationTurns ?? 1
        ),
        astralSageShield: astralSageShieldAfterStatus,
        dawnWardenShield: battle.dawnWardenShield ?? 0,
        dawnWardenShieldTurnsRemaining:
          battle.dawnWardenShieldTurnsRemaining ?? 0,
        azureDragonShield: azureDragonShieldAtStart,
        azureDragonShieldTurnsRemaining: azureDragonShieldTurnsAtStart,
        azureDragonShieldLastTriggeredTurn: azureDragonShieldTriggeredAtStart
          ? battle.turn
          : (battle.azureDragonShieldLastTriggeredTurn ?? 0),
        moonStalkerSetDodgeStacks: moonStalkerEchoStacksAfterTurn,
        moonStalkerSetDodgeTurnsRemaining:
          moonStalkerEchoTurnsRemainingAfterTurn,
        astralEnergyStacks: astralEnergyResolution.nextEnergyStacks,
        deepSeaStarCoreUsed: Boolean(battle.deepSeaStarCoreUsed),
        dawnArmorStacks: dawnArmorStacksAtStart,
        shadowmoonAttackBonusPercent: shadowmoonAttackBonusPercentAfterAction,
        shadowmoonAttackBonusFlat: shadowmoonAttackBonusFlatAfterAction,
        shadowmoonAttackBonusTurns: shadowmoonAttackBonusTurnsAfterAction,
        shadowmoonAfterimageTurns: battle.shadowmoonAfterimageTurns ?? 0,
        shadowmoonStealthUsed: Boolean(
          battle.shadowmoonStealthUsed || shadowmoonStealthTriggered
        ),
        shadowmoonStealthActive,
        shadowmoonStealthTurnsRemaining: shadowmoonStealthActive
          ? shadowmoonStealthTriggered
            ? Math.max(0, (leggingsAbility?.effects.moonStalkerStealthDurationTurns ?? 3) - 1)
            : Math.max(0, (battle.shadowmoonStealthTurnsRemaining ?? 0) - 1)
          : 0,
        moonStalkerGuaranteedHitsRemaining:
          moonStalkerGuaranteedHitsAfterAction,
        moonStalkerStaffDamageTurns: moonStalkerStaffDamageTurnsAfterAction,
        titanBastionState,
        stormSwordSoulGuaranteedCritsRemaining:
          stormPhoenixCritsAfterPlayerAction,
        stormSwordSoulChestStacks: stormSwordSoulChestStacksAfterAction,
        stormSwordSoulAmuletStacks: stormSwordSoulAmuletStacksAfterAction,
        stormSwordSoulSetStacks: stormSwordSoulSetStacksAfterAction,
        timeReversalUsed: Boolean(battle.timeReversalUsed),
        monsterStatuses: statusTick.statuses,
        playerStatuses: battle.playerStatuses,
        monsterSkillCooldown: battle.monsterSkillCooldown,
        activeBuff: nextActiveBuff,
        activeBuffs: nextActiveBuffLayers,
        actionLockTurns:
          leggingsAbility?.id === "titan-bastion-leggings"
            ? 0
            : Math.max(0, (battle.actionLockTurns ?? 0) - 1),
        turn: battle.turn + 1,
        logs: [
          ...logs,
          `${monster.name}倒下了！獲得 ${xpReward} XP。`,
          ...(moonStalkerEchoTriggered
            ? [
                `【影月獵行】月影殘響觸發，閃避率 +5%（${moonStalkerEchoStacksAfterTurn}/3 層）。`,
              ]
            : []),
          lifestealHealing ? `吸血回復 ${lifestealHealing} 生命。` : "",
          activeBuffHealing
            ? `「${actionLabel}」恢復 ${activeBuffHealing} 生命。`
            : "",
          natureHealing
            ? `【${weaponAbility?.name}】恢復 ${natureHealing} 生命。`
            : "",
          leggingsSkillHealing
            ? `【${leggingsAbility?.name}】恢復 ${leggingsSkillHealing} 生命。`
            : "",
          monster.explosionDamage
            ? `${monster.name}死亡自爆，造成 ${monster.explosionDamage} 固定傷害！`
            : "",
          reflectedDamage ? `受到 ${reflectedDamage} 點反傷。` : "",
          lootDrops.length > 0
            ? `戰利品掉落：${lootSummary}！`
            : "這次沒有發現新的戰利品。",
        ],
        damageDealt: battle.damageDealt + appliedDamage,
        damageTaken: battle.damageTaken + reactiveDamageOnDeath,
        criticalHits,
        dodges,
        xpReward,
        lootDrop,
        lootDrops,
        outcome: "victory" as const,
      };
      showBattleFx({
        action: actionLocked ? "idle" : selectedSkill ? "skill" : "attack",
        monsterDamage: appliedDamage,
        playerDamage: reactiveDamageOnDeath,
        healing:
          lifestealHealing +
          activeBuffHealing +
          natureHealing +
          leggingsSkillHealing +
          mountainSetHealing +
          leviathanHealing,
        critical: criticalHit,
        monsterDodged: false,
        playerDodged: false,
        monsterDefeated: true,
        playerDefeated: false,
      });
      setBattle(nextBattle);
      setState(previous => {
        const previousDefeatedMonsterIds = Array.isArray(
          previous.defeatedMonsterIds
        )
          ? previous.defeatedMonsterIds
          : [];
        const previousInventory = Array.isArray(previous.inventory)
          ? previous.inventory
          : [];
        const levelGrowth = getLevelGrowthWithCombatStatCaps(
          previous.jobClass,
          levelUps,
          previous.combatStats
        );
        const monsterDefeatRecord = recordMonsterVictory(
          previousDefeatedMonsterIds,
          previous.totalMonstersDefeated,
          monster.id
        );
        return {
          ...previous,
          currentHealth:
            (isSoulTrialBattle ? previous.currentHealth : Math.max(0, healedPlayerHealth - reactiveDamageOnDeath)) +
            getLevelGrowth(previous.jobClass, levelUps).abilities.health,
          totalXp: nextTotalXp,
          coins: previous.coins + monster.reward,
          weeklyStats: addWeeklyStats(
            previous.weeklyStats,
            {
              monstersDefeated: 1,
              coinsEarned: monster.reward,
              levelsGained: levelUps,
              abilitiesGained: levelGrowth.abilities,
            },
            new Date()
          ),
          ...monsterDefeatRecord,
          inventory: lootDrops.length
            ? [...previousInventory, ...lootDrops]
            : previousInventory,
          abilityPoints:
            previous.abilityPoints +
            levelUps * GAME_RULES.progression.abilityPointsPerLevel,
          skillUpgradePoints: previous.skillUpgradePoints + levelUps,
          abilityLevel: Math.max(previous.abilityLevel, nextLevel),
          abilities: {
            health: previous.abilities.health + levelGrowth.abilities.health,
            strength:
              previous.abilities.strength + levelGrowth.abilities.strength,
            defense: previous.abilities.defense + levelGrowth.abilities.defense,
            intelligence:
              previous.abilities.intelligence +
              levelGrowth.abilities.intelligence,
          },
          combatStats: {
            ...previous.combatStats,
            critRate:
              previous.combatStats.critRate +
              (levelGrowth.combat.critRate ?? 0),
            critDamage:
              previous.combatStats.critDamage +
              (levelGrowth.combat.critDamage ?? 0),
          },
        };
      });
      showToast(
        `擊倒${monster.name}！+${xpReward} XP、+${monster.reward} 金幣${lootDrops.length ? ` · 掉落${lootDrops.map(item => item.name).join("、")}` : ""}${levelUps > 0 ? ` · 升級：${formatLevelGrowth(state.jobClass, levelUps, state.combatStats)} · 獲得 ${levelUps * GAME_RULES.progression.abilityPointsPerLevel} 點能力點與 ${levelUps} 點技能升級點數` : ""}`
      );
      return;
    }
    const targetAccuracyReductionPercent = Math.min(
      80,
      statusesBeforeTick.reduce(
        (total, status) => total + (status.accuracyReductionPercent ?? 0),
        0
      ) + (amuletAbility?.id === "abyssal-eye-terror"
        ? (amuletAbility.effects.abyssalEyeEnemyAccuracyReductionPercent ?? 6)
        : 0)
    );
    const currentEnemyAttackDodgeBonusPercent =
      weaponPassiveState.nextEnemyAttackDodgeBonusPercent +
      (moonshadowTriggered
        ? (weaponAbility?.effects.moonshadowDodgeRateBonusPercent ?? 10)
        : 0) +
      (swiftfangTriggered
        ? (weaponAbility?.effects.swiftfangDodgeRateBonusPercent ?? 5)
        : 0);
    const currentEnemyAccuracyReductionPercent =
      weaponPassiveState.enemyAccuracyReductionNextPercent +
      (moonstringArrowShot
        ? (weaponAbility?.effects.moonstringNextEnemyAccuracyReductionPercent ??
          15)
        : 0);
    const effectivePlayerDodgeRate =
      capEffectiveDodgeRate(
        battleCombatStats.dodgeRate +
          (activeBuff?.dodgeRateBonusPercent ?? 0) +
          activeChestEffects.dodgeRateBonusPercent +
          activeLeggingsEffects.dodgeRateBonusPercent +
          (shadowmoonStealthActive
            ? (leggingsAbility?.effects.moonStalkerStealthDodgeBonusPercent ??
              25)
            : 0) +
          activeWeaponBuffBonuses.dodgeRateBonusPercent +
          moonStalkerEchoStacksForEnemyTurn * 5 +
          stormSwordSoulChestStacksAfterAction *
            (chestAbility?.effects.stormChestDodgePercentPerStack ?? 3) +
          targetAccuracyReductionPercent +
          currentEnemyAccuracyReductionPercent +
          currentEnemyAttackDodgeBonusPercent
      ) *
      (1 - (monster.dodgeIgnorePercent ?? 0) / 100);
    const galeSetEvasionTriggered = Boolean(
      battleActiveLegendarySetBonuses.gale &&
        battle.turn - (battle.galeSetLastEvasionTurn ?? 0) >= 5 &&
        !statusTick.frozen &&
        !finalBossRestingThisTurn
    );
    const playerDodges =
      statusTick.frozen || finalBossRestingThisTurn || galeSetEvasionTriggered
        ? false
        : Math.random() < effectivePlayerDodgeRate / 100;
    const playerEvadedBeforeLethalCheck =
      playerDodges || galeSetEvasionTriggered;
    const voidPhaseCooldownReductionTriggered = Boolean(
      chestAbility?.id === "void-phase-chest" &&
        playerEvadedBeforeLethalCheck &&
        canTriggerVoidPhaseCooldownReduction(
          battle.turn,
          battle.voidChestLastCooldownReductionTurn,
          chestAbility.effects.voidArmorCooldownReductionCooldownTurns ?? 3
        )
    );
    if (voidPhaseCooldownReductionTriggered) {
      Object.assign(
        nextSkillCooldowns,
        reduceSkillCooldownsByTurns(nextSkillCooldowns, 1)
      );
    }
    const monsterCritical =
      !statusTick.frozen &&
      !finalBossRestingThisTurn &&
      !dawnWardenSwordTriggered &&
      !titanSwordStunTriggered &&
      !stormLeggingsStunTriggered &&
      !(monsterDisarmed && !monsterUsesSkill) &&
      !playerEvadedBeforeLethalCheck &&
      Math.random() < (targetGroupMember?.critRate ?? monster.critRate) / 100;
    const titanAweTriggered = Boolean(
      helmetAbility?.id === "titan-awe" && monsterCritical
    );
    const titanAweTurnsRemaining = titanAweTriggered
      ? (helmetAbility?.effects.titanAweDurationTurns ?? 3)
      : Math.max(0, (battle.mythicHelmetAweTurnsRemaining ?? 0) - 1);
    const groupDamage = battle.groupMembers
      ? getLivingMonsterGroupMembers(battle.groupMembers).reduce((total, member) => {
          const attack = member.damage ?? Math.max(1, Math.round(monster.damage / 2));
          const memberStatuses = getMonsterStatusesForTarget(statusesBeforeTick, member.id);
          const attackReductionFlat = memberStatuses.reduce(
            (sum, status) => sum + (status.attackPowerReductionFlat ?? 0),
            0
          );
          const outgoingReductionPercent = Math.min(80, memberStatuses.reduce(
            (sum, status) => sum + (status.outgoingDamageReductionPercent ?? 0),
            0
          ));
          return total + Math.max(1, Math.round(
            Math.max(1, attack - attackReductionFlat) *
              (1 - outgoingReductionPercent / 100)
          ));
        }, 0)
      : getEffectiveMonsterAttackPower(monster.damage, statusesBeforeTick, targetGroupMember?.id);
    const finalBossAttackAttempted = Boolean(
      isFinalBoss &&
        !finalBossRestingThisTurn &&
        !statusTick.frozen &&
        !monsterStunned &&
        !dawnWardenSwordTriggered &&
        !titanSwordStunTriggered &&
        !stormLeggingsStunTriggered &&
        !(monsterDisarmed && !monsterUsesSkill)
    );
    const finalBossDodgeVulnerabilityTriggered =
      finalBossAttackAttempted && playerEvadedBeforeLethalCheck;
    const finalBossTurnStateUpdates = isFinalBoss
      ? {
          finalBossAttacksSinceRest: getFinalBossAttacksSinceRestAfterTurn(
            battle.finalBossAttacksSinceRest ?? 0,
            finalBossRestingThisTurn,
            finalBossAttackAttempted
          ),
          finalBossDamageVulnerabilityTurnsRemaining:
            getFinalBossDamageVulnerabilityTurnsAfterTurn(
              battle.finalBossDamageVulnerabilityTurnsRemaining ?? 0,
              finalBossDodgeVulnerabilityTriggered
            ),
        }
      : {};
    const incomingBaseDamage =
      statusTick.frozen ||
      monsterStunned ||
      finalBossRestingThisTurn ||
      dawnWardenSwordTriggered ||
      titanSwordStunTriggered ||
      stormLeggingsStunTriggered ||
      (monsterDisarmed && !monsterUsesSkill)
        ? 0
        : failedRequirement
          ? Math.round(groupDamage * 2 * monsterAttackMultiplier)
          : Math.round(groupDamage * monsterAttackMultiplier);
    const effectivePlayerDefense = Math.round(
      battleAbilities.defense *
        (1 +
          (activeHelmetEffects.defenseBonusPercent +
            activeChestEffects.defenseBonusPercent +
            activeLeggingsEffects.defenseBonusPercent +
            (helmetAbility?.id === "azure-dragon-helmet" &&
            healthAfterPlayerStatus > battleAbilities.health * 0.6
              ? (helmetAbility.effects
                  .azureDragonDefenseBonusAbove60HealthPercent ?? 10)
              : 0) +
            mythicCalibrationStacks *
              (helmetAbility?.effects.lawCalibrationStatBonusPercent ?? 10)) /
            100)
    );
    const reducedDamage =
      incomingBaseDamage <= 0
        ? 0
        : Math.max(
            1,
            incomingBaseDamage - getDefenseReduction(effectivePlayerDefense)
          );
    const fortressReductionPercent = chestAbility?.id === "eternal-fortress-chest"
      ? eternalFortressRockStacksForTurn * (chestAbility.effects.eternalFortressDamageReductionPercentPerStack ?? 2) +
        (eternalFortressRockStacksForTurn >= (chestAbility.effects.eternalFortressMaxStacks ?? 10) ? (chestAbility.effects.eternalFortressMaxStackDamageReductionPercent ?? 10) : 0)
      : 0;
    const equipmentResistancePercent = incomingMonsterDamageType === "魔法"
      ? activeHelmetEffects.magicResistancePercent + fortressReductionPercent +
        activeChestEffects.magicResistancePercent +
        activeLeggingsEffects.magicResistancePercent +
        (battleActiveLegendarySetBonuses.mountain
          ? MOUNTAIN_SET_BONUS.resistancePercent
          : 0) +
        (leviathanLowHealth
          ? (amuletAbility?.effects.leviathanLowHealthResistancePercent ?? 20)
          : 0)
      : activeHelmetEffects.physicalResistancePercent +
        fortressReductionPercent +
        activeChestEffects.physicalResistancePercent +
        activeLeggingsEffects.physicalResistancePercent +
        (battleActiveLegendarySetBonuses.mountain
          ? MOUNTAIN_SET_BONUS.resistancePercent
          : 0) +
        (leviathanLowHealth
          ? (amuletAbility?.effects.leviathanLowHealthResistancePercent ?? 20)
          : 0);
    const azureDragonChestTriggered = Boolean(
      chestAbility?.id === "azure-dragon-chest" &&
        incomingBaseDamage > 0 &&
        !playerEvadedBeforeLethalCheck &&
        rollPercentChance(
          chestAbility.effects.azureDragonChestProcChancePercent ?? 25
        )
    );
    const targetOutgoingDamageReductionPercent = Math.min(
      80,
      (battle.groupMembers
        ? 0
        : targetMonsterStatuses.reduce(
            (total, status) => total + (status.outgoingDamageReductionPercent ?? 0),
            0
          )) +
        (azureDragonChestTriggered
          ? (chestAbility?.effects.azureDragonEnemyDamageReductionPercent ?? 15)
          : 0)
    );
    const stormChestSingleTargetDamageReductionPercent =
      chestAbility?.id === "storm-sword-soul-chest" &&
      stormSwordSoulChestStacksAfterAction >=
        (chestAbility.effects.stormChestMaxStacks ?? 5) &&
      (!battle.groupMembers ||
        getLivingMonsterGroupMembers(battle.groupMembers).length <= 1)
        ? (chestAbility.effects
            .stormChestSingleTargetDamageReductionAtMaxStacks ?? 15)
        : 0;
    const ironGuardDamageReductionPercent = incomingMonsterDamageType === "物理"
      ? weaponPassiveState.ironGuardStacks *
        (weaponAbility?.effects.ironGuardDamageReductionPercentPerStack ?? 10)
      : 0;
    const incomingDamageReductionPercent = capCombinedDamageModifierPercent([
      battleCombatStats.damageReductionPercent ?? 0,
      activeBuff?.damageReductionPercent ?? 0,
      (battle.shopElixirIds ?? []).includes("guard-elixir") ? 10 : 0,
      equipmentResistancePercent,
      battleTitanBastionTwoPieceActive ? 20 : 0,
      dawnArmorStacksAtStart *
        (chestAbility?.effects.dawnArmorDamageReductionPercentPerStack ?? 0),
      activeHelmetEffects.enemyDamageReductionPercent,
      activeChestEffects.enemyDamageReductionPercent,
      targetOutgoingDamageReductionPercent,
      titanAweTurnsRemaining > 0
        ? (helmetAbility?.effects.titanAweEnemyAttackReductionPercent ?? 15)
        : 0,
      myriadShieldAtStart > 0
        ? (helmetAbility?.effects.myriadShieldDamageReductionPercent ?? 15)
        : 0,
      stormChestSingleTargetDamageReductionPercent,
      ironGuardDamageReductionPercent,
      (amuletAbility?.id === "cosmic-heart-authority"
        ? (battle.cosmicHeartMythicCount ?? 0) *
          (amuletAbility.effects.cosmicHeartDamageReductionPerMythicPercent ?? 3)
        : 0),
      (amuletAbility?.id === "avalon-sacred-heart"
        ? (battle.mythicRelicState?.avalon.stacks ?? 0) *
          (amuletAbility.effects.avalonDamageReductionPerStackPercent ?? 5)
        : 0),
      battleActiveLegendarySetBonuses.mountain
        ? MOUNTAIN_SET_BONUS.damageReductionPercent
        : 0,
    ]);
    const baseDamageReductionMultiplier =
      1 - incomingDamageReductionPercent / 100;
    const criticalDamageReductionMultiplier =
      getCappedDamageReductionMultiplier([
        incomingDamageReductionPercent,
        helmetAbility?.id === "titan-awe"
          ? (helmetAbility.effects.titanAweCritDamageReductionPercent ?? 50)
          : 0,
      ]);
    const buffReducedDamage =
      reducedDamage <= 0
        ? 0
        : Math.max(
            1,
            Math.ceil(
              reducedDamage *
                baseDamageReductionMultiplier *
                (battleActiveLegendarySetBonuses.asura ? 1.2 : 1) *
                ((battle.shadowmoonAfterimageTurns ?? 0) > 0
                  ? 1 -
                    (chestAbility?.effects.moonStalkerAfterimageDamageReductionPercent ?? 20) / 100
                  : 1) *
                (shadowmoonStealthActive
                  ? 1 +
                    (leggingsAbility?.effects
                      .moonStalkerStealthDamageTakenBonusPercent ?? 30) /
                      100
                  : 1)
            )
          );
    const calculatedIncomingDamageTaken =
      titanBastionInvincibleAtStart || genesisChestInvulnerableAtStart || statusTick.frozen
        ? 0
        : playerEvadedBeforeLethalCheck
          ? 0
          : monsterCritical
            ? Math.ceil(
                ((buffReducedDamage *
                  (targetGroupMember?.critDamage ?? monster.critDamage)) /
                  100) *
                  (criticalDamageReductionMultiplier /
                    baseDamageReductionMultiplier)
              )
            : buffReducedDamage;
    const titanEarthPulse =
      leggingsAbility?.id === "titan-earth-pulse-leggings" && calculatedIncomingDamageTaken > 0
        ? rollTitanEarthPulse(calculatedIncomingDamageTaken, battleAbilities.defense, Math.random())
        : { triggered: false, incomingDamage: calculatedIncomingDamageTaken, reflectedDamage: 0 };
    const incomingDamageTaken = titanEarthPulse.incomingDamage;
    const earthPulseReflectDamage = titanEarthPulse.triggered
      ? Math.max(
          0,
          Math.round(titanEarthPulse.reflectedDamage) -
            getDefenseReduction(targetDefenseAfterDebuff)
        )
      : 0;
    const deepSeaStarCoreTriggered = Boolean(
      amuletAbility?.id === "deep-sea-star-core" &&
        !battle.deepSeaStarCoreUsed &&
        healedPlayerHealth - incomingDamageTaken <
          battleAbilities.health *
            ((amuletAbility.effects.deepSeaStarCoreHealthThresholdPercent ??
              40) /
              100)
    );
    const deepSeaStarCoreShieldGain = deepSeaStarCoreTriggered
      ? Math.floor(
          battleAbilities.health *
            ((amuletAbility?.effects.deepSeaStarCoreShieldMaxHealthPercent ??
              10) /
              100)
        )
      : 0;
    const unmitigatedDamageTaken = titanBastionInvincibleAtStart
      ? 0
      : incomingDamageTaken + reflectedDamage;
    const dawnWardenShieldAtStart =
      (battle.dawnWardenShieldTurnsRemaining ?? 0) > 0
        ? (battle.dawnWardenShield ?? 0)
        : 0;
    const dawnWardenShieldResolution = resolveStarCoreShieldDamage(
      dawnWardenShieldAtStart,
      unmitigatedDamageTaken
    );
    const azureDragonShieldResolution = resolveStarCoreShieldDamage(
      azureDragonShieldAfterStatus,
      dawnWardenShieldResolution.damageRemaining
    );
    const titanHelmetIncomingShieldResolution = resolveStarCoreShieldDamage(
      titanHelmetShieldAfterStatus,
      azureDragonShieldResolution.damageRemaining
    );
    const titanGuardianIncomingShieldResolution = resolveStarCoreShieldDamage(
      titanGuardianShieldAfterStatus,
      titanHelmetIncomingShieldResolution.damageRemaining
    );
    const titanStaffIncomingShieldResolution = resolveStarCoreShieldDamage(
      titanStaffShieldAfterStatus + titanStaffShieldGain,
      titanGuardianIncomingShieldResolution.damageRemaining
    );
    const starCoreIncomingShieldResolution = resolveStarCoreShieldDamage(
      starCoreShieldAfterSkillCast,
      titanStaffIncomingShieldResolution.damageRemaining
    );
    const starCoreShieldAfterTurn = expireStarCoreShieldAtTurnEnd(
      starCoreIncomingShieldResolution.shieldRemaining,
      amuletAbility?.effects.starCoreShieldDurationTurns ?? 1
    );
    const astralIncomingShieldResolution = resolveStarCoreShieldDamage(
      astralSageShieldAfterStatus + deepSeaStarCoreShieldGain,
      starCoreIncomingShieldResolution.damageRemaining
    );
    const shopShieldAtStart =
      (battle.shopShieldTurnsRemaining ?? 0) > 0 ? battle.shopShield ?? 0 : 0;
    const shopShieldResolution = resolveStarCoreShieldDamage(
      shopShieldAtStart,
      astralIncomingShieldResolution.damageRemaining
    );
    const creationCoreShieldResolution = resolveStarCoreShieldDamage(
      creationCoreStatusShieldResolution.shieldRemaining, shopShieldResolution.damageRemaining
    );
    const myriadShieldResolution = resolveStarCoreShieldDamage(
      myriadShieldAtStart,
      creationCoreShieldResolution.damageRemaining
    );
    const potentialDivineShieldResolution = resolveDivineShieldDamage(
      chestAbility,
      statusShieldResolution.state,
      healedPlayerHealth,
      battleAbilities.health,
      myriadShieldResolution.damageRemaining,
      true
    );
    const shadowmoonEvasion = resolveShadowmoonLethalEvasion(
      leggingsAbility,
      healedPlayerHealth,
      potentialDivineShieldResolution.damageTaken
    );
    const divineShieldResolution = shadowmoonEvasion.triggered
      ? {
          ...potentialDivineShieldResolution,
          health: healedPlayerHealth,
          damageTaken: 0,
          absorbedDamage: 0,
          triggered: false,
          state: statusShieldResolution.state,
        }
      : potentialDivineShieldResolution;
    const damageTakenBeforeTitanSetProtection =
      divineShieldResolution.damageTaken;
    const titanSetLethalProtectionTriggered = Boolean(
      battleTitanBastionTwoPieceActive &&
        !titanBastionState.setLethalProtectionUsed &&
        !titanBastionInvincibleAtStart &&
        damageTakenBeforeTitanSetProtection > 0 &&
        healedPlayerHealth - damageTakenBeforeTitanSetProtection <= 0
    );
    const damageTaken = damageTakenBeforeTitanSetProtection;
    const dawnWardenShieldTriggered = Boolean(
      battleDawnWardenTwoPieceActive &&
        incomingDamageTaken > 0 &&
        !shadowmoonEvasion.triggered &&
        rollPercentChance(20)
    );
    const dawnWardenShieldTurnsRemainingAfterTurn = dawnWardenShieldTriggered
      ? 2
      : Math.max(0, (battle.dawnWardenShieldTurnsRemaining ?? 0) - 1);
    const dawnWardenShieldAfterTurn =
      dawnWardenShieldTurnsRemainingAfterTurn > 0
        ? (shadowmoonEvasion.triggered
            ? dawnWardenShieldAtStart
            : dawnWardenShieldResolution.shieldRemaining) +
          (dawnWardenShieldTriggered
            ? Math.floor(incomingDamageTaken * 0.5)
            : 0)
        : 0;
    const dawnWardenReflectionDamage =
      battleDawnWardenFourPieceActive && damageTaken > 0
        ? Math.floor(damageTaken * 0.1)
        : 0;
    const titanHelmetShieldTriggered = Boolean(
      helmetAbility?.id === "titan-bastion-helmet" && incomingDamageTaken > 0
    );
    const titanHelmetShieldTurnsRemainingAfterTurn = titanHelmetShieldTriggered
      ? (helmetAbility?.effects.titanHelmetShieldDurationTurns ?? 3)
      : Math.max(0, titanBastionState.helmetShieldTurnsRemaining - 1);
    const titanHelmetShieldAfterTurn =
      titanHelmetShieldTurnsRemainingAfterTurn > 0
        ? resolveNonStackingShield(
            shadowmoonEvasion.triggered
              ? titanHelmetShieldAfterStatus
              : titanHelmetIncomingShieldResolution.shieldRemaining,
            Math.floor(
              incomingDamageTaken *
                ((helmetAbility?.effects.titanHelmetShieldFromDamagePercent ??
                  5) /
                  100)
            ),
            titanHelmetShieldTriggered
          )
        : 0;
    const titanGuardianHitCountAfterHit =
      incomingDamageTaken > 0
        ? titanBastionState.guardianHitCount + 1
        : titanBastionState.guardianHitCount;
    const titanGuardianShieldTriggered = Boolean(
      chestAbility?.id === "titan-bastion-chest" &&
        incomingDamageTaken > 0 &&
        titanGuardianHitCountAfterHit >=
          (chestAbility.effects.titanChestHitsToTrigger ?? 4) &&
        titanBastionState.guardianCooldownTurnsRemaining <= 0
    );
    const titanGuardianHitCountAfterTurn = titanGuardianShieldTriggered
      ? 0
      : titanGuardianHitCountAfterHit;
    const titanGuardianCooldownTurnsRemainingAfterTurn =
      titanGuardianShieldTriggered
        ? (chestAbility?.effects.titanChestCooldownTurns ?? 5)
        : Math.max(0, titanBastionState.guardianCooldownTurnsRemaining - 1);
    const titanGuardianShieldTurnsRemainingAfterTurn =
      titanGuardianShieldTriggered
        ? (chestAbility?.effects.titanChestShieldDurationTurns ?? 2)
        : Math.max(0, titanBastionState.guardianShieldTurnsRemaining - 1);
    const titanGuardianShieldGain = titanGuardianShieldTriggered
      ? Math.floor(
          titanBastionTotalDefense *
            ((chestAbility?.effects.titanChestShieldDefenseMultiplier ??
              100) /
              100)
        )
      : 0;
    const titanGuardianShieldAfterTurn =
      titanGuardianShieldTurnsRemainingAfterTurn > 0
        ? chestAbility?.effects.titanChestShieldNonStacking
          ? resolveNonStackingShield(
              shadowmoonEvasion.triggered
                ? titanGuardianShieldAfterStatus
                : titanGuardianIncomingShieldResolution.shieldRemaining,
              titanGuardianShieldGain,
              titanGuardianShieldTriggered
            )
          : (shadowmoonEvasion.triggered
              ? titanGuardianShieldAfterStatus
              : titanGuardianIncomingShieldResolution.shieldRemaining) +
            titanGuardianShieldGain
        : 0;
    const titanStaffShieldTurnsRemainingAfterTurn = titanBastionStaffCast
      ? (weaponAbility?.effects.titanStaffEffectDurationTurns ?? 2)
      : Math.max(0, titanBastionState.staffShieldTurnsRemaining - 1);
    const titanStaffShieldAfterTurn =
      titanStaffShieldTurnsRemainingAfterTurn > 0
        ? (shadowmoonEvasion.triggered
            ? titanStaffShieldAfterStatus
            : titanStaffIncomingShieldResolution.shieldRemaining) +
          titanStaffShieldGain
        : 0;
    const titanStaffFieldTurnsRemainingAfterTurn = titanBastionStaffCast
      ? Math.max(
          0,
          (weaponAbility?.effects.titanStaffEffectDurationTurns ?? 2) - 1
        )
      : Math.max(0, titanBastionState.staffFieldTurnsRemaining - 1);
    const titanSetInvincibilityTurnsRemainingAfterTurn =
      titanSetLethalProtectionTriggered
        ? 1
        : titanBastionInvincibleAtStart
          ? Math.max(0, titanBastionState.setInvincibilityTurnsRemaining - 1)
          : 0;
    const titanBastionStateAfterTurn: TitanBastionBattleState = {
      helmetShield: titanHelmetShieldAfterTurn,
      helmetShieldTurnsRemaining: titanHelmetShieldTurnsRemainingAfterTurn,
      guardianHitCount: titanGuardianHitCountAfterTurn,
      guardianCooldownTurnsRemaining:
        titanGuardianCooldownTurnsRemainingAfterTurn,
      guardianShield: titanGuardianShieldAfterTurn,
      guardianShieldTurnsRemaining: titanGuardianShieldTurnsRemainingAfterTurn,
      staffShield: titanStaffShieldAfterTurn,
      staffShieldTurnsRemaining: titanStaffShieldTurnsRemainingAfterTurn,
      staffFieldTurnsRemaining: titanStaffFieldTurnsRemainingAfterTurn,
      setInvincibilityTurnsRemaining:
        titanSetInvincibilityTurnsRemainingAfterTurn,
      setLethalProtectionUsed:
        titanBastionState.setLethalProtectionUsed ||
        titanSetLethalProtectionTriggered,
    };
    const astralSageShieldAfterTurn =
      (shadowmoonEvasion.triggered
        ? astralSageShieldAfterStatus + deepSeaStarCoreShieldGain
        : astralIncomingShieldResolution.shieldRemaining) +
      (chestAbility?.id === "astral-sage-chest" && damageTaken > 0
        ? Math.floor(
            damageTaken *
              ((chestAbility.effects.astralSageChestShieldConversionPercent ??
                5) /
                100)
          )
        : 0);
    const shopShieldTurnsRemainingAfterTurn = Math.max(
      0,
      (battle.shopShieldTurnsRemaining ?? 0) - 1
    );
    const shopShieldAfterTurn =
      shopShieldTurnsRemainingAfterTurn > 0
        ? shopShieldResolution.shieldRemaining
        : 0;
    const mythicHelmetShieldAfterTurn =
      helmetAbility?.id === "myriad-cosmos"
        ? myriadShieldResolution.shieldRemaining
        : 0;
    const azureDragonShieldTurnsRemainingAfterTurn =
      azureDragonShieldTriggeredAtStart
        ? Math.max(
            0,
            (helmetAbility?.effects.azureDragonShieldDurationTurns ?? 3) - 1
          )
        : Math.max(0, (battle.azureDragonShieldTurnsRemaining ?? 0) - 1);
    const azureDragonShieldAfterTurn =
      azureDragonShieldTurnsRemainingAfterTurn > 0
        ? azureDragonShieldResolution.shieldRemaining
        : 0;
    const playerEvaded =
      playerDodges || galeSetEvasionTriggered || shadowmoonEvasion.triggered;
    const voidRiftResolution = resolveVoidRiftEvasion(
      mythicLeggingsState.voidRift,
      leggingsAbility?.id === "void-rift-leggings" && playerEvaded,
      basePlayerDamage
    );
    const voidRiftCounterDamage = voidRiftResolution.counterDamage > 0
      ? Math.max(
          1,
          Math.round(voidRiftResolution.counterDamage) -
            getDefenseReduction(targetDefenseAfterDebuff)
        )
      : 0;
    const titanDaggerCounterTriggered = Boolean(
      weaponAbility?.id === "titan-bastion-dagger" &&
        (playerEvaded || incomingDamageTaken > 0) &&
        rollPercentChance(
          weaponAbility.effects.titanDaggerCounterChancePercent ?? 25
        )
    );
    const titanDaggerCounterDamage = titanDaggerCounterTriggered
      ? Math.max(
          1,
          Math.round(
            Math.max(
              1,
              titanBastionTotalDefense *
                ((weaponAbility?.effects
                  .titanDaggerCounterDamageDefensePercent ?? 200) /
                  100) -
                getDefenseReduction(targetDefenseAfterDebuff)
            ) *
              (1 - targetPhysicalResistance / 100)
          )
        )
      : 0;
    const stormLeggingsEvasionTriggered = Boolean(
      leggingsAbility?.id === "storm-sword-soul-leggings" && playerEvaded
    );
    const azureDragonLeggingsEvasionTriggered = Boolean(
      leggingsAbility?.id === "azure-dragon-leggings" && playerEvaded
    );
    const moonStalkerCounterTriggered = rollMoonStalkerCounter(
      weaponAbility?.id === "moon-stalker-sword" && playerEvaded,
      weaponAbility?.effects.moonStalkerSwordCounterChancePercent ?? 50
    );
    const moonStalkerCounterDamage = moonStalkerCounterTriggered
      ? calculateMoonStalkerCounterDamage(
          battleAbilities.strength,
          weaponAbility?.effects.moonStalkerSwordCounterDamagePercentStrength ?? 60,
          targetDefenseAfterDebuff,
          targetPhysicalResistance,
          battle.moonStalkerCounterStacks ?? 0,
          weaponAbility?.effects
            .moonStalkerSwordCounterDamageBonusPerSuccessPercent ?? 5
        )
      : 0;
    const shadowmoonAfterimageTurnsAfterTurn =
      chestAbility?.id === "moon-stalker-chest"
        ? playerEvaded
          ? (chestAbility.effects.moonStalkerEffectDurationTurns ?? 1)
          : incomingDamageTaken > 0
            ? 0
            : (battle.shadowmoonAfterimageTurns ?? 0)
        : 0;
    const shadowmoonDodgeHealing =
      chestAbility?.id === "moon-stalker-chest" && playerEvaded
        ? Math.floor(
            battleAbilities.health *
              ((chestAbility.effects.moonStalkerDodgeHealMaxHealthPercent ??
                3) /
                100)
          )
        : 0;
    const finalIncomingDamageTaken =
      shadowmoonEvasion.triggered || titanSetLethalProtectionTriggered
        ? 0
        : incomingDamageTaken;
    const dawnArmorStacksAfterTurn =
      chestAbility?.id === "dawn-guardian-armor"
        ? Math.min(
            chestAbility.effects.dawnArmorMaxStacks ?? 5,
            dawnArmorStacksAtStart + (damageTaken > 0 ? 1 : 0)
          )
        : 0;
    const groupRetaliationDamageResult = nextGroupMembers
      ? applyMonsterGroupDamage(
          nextGroupMembers,
          moonStalkerCounterDamage +
            dawnWardenReflectionDamage +
            titanDaggerCounterDamage +
            earthPulseReflectDamage +
            voidRiftCounterDamage,
          targetGroupMember?.id
        )
      : undefined;
    const groupMembersAfterDawnReflection = groupRetaliationDamageResult?.members;
    const lifestealMonster = groupMembersAfterDawnReflection?.find(
      member => member.health > 0
    );
    const targetHealingReceivedReductionPercent = Math.min(
      100,
      getMonsterStatusesForTarget(
        statusesBeforeTick,
        lifestealMonster?.id ?? targetGroupMember?.id
      ).reduce(
        (total, status) =>
          total + (status.healingReceivedReductionPercent ?? 0),
        0
      )
    );
    const monsterLifestealPercent =
      lifestealMonster?.lifestealPercent ??
      targetGroupMember?.lifestealPercent ??
      monster.lifestealPercent ??
      0;
    const monsterLifestealHealing =
      finalIncomingDamageTaken > 0
        ? Math.floor(
            finalIncomingDamageTaken *
              (monsterLifestealPercent / 100) *
              (1 - targetHealingReceivedReductionPercent / 100)
          )
        : 0;
    const monsterGroupMemberToHealId =
      groupMembersAfterDawnReflection?.find(
        member => member.id === targetGroupMember?.id && member.health > 0
      )?.id ?? lifestealMonster?.id;
    let sunEmberDamageApplied = 0;
    const groupMembersAfterLifesteal = groupMembersAfterDawnReflection?.map(
      member => {
        const healedHealth =
          member.id === monsterGroupMemberToHealId
            ? Math.min(member.maxHealth, member.health + monsterLifestealHealing)
            : member.health;
        const burnDamage =
          leggingsAbility?.id === "sun-ember-leggings"
            ? getSunEmberBurnDamage(
                battleAbilities.strength,
                mythicLeggingsState.burnByEnemy[member.id] ?? 0
              )
            : 0;
        const appliedBurnDamage = Math.min(Math.max(0, healedHealth), burnDamage);
        sunEmberDamageApplied += appliedBurnDamage;
        return { ...member, health: Math.max(0, healedHealth - appliedBurnDamage) };
      }
    );
    const monsterHealthAfterLifesteal = groupMembersAfterLifesteal
      ? groupMembersAfterLifesteal.reduce(
          (total, member) => total + member.health,
          0
        )
      : Math.max(
          0,
          Math.min(
            monster.health,
          monsterHealth +
              monsterLifestealHealing -
              moonStalkerCounterDamage -
              dawnWardenReflectionDamage -
              titanDaggerCounterDamage -
              earthPulseReflectDamage -
              voidRiftCounterDamage -
              sunEmberBurnTickDamage
          )
        );
    const singleMonsterHealthBeforeBurn = Math.max(
      0,
      Math.min(
        monster.health,
        monsterHealth +
          monsterLifestealHealing -
          moonStalkerCounterDamage -
          dawnWardenReflectionDamage -
          titanDaggerCounterDamage -
          earthPulseReflectDamage -
          voidRiftCounterDamage
      )
    );
    const retaliationDamageApplied =
      groupRetaliationDamageResult?.totalDamageApplied ??
      Math.min(
        Math.floor(
          sumCombatDamage(
            moonStalkerCounterDamage,
            dawnWardenReflectionDamage,
            titanDaggerCounterDamage,
            earthPulseReflectDamage,
            voidRiftCounterDamage
          )
        ),
        Math.max(0, Math.min(monster.health, monsterHealth))
      );
    const actualSunEmberDamageApplied = groupMembersAfterLifesteal
      ? sunEmberDamageApplied
      : Math.min(singleMonsterHealthBeforeBurn, sunEmberBurnTickDamage);
    const turnDamageDealt = sumCombatDamage(
      appliedDamage,
      retaliationDamageApplied,
      actualSunEmberDamageApplied
    );
    const nextPlayerStatuses =
      leggingsAbility?.effects.titanLeggingsImmuneToNegativeStatuses
        ? []
        : applyBattleStatusEffects(
            playerStatusTick.statuses,
            monsterUsesSkill &&
              monster.elementalAttack &&
              finalIncomingDamageTaken > 0
              ? [
                  {
                    element: monster.elementalAttack.element,
                    kind: "燃燒",
                    chance: 1,
                    durationTurns: monster.elementalAttack.durationTurns,
                    damagePerTurn: 0,
                    damagePercentOfSkill: monster.elementalAttack.damagePercent,
                    damageReductionPercent:
                      monster.elementalAttack.damageReductionPercent,
                  },
                ]
              : [],
            finalIncomingDamageTaken
          );
    const calibratedPlayerStatuses = mythicCalibrationTriggered
      ? nextPlayerStatuses.filter((_, index) => index > 0)
      : nextPlayerStatuses;
    const burnApplied = Boolean(
      monsterUsesSkill &&
        monster.elementalAttack &&
        finalIncomingDamageTaken > 0
    );
    const nextArcherDodgeFailStacks = battleIsArcher
      ? getNextArcherDodgeFailStacks(battleArcherDodgeFailStacks, playerEvaded)
      : 0;
    const nextArcherTalentBonuses = getArcherTalentBonuses(
      nextArcherDodgeFailStacks
    );
    const archerTalentLog = battleIsArcher
      ? playerEvaded
        ? "（游擊本能觸發：閃避成功，累積加成重置）"
        : `（游擊本能累積 ${nextArcherDodgeFailStacks} 層：攻擊 +${nextArcherTalentBonuses.attackPercent}%、閃避 +${nextArcherTalentBonuses.dodgePercent}%）`
      : "";
    const galeLeggingEvasionTriggered =
      leggingsAbility?.id === "gale-leggings" && playerEvaded;
    const nextLeggingsPassiveState: LeggingPassiveBattleState = {
      ...leggingsPassiveStateAfterPlayerAction,
      nextGaleAttackBonusDamage: galeLeggingEvasionTriggered
        ? Math.round(
            battleAbilities.strength *
              ((leggingsAbility?.effects.galeNextAttackBonusPercentStrength ??
                120) /
                100)
          )
        : leggingsPassiveStateAfterPlayerAction.nextGaleAttackBonusDamage,
      stormNextAttackBonusDamage: stormLeggingsEvasionTriggered
        ? Math.round(
            battleAbilities.strength *
              ((leggingsAbility?.effects
                .stormLeggingsBonusDamagePercentStrength ?? 50) /
                100)
          )
        : isDamageAction && damageType === "物理"
          ? 0
          : leggingsPassiveStateAfterPlayerAction.stormNextAttackBonusDamage,
      azureDragonNextAttackBonusDamage: azureDragonLeggingsEvasionTriggered
        ? Math.round(
            (battleAbilities.strength + battleAbilities.intelligence) *
              ((leggingsAbility?.effects
                .azureDragonLeggingsBonusDamagePercentStrengthAndIntelligence ??
                30) /
                100)
          )
        : isDamageAction
          ? 0
          : leggingsPassiveStateAfterPlayerAction.azureDragonNextAttackBonusDamage,
    };
    const windComboResult = resolveSlayingWindHit(
      mythicLeggingsState.windCombo,
      windComboTargetId,
      0,
      leggingsAbility?.id === "slaying-wind-combo-leggings" &&
        isDamageAction && weaponHitLanded
    );
    const skillsReadyForWindReduction = Object.entries(nextSkillCooldowns)
      .filter(([, turnsRemaining]) => turnsRemaining > 0)
      .map(([skillId]) => skillId)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    if (windComboResult.comboTriggered) {
      for (const skillId of skillsReadyForWindReduction) {
        nextSkillCooldowns[skillId] = Math.max(
          0,
          (nextSkillCooldowns[skillId] ?? 0) - 1
        );
      }
    }
    const mythicLeggingsStateAfterAction: MythicLeggingsState = {
      ...mythicLeggingsState,
      creationSky:
        leggingsAbility?.id === "creation-sky-leggings"
          ? advanceCreationSkyTurn(mythicLeggingsState.creationSky)
          : mythicLeggingsState.creationSky,
      starChart: starChartStateThisTurn,
      voidRift:
        leggingsAbility?.id === "void-rift-leggings"
          ? leggingsAbility && playerEvaded
            ? voidRiftResolution.state
            : advanceVoidRiftTurn(mythicLeggingsState.voidRift)
          : mythicLeggingsState.voidRift,
      windCombo:
        leggingsAbility?.id === "slaying-wind-combo-leggings"
          ? windComboResult.state
          : mythicLeggingsState.windCombo,
      burnByEnemy:
        leggingsAbility?.id === "sun-ember-leggings"
          ? applySunEmberAtActionEnd(
              mythicLeggingsState.burnByEnemy,
              battle.groupMembers
                ? getLivingMonsterGroupMembers(battle.groupMembers).map(
                    member => member.id
                  )
                : [monster.id]
            )
          : mythicLeggingsState.burnByEnemy,
    };
    const divineShieldTriggered =
      statusShieldResolution.triggered || divineShieldResolution.triggered;
    const divineShieldAbsorbedDamage =
      statusShieldResolution.absorbedDamage +
      divineShieldResolution.absorbedDamage;
    const nextDodgeCounterState = resolveDodgeCounterState(
      chestAbility,
      {
        guaranteedCrit: Boolean(battle.nextAttackGuaranteedCrit),
        damageBonusPercent: battle.nextAttackDamageBonusPercent ?? 0,
      },
      playerEvaded,
      actualDamageDealt > 0
    );
    if (helmetAbility?.id === "void-gaze" && playerEvaded) {
      nextDodgeCounterState.guaranteedCrit = true;
    }
    const nextGaleStacks =
      chestAbility?.id === "gale-dancer"
        ? resolveGaleStackCount(
            battle.galeStacks ?? 0,
            playerEvaded,
            chestAbility.effects.galeMaxStacks
          )
        : (battle.galeStacks ?? 0);
    const phantomStepTriggered = Boolean(
      weaponAbility?.id === "phantom-step-dagger" && playerEvaded
    );
    const enemyAttackResolved = !statusTick.frozen;
    const ironGuardActionUsed = Boolean(
      weaponAbility?.id === "iron-guard-sword" &&
        !actionLocked &&
        (!selectedSkill ||
          (selectedSkill.effectType === "damage" &&
            selectedSkill.damageType === "物理"))
    );
    const ironGuardProcTriggered = Boolean(
      ironGuardActionUsed &&
        rollPercentChance(
          weaponAbility?.effects.ironGuardProcChancePercent ?? 50
        )
    );
    const ironGuardStackTurns = advanceIronGuardStacks(
      weaponPassiveState.ironGuardStackTurns ??
        Array.from({ length: weaponPassiveState.ironGuardStacks }, () => 3),
      ironGuardProcTriggered,
      weaponAbility?.effects.ironGuardMaxStacks ?? 2,
      weaponAbility?.effects.ironGuardDurationTurns ?? 3
    );
    const nextWeaponPassiveState: WeaponPassiveBattleState = {
      ...weaponPassiveStateAfterPlayerAction,
      ironGuardStacks: ironGuardStackTurns.length,
      ironGuardStackTurns,
      enemyAccuracyReductionNextPercent: enemyAttackResolved
        ? 0
        : weaponPassiveState.enemyAccuracyReductionNextPercent +
          (moonstringArrowShot
            ? (weaponAbility?.effects
                .moonstringNextEnemyAccuracyReductionPercent ?? 15)
            : 0),
      nextEnemyAttackDodgeBonusPercent: enemyAttackResolved
        ? 0
        : weaponPassiveState.nextEnemyAttackDodgeBonusPercent +
          (moonshadowTriggered
            ? (weaponAbility?.effects.moonshadowDodgeRateBonusPercent ?? 10)
            : 0),
    };
    const nextAttackCritRateBonusPercent =
      (actualDamageDealt > 0
        ? 0
        : (battle.nextAttackCritRateBonusPercent ?? 0)) +
      (phantomStepTriggered
        ? (weaponAbility?.effects.phantomStepNextAttackCritRateBonusPercent ??
          50)
        : 0);
    const nextAttackDefensePiercePercent =
      (actualDamageDealt > 0
        ? 0
        : (battle.nextAttackDefensePiercePercent ?? 0)) +
      (phantomStepTriggered
        ? (weaponAbility?.effects.phantomStepDefensePiercePercent ?? 20)
        : 0) +
      (battleMoonStalkerTwoPieceActive && playerEvaded ? 10 : 0) +
      (helmetAbility?.id === "void-gaze" && playerEvaded
        ? (helmetAbility.effects.voidGazeDefensePiercePercent ?? 15)
        : 0);
    const nextAttackDamageBonusPercent =
      nextDodgeCounterState.damageBonusPercent +
      (moonshadowTriggered
        ? (weaponAbility?.effects.moonshadowNextAttackDamageBonusPercent ?? 20)
        : 0) +
      (galeSetEvasionTriggered ? 50 : 0) +
      (astralSageVisionTriggered
        ? (helmetAbility?.effects.astralSageNextAttackDamageBonusPercent ?? 10)
        : 0) +
      (battleMoonStalkerTwoPieceActive && playerEvaded ? 15 : 0);
    const nextWeaponTimedBuffs = weaponTimedBuffsAfterPlayerAction;
    const oracleStunTriggered = Boolean(
      chestAbility?.effects.oracleStunEnemiesOnHitAtTurnEnd &&
        finalIncomingDamageTaken > 0
    );
    const medusaEyeEvasionTriggered = Boolean(
      amuletAbility?.id === "medusa-eye" &&
        playerEvaded &&
        rollMedusaEyeProc(amuletAbility, true)
    );
    const dawnStepDisarmTriggered = Boolean(
      leggingsAbility?.id === "dawn-guardian-step" &&
        finalIncomingDamageTaken > 0 &&
        rollPercentChance(
          leggingsAbility.effects.dawnStepDisarmChancePercent ?? 15
        )
    );
    const titanSetCrushTriggered = Boolean(
      battleTitanBastionFourPieceActive &&
        finalIncomingDamageTaken > 0 &&
        rollPercentChance(30)
    );
    const titanSetCrushStunTriggered = Boolean(
      titanSetCrushTriggered && rollPercentChance(50)
    );
    const monsterTurnEndEffects: SkillStatusEffect[] = [
      ...(oracleStunTriggered
        ? [
            {
              kind: "暈眩" as const,
              element: "奧術" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: 0,
            },
          ]
        : []),
      ...(medusaEyeEvasionTriggered
        ? [
            {
              kind: "石化" as const,
              element: "自然" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: 0,
            },
          ]
        : []),
      ...(dawnStepDisarmTriggered
        ? [
            {
              kind: "繳械" as const,
              element: "自然" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: 0,
              targetMonsterMemberId: targetGroupMember?.id,
            },
          ]
        : []),
      ...(moonStalkerCounterTriggered
        ? [
            {
              kind: "流血" as const,
              element: "自然" as const,
              chance: 1,
              durationTurns:
                weaponAbility?.effects.moonStalkerEffectDurationTurns ?? 3,
              damagePerTurn: Math.max(1, Math.round(moonStalkerCounterDamage * 0.05)),
              targetMonsterMemberId: targetGroupMember?.id,
              healingReceivedReductionPercent:
                weaponAbility?.effects
                  .moonStalkerSwordHealingReductionPercent ?? 50,
            },
          ]
        : []),
      ...(dawnWardenDaggerTriggered && weaponHitLanded
        ? [
            {
              kind: "光束殘影" as const,
              element: "奧術" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: Math.max(
                1,
                Math.floor(
                  basePlayerDamage *
                    ((weaponAbility?.effects
                      .dawnWardenDaggerEchoDamagePercentAttack ?? 30) /
                      100)
                )
              ),
              skipTickOnce: true,
            },
          ]
        : []),
      ...(azureDragonChestTriggered
        ? [
            {
              kind: "虛弱" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns:
                chestAbility?.effects.azureDragonChestDurationTurns ?? 2,
              damagePerTurn: 0,
              outgoingDamageReductionPercent:
                chestAbility?.effects.azureDragonEnemyDamageReductionPercent ??
                15,
              armorReductionPercent:
                chestAbility?.effects.azureDragonEnemyDefenseReductionPercent ??
                10,
            },
          ]
        : []),
      ...(stormLeggingsParalysisTriggered
        ? [
            {
              kind: "風雷麻痺" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns:
                leggingsAbility?.effects.stormLeggingsParalysisDurationTurns ??
                3,
              damagePerTurn: 0,
            },
          ]
        : []),
      ...(stormLeggingsStunTriggered
        ? [
            {
              kind: "暈眩" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: 0,
            },
          ]
        : []),
      ...(titanDaggerCounterTriggered
        ? [
            {
              kind: "虛弱" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns:
                weaponAbility?.effects.titanDaggerEffectDurationTurns ?? 2,
              damagePerTurn: 0,
              armorReductionPercent:
                weaponAbility?.effects.titanDaggerDefenseReductionPercent ?? 15,
            },
          ]
        : []),
      ...(titanSetCrushTriggered
        ? [
            {
              kind: "威懾" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns: 2,
              damagePerTurn: 0,
              outgoingDamageReductionPercent: 20,
            },
          ]
        : []),
      ...(titanSetCrushStunTriggered
        ? [
            {
              kind: "暈眩" as const,
              element: "雷電" as const,
              chance: 1,
              durationTurns: 1,
              damagePerTurn: 0,
            },
          ]
        : []),
    ];
    const monsterStatusesAfterTurn =
      monsterTurnEndEffects.length > 0
        ? applyBattleStatusEffects(statusTick.statuses, monsterTurnEndEffects)
        : statusTick.statuses;
    const lethalProtection = resolveLethalProtection(
      helmetAbility,
      healedPlayerHealth,
      damageTaken,
      Boolean(battle.lethalProtectionUsed)
    );
    const lethalProtectionTriggered = lethalProtection.triggered;
    const stormPhoenixLethalProtectionTriggered = Boolean(
      lethalProtectionTriggered && helmetAbility?.id === "storm-sword-soul-helmet"
    );
    const stormPhoenixHealing = stormPhoenixLethalProtectionTriggered
      ? Math.floor(
          battleAbilities.health *
            ((helmetAbility?.effects.stormHelmetHealPercent ?? 20) / 100)
        )
      : 0;
    const stormPhoenixCritsAfterTurn = stormPhoenixLethalProtectionTriggered
      ? (helmetAbility?.effects.stormHelmetGuaranteedCritAttacks ?? 3)
      : stormPhoenixCritsAfterPlayerAction;
    const genesisChestReviveTriggered = Boolean(
      chestAbility?.id === "genesis-immortal-chest" && !battle.genesisChestReviveUsed &&
      !lethalProtectionTriggered && !titanSetLethalProtectionTriggered && healedPlayerHealth > 0 && damageTaken > 0 &&
      healedPlayerHealth - damageTaken <= 0
    );
    const genesisChestInvulnerabilityTurnsAfterTurn = genesisChestReviveTriggered
      ? (chestAbility?.effects.genesisBodyInvulnerabilityTurns ?? 1)
      : genesisChestInvulnerableAtStart
        ? Math.max(0, (battle.genesisChestInvulnerabilityTurnsRemaining ?? 0) - 1)
        : 0;
    const timeReversalTriggered = Boolean(
      !lethalProtectionTriggered && !genesisChestReviveTriggered &&
        rollSpacetimeReversal(
          amuletAbility,
          healedPlayerHealth,
          damageTaken,
          Boolean(battle.timeReversalUsed)
        )
    );
    const spacetimeReversalHealing = timeReversalTriggered
      ? getSpacetimeReversalHeal(
          amuletAbility,
          battleAbilities.health,
          Boolean(battle.timeReversalUsed)
        )
      : 0;
    const totalDamageTaken =
      statusDamageActuallyTaken + slayingSelfDamage +
      (lethalProtectionTriggered || timeReversalTriggered || genesisChestReviveTriggered ? 0 : damageTaken);
    const creationCoreShieldUpdate = amuletAbility?.id === "creation-core-source"
      ? updateCreationCoreShield(
          relicStateAtStart.creationCoreShield,
          creationCoreShieldResolution.shieldRemaining,
          battle.turn,
          sumCombatDamage(battle.damageDealt, turnDamageDealt),
          amuletAbility.effects.creationCoreIntervalTurns ?? 4,
          amuletAbility.effects.creationCoreShieldDamagePercent ?? 20,
          amuletAbility.effects.creationCoreShieldDurationTurns ?? 3
        )
      : { state: { amount: 0, turnsRemaining: 0 }, triggered: false };
    const playerHealthBeforeAvalon = genesisChestReviveTriggered
      ? Math.floor(battleAbilities.health * ((chestAbility?.effects.genesisBodyHealPercent ?? 20) / 100))
      : Math.min(
          battleAbilities.health,
          (timeReversalTriggered
            ? restoreStormPhoenixHealth(
                healedPlayerHealth + spacetimeReversalHealing,
                battleAbilities.health,
                helmetAbility?.effects.stormHelmetHealPercent ?? 20,
                stormPhoenixLethalProtectionTriggered
              )
            : restoreStormPhoenixHealth(
                lethalProtection.health,
                battleAbilities.health,
                helmetAbility?.effects.stormHelmetHealPercent ?? 20,
                stormPhoenixLethalProtectionTriggered
              )) + shadowmoonDodgeHealing
        );
    const avalonTookDamage = totalDamageTaken > 0;
    const avalonStacksAfterTurn = amuletAbility?.id === "avalon-sacred-heart"
      ? advanceAvalonStacks(
          relicStateAtStart.avalon, avalonTookDamage, amuletAbility.effects.avalonMaxStacks ?? 4
        )
      : { stacks: 0 };
    const avalonHeal = amuletAbility?.id === "avalon-sacred-heart" && !avalonTookDamage
      ? getAvalonHeal(
          playerHealthBeforeAvalon, battleAbilities.health,
          amuletAbility.effects.avalonHealMissingHealthPercent ?? 14
        )
      : 0;
    const playerHealth = Math.min(battleAbilities.health, playerHealthBeforeAvalon + avalonHeal);
    const mythicRelicStateAfterTurn: MythicRelicState = {
      creationCoreShield: creationCoreShieldUpdate.state,
      avalon: avalonStacksAfterTurn,
      ragnarok: advanceRagnarokStacks(relicStateAtStart.ragnarok, ragnarokTriggerCount),
      chrono: chronoResolution.state,
      endrealmLastProcTurn: endrealmTriggered ? battle.turn : relicStateAtStart.endrealmLastProcTurn,
    };
    const nextAttackLifestealPercent = lethalProtectionTriggered
      ? lethalProtection.nextAttackLifestealPercent
      : actualDamageDealt > 0
        ? 0
        : pendingAttackLifestealPercent;
    const nextLogs = [
      ...logs,
      ...(creationCoreShieldUpdate.triggered
        ? [`【太初回溯】將本場累計傷害轉為 ${creationCoreShieldUpdate.state.amount} 點護盾，持續 3 回合。`]
        : []),
      ...(creationCoreShieldResolution.absorbedDamage > 0 || creationCoreStatusShieldResolution.absorbedDamage > 0
        ? [`【太初回溯】創世護盾吸收 ${creationCoreShieldResolution.absorbedDamage + creationCoreStatusShieldResolution.absorbedDamage} 點傷害。`]
        : []),
      ...(avalonHeal > 0 || (amuletAbility?.id === "avalon-sacred-heart" && !avalonTookDamage)
        ? [`【聖眷庇佑】未受傷，恢復 ${avalonHeal} 生命，聖佑 ${avalonStacksAfterTurn.stacks}/4 層。`]
        : []),
      ...(chronoTriggered
        ? [`【Chrono 諧振】技能無視 20% 抗性，所有技能冷卻額外減少 1 回合。`]
        : []),
      ...(chronoResolution.state.ready && !chronoTriggered
        ? [`【Chrono 諧振】已施放 2 次技能；下一次技能將觸發時光共鳴。`]
        : []),
      ...(endrealmTriggered ? [`【界限破襲】造成 ${getEndrealmSunderDamage(targetMonsterMaxHealth, weaponAbility?.effects.endrealmTargetMaxHealthDamagePercent ?? 3)} 點破甲傷害。`] : []),
      ...(ragnarokTriggerCount > 0
        ? [`【終局鎖鏈】觸發 ${ragnarokTriggerCount} 次，對敵方全體追加 ${ragnarokAoeBaseDamage} 傷害；最終傷害 +${ragnarokTriggerCount * (amuletAbility?.effects.ragnarokFinalDamageBonusPerTriggerPercent ?? 5)}%。`]
        : []),
      ...(finalBossRestingThisTurn
        ? [
            `【最終魔王】休整回合：受到傷害降低 ${FINAL_BOSS_REST_DAMAGE_REDUCTION_PERCENT}%，回復 ${finalBossRestHealing} 點生命。`,
          ]
        : []),
      ...(finalBossDamageVulnerabilityActive
        ? [
            `【閃避破綻】最終魔王本回合受到的傷害提高 ${FINAL_BOSS_DODGE_VULNERABILITY_PERCENT}%。`,
          ]
        : []),
      ...(finalBossDodgeVulnerabilityTriggered
        ? [
            `你成功閃避最終魔王攻擊，牠下回合受到的傷害提高 ${FINAL_BOSS_DODGE_VULNERABILITY_PERCENT}%。`,
          ]
        : []),
      ...(playerStatusTick.labels.length > 0 ? playerStatusTick.labels : []),
      ...(statusShieldResolution.absorbedDamage > 0
        ? [`神聖護盾吸收 ${statusShieldResolution.absorbedDamage} 點持續傷害。`]
        : []),
      ...(azureDragonStatusShieldResolution.absorbedDamage > 0
        ? [
            `【蒼龍天命】天命護盾吸收 ${azureDragonStatusShieldResolution.absorbedDamage} 點持續傷害。`,
          ]
        : []),
      ...(divineShieldTriggered
        ? [
            `【${chestAbility?.name}】神聖護盾觸發，持續 ${chestAbility?.effects.sacredShieldDurationTurns ?? 2} 回合（本場戰鬥僅一次）。`,
          ]
        : []),
      ...(divineShieldAbsorbedDamage > 0
        ? [`神聖護盾共吸收 ${divineShieldAbsorbedDamage} 點傷害。`]
        : []),
      ...(starCoreIncomingShieldResolution.absorbedDamage > 0
        ? [
            `【${amuletAbility?.name}】星核護盾吸收 ${starCoreIncomingShieldResolution.absorbedDamage} 點傷害。`,
          ]
        : []),
      ...(astralIncomingShieldResolution.absorbedDamage > 0
        ? [
            `星界護盾吸收 ${astralIncomingShieldResolution.absorbedDamage} 點傷害。`,
          ]
        : []),
      ...(dawnWardenShieldResolution.absorbedDamage > 0
        ? [
            `【曙光聖衛】聖光護體護盾吸收 ${dawnWardenShieldResolution.absorbedDamage} 點傷害。`,
          ]
        : []),
      ...(azureDragonShieldResolution.absorbedDamage > 0
        ? [
            `【蒼龍天命】天命護盾吸收 ${azureDragonShieldResolution.absorbedDamage} 點傷害。`,
          ]
        : []),
      ...(azureDragonChestTriggered
        ? [
            `【${chestAbility?.name}】龍鎧反震：敵人造成傷害 -${chestAbility?.effects.azureDragonEnemyDamageReductionPercent ?? 15}%、防禦 -${chestAbility?.effects.azureDragonEnemyDefenseReductionPercent ?? 10}%`,
          ]
        : []),
      ...(voidPhaseCooldownReductionTriggered ? [`【${chestAbility?.name}】相位轉移使所有技能冷卻減少 1 回合。`] : []),
      ...(genesisChestReviveTriggered ? [`【${chestAbility?.name}】不朽神格觸發：恢復 ${playerHealth} 生命、清除負面狀態並獲得 1 回合無敵。`] : []),
      ...(chestAbility?.id === "eternal-fortress-chest" ? [`【${chestAbility.name}】岩甲 ${Math.min(chestAbility.effects.eternalFortressMaxStacks ?? 10, eternalFortressRockStacksForTurn + (finalIncomingDamageTaken > 0 ? 1 : 0))}/${chestAbility.effects.eternalFortressMaxStacks ?? 10} 層。`] : []),
      ...(dawnWardenShieldTriggered
        ? [
            `【曙光聖衛】聖光護體觸發，生成 ${Math.floor(incomingDamageTaken * 0.5)} 點護盾，持續 2 回合。`,
          ]
        : []),
      ...(dawnWardenReflectionDamage > 0
        ? [
            `【曙光聖衛】曙光反噬造成 ${dawnWardenReflectionDamage} 點真實傷害。`,
          ]
        : []),
      ...(moonStalkerEchoTriggered
        ? [
            `【影月獵行】月影殘響觸發，擴散 ${moonStalkerEchoSplashDamage} 點暴擊傷害，閃避率 +5%（${moonStalkerEchoStacksAfterTurn}/3 層）。`,
          ]
        : []),
      ...(battleMoonStalkerTwoPieceActive && playerEvaded
        ? ["【影月獵行】影化步法觸發：下一擊傷害 +15%、防禦穿透 +10%。"]
        : []),
      ...(deepSeaStarCoreTriggered
        ? [
            `【${amuletAbility?.name}】深海庇護觸發，獲得 ${deepSeaStarCoreShieldGain} 點護盾。`,
          ]
        : []),
      ...(chestAbility?.id === "astral-sage-chest" && damageTaken > 0
        ? [
            `【${chestAbility.name}】將所受傷害的 ${chestAbility.effects.astralSageChestShieldConversionPercent ?? 5}% 轉為護盾。`,
          ]
        : []),
      ...(starCoreShieldGain > 0
        ? [
            `【${amuletAbility?.name}】技能凝聚 ${starCoreShieldGain} 點星核護盾。`,
          ]
        : []),
      ...(dawnArmorStacksAfterTurn > dawnArmorStacksAtStart
        ? [
            `【${chestAbility?.name}】聖光能量累積至 ${dawnArmorStacksAfterTurn}/5 層。`,
          ]
        : []),
      ...(dawnArmorFullStackHealing > 0
        ? [
            `【${chestAbility?.name}】滿層回春 ${dawnArmorFullStackHealing} 生命。`,
          ]
        : []),
      ...(shadowmoonStealthTriggered
        ? [
            `【${leggingsAbility?.name}】生命低於 40%，首次進入 3 回合暗影潛行：傷害 +30%、閃避 +20%、受到傷害 +30%。`,
          ]
        : []),
      ...(shadowmoonDodgeHealing > 0
        ? [
            `【${chestAbility?.name}】深淵護體恢復 ${shadowmoonDodgeHealing} 生命，獲得暗影殘像。`,
          ]
        : []),
      ...(azureDragonLeggingsEvasionTriggered
        ? [
            `【${leggingsAbility?.name}】影月龍行觸發：下一擊暴擊率 +${leggingsAbility?.effects.azureDragonLeggingsCritRateBonusOnDodgePercent ?? 10}%，追加 ${leggingsPassiveStateAfterPlayerAction.azureDragonNextAttackBonusDamage} 點傷害。`,
          ]
        : []),
      ...(moonStalkerCounterTriggered
        ? [
            `【${weaponAbility?.name}】月刃割裂反擊造成 ${moonStalkerCounterDamage} 傷害，目標流血並降低受療。`,
          ]
        : []),
      ...(moonStalkerDaggerDoubleStrikeTriggered
        ? [
            `【${weaponAbility?.name}】迅牙撕裂追加 ${moonStalkerDaggerBonusDamage} 點傷害。`,
          ]
        : []),
      ...(moonStalkerBowTriggered
        ? [
            `【${weaponAbility?.name}】沙風獵殺使所有敵人命中率降低 20%（1 回合）；接下來 3 次攻擊無視閃避、暴擊率 +5%。`,
          ]
        : []),
      ...(moonStalkerStaffFreezeTriggered
        ? [
            `【${weaponAbility?.name}】霜月凍結觸發：目標結霜 2 回合（攻擊 -20%、防禦 +20%），自身後續傷害 +10%。`,
          ]
        : []),
      ...(moonStalkerMarkTriggered
        ? [`【${amuletAbility?.name}】已施加月蝕印記。`]
        : []),
      ...(timeReversalTriggered
        ? [
            battle.timeReversalUsed
              ? `【${amuletAbility?.name}】時空逆轉觸發，免疫致命傷害並恢復 ${spacetimeReversalHealing} 生命。`
              : `【${amuletAbility?.name}】時空逆轉首次觸發，必定免疫致命傷害並清除身上狀態、增益與限時效果。`,
          ]
        : []),
      ...(shadowmoonEvasion.triggered
        ? [`【${leggingsAbility?.name}】影月庇佑觸發，成功閃避致命攻擊！`]
        : []),
      ...(medusaEyeEvasionTriggered
        ? [`【${amuletAbility?.name}】閃避觸發石化，目標無法行動 1 回合。`]
        : []),
      ...(galeSetEvasionTriggered
        ? ["【疾風劍聖套裝】保證閃避本次傷害，下次攻擊傷害 +50%。"]
        : []),
      ...(battleActiveLegendarySetBonuses.asura && finalIncomingDamageTaken > 0
        ? ["【阿修羅戰神套裝】套裝效果使受到傷害 +20%。"]
        : []),
      ...(playerEvaded && leggingsAbility?.id === "gale-leggings"
        ? [
            `【${leggingsAbility.name}】閃避成功，下一次物理攻擊附加 ${nextLeggingsPassiveState.nextGaleAttackBonusDamage} 傷害。`,
          ]
        : []),
      ...(playerEvaded && chestAbility?.id === "abyssal-counter"
        ? [
            `【${chestAbility.name}】觸發深淵反擊：下一次成功命中的攻擊必定暴擊並增傷 ${nextDodgeCounterState.damageBonusPercent}%。`,
          ]
        : []),
      ...(nextGaleStacks > (battle.galeStacks ?? 0)
        ? [
            `【${chestAbility?.name}】疾風堆疊 ${nextGaleStacks}/${chestAbility?.effects.galeMaxStacks ?? 5}。`,
          ]
        : []),
      ...(oracleStunTriggered
        ? [
            `【${chestAbility?.name}】神諭庇佑於回合結束時使所有敵人暈眩 1 回合。`,
          ]
        : []),
      ...(natureHealing > 0
        ? [`【${weaponAbility?.name}】自然復甦，恢復 ${natureHealing} 生命。`]
        : []),
      ...(activeHelmetEffects.defenseBonusPercent > 0
        ? [
            `【${helmetAbility?.name}】防禦 +${activeHelmetEffects.defenseBonusPercent}%`,
          ]
        : []),
      ...(activeChestEffects.defenseBonusPercent > 0
        ? [
            `【${chestAbility?.name}】防禦 +${activeChestEffects.defenseBonusPercent}%`,
          ]
        : []),
      ...(activeLeggingsEffects.defenseBonusPercent > 0
        ? [
            `【${leggingsAbility?.name}】防禦 +${activeLeggingsEffects.defenseBonusPercent}%`,
          ]
        : []),
      ...(equipmentResistancePercent > 0 && finalIncomingDamageTaken > 0
        ? [
            `${incomingMonsterDamageType}傷害抗性／減免 +${equipmentResistancePercent}%`,
          ]
        : []),
      lethalProtectionTriggered
        ? stormPhoenixLethalProtectionTriggered
          ? `【${helmetAbility?.name}】涅槃觸發：免疫致命傷害，恢復 ${stormPhoenixHealing} 生命；接下來 3 次攻擊必定暴擊。`
          : `致命傷害被【${helmetAbility?.name}】抵銷！下一次成功攻擊將獲得 ${nextAttackLifestealPercent}% 吸血。`
        : statusTick.frozen
          ? `${monster.name}被${statusTick.controlLabel ?? "控制"}，無法反擊！`
          : playerEvaded
            ? `你閃過了${monster.name}的攻擊！${archerTalentLog}`
            : `${monster.name}${monsterUsesSkill ? `施放${monster.elementalAttack?.element}技能` : "普通攻擊"}造成 ${incomingDamageTaken} ${incomingMonsterDamageType}傷害${monsterCritical ? "（暴擊！）" : ""}${burnApplied ? `；施加${monster.elementalAttack?.element}灼燒（每回合${Math.max(1, Math.round((incomingDamageTaken * (monster.elementalAttack?.damagePercent ?? 0)) / 100))} 傷害，持續${monster.elementalAttack?.durationTurns}回合；你的物理攻擊傷害降低${monster.elementalAttack?.damageReductionPercent}%` : ""}${monsterLifestealHealing ? `；吸血回復 ${monsterLifestealHealing} 生命` : ""}${archerTalentLog}`,
    ];
    const nextDamageTaken = battle.damageTaken + totalDamageTaken;
    if (playerHealth <= 0) {
      showBattleFx({
        action: actionLocked ? "idle" : selectedSkill ? "skill" : "attack",
        monsterDamage: appliedDamage + dawnWardenReflectionDamage,
        playerDamage: totalDamageTaken,
        healing:
          lifestealHealing +
          activeBuffHealing +
          natureHealing +
          leggingsSkillHealing +
          mountainSetHealing +
          leviathanHealing,
        critical: criticalHit || monsterCritical,
        monsterDodged: monsterDodges,
        playerDodged: playerEvaded,
        monsterDefeated: false,
        playerDefeated: true,
      });
      if (isGoldOnlyCombatDeath(monster.id)) {
        setBattle({
          ...battle,
          ...finalBossTurnStateUpdates,
          playerHealth: 0,
          monsterHealth: monsterHealthAfterLifesteal,
          groupMembers: groupMembersAfterLifesteal,
          targetMonsterMemberId: nextTargetMonsterMemberId,
          usedSkillIds,
          skillCooldowns: nextSkillCooldowns,
          nextAttackGuaranteedCrit: nextDodgeCounterState.guaranteedCrit,
          nextAttackDamageBonusPercent,
          nextAttackCritRateBonusPercent,
          nextAttackDefensePiercePercent,
          nextSkillCritRateBonusPercent: nextSkillCritRateBonusAfterAction,
          weaponPassiveState: nextWeaponPassiveState,
          weaponTimedBuffs: nextWeaponTimedBuffs,
          leggingsPassiveState: nextLeggingsPassiveState,
          mythicLeggingsState: mythicLeggingsStateAfterAction,
          mythicRelicState: mythicRelicStateAfterTurn,
          starCoreShield: starCoreShieldAfterTurn,
          astralSageShield: astralSageShieldAfterTurn,
          dawnWardenShield: dawnWardenShieldAfterTurn,
          dawnWardenShieldTurnsRemaining:
            dawnWardenShieldTurnsRemainingAfterTurn,
          azureDragonShield: azureDragonShieldAfterTurn,
          azureDragonShieldTurnsRemaining:
            azureDragonShieldTurnsRemainingAfterTurn,
          azureDragonShieldLastTriggeredTurn: azureDragonShieldTriggeredAtStart
            ? battle.turn
            : (battle.azureDragonShieldLastTriggeredTurn ?? 0),
          moonStalkerSetDodgeStacks: moonStalkerEchoStacksAfterTurn,
          moonStalkerSetDodgeTurnsRemaining:
            moonStalkerEchoTurnsRemainingAfterTurn,
          astralEnergyStacks: astralEnergyResolution.nextEnergyStacks,
          deepSeaStarCoreUsed: Boolean(
            battle.deepSeaStarCoreUsed || deepSeaStarCoreTriggered
          ),
          dawnArmorStacks: dawnArmorStacksAfterTurn,
          shadowmoonAttackBonusPercent: shadowmoonAttackBonusPercentAfterAction,
        shadowmoonAttackBonusFlat: shadowmoonAttackBonusFlatAfterAction,
          shadowmoonAttackBonusTurns: shadowmoonAttackBonusTurnsAfterAction,
          shadowmoonAfterimageTurns: shadowmoonAfterimageTurnsAfterTurn,
          shadowmoonStealthUsed: Boolean(
            battle.shadowmoonStealthUsed || shadowmoonStealthTriggered
          ),
          shadowmoonStealthActive,
        shadowmoonStealthTurnsRemaining: shadowmoonStealthActive
          ? shadowmoonStealthTriggered
            ? Math.max(0, (leggingsAbility?.effects.moonStalkerStealthDurationTurns ?? 3) - 1)
            : Math.max(0, (battle.shadowmoonStealthTurnsRemaining ?? 0) - 1)
          : 0,
        moonStalkerCounterStacks: (battle.moonStalkerCounterStacks ?? 0) +
          (moonStalkerCounterTriggered ? 1 : 0),
          moonStalkerGuaranteedHitsRemaining:
            moonStalkerGuaranteedHitsAfterAction,
          moonStalkerStaffDamageTurns: moonStalkerStaffDamageTurnsAfterAction,
          titanBastionState: titanBastionStateAfterTurn,
          stormSwordSoulGuaranteedCritsRemaining:
            stormPhoenixCritsAfterPlayerAction,
          stormSwordSoulChestStacks: stormSwordSoulChestStacksAfterAction,
          stormSwordSoulAmuletStacks: stormSwordSoulAmuletStacksAfterAction,
          stormSwordSoulSetStacks: stormSwordSoulSetStacksAfterAction,

          timeReversalUsed: Boolean(
            battle.timeReversalUsed || timeReversalTriggered
          ),
          galeSetLastEvasionTurn: galeSetEvasionTriggered
            ? battle.turn
            : (battle.galeSetLastEvasionTurn ?? 0),
          divineShield: divineShieldResolution.state,
          monsterStatuses: monsterStatusesAfterTurn,
          playerStatuses: genesisChestReviveTriggered ? [] : calibratedPlayerStatuses,
      genesisChestReviveUsed: Boolean(battle.genesisChestReviveUsed || genesisChestReviveTriggered),
      genesisChestInvulnerabilityTurnsRemaining: genesisChestInvulnerabilityTurnsAfterTurn,
      voidChestLastCooldownReductionTurn: voidPhaseCooldownReductionTriggered ? battle.turn : battle.voidChestLastCooldownReductionTurn,
      omniscientChestStacks: chestAbility?.id === "omniscient-elemental-chest"
        ? selectedSkill
          ? (selectedSkill.effectType !== "buff" && omniscientChestStacksAtStart >= (chestAbility.effects.omniscientChestMaxStacks ?? 3) ? 0 : Math.min(chestAbility.effects.omniscientChestMaxStacks ?? 3, omniscientChestStacksAtStart + 1))
          : omniscientChestStacksAtStart
        : 0,
      eternalFortressRockStacks: chestAbility?.id === "eternal-fortress-chest"
        ? Math.min(chestAbility.effects.eternalFortressMaxStacks ?? 10, eternalFortressRockStacksForTurn + (finalIncomingDamageTaken > 0 ? 1 : 0))
        : 0,
      starCreationGlowTurnsRemaining: starCreationTriggered ? 1 : Math.max(0, (battle.starCreationGlowTurnsRemaining ?? 0) - 1),
          monsterSkillCooldown: nextMonsterSkillCooldown,
          activeBuff: nextActiveBuff,
          activeBuffs: nextActiveBuffLayers,
          actionLockTurns:
          leggingsAbility?.id === "titan-bastion-leggings"
            ? 0
            : Math.max(0, (battle.actionLockTurns ?? 0) - 1),
          turn: battle.turn + 1,
          logs: [
            ...nextLogs,
            `你被${monster.name}擊倒了！只損失一半金幣；能力、等級、經驗與點數不受影響。`,
          ],
          damageDealt: sumCombatDamage(battle.damageDealt, turnDamageDealt),
          damageTaken: nextDamageTaken,
          criticalHits,
          dodges: dodges + (playerEvaded ? 1 : 0),
          outcome: "defeat",
        });
        setState(previous => ({
          ...previous,
          ...(!isSoulTrialBattle ? {
            archerDodgeFailStacks: nextArcherDodgeFailStacks,
            currentHealth: effectiveAbilities.health,
            nextHealthRecoveryAt: 0,
          } : {}),
          coins: getCoinsAfterCombatDeath(previous.coins),
          ...(isSoulTrialBattle
            ? {
                soulTrialCooldownUntil:
                  Date.now() + GAME_RULES.combat.cooldownMinutes * 60 * 1000,
              }
            : {
                combatCooldownUntil:
                  Date.now() + GAME_RULES.combat.cooldownMinutes * 60 * 1000,
              }),
        }));
        showToast(
          isSoulTrialBattle
            ? "靈魂試煉失敗：只損失一半金幣；能力、等級、經驗與點數不受影響；靈魂試煉冷卻 30 分鐘"
            : `你被${monster.name}擊倒了！只損失一半金幣；能力、等級、經驗與點數不受影響；30 分鐘內無法再次挑戰魔物`
        );
        return;
      }
      setBattle({
        ...battle,
        ...finalBossTurnStateUpdates,
        playerHealth: 0,
        monsterHealth: monsterHealthAfterLifesteal,
        groupMembers: groupMembersAfterLifesteal,
        targetMonsterMemberId: nextTargetMonsterMemberId,
        usedSkillIds,
        skillCooldowns: nextSkillCooldowns,
        nextAttackGuaranteedCrit: nextDodgeCounterState.guaranteedCrit,
        nextAttackDamageBonusPercent,
        nextAttackCritRateBonusPercent,
        nextAttackDefensePiercePercent,
        nextSkillCritRateBonusPercent: nextSkillCritRateBonusAfterAction,
        weaponPassiveState: nextWeaponPassiveState,
        weaponTimedBuffs: nextWeaponTimedBuffs,
        leggingsPassiveState: nextLeggingsPassiveState,
        mythicLeggingsState: mythicLeggingsStateAfterAction,
        mythicRelicState: mythicRelicStateAfterTurn,
        starCoreShield: starCoreShieldAfterTurn,
        astralSageShield: astralSageShieldAfterTurn,
        dawnWardenShield: dawnWardenShieldAfterTurn,
        dawnWardenShieldTurnsRemaining: dawnWardenShieldTurnsRemainingAfterTurn,
        moonStalkerSetDodgeStacks: moonStalkerEchoStacksAfterTurn,
        moonStalkerSetDodgeTurnsRemaining:
          moonStalkerEchoTurnsRemainingAfterTurn,
        astralEnergyStacks: astralEnergyResolution.nextEnergyStacks,
        deepSeaStarCoreUsed: Boolean(
          battle.deepSeaStarCoreUsed || deepSeaStarCoreTriggered
        ),
        dawnArmorStacks: dawnArmorStacksAfterTurn,
        shadowmoonAttackBonusPercent: shadowmoonAttackBonusPercentAfterAction,
        shadowmoonAttackBonusFlat: shadowmoonAttackBonusFlatAfterAction,
        shadowmoonAttackBonusTurns: shadowmoonAttackBonusTurnsAfterAction,
        shadowmoonAfterimageTurns: shadowmoonAfterimageTurnsAfterTurn,
        shadowmoonStealthUsed: Boolean(
          battle.shadowmoonStealthUsed || shadowmoonStealthTriggered
        ),
        shadowmoonStealthActive,
        shadowmoonStealthTurnsRemaining: shadowmoonStealthActive
          ? shadowmoonStealthTriggered
            ? Math.max(0, (leggingsAbility?.effects.moonStalkerStealthDurationTurns ?? 3) - 1)
            : Math.max(0, (battle.shadowmoonStealthTurnsRemaining ?? 0) - 1)
          : 0,
        moonStalkerCounterStacks: (battle.moonStalkerCounterStacks ?? 0) +
          (moonStalkerCounterTriggered ? 1 : 0),
        moonStalkerGuaranteedHitsRemaining:
          moonStalkerGuaranteedHitsAfterAction,
        moonStalkerStaffDamageTurns: moonStalkerStaffDamageTurnsAfterAction,

        timeReversalUsed: Boolean(
          battle.timeReversalUsed || timeReversalTriggered
        ),
        galeSetLastEvasionTurn: galeSetEvasionTriggered
          ? battle.turn
          : (battle.galeSetLastEvasionTurn ?? 0),
        divineShield: divineShieldResolution.state,
        shopShield: shopShieldAfterTurn,
        shopShieldTurnsRemaining: shopShieldTurnsRemainingAfterTurn,
        monsterStatuses: monsterStatusesAfterTurn,
        playerStatuses: genesisChestReviveTriggered ? [] : calibratedPlayerStatuses,
      genesisChestReviveUsed: Boolean(battle.genesisChestReviveUsed || genesisChestReviveTriggered),
      genesisChestInvulnerabilityTurnsRemaining: genesisChestInvulnerabilityTurnsAfterTurn,
      voidChestLastCooldownReductionTurn: voidPhaseCooldownReductionTriggered ? battle.turn : battle.voidChestLastCooldownReductionTurn,
      omniscientChestStacks: chestAbility?.id === "omniscient-elemental-chest"
        ? selectedSkill
          ? (selectedSkill.effectType !== "buff" && omniscientChestStacksAtStart >= (chestAbility.effects.omniscientChestMaxStacks ?? 3) ? 0 : Math.min(chestAbility.effects.omniscientChestMaxStacks ?? 3, omniscientChestStacksAtStart + 1))
          : omniscientChestStacksAtStart
        : 0,
      eternalFortressRockStacks: chestAbility?.id === "eternal-fortress-chest"
        ? Math.min(chestAbility.effects.eternalFortressMaxStacks ?? 10, eternalFortressRockStacksForTurn + (finalIncomingDamageTaken > 0 ? 1 : 0))
        : 0,
      starCreationGlowTurnsRemaining: starCreationTriggered ? 1 : Math.max(0, (battle.starCreationGlowTurnsRemaining ?? 0) - 1),
        monsterSkillCooldown: nextMonsterSkillCooldown,
        activeBuff: nextActiveBuff,
        activeBuffs: nextActiveBuffLayers,
        actionLockTurns:
          leggingsAbility?.id === "titan-bastion-leggings"
            ? 0
            : Math.max(0, (battle.actionLockTurns ?? 0) - 1),
        turn: battle.turn + 1,
        logs: [
          ...nextLogs,
          `你被${monster.name}擊倒了！只損失一半金幣；能力、等級、經驗與點數不受影響。`,
        ],
        damageDealt: sumCombatDamage(battle.damageDealt, turnDamageDealt),
        damageTaken: nextDamageTaken,
        criticalHits,
        dodges: dodges + (playerEvaded ? 1 : 0),
        outcome: "defeat",
      });
      setState(previous => ({
        ...applyCombatDeathPenalty(previous),
        archerDodgeFailStacks: nextArcherDodgeFailStacks,
        currentHealth: effectiveAbilities.health,
        nextHealthRecoveryAt: 0,
        combatCooldownUntil:
          Date.now() + GAME_RULES.combat.cooldownMinutes * 60 * 1000,
      }));
      showToast(
        `你被${monster.name}擊倒了！只損失一半金幣；能力、等級、經驗與點數不受影響；30 分鐘內無法再次挑戰魔物`
      );
      return;
    }
    showBattleFx({
      action: actionLocked ? "idle" : selectedSkill ? "skill" : "attack",
      monsterDamage: turnDamageDealt,
      playerDamage: totalDamageTaken,
      healing:
        lifestealHealing +
        activeBuffHealing +
        natureHealing +
        leggingsSkillHealing +
        mountainSetHealing +
        leviathanHealing,
      critical: criticalHit || monsterCritical,
      monsterDodged: monsterDodges,
      playerDodged: playerEvaded,
      monsterDefeated: false,
      playerDefeated: false,
    });
    setBattle({
      ...battle,
      ...finalBossTurnStateUpdates,
      playerHealth,
      archerDodgeFailStacks: timeReversalTriggered ? 0 : nextArcherDodgeFailStacks,
      monsterHealth: monsterHealthAfterLifesteal,
      groupMembers: groupMembersAfterLifesteal,
      targetMonsterMemberId: nextTargetMonsterMemberId,
      usedSkillIds,
      skillCooldowns: nextSkillCooldowns,
      lethalProtectionUsed: Boolean(
        battle.lethalProtectionUsed || lethalProtectionTriggered
      ),
      nextAttackLifestealPercent: timeReversalTriggered ? 0 : nextAttackLifestealPercent,
      nextAttackGuaranteedCrit: timeReversalTriggered
        ? false
        : nextDodgeCounterState.guaranteedCrit,
      nextAttackDamageBonusPercent: timeReversalTriggered
        ? 0
        : nextAttackDamageBonusPercent,
      nextAttackCritRateBonusPercent: timeReversalTriggered
        ? 0
        : nextAttackCritRateBonusPercent,
      nextAttackDefensePiercePercent: timeReversalTriggered
        ? 0
        : nextAttackDefensePiercePercent,
      nextSkillCritRateBonusPercent: timeReversalTriggered
        ? 0
        : nextSkillCritRateBonusAfterAction,
      weaponPassiveState: timeReversalTriggered
        ? INITIAL_WEAPON_PASSIVE_BATTLE_STATE
        : nextWeaponPassiveState,
      weaponTimedBuffs: timeReversalTriggered ? [] : nextWeaponTimedBuffs,
      leggingsPassiveState: timeReversalTriggered
        ? {
            asuraCritStackTurns: [],
            nextGaleAttackBonusDamage: 0,
            stormNextAttackBonusDamage: 0,
            azureDragonNextAttackBonusDamage: 0,
          }
        : nextLeggingsPassiveState,
      mythicLeggingsState: timeReversalTriggered
        ? structuredClone(initialMythicLeggingsState)
        : mythicLeggingsStateAfterAction,
      mythicRelicState: mythicRelicStateAfterTurn,
      starCoreShield: timeReversalTriggered ? 0 : starCoreShieldAfterTurn,
      astralSageShield: timeReversalTriggered ? 0 : astralSageShieldAfterTurn,
      shopShield: timeReversalTriggered ? 0 : shopShieldAfterTurn,
      shopShieldTurnsRemaining: timeReversalTriggered
        ? 0
        : shopShieldTurnsRemainingAfterTurn,
      dawnWardenShield: timeReversalTriggered ? 0 : dawnWardenShieldAfterTurn,
      dawnWardenShieldTurnsRemaining: timeReversalTriggered
        ? 0
        : dawnWardenShieldTurnsRemainingAfterTurn,
      azureDragonShield: timeReversalTriggered ? 0 : azureDragonShieldAfterTurn,
      azureDragonShieldTurnsRemaining: timeReversalTriggered
        ? 0
        : azureDragonShieldTurnsRemainingAfterTurn,
      azureDragonShieldLastTriggeredTurn: azureDragonShieldTriggeredAtStart
        ? battle.turn
        : (battle.azureDragonShieldLastTriggeredTurn ?? 0),
      moonStalkerSetDodgeStacks: timeReversalTriggered ? 0 : moonStalkerEchoStacksAfterTurn,
      moonStalkerSetDodgeTurnsRemaining: timeReversalTriggered ? 0 : moonStalkerEchoTurnsRemainingAfterTurn,
      astralEnergyStacks: timeReversalTriggered ? 0 : astralEnergyResolution.nextEnergyStacks,
      deepSeaStarCoreUsed: Boolean(
        battle.deepSeaStarCoreUsed || deepSeaStarCoreTriggered
      ),
      dawnArmorStacks: timeReversalTriggered ? 0 : dawnArmorStacksAfterTurn,
      shadowmoonAttackBonusPercent: timeReversalTriggered ? 0 : shadowmoonAttackBonusPercentAfterAction,
      shadowmoonAttackBonusFlat: timeReversalTriggered ? 0 : shadowmoonAttackBonusFlatAfterAction,
      shadowmoonAttackBonusTurns: timeReversalTriggered ? 0 : shadowmoonAttackBonusTurnsAfterAction,
      shadowmoonAfterimageTurns: timeReversalTriggered ? 0 : shadowmoonAfterimageTurnsAfterTurn,
      shadowmoonStealthUsed: Boolean(
        battle.shadowmoonStealthUsed || shadowmoonStealthTriggered
      ),
      shadowmoonStealthActive: timeReversalTriggered ? false : shadowmoonStealthActive,
      shadowmoonStealthTurnsRemaining: timeReversalTriggered ? 0 : shadowmoonStealthActive
        ? Math.max(0, (battle.shadowmoonStealthTurnsRemaining ?? 0) - 1)
        : 0,
      moonStalkerCounterStacks: timeReversalTriggered
        ? 0
        : (battle.moonStalkerCounterStacks ?? 0) + (moonStalkerCounterTriggered ? 1 : 0),
      moonStalkerGuaranteedHitsRemaining: timeReversalTriggered ? 0 : moonStalkerGuaranteedHitsAfterAction,
      moonStalkerStaffDamageTurns: timeReversalTriggered ? 0 : moonStalkerStaffDamageTurnsAfterAction,
      titanBastionState: timeReversalTriggered
        ? {
            ...titanBastionStateAfterTurn,
            helmetShield: 0,
            helmetShieldTurnsRemaining: 0,
            guardianHitCount: 0,
            guardianShield: 0,
            guardianShieldTurnsRemaining: 0,
            staffShield: 0,
            staffShieldTurnsRemaining: 0,
            staffFieldTurnsRemaining: 0,
            setInvincibilityTurnsRemaining: 0,
          }
        : titanBastionStateAfterTurn,
      mythicHelmetShield: timeReversalTriggered ? 0 : mythicHelmetShieldAfterTurn,
      mythicHelmetCalibrationStacks: timeReversalTriggered ? 0 : mythicCalibrationStacks,
      mythicHelmetCalibrationLastTurn: timeReversalTriggered ? 0 : mythicCalibrationTriggered ? battle.turn : battle.mythicHelmetCalibrationLastTurn ?? 0,
      mythicHelmetFrenzyStacks: timeReversalTriggered ? 0 : mythicFrenzyStacks,
      mythicHelmetAweTurnsRemaining: timeReversalTriggered ? 0 : titanAweTurnsRemaining,
      stormSwordSoulGuaranteedCritsRemaining: timeReversalTriggered ? 0 : stormPhoenixCritsAfterTurn,
      stormSwordSoulChestStacks: timeReversalTriggered ? 0 : stormSwordSoulChestStacksAfterAction,
      stormSwordSoulAmuletStacks: timeReversalTriggered ? [] : stormSwordSoulAmuletStacksAfterAction,
      stormSwordSoulSetStacks: timeReversalTriggered ? [] : stormSwordSoulSetStacksAfterAction,

      timeReversalUsed: Boolean(
        battle.timeReversalUsed || timeReversalTriggered
      ),
      galeSetLastEvasionTurn: galeSetEvasionTriggered
        ? battle.turn
        : (battle.galeSetLastEvasionTurn ?? 0),
      galeStacks: timeReversalTriggered ? 0 : nextGaleStacks,
      divineShield: timeReversalTriggered
        ? {
            charge: 0,
            remainingAbsorb: 0,
            turnsRemaining: 0,
            used: divineShieldResolution.state.used,
          }
        : divineShieldResolution.state,
      monsterStatuses: monsterStatusesAfterTurn,
      playerStatuses:
        genesisChestReviveTriggered || timeReversalTriggered
          ? []
          : calibratedPlayerStatuses,
      genesisChestReviveUsed: Boolean(battle.genesisChestReviveUsed || genesisChestReviveTriggered),
      genesisChestInvulnerabilityTurnsRemaining: timeReversalTriggered ? 0 : genesisChestInvulnerabilityTurnsAfterTurn,
      voidChestLastCooldownReductionTurn: voidPhaseCooldownReductionTriggered ? battle.turn : battle.voidChestLastCooldownReductionTurn,
      omniscientChestStacks: timeReversalTriggered ? 0 : chestAbility?.id === "omniscient-elemental-chest"
        ? selectedSkill
          ? (selectedSkill.effectType !== "buff" && omniscientChestStacksAtStart >= (chestAbility.effects.omniscientChestMaxStacks ?? 3) ? 0 : Math.min(chestAbility.effects.omniscientChestMaxStacks ?? 3, omniscientChestStacksAtStart + 1))
          : omniscientChestStacksAtStart
        : 0,
      eternalFortressRockStacks: timeReversalTriggered ? 0 : chestAbility?.id === "eternal-fortress-chest"
        ? Math.min(chestAbility.effects.eternalFortressMaxStacks ?? 10, eternalFortressRockStacksForTurn + (finalIncomingDamageTaken > 0 ? 1 : 0))
        : 0,
      starCreationGlowTurnsRemaining: timeReversalTriggered ? 0 : starCreationTriggered ? 1 : Math.max(0, (battle.starCreationGlowTurnsRemaining ?? 0) - 1),
      shopElixirIds: timeReversalTriggered ? [] : battle.shopElixirIds ?? [],
      shopElixirUsedIds: battle.shopElixirUsedIds ?? battle.shopElixirIds ?? [],
      monsterSkillCooldown: nextMonsterSkillCooldown,
      activeBuff: timeReversalTriggered ? null : nextActiveBuff,
      activeBuffs: timeReversalTriggered ? [] : nextActiveBuffLayers,
      actionLockTurns:
        timeReversalTriggered || leggingsAbility?.id === "titan-bastion-leggings"
          ? 0
          : selectedSkill?.name === "終焉狙殺"
            ? 1
            : Math.max(0, (battle.actionLockTurns ?? 0) - 1),
      turn: battle.turn + 1,
      logs: nextLogs,
      damageDealt: sumCombatDamage(battle.damageDealt, turnDamageDealt),
      damageTaken: nextDamageTaken,
      criticalHits,
      dodges: dodges + (playerEvaded ? 1 : 0),
    });
    setState(previous => ({
      ...previous,
      archerDodgeFailStacks: isSoulTrialBattle ? previous.archerDodgeFailStacks : timeReversalTriggered ? 0 : nextArcherDodgeFailStacks,
      currentHealth: isSoulTrialBattle
        ? previous.currentHealth
        : Math.min(effectiveAbilities.health, playerHealth),
      nextHealthRecoveryAt:
        isSoulTrialBattle ? previous.nextHealthRecoveryAt : previous.nextHealthRecoveryAt > 0
          ? previous.nextHealthRecoveryAt
          : currentTime + HEALTH_RECOVERY_INTERVAL_MS,
    }));
  };

  const openNewTask = (slot = 0) => {
    setTaskDraft({
      title: "",
      category: "工作",
      difficulty: "標準",
      icon: "sparkles",
      slot,
      repeat: "none",
    });
    setModal({ kind: "task", slot });
  };

  const openEditTask = (task: Task) => {
    setTaskDraft({
      title: task.title,
      category: task.category,
      difficulty: task.difficulty,
      icon: task.icon,
      slot: task.slot,
      repeat: task.repeat ?? "none",
    });
    setModal({ kind: "task", taskId: task.id });
  };

  const openRefreshSettings = () => {
    setRefreshDraft(formatResetTime(state.dailyResetMinutes));
    setModal({ kind: "refresh" });
  };

  const openNotificationSettings = () => {
    setModal({ kind: "notifications" });
  };

  const requestNotificationAccess = async () => {
    if (notificationPermission === "unsupported") {
      showToast("此瀏覽器不支援手機通知");
      return;
    }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === "granted") {
      setNotificationSettings(previous => ({ ...previous, enabled: true }));
      await showQuestNotification(
        "QuestBoard 通知已啟用",
        "每日任務刷新時會提醒你回到冒險中。",
        "notification-enabled"
      );
      showToast("手機通知已啟用");
    } else if (permission === "denied") {
      showToast("通知權限已被拒絕，請到瀏覽器設定中重新允許");
    }
  };

  const installQuestBoard = async () => {
    if (!installPrompt) {
      showToast("請使用瀏覽器選單中的「加入主畫面」安裝");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") showToast("QuestBoard 已加入主畫面");
    setInstallPrompt(null);
  };

  const openProfileSettings = () => {
    setProfileDraft(state.userName);
    setModal({ kind: "profile" });
  };

  const openSaveManager = () => {
    setSaveNameDraft(
      profiles.find(profile => profile.id === activeProfileId)?.name ??
        state.userName
    );
    setModal({ kind: "saves" });
  };

  const saveCurrentProfile = () => {
    const name = saveNameDraft.trim();
    if (!name) {
      showToast("請先輸入存檔名稱");
      return;
    }
    const nextProfile = activeProfileId
      ? profiles.map(profile =>
          profile.id === activeProfileId
            ? { ...profile, name: name.slice(0, 24), state }
            : profile
        )
      : [...profiles, makeProfile(name, state)];
    const selected =
      activeProfileId ?? nextProfile[nextProfile.length - 1]?.id ?? null;
    setProfiles(nextProfile);
    setActiveProfileId(selected);
    setSetupOpen(false);
    showToast(`「${name.slice(0, 24)}」已保存`);
  };

  const exportSaveArchive = () => {
    const archive = createCurrentSaveArchive();
    const blob = new Blob([JSON.stringify(archive, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `questboard-save-${new Date(archive.savedAt)
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("存檔已匯出，可在其他裝置匯入");
  };

  const importSaveArchive = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (stateRef.current.runningTimer) {
      showToast("請先停止計時器，再匯入存檔");
      return;
    }
    try {
      const archive = parseSaveArchive(await file.text());
      const importedProfiles = archive.profiles
        .filter(profile => {
          const candidate = profile as {
            id?: unknown;
            name?: unknown;
            state?: unknown;
          };
          return (
            typeof candidate.id === "string" &&
            typeof candidate.name === "string" &&
            candidate.state &&
            typeof (candidate.state as Partial<AppState>).totalXp === "number"
          );
        })
        .map(profile => {
          const candidate = profile as {
            id: string;
            name: string;
            state: AppState;
          };
          return {
            id: candidate.id,
            name: candidate.name.slice(0, 24),
            state: normalizeProfileLoot(candidate.state),
          };
        });
      if (!importedProfiles.length) {
        throw new Error("存檔內沒有有效的冒險角色");
      }
      const nextActiveProfileId = importedProfiles.some(
        profile => profile.id === archive.activeProfileId
      )
        ? archive.activeProfileId
        : importedProfiles[0].id;
      const nextActiveProfile = importedProfiles.find(
        profile => profile.id === nextActiveProfileId
      )!;
      setGlobalPermanentStatAchievementIds(previous =>
        mergeGlobalPermanentStatAchievementIds(
          previous,
          archive.globalPermanentStatAchievementIds,
          importedProfiles
        )
      );
      setProfiles(importedProfiles);
      setActiveProfileId(nextActiveProfileId);
      setState(nextActiveProfile.state);
      setSharedRewardVault(
        normalizeSharedRewardVault({
          rewards: archive.sharedRewards,
          redemptions: archive.sharedRewardRedemptions,
        })
      );
      setBoardSize(archive.boardSize);
      setPermanentlyDiscoveredEquipmentNames(
        parseDiscoveredEquipmentNames(archive.discoveredEquipmentNames)
      );
      const importedNotifications =
        archive.notificationSettings as Partial<NotificationSettings> | null;
      setNotificationSettings({
        enabled: importedNotifications?.enabled === true,
        dailyTaskReminder: importedNotifications?.dailyTaskReminder !== false,
      });
      setBackgroundThemeId(normalizeBackgroundTheme(archive.backgroundThemeId));
      setSetupOpen(false);
      setModal(null);
      showToast(`已匯入 ${importedProfiles.length} 個冒險存檔`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "存檔匯入失敗");
    }
  };

  const switchProfile = (profile: SaveProfile) => {
    if (profile.id === activeProfileId) return;
    const latestProfiles = getLatestProfiles();
    const runningProfile = latestProfiles.find(
      item => item.state.runningTimer !== null
    );
    if (
      (stateRef.current.runningTimer &&
        profile.id !== activeProfileIdRef.current) ||
      (runningProfile && runningProfile.id !== profile.id)
    ) {
      showToast("請先停止目前計時器，再切換角色存檔");
      return;
    }
    const latestTarget = latestProfiles.find(item => item.id === profile.id);
    const currentSavedProfiles = latestProfiles.map(item =>
      item.id === activeProfileIdRef.current
        ? { ...item, state: stateRef.current }
        : item
    );
    setProfiles(currentSavedProfiles);
    setState(normalizeProfileLoot((latestTarget ?? profile).state));
    setActiveProfileId(profile.id);
    setModal(null);
    showToast(`已切換至「${profile.name}」`);
  };

  const startNewProfileSetup = () => {
    if (
      stateRef.current.runningTimer ||
      getLatestProfiles().some(item => item.state.runningTimer !== null)
    ) {
      showToast("請先停止目前計時器，再建立新存檔");
      return;
    }
    setSetupName("");
    setSetupJobClass("warrior");
    setModal(null);
    setNewProfileSetupOpen(true);
  };

  const completeNewProfileSetup = () => {
    if (
      stateRef.current.runningTimer ||
      getLatestProfiles().some(item => item.state.runningTimer !== null)
    ) {
      showToast("請先停止目前計時器，再建立新存檔");
      return;
    }
    const name = setupName.trim() || "新的冒險";
    const profile = makeProfile(name, makeFreshState(name, setupJobClass));
    setProfiles(previous => [
      ...previous.map(item =>
        item.id === activeProfileId ? { ...item, state } : item
      ),
      profile,
    ]);
    setState(profile.state);
    setActiveProfileId(profile.id);
    setSaveNameDraft(profile.name);
    setNewProfileSetupOpen(false);
    showToast(`已建立新冒險「${profile.name}」`);
  };

  const deleteProfile = (profile: SaveProfile) => {
    const latestProfiles = getLatestProfiles();
    const profileToDelete = latestProfiles.find(item => item.id === profile.id);
    if (profileToDelete?.state.runningTimer) {
      showToast("請先切換至正在計時的存檔並停止計時，再刪除");
      return;
    }
    if (latestProfiles.length <= 1) {
      showToast("至少要保留一個存檔");
      return;
    }
    if (!window.confirm(`確定刪除「${profile.name}」嗎？此操作無法復原。`))
      return;
    const nextProfiles = latestProfiles.filter(item => item.id !== profile.id);
    setProfiles(nextProfiles);
    if (profile.id === activeProfileId) {
      const next = nextProfiles[0];
      setState(normalizeProfileLoot(next.state));
      setActiveProfileId(next.id);
    }
    showToast(`已刪除存檔「${profile.name}」`);
  };

  const completeSetup = () => {
    const name = setupName.trim() || "我的冒險";
    const nextState = makeFreshState(name, setupJobClass);
    const profile = makeProfile(name, nextState);
    setState(nextState);
    setProfiles([profile]);
    setActiveProfileId(profile.id);
    setSetupOpen(false);
    showToast(`冒險已建立，職業：${jobClasses[setupJobClass].name}`);
  };

  const saveProfileSettings = () => {
    const userName = profileDraft.trim();
    if (!userName) {
      showToast("請輸入使用者名稱");
      return;
    }
    setState(previous => ({ ...previous, userName: userName.slice(0, 24) }));
    setModal(null);
    showToast(`使用者名稱已更新為「${userName.slice(0, 24)}」`);
  };

  const handleAccountAction = () => {
    if (accountUser) {
      void logoutAccount();
      return;
    }
    try {
      startLogin();
    } catch {
      setCloudSyncStatus("error");
      showToast("登入服務目前未設定完成");
    }
  };

  const saveRefreshSettings = () => {
    const [hours, minutes] = refreshDraft.split(":").map(Number);
    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      showToast("請選擇有效的每日刷新時間");
      return;
    }
    const nextMinutes = hours * 60 + minutes;
    setState(previous => ({
      ...previous,
      dailyResetMinutes: nextMinutes,
      boardRefreshPeriodKey: getRepeatPeriodKey(
        "daily",
        new Date(),
        nextMinutes
      ),
    }));
    setModal(null);
    showToast(`每日任務刷新時間已設定為 ${formatResetTime(nextMinutes)}`);
  };

  const saveTask = () => {
    const title = taskDraft.title.trim();
    if (!title) {
      showToast("先替任務取一個名字吧");
      return;
    }
    const isEditingTask = modal?.kind === "task" && Boolean(modal.taskId);
    const now = new Date();
    setState(previous => {
      if (modal?.kind === "task" && modal.taskId) {
        return {
          ...previous,
          tasks: previous.tasks.map(task => {
            if (task.id !== modal.taskId) return task;
            const repeatChanged = (task.repeat ?? "none") !== taskDraft.repeat;
            return {
              ...task,
              title,
              category: taskDraft.category,
              difficulty: taskDraft.difficulty,
              xp: TASK_DIFFICULTY_REWARDS[taskDraft.difficulty].xp,
              coins: TASK_DIFFICULTY_REWARDS[taskDraft.difficulty].coins,
              icon: taskDraft.icon,
              repeat: taskDraft.repeat,
              completed: task.completed,
              awardedXp: task.awardedXp,
              completionReceipt: task.completionReceipt,
              completedPeriodKey: repeatChanged
                ? task.completed && taskDraft.repeat !== "none"
                  ? getRepeatPeriodKey(
                      taskDraft.repeat,
                      now,
                      previous.dailyResetMinutes
                    )
                  : undefined
                : task.completedPeriodKey,
            };
          }),
        };
      }
      const reward = TASK_DIFFICULTY_REWARDS[taskDraft.difficulty];
      const newTask: Task = {
        id: `task-${Date.now()}`,
        slot: taskDraft.slot,
        title,
        category: taskDraft.category,
        icon: taskDraft.icon,
        difficulty: taskDraft.difficulty,
        xp: reward.xp,
        coins: reward.coins,
        completed: false,
        repeat: taskDraft.repeat,
      };
      return {
        ...previous,
        tasks: [
          ...previous.tasks.filter(task => task.slot !== taskDraft.slot),
          newTask,
        ],
      };
    });
    setModal(null);
    showToast(isEditingTask ? "任務已更新" : "新任務已加入冒險盤");
  };

  const deleteTask = (task: Task) => {
    const previousTasks = state.tasks;
    setState(previous => ({
      ...previous,
      tasks: previous.tasks.filter(item => item.id !== task.id),
    }));
    showUndoToast("任務已移出冒險盤", () => {
      setState(previous => ({ ...previous, tasks: previousTasks }));
      clearUndoAction();
      showToast("任務已復原");
    });
  };

  const shuffleBoardTasks = () => {
    setState(previous => {
      const boardTasks = previous.tasks.filter(
        task => task.slot < boardSlotCount
      );
      if (boardTasks.length < 2) return previous;
      const shuffledSlots = Array.from(
        { length: boardSlotCount },
        (_, slot) => slot
      );
      for (let index = shuffledSlots.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [shuffledSlots[index], shuffledSlots[swapIndex]] = [
          shuffledSlots[swapIndex],
          shuffledSlots[index],
        ];
      }
      const slotByTaskId = new Map(
        boardTasks.map((task, index) => [task.id, shuffledSlots[index]])
      );
      return {
        ...previous,
        tasks: previous.tasks.map(task =>
          slotByTaskId.has(task.id)
            ? { ...task, slot: slotByTaskId.get(task.id)! }
            : task
        ),
      };
    });
    showToast("九宮格任務已在所有格位中重新打亂");
  };

  const resetBoardTasks = () => {
    if (
      boardTasks.length > 0 &&
      !window.confirm(`確定要刪除目前棋盤內的 ${boardTasks.length} 個任務嗎？`)
    ) {
      return;
    }
    setState(previous => ({
      ...previous,
      tasks: previous.tasks.filter(task => task.slot >= boardSlotCount),
    }));
    showToast("九宮格任務已全部刪除");
  };

  const toggleTask = (task: Task) => {
    const previousState = state;
    const nextCompleted = !task.completed;
    const completionReceipt = task.completionReceipt;
    if (task.completed && !completionReceipt) {
      showToast(
        "這是舊版完成記錄，沒有完整獎勵回執，為避免部分回收無法取消完成。"
      );
      return;
    }
    const rollback =
      task.completed && completionReceipt
        ? getTaskCompletionRollback(
            {
              totalXp: state.totalXp,
              coins: state.coins,
              abilityPoints: state.abilityPoints,
              skillUpgradePoints: state.skillUpgradePoints,
              inventoryIds: state.inventory.map(item => item.id),
              equippedItemIds: state.equippedItemIds,
            },
            completionReceipt
          )
        : null;
    if (task.completed && !rollback) {
      showToast(
        "該次任務的部分金幣、點數或寶箱物品已使用，無法安全完整回收；請保留完成狀態。"
      );
      return;
    }
    const now = new Date();
    const earnedXp = Math.max(
      1,
      Math.round(task.xp * (1 + experienceBonusPercent / 100))
    );
    const xpDelta = nextCompleted
      ? earnedXp
      : -(rollback?.totalXpToRemove ?? 0);
    const nextTasksPreview = state.tasks.map(item =>
      item.id === task.id ? { ...item, completed: nextCompleted } : item
    );
    const completedTaskCount = nextTasksPreview.filter(
      item => item.slot < boardSlotCount && item.completed
    ).length;
    const dailyChestMilestones = [3, 6, 9];
    const currentDailyPeriodKey = getRepeatPeriodKey(
      "daily",
      now,
      state.dailyResetMinutes
    );
    const claimedChestMilestones =
      state.dailyQuestChestPeriodKey === currentDailyPeriodKey
        ? normalizeDailyQuestChestClaims(state.dailyQuestChestClaims)
        : [];
    const newlyUnlockedChestMilestones = nextCompleted
      ? dailyChestMilestones.filter(
          milestone =>
            completedTaskCount >= milestone &&
            !claimedChestMilestones.includes(milestone)
        )
      : [];
    const chestRewards = newlyUnlockedChestMilestones.map(milestone => ({
      milestone,
      gold: 50 + Math.floor(Math.random() * 26),
      xp: 50 + Math.floor(Math.random() * 76),
      loot: rollQuestChestLoot(
        getPlayerStats(state.totalXp).level,
        Math.random,
        Date.now
      ),
    }));
    const chestGold = chestRewards.reduce(
      (total, reward) => total + reward.gold,
      0
    );
    const chestXp = chestRewards.reduce(
      (total, reward) => total + reward.xp,
      0
    );
    const chestLoot = chestRewards.flatMap(reward =>
      reward.loot ? [reward.loot] : []
    );
    const nextTotalXp = Math.max(0, state.totalXp + xpDelta + chestXp);
    const nextLevel = getPlayerStats(nextTotalXp).level;
    const levelUps = Math.max(0, nextLevel - state.abilityLevel);
    const earnedAbilityPoints =
      levelUps * GAME_RULES.progression.abilityPointsPerLevel;
    const repeat = task.repeat ?? "none";
    const completedPeriodKey = nextCompleted
      ? getRepeatPeriodKey(repeat, now, state.dailyResetMinutes)
      : undefined;
    setState(previous => {
      const tasksWithoutReceipt = previous.tasks.map(item =>
        item.id === task.id
          ? {
              ...item,
              completed: nextCompleted,
              awardedXp: nextCompleted ? earnedXp : undefined,
              completionReceipt: undefined,
              completedPeriodKey,
            }
          : item
      );
      const allTasksCompleted = tasksWithoutReceipt
        .filter(item => item.slot < boardSlotCount)
        .every(item => item.completed);
      const allTasksBonus =
        nextCompleted && allTasksCompleted && !previous.allTasksBonusClaimed;
      const levelGrowth = getLevelGrowthWithCombatStatCaps(
        previous.jobClass,
        levelUps,
        previous.combatStats
      );
      const combatGrowth = levelGrowth.combat;
      const appliedCritRateGrowth = combatGrowth.critRate ?? 0;
      const appliedCritDamageGrowth = combatGrowth.critDamage ?? 0;
      const weeklyStatsChanges = {
        tasksCompleted: 1,
        coinsEarned: task.coins + chestGold + (allTasksBonus ? 50 : 0),
        levelsGained: levelUps,
        abilitiesGained: levelGrowth.abilities,
      };
      const newCompletionReceipt: TaskCompletionReceipt | undefined =
        nextCompleted
          ? {
              taskXp: earnedXp,
              taskCoins: task.coins,
              chestXp,
              chestCoins: chestGold,
              chestLootIds: chestLoot.map(item => item.id),
              chestMilestones: newlyUnlockedChestMilestones,
              levelUps,
              abilityGrowth: levelGrowth.abilities,
              critRateGrowth: appliedCritRateGrowth,
              critDamageGrowth: appliedCritDamageGrowth,
              allTasksBonus,
              dailyPeriodKey: currentDailyPeriodKey,
              weeklyStatsWeekKey: getWeeklyStatsKey(now),
              weeklyStats: weeklyStatsChanges,
            }
          : undefined;
      const nextTasks = tasksWithoutReceipt.map(item =>
        item.id === task.id
          ? { ...item, completionReceipt: newCompletionReceipt }
          : item
      );
      const rollbackReceipt = task.completionReceipt;
      const sameDailyPeriod =
        rollbackReceipt?.dailyPeriodKey === currentDailyPeriodKey;
      const removedChestMilestones =
        !nextCompleted &&
        rollbackReceipt &&
        previous.dailyQuestChestPeriodKey === rollbackReceipt.dailyPeriodKey
          ? rollbackReceipt.chestMilestones
          : [];
      const nextAbilities = nextCompleted
        ? {
            health: previous.abilities.health + levelGrowth.abilities.health,
            strength:
              previous.abilities.strength + levelGrowth.abilities.strength,
            defense: previous.abilities.defense + levelGrowth.abilities.defense,
            intelligence:
              previous.abilities.intelligence +
              levelGrowth.abilities.intelligence,
          }
        : {
            health:
              previous.abilities.health -
              (rollbackReceipt?.abilityGrowth.health ?? 0),
            strength:
              previous.abilities.strength -
              (rollbackReceipt?.abilityGrowth.strength ?? 0),
            defense:
              previous.abilities.defense -
              (rollbackReceipt?.abilityGrowth.defense ?? 0),
            intelligence:
              previous.abilities.intelligence -
              (rollbackReceipt?.abilityGrowth.intelligence ?? 0),
          };
      const coinsToRemove = rollback?.coinsToRemove ?? 0;
      const abilityPointsToRemove = rollback?.abilityPointsToRemove ?? 0;
      const skillPointsToRemove = rollback?.skillUpgradePointsToRemove ?? 0;
      return {
        ...previous,
        tasks: nextTasks,
        totalTasksCompleted: getCompletedTaskCountAfterToggle(
          previous.totalTasksCompleted,
          nextCompleted
        ),
        totalXp: nextTotalXp,
        coins: nextCompleted
          ? previous.coins + task.coins + chestGold + (allTasksBonus ? 50 : 0)
          : previous.coins - coinsToRemove,
        abilityPoints: nextCompleted
          ? previous.abilityPoints +
            earnedAbilityPoints +
            (allTasksBonus ? 5 : 0)
          : previous.abilityPoints - abilityPointsToRemove,
        skillUpgradePoints: nextCompleted
          ? previous.skillUpgradePoints + levelUps
          : previous.skillUpgradePoints - skillPointsToRemove,
        abilityLevel: nextCompleted
          ? Math.max(previous.abilityLevel, nextLevel)
          : getPlayerStats(nextTotalXp).level,
        allTasksBonusClaimed: nextCompleted
          ? previous.allTasksBonusClaimed || allTasksBonus
          : rollbackReceipt?.allTasksBonus && sameDailyPeriod
            ? false
            : previous.allTasksBonusClaimed,
        dailyQuestChestClaims: nextCompleted
          ? [
              ...new Set([
                ...claimedChestMilestones,
                ...newlyUnlockedChestMilestones,
              ]),
            ]
          : (previous.dailyQuestChestClaims ?? []).filter(
              milestone => !removedChestMilestones.includes(milestone)
            ),
        dailyQuestChestPeriodKey: nextCompleted
          ? currentDailyPeriodKey
          : previous.dailyQuestChestPeriodKey,
        inventory: nextCompleted
          ? [...previous.inventory, ...chestLoot]
          : previous.inventory.filter(
              item => !rollback?.lootIdsToRemove.includes(item.id)
            ),
        weeklyStats: nextCompleted
          ? addWeeklyStats(previous.weeklyStats, weeklyStatsChanges, now)
          : rollbackReceipt?.weeklyStatsWeekKey === getWeeklyStatsKey(now)
            ? subtractWeeklyStats(
                previous.weeklyStats,
                rollbackReceipt.weeklyStats,
                now
              )
            : previous.weeklyStats,
        abilities: nextAbilities,
        combatStats: {
          ...previous.combatStats,
          critRate: nextCompleted
            ? previous.combatStats.critRate + appliedCritRateGrowth
            : previous.combatStats.critRate -
              (rollbackReceipt?.critRateGrowth ?? 0),
          critDamage: nextCompleted
            ? previous.combatStats.critDamage + appliedCritDamageGrowth
            : previous.combatStats.critDamage -
              (rollbackReceipt?.critDamageGrowth ?? 0),
        },
        currentHealth: nextCompleted
          ? previous.currentHealth + levelGrowth.abilities.health
          : Math.max(
              0,
              Math.min(
                nextAbilities.health,
                previous.currentHealth -
                  (rollbackReceipt?.abilityGrowth.health ?? 0)
              )
            ),
      };
    });
    showUndoToast(nextCompleted ? "任務已完成" : "任務完成狀態已取消", () => {
      setState(() => previousState);
      clearUndoAction();
      showToast("任務狀態已復原");
    });
    if (nextCompleted) {
      const afterCompletion = state.tasks.map(item =>
        item.id === task.id ? { ...item, completed: true } : item
      );
      const newLines = getBingoLines(
        afterCompletion.filter(item => item.slot < boardSlotCount),
        boardSize
      ).length;
      const allTasksCompleteNow = afterCompletion
        .filter(item => item.slot < boardSlotCount)
        .every(item => item.completed);
      const allTasksBonusMessage =
        allTasksCompleteNow && !state.allTasksBonusClaimed
          ? " · 全任務完成：+5 點能力點、+50 金幣"
          : "";
      const chestMessage =
        chestRewards.length > 0
          ? ` · 解鎖 ${chestRewards.map(reward => `${reward.milestone} 任務寶箱`).join("、")}：+${chestGold} 金幣、+${chestXp} XP${chestLoot.length > 0 ? `、獲得${chestLoot.map(item => item.name).join("、")}` : ""}`
          : "";
      const levelUpMessage =
        levelUps > 0
          ? ` · 升級：${formatLevelGrowth(state.jobClass, levelUps, state.combatStats)} · 獲得 ${earnedAbilityPoints} 點能力點與 ${levelUps} 點技能升級點數`
          : "";
      showToast(
        newLines > bingoLines.length
          ? `任務完成！+${earnedXp} XP · +${task.coins} 金幣${levelUpMessage}${allTasksBonusMessage}${chestMessage} · 額外寶箱已解鎖`
          : `任務完成！+${earnedXp} XP · +${task.coins} 金幣${levelUpMessage}${allTasksBonusMessage}${chestMessage}`
      );
    } else {
      showToast("任務標記為未完成，獎勵已回收");
    }
  };

  const openNewReward = () => {
    setRewardDraft({ title: "", description: "", cost: "200", icon: "gift" });
    setModal({ kind: "reward" });
  };

  const openEditReward = (reward: Reward) => {
    setRewardDraft({
      title: reward.title,
      description: reward.description,
      cost: String(reward.cost),
      icon: reward.icon,
    });
    setModal({ kind: "reward", rewardId: reward.id });
  };

  const saveReward = () => {
    const title = rewardDraft.title.trim();
    const cost = Number.parseInt(rewardDraft.cost, 10);
    if (!title || !Number.isFinite(cost) || cost <= 0) {
      showToast("獎勵名稱與金幣需求都要填寫");
      return;
    }
    setSharedRewardVault(previous => {
      if (modal?.kind === "reward" && modal.rewardId) {
        return {
          ...previous,
          rewards: previous.rewards.map(reward =>
            reward.id === modal.rewardId
              ? {
                  ...reward,
                  title,
                  description:
                    rewardDraft.description.trim() ||
                    "完成任務後，給自己的小獎勵",
                  cost,
                  icon: rewardDraft.icon,
                }
              : reward
          ),
        };
      }
      return {
        ...previous,
        rewards: [
          ...previous.rewards,
          {
            id: `reward-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title,
            description:
              rewardDraft.description.trim() || "完成任務後，給自己的小獎勵",
            cost,
            icon: rewardDraft.icon,
            custom: true,
          },
        ],
      };
    });
    setModal(null);
    showToast(
      modal?.kind === "reward" && modal.rewardId
        ? "獎勵設定已更新"
        : "自訂獎勵已放入寶庫"
    );
  };

  const redeemReward = (reward: Reward) => {
    if (state.coins < reward.cost) {
      showToast(`還差 ${reward.cost - state.coins} 金幣才能兌換`);
      return;
    }
    const redeemedAt = Date.now();
    setState(previous => ({
      ...previous,
      coins: previous.coins - reward.cost,
    }));
    setSharedRewardVault(previous => ({
      ...previous,
      redemptions: [
        ...previous.redemptions,
        {
          id: `redemption-${redeemedAt}-${Math.random().toString(36).slice(2, 8)}`,
          rewardId: reward.id,
          title: reward.title,
          cost: reward.cost,
          redeemedAt,
        },
      ],
    }));
    showToast(`已兌換「${reward.title}」，好好享受這份獎勵`);
  };

  const deleteReward = (reward: Reward) => {
    if (
      !window.confirm(
        `確定要刪除「${reward.title}」嗎？\n目前價格：${reward.cost} 金幣\n既有兌換歷史會保留。`
      )
    ) {
      return;
    }
    const previousRewards = sharedRewardVault.rewards;
    setSharedRewardVault(previous => ({
      ...previous,
      rewards: previous.rewards.filter(item => item.id !== reward.id),
    }));
    showUndoToast(`已刪除「${reward.title}」`, () => {
      setSharedRewardVault(previous => ({ ...previous, rewards: previousRewards }));
      clearUndoAction();
      showToast("獎勵已復原");
    });
  };

  const addTimerActivity = () => {
    const name = timerNameDraft.trim();
    if (!name) {
      showToast("請先輸入要計時的事務名稱");
      return;
    }
    if (
      state.timerActivities.some(
        activity => activity.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      showToast("已有同名事務計時器");
      return;
    }
    const activity: TimerActivity = {
      id: `timer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.slice(0, 40),
      totalSeconds: 0,
      xpEarned: 0,
      rewardChecks: 0,
      abilityPointsEarned: 0,
      sessions: [],
    };
    setState(previous => ({
      ...previous,
      timerActivities: [...previous.timerActivities, activity],
    }));
    setTimerNameDraft("");
    showToast(`已建立「${activity.name}」計時器`);
  };

  const updatePomodoroSettings = (patch: Partial<PomodoroSettings>) => {
    if (stateRef.current.runningTimer) {
      showToast("請先停止目前的計時器，再修改番茄鐘設定");
      return;
    }
    setState(previous => ({
      ...previous,
      pomodoroSettings: normalizePomodoroSettings({
        ...previous.pomodoroSettings,
        ...patch,
      }),
    }));
  };

  const selectPomodoroPreset = (preset: "25-5" | "50-10" | "custom") => {
    if (preset === "25-5") {
      updatePomodoroSettings({ focusMinutes: 25, shortBreakMinutes: 5 });
    } else if (preset === "50-10") {
      updatePomodoroSettings({ focusMinutes: 50, shortBreakMinutes: 10 });
    }
  };

  const advancePomodoroPhase = () => {
    const running = stateRef.current.runningTimer;
    if (!running?.pomodoro || !timerLockOwned) return;
    const runtime = running.pomodoro;
    if (
      getPomodoroPhaseElapsed(runtime, Date.now()) <
      runtime.phaseDurationSeconds
    ) {
      showToast(`目前${pomodoroPhaseLabel(runtime.phase)}尚未結束`);
      return;
    }
    const roundCompleted = runtime.phase === "focus";
    const nextPhase = advancePomodoroRuntime(
      runtime,
      stateRef.current.pomodoroSettings,
      Date.now()
    ).phase;
    setState(previous => {
      const current = previous.runningTimer;
      if (!current?.pomodoro || current.startedAt !== running.startedAt) {
        return previous;
      }
      const nextState = applyExperienceToState(
        previous,
        roundCompleted ? POMODORO_ROUND_XP : 0
      );
      return {
        ...nextState,
        timerActivities: nextState.timerActivities.map(activity =>
          activity.id === current.activityId
            ? {
                ...activity,
                pomodoroRoundsCompleted:
                  (activity.pomodoroRoundsCompleted ?? 0) +
                  (roundCompleted ? 1 : 0),
              }
            : activity
        ),
        runningTimer: {
          ...current,
          xpEarned: current.xpEarned + (roundCompleted ? POMODORO_ROUND_XP : 0),
          pomodoro: advancePomodoroRuntime(
            current.pomodoro,
            previous.pomodoroSettings,
            Date.now()
          ),
        },
      };
    });
    showToast(
      roundCompleted
        ? `完成第 ${runtime.completedRounds + 1} 輪，獲得 +${POMODORO_ROUND_XP} XP`
        : `已進入${pomodoroPhaseLabel(nextPhase)}階段`
    );
  };

  const startActivityTimer = async (activityId: string) => {
    if (stateRef.current.runningTimer) {
      showToast("請先停止目前的計時器，再開始其他事務");
      return;
    }
    const profileIdAtStart = activeProfileIdRef.current;
    if (!profileIdAtStart) {
      showToast("請先建立角色存檔，再使用事務計時器");
      return;
    }
    const existingTimerProfile = getStoredProfiles().find(
      profile => profile.state.runningTimer !== null
    );
    if (existingTimerProfile) {
      if (existingTimerProfile.id === profileIdAtStart) {
        setState(normalizeProfileLoot(existingTimerProfile.state));
        showToast("此角色已有進行中的計時，已同步狀態；請先停止該計時");
      } else {
        showToast(
          `「${existingTimerProfile.name}」存檔已有計時，請先切換並停止`
        );
      }
      return;
    }
    const activity = stateRef.current.timerActivities.find(
      item => item.id === activityId
    );
    if (!activity) return;
    let lockId: string | null = null;
    let lease: ActivityTimerLockLease | null = null;
    try {
      lease = await acquireActivityTimerLock(() => {
        if (!lockId || timerLeaseRunIdRef.current !== lockId) return;
        timerLeaseRef.current = null;
        timerLeaseRunIdRef.current = null;
        setTimerLockOwned(false);
        showToast("計時鎖已失效，請確認其他分頁的計時狀態");
      });
    } catch {
      lease = null;
    }
    if (!lease) {
      showToast(
        "無法取得計時鎖；請確認其他分頁未計時，並允許此網站使用儲存空間"
      );
      return;
    }
    const latestRunningProfile = getStoredProfiles().find(
      profile => profile.state.runningTimer !== null
    );
    if (
      latestRunningProfile ||
      activeProfileIdRef.current !== profileIdAtStart ||
      stateRef.current.runningTimer
    ) {
      lease.release();
      showToast("計時狀態已變更；請重新確認目前的角色存檔");
      return;
    }
    if (
      !stateRef.current.timerActivities.some(item => item.id === activityId)
    ) {
      lease.release();
      return;
    }
    const startedAt = Date.now();
    const pomodoroSettings = stateRef.current.pomodoroSettings;
    lockId = `${activityId}:${startedAt}`;
    timerLeaseRef.current = lease;
    timerLeaseRunIdRef.current = lockId;
    setTimerLockOwned(true);
    setState(previous => {
      if (previous.runningTimer) return previous;
      if (!previous.timerActivities.some(item => item.id === activityId))
        return previous;
      return {
        ...previous,
        runningTimer: {
          activityId,
          startedAt,
          xpEarned: 0,
          rewardChecks: 0,
          abilityPointsEarned: 0,
          pomodoro: pomodoroSettings.enabled
            ? {
                phase: "focus",
                phaseStartedAt: startedAt,
                phaseDurationSeconds: pomodoroSettings.focusMinutes * 60,
                completedRounds: 0,
                focusSecondsAccumulated: 0,
              }
            : undefined,
        },
      };
    });
    showToast(`開始計時「${activity.name}」`);
  };

  const stopActivityTimer = () => {
    const running = state.runningTimer;
    if (!running) return;
    const lockId = `${running.activityId}:${running.startedAt}`;
    if (
      !timerLockOwned ||
      !timerLeaseRef.current ||
      timerLeaseRunIdRef.current !== lockId
    ) {
      showToast("此計時由另一分頁管理；請在持有計時鎖的分頁停止");
      return;
    }
    const activity = state.timerActivities.find(
      item => item.id === running.activityId
    );
    if (!activity) return;
    const endedAt = Date.now();
    const elapsedSeconds = running.pomodoro
      ? running.pomodoro.focusSecondsAccumulated +
        (running.pomodoro.phase === "focus"
          ? getPomodoroPhaseElapsed(running.pomodoro, endedAt)
          : 0)
      : getTimerElapsedSeconds(0, running.startedAt, endedAt);
    const targetChecks = getCompletedTimerMinutes(
      activity.totalSeconds + elapsedSeconds
    );
    const pendingChecks = Math.max(0, targetChecks - activity.rewardChecks);
    const pendingOutcomes = rollAbilityPointOutcomes(pendingChecks);
    const sessionId = `timer-session-${endedAt}-${Math.random().toString(36).slice(2, 8)}`;

    setState(previous => {
      const previousRunning = previous.runningTimer;
      const previousActivity = previous.timerActivities.find(
        item => item.id === running.activityId
      );
      if (
        !previousRunning ||
        previousRunning.activityId !== running.activityId ||
        previousRunning.startedAt !== running.startedAt ||
        !previousActivity
      ) {
        return previous;
      }
      const finalElapsedSeconds = previousRunning.pomodoro
        ? previousRunning.pomodoro.focusSecondsAccumulated +
          (previousRunning.pomodoro.phase === "focus"
            ? getPomodoroPhaseElapsed(previousRunning.pomodoro, endedAt)
            : 0)
        : getTimerElapsedSeconds(0, previousRunning.startedAt, endedAt);
      const finalTargetChecks = getCompletedTimerMinutes(
        previousActivity.totalSeconds + finalElapsedSeconds
      );
      const finalPendingChecks = Math.max(
        0,
        finalTargetChecks - previousActivity.rewardChecks
      );
      const finalPendingXp = Math.max(
        0,
        finalTargetChecks - previousActivity.xpEarned
      );
      const outcomeOffset = Math.max(
        0,
        previousActivity.rewardChecks - activity.rewardChecks
      );
      const pointsAwarded = pendingOutcomes
        .slice(outcomeOffset, outcomeOffset + finalPendingChecks)
        .filter(Boolean).length;
      const nextState = applyExperienceToState(previous, finalPendingXp);
      const session: TimerSession = {
        id: sessionId,
        startedAt: Math.min(previousRunning.startedAt, endedAt),
        endedAt,
        durationSeconds: finalElapsedSeconds,
        xpEarned: previousRunning.xpEarned + finalPendingXp,
        rewardChecks: previousRunning.rewardChecks + finalPendingChecks,
        abilityPointsEarned:
          previousRunning.abilityPointsEarned + pointsAwarded,
        pomodoroRoundsCompleted: previousRunning.pomodoro?.completedRounds ?? 0,
      };

      return {
        ...nextState,
        abilityPoints: nextState.abilityPoints + pointsAwarded,
        timerActivities: nextState.timerActivities.map(item =>
          item.id === previousActivity.id
            ? {
                ...item,
                totalSeconds: item.totalSeconds + finalElapsedSeconds,
                xpEarned: item.xpEarned + finalPendingXp,
                rewardChecks: item.rewardChecks + finalPendingChecks,
                abilityPointsEarned: item.abilityPointsEarned + pointsAwarded,
                pomodoroRoundsCompleted: item.pomodoroRoundsCompleted ?? 0,
                sessions: [...item.sessions, session],
              }
            : item
        ),
        runningTimer: null,
      };
    });
    showToast(
      `已停止「${activity.name}」計時，本段 ${formatTimerDuration(elapsedSeconds)} 已記錄`
    );
  };

  const deleteTimerActivity = (activity: TimerActivity) => {
    if (
      getStoredProfiles().some(profile => profile.state.runningTimer !== null)
    ) {
      showToast("請先停止目前的計時器，再刪除事務與紀錄");
      return;
    }
    if (!window.confirm(`刪除「${activity.name}」及其所有計時紀錄？`)) return;
    setState(previous => ({
      ...previous,
      timerActivities: previous.timerActivities.filter(
        item => item.id !== activity.id
      ),
    }));
    showToast(`已刪除「${activity.name}」計時器`);
  };

  const upgradeSkill = (skillId: string, skillName: string) => {
    const currentLevel = state.skillUpgradeLevels[skillId] ?? 0;
    const skill = allSpecialSkillsBase.find(item => item.id === skillId);
    if (!skill || !isSkillUpgradeable(skill)) {
      showToast(`「${skillName}」是固定被動技能，無法升級`);
      return;
    }
    if (state.skillUpgradePoints <= 0) {
      showToast("技能升級點數不足，請先提升角色等級");
      return;
    }
    if (currentLevel >= MAX_SKILL_UPGRADE_LEVEL) {
      showToast(`「${skillName}」已達技能升級上限`);
      return;
    }
    setState(previous => ({
      ...previous,
      skillUpgradePoints: previous.skillUpgradePoints - 1,
      skillUpgradeLevels: {
        ...previous.skillUpgradeLevels,
        [skillId]: (previous.skillUpgradeLevels[skillId] ?? 0) + 1,
      },
    }));
    showToast(`「${skillName}」已升級至 Lv.${currentLevel + 1}`);
  };

  const buyShopItem = (item: ShopItem) => {
    if (
      item.id === EXPERIENCE_BOTTLE_ID &&
      state.shopExperienceBottlePurchasedCount >= EXPERIENCE_BOTTLE_DAILY_LIMIT
    ) {
      showToast("經驗瓶今日已達 3 瓶購買上限，請明日再來");
      return;
    }
    if (item.category === "equipment") {
      if (!state.shopEquipmentOfferIds.includes(item.id)) {
        showToast("這件裝備不是今日商城商品，請等待午夜刷新");
        return;
      }
      if (state.shopEquipmentPurchasedIds.includes(item.id)) {
        showToast("這件裝備今日已售出，請等待午夜刷新");
        return;
      }
    }
    if (state.coins < item.price) {
      showToast(`金幣不足，還需要 ${item.price - state.coins} 金幣`);
      return;
    }
    if (item.category === "equipment" && item.equipment) {
      const purchasedEquipment: EquipmentItem = {
        ...item.equipment,
        id: `shop-purchase-${item.equipment.id}-${Date.now()}`,
      };
      setState(previous => ({
        ...previous,
        coins: previous.coins - item.price,
        inventory: [...previous.inventory, purchasedEquipment],
        shopEquipmentPurchasedIds: previous.shopEquipmentPurchasedIds.includes(item.id)
          ? previous.shopEquipmentPurchasedIds
          : [...previous.shopEquipmentPurchasedIds, item.id],
      }));
      showToast(`${item.name}已購買，已加入戰利品庫`);
      return;
    }
    if (item.id === EXPERIENCE_BOTTLE_ID) {
      setState(previous => ({
        ...previous,
        coins: previous.coins - item.price,
        shopInventory: {
          ...previous.shopInventory,
          [item.id]: (previous.shopInventory[item.id] ?? 0) + 1,
        },
        shopExperienceBottlePurchasedCount:
          previous.shopExperienceBottlePurchasedCount + 1,
      }));
      showToast("經驗瓶已購買，可在商城立即使用");
      return;
    }
    setState(previous => ({
      ...previous,
      coins: previous.coins - item.price,
      abilityPoints:
        previous.abilityPoints + (item.id === "ability-point" ? 1 : 0),
      skillUpgradePoints:
        previous.skillUpgradePoints + (item.id === "skill-point" ? 1 : 0),
      shopInventory: {
        ...previous.shopInventory,
        [item.id]: (previous.shopInventory[item.id] ?? 0) +
          (item.category === "growth" && item.id !== ABILITY_RESET_SCROLL_ID
            ? 0
            : 1),
      },
    }));
    showToast(
      item.category === "growth" && item.id !== ABILITY_RESET_SCROLL_ID
        ? `已購買${item.name}`
        : `已購買${item.name}，可在商城背包使用`
    );
  };

  const useShopItem = (item: ShopItem) => {
    const owned = state.shopInventory[item.id] ?? 0;
    if (owned <= 0) {
      showToast(`目前沒有${item.name}`);
      return;
    }
    if (item.id === ABILITY_RESET_SCROLL_ID) {
      if (battle?.outcome === "fighting") {
        showToast("戰鬥進行中不能使用能力點數重製卷軸");
        return;
      }
      if (
        !window.confirm(
          "使用能力點數重製卷軸後，所有手動分配的能力與戰鬥屬性點數都會被清空，確定要使用嗎？"
        )
      ) {
        return;
      }
      const refundedPoints = getUsedAbilityPointCount(state);
      const baseline = getAbilityResetBaseline(
        state.jobClass,
        state.abilityLevel
      );
      setState(previous => ({
        ...previous,
        abilities: baseline.abilities,
        abilityPoints: previous.abilityPoints + refundedPoints,
        combatStats: baseline.combatStats,
        currentHealth: clampCurrentHealth(
          previous.currentHealth,
          getEffectiveHealthCap(
            baseline.abilities,
            previous.jobClass,
            previous.inventory,
            previous.equippedItemIds
          )
        ),
        shopInventory: {
          ...previous.shopInventory,
          [item.id]: Math.max(0, (previous.shopInventory[item.id] ?? 0) - 1),
        },
      }));
      showToast(
        `能力點數已重製，清空能力分配並退還 ${refundedPoints} 點能力點`
      );
      return;
    }
    if (item.id === EXPERIENCE_BOTTLE_ID) {
      const currentLevel = getPlayerStats(state.totalXp).level;
      setState(previous => {
        const previousOwned = previous.shopInventory[item.id] ?? 0;
        if (previousOwned <= 0) return previous;
        const previousLevel = getPlayerStats(previous.totalXp).level;
        const targetXp = getXpForLevel(previousLevel + 1);
        const leveledState = applyExperienceToState(
          previous,
          Math.max(0, targetXp - previous.totalXp)
        );
        return {
          ...leveledState,
          shopInventory: {
            ...leveledState.shopInventory,
            [item.id]: previousOwned - 1,
          },
        };
      });
      showToast(`經驗瓶生效：立即升級至 Lv.${currentLevel + 1}`);
      return;
    }
    const healPercent =
      item.id === "medium-potion" ? 20 : item.id === "large-potion" ? 30 : 10;
    if (
      item.category === "potion" &&
      item.id !== "holy-elixir" &&
      battle?.outcome === "fighting"
    ) {
      if (battle.playerHealth >= battleAbilities.health) {
        showToast("目前戰鬥生命值已滿，無法使用治療藥水");
        return;
      }
      const healedHealth = Math.min(
        battleAbilities.health,
        battle.playerHealth +
          Math.max(1, Math.floor((battleAbilities.health * healPercent) / 100))
      );
      setBattle(previous =>
        previous
          ? {
              ...previous,
              playerHealth: healedHealth,
              logs: [
                ...previous.logs,
                `你使用${item.name}，恢復 ${healedHealth - previous.playerHealth} 生命。`,
              ],
            }
          : previous
      );
      setState(previous => ({
        ...previous,
        shopInventory: { ...previous.shopInventory, [item.id]: owned - 1 },
      }));
      showToast(
        `${item.name}生效，戰鬥中恢復 ${healedHealth - battle.playerHealth} 生命`
      );
      return;
    }
    if (item.id === "holy-elixir") {
      if (!battle || battle.outcome !== "fighting") {
        showToast("治療聖劑只能在戰鬥中使用");
        return;
      }
      if ((battle.shopShieldTurnsRemaining ?? 0) > 0) {
        showToast("治療聖劑的護盾效果尚未結束，不能重複疊加");
        return;
      }
      const healedHealth = Math.min(
        battleAbilities.health,
        battle.playerHealth + Math.max(1, Math.floor(battleAbilities.health * 0.5))
      );
      setBattle(previous => previous ? {
        ...previous,
        playerHealth: healedHealth,
        shopShield: Math.floor(battleAbilities.health * 0.1),
        shopShieldTurnsRemaining: 2,
        logs: [...previous.logs, `你使用治療聖劑，恢復 ${healedHealth - previous.playerHealth} 生命並獲得護盾。`],
      } : previous);
      setState(previous => ({
        ...previous,
        shopInventory: { ...previous.shopInventory, [item.id]: owned - 1 },
      }));
      showToast("治療聖劑生效：恢復 50% 生命並獲得 2 回合護盾");
      return;
    }
    if (item.category === "elixir") {
      if (!battle || battle.outcome !== "fighting") {
        showToast("戰鬥藥劑只能在戰鬥中使用");
        return;
      }
      if ((battle.shopElixirUsedIds ?? battle.shopElixirIds ?? []).includes(item.id)) {
        showToast(`${item.name}效果已生效，同一場戰鬥不會重複疊加`);
        return;
      }
      setBattle(previous => previous ? {
        ...previous,
        shopElixirIds: [...(previous.shopElixirIds ?? []), item.id],
        shopElixirUsedIds: [...(previous.shopElixirUsedIds ?? previous.shopElixirIds ?? []), item.id],
        logs: [...previous.logs, `你使用${item.name}。`],
      } : previous);
      setState(previous => ({
        ...previous,
        shopInventory: { ...previous.shopInventory, [item.id]: owned - 1 },
      }));
      showToast(`${item.name}生效，本場戰鬥可持續使用其他不同藥劑`);
      return;
    }
    if (state.currentHealth >= effectiveAbilities.health) {
      showToast("目前生命值已滿，無法使用治療藥水");
      return;
    }
    const healedHealth = Math.min(
      effectiveAbilities.health,
      state.currentHealth + Math.max(1, Math.floor(effectiveAbilities.health * healPercent / 100))
    );
    setState(previous => ({
      ...previous,
      currentHealth: healedHealth,
      shopInventory: {
        ...previous.shopInventory,
        [item.id]: owned - 1,
      },
    }));
    showToast(`${item.name}生效，恢復 ${healedHealth - state.currentHealth} 生命`);
  };

  const claimAchievement = (achievementId: string) => {
    const status = achievementStatuses.find(
      item => item.achievement.id === achievementId
    );
    if (!status || !status.progress.completed || status.claimed) return;
    const { achievement } = status;
    const rewards = getAchievementClaimRewards(achievement);
    const hasGlobalStatBonus = isGlobalPermanentStatAchievement(achievement.id);
    const globalStatBonusAlreadyClaimed =
      globalPermanentStatAchievementIds.includes(achievement.id);
    if (hasGlobalStatBonus && !globalStatBonusAlreadyClaimed) {
      setGlobalPermanentStatAchievementIds(previous =>
        normalizeGlobalPermanentStatAchievementIds([
          ...previous,
          achievement.id,
        ])
      );
    }
    setState(previous => {
      const previousClaimedIds = normalizeAchievementIds(
        previous.achievementClaimedIds
      );
      if (previousClaimedIds.includes(achievement.id)) return previous;
      return {
        ...previous,
        coins: previous.coins + rewards.coins,
        abilityPoints: previous.abilityPoints + rewards.abilityPoints,
        skillUpgradePoints:
          previous.skillUpgradePoints + rewards.skillUpgradePoints,
        achievementClaimedIds: [...previousClaimedIds, achievement.id],
      };
    });
    const unlockedReward = isTitleAchievement(achievement)
      ? `稱號「${getAchievementTitle(achievement)}」已解鎖`
      : "";
    const permanentStatReward = hasGlobalStatBonus
      ? globalStatBonusAlreadyClaimed
        ? "永久屬性加成此前已全域領取；本次只領取此存檔的一般獎勵"
        : "四項屬性永久各 +1（全域一次）"
      : "";
    const resourceRewards = [
      rewards.coins > 0 ? `+${rewards.coins} 金幣` : "",
      rewards.abilityPoints > 0
        ? `+${rewards.abilityPoints} 自選能力點`
        : "",
      rewards.skillUpgradePoints > 0
        ? `+${rewards.skillUpgradePoints} 技能升級點`
        : "",
    ]
      .filter(Boolean)
      .join("、");
    const claimSummary = [unlockedReward, permanentStatReward, resourceRewards]
      .filter(Boolean)
      .join("；");
    showToast(
      `成就「${achievement.title}」已領取${claimSummary ? `：${claimSummary}` : ""}`
    );
  };

  const equipAchievementTitle = (achievementId: string | null) => {
    if (
      achievementId &&
      (!claimedAchievementIds.includes(achievementId) ||
        !isTitleAchievement(
          ACHIEVEMENTS.find(achievement => achievement.id === achievementId) ??
            ACHIEVEMENTS[0]
        ))
    )
      return;
    setState(previous => ({ ...previous, equippedTitleId: achievementId }));
    showToast(achievementId ? "稱號已佩戴" : "已卸下稱號");
  };

  const selectSpecialization = (specializationId: SpecializationId) => {
    if (!specializationUnlocked) {
      showToast(`角色達到 Lv.${SPECIALIZATION_UNLOCK_LEVEL} 後才能轉職（目前 Lv.${player.level}）`);
      return;
    }
    if (specializationId === state.specialization) return;
    const specialization = getSpecializations(state.jobClass).find(
      item => item.id === specializationId
    );
    if (!specialization) return;
    setState(previous => ({ ...previous, specialization: specialization.id }));
    showToast(`已轉職為「${specialization.name}」專精`);
  };
  const navigateTo = (page: PageKey) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const renderSoulTrialCard = (monster: Monster) => {
    const defeated = defeatedMonsterIds.includes(monster.id);
    const Icon = monster.icon;
    return (
      <div
        className={`monster-card panel-card monster-${monster.tone} ${monster.isBoss ? "boss-card" : ""} ${defeated ? "is-defeated" : ""}`}
        key={monster.id}
      >
        <div className="monster-card-top">
          <div className="monster-avatar">
            <Icon size={monster.isBoss ? 27 : 25} />
          </div>
          <span className="monster-level">LV. {monster.level}</span>
        </div>
        {monster.region && (
          <div className="monster-region-label">{monster.region}</div>
        )}
        <h3>{monster.name}</h3>
        <p>{monster.description}</p>
        <div className="monster-requirements">
          <span>最低門檻</span>
          {Object.entries(monster.requirements).map(([key, value]) => (
            <b key={key}>
              {abilityLabels[key as AbilityKey]} {value}
            </b>
          ))}
        </div>
        <div className="monster-risk">
          <span>
            {soulTrialCombatLocked
              ? `靈魂恢復中 · ${formatCooldown(soulTrialCooldownRemaining)}`
              : `戰鬥風險：${monster.risk}`}
          </span>
          <span>生命 -{monster.damage}</span>
        </div>
        <div className="monster-combat-stats">
          <span>攻擊 {monster.damage}</span>
          <span>減免 {getDefenseReduction(monster.defense)}</span>
          <span>暴擊 {monster.critRate.toFixed(1)}%</span>
          <span>閃避 {monster.dodgeRate.toFixed(1)}%</span>
          <span>暴傷 {monster.critDamage}%</span>
        </div>
        {getMonsterMechanicLabels(monster).length > 0 && (
          <div className="monster-mechanics" aria-label="特殊機制">
            {getMonsterMechanicLabels(monster).map(label => (
              <span key={label}>{label}</span>
            ))}
          </div>
        )}
        <div className="monster-card-bottom">
          <span className="monster-reward">
            <Coins size={14} /> +{monster.reward}
          </span>
          <button
            className="monster-attack-button"
            disabled={defeated || soulTrialCombatLocked}
            onClick={() => startBattle(monster)}
          >
            {defeated
              ? "已擊倒"
              : soulTrialCombatLocked
                ? "靈魂恢復中"
                : "開始戰鬥"}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="quest-app">
      <aside className={`quest-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">
            <Sword size={22} />
          </div>
          <div>
            <div className="brand-name">QUESTBOARD</div>
            <div className="brand-subtitle">DAILY RPG PLANNER</div>
          </div>
        </div>
        <div className="sidebar-scroll" aria-label="側邊導覽選單">
          <div className="sidebar-section-label">冒險地圖</div>
          <nav className="sidebar-nav" aria-label="冒險地圖">
            <button
              className={`sidebar-link ${activePage === "dashboard" ? "active" : ""}`}
              onClick={() => navigateTo("dashboard")}
            >
              <LayoutGrid size={18} />
              <span>任務總覽</span>
              {activePage === "dashboard" && <span className="active-dot" />}
            </button>
          <button
            className={`sidebar-link ${activePage === "abilities" ? "active" : ""}`}
            onClick={() => navigateTo("abilities")}
          >
            <ShieldCheck size={18} />
            <span>角色</span>
            {activePage === "abilities" && <span className="active-dot" />}
          </button>
          <button
            className={`sidebar-link ${activePage === "shop" ? "active" : ""}`}
            onClick={() => navigateTo("shop")}
          >
            <ShoppingCart size={18} />
            <span>冒險商城</span>
            {activePage === "shop" && <span className="active-dot" />}
          </button>
            <button
              className={`sidebar-link ${activePage === "monsters" ? "active" : ""}`}
              onClick={() => navigateTo("monsters")}
            >
              <Skull size={18} />
              <span>怪物區域</span>
              {activePage === "monsters" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "soulTrial" ? "active" : ""}`}
              onClick={() => navigateTo("soulTrial")}
            >
              <Sparkles size={18} />
              <span>靈魂的試煉</span>
              {activePage === "soulTrial" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "loot" ? "active" : ""}`}
              onClick={() => navigateTo("loot")}
            >
              <Gift size={18} />
              <span>裝備工坊</span>
              {activePage === "loot" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "codex" ? "active" : ""}`}
              onClick={() => navigateTo("codex")}
            >
              <BookOpen size={18} />
              <span>裝備圖鑑</span>
              {activePage === "codex" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "monsterCodex" ? "active" : ""}`}
              onClick={() => navigateTo("monsterCodex")}
            >
              <Skull size={18} />
              <span>怪物圖鑑</span>
              {activePage === "monsterCodex" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "rewards" ? "active" : ""}`}
              onClick={() => navigateTo("rewards")}
            >
              <Gift size={18} />
              <span>獎勵寶庫</span>
              {activePage === "rewards" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "timers" ? "active" : ""}`}
              onClick={() => navigateTo("timers")}
            >
              <Clock3 size={18} />
              <span>事務計時</span>
              {activePage === "timers" && <span className="active-dot" />}
            </button>
            <button
              className={`sidebar-link ${activePage === "achievements" ? "active" : ""}`}
              onClick={() => navigateTo("achievements")}
            >
              <Trophy size={18} />
              <span>成就里程碑</span>
              {activePage === "achievements" && <span className="active-dot" />}
            </button>
          </nav>
          <div className="sidebar-section-label sidebar-label-spaced">系統</div>
          <nav className="sidebar-nav" aria-label="系統">
            <button
              type="button"
              className="sidebar-link"
              onClick={openProfileSettings}
            >
              <Settings2 size={18} />
              <span>設定偏好</span>
            </button>
            <button className="sidebar-link" onClick={openSaveManager}>
              <BookOpen size={18} />
              <span>冒險存檔</span>
            </button>
            <button
              className="sidebar-link"
              onClick={() => showToast("你的冒險紀錄已安全保存在此裝置")}
            >
              <ShieldCheck size={18} />
              <span>資料安全</span>
            </button>
          </nav>
        </div>
        <div className="sidebar-footer-card">
          <div className="mini-spark">
            <Sparkles size={16} />
          </div>
          <div>
            <strong>
              今日任務已完成 {completedTasks}/{activeTasks}
            </strong>
            <span>
              再完成 {Math.max(0, activeTasks - completedTasks)}{" "}
              個，解鎖下一個寶箱
            </span>
          </div>
        </div>
        <div className="sidebar-user">
          <div className="avatar avatar-small">{userInitials}</div>
          <div className="sidebar-user-copy">
            <strong>{state.userName}</strong>
            <span>
              {equippedTitle ? `「${equippedTitle.title}」 · ` : ""}任務騎士 · Lv.{player.level}
            </span>
            <span>
              {accountUser
                ? cloudSyncStatus === "synced"
                  ? "雲端同步中"
                  : cloudSyncStatus === "error"
                    ? "雲端同步異常"
                    : "正在同步…"
                : "僅本機存檔"}
            </span>
          </div>
          <button
            className="icon-button muted-button"
            aria-label="更多選項"
            onClick={() => setModal({ kind: "adventurer" })}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </aside>

      <main className="quest-main" id="dashboard">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            aria-label="開啟選單"
            onClick={() => setMobileMenuOpen(open => !open)}
          >
            <Menu size={21} />
          </button>
          <div className="crumb">
            <span>你的冒險</span>
            <ChevronRight size={14} />
            <strong>
              {
                {
                  dashboard: "任務總覽",
                  shop: "冒險商城",
                  abilities: "角色能力與技能",
                  skills: "角色能力與技能",
                  monsters: "怪物與魔王",
                  soulTrial: "靈魂的試煉",
                  loot: "裝備工坊",
                  codex: "裝備圖鑑",
                  monsterCodex: "怪物圖鑑",
                  rewards: "獎勵寶庫",
                  timers: "事務計時",
                  achievements: "成就里程碑",
                }[activePage]
              }
            </strong>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="background-theme-button"
              onClick={cycleBackgroundTheme}
              aria-label={`切換背景顏色，目前為${backgroundTheme.label}`}
              title={`背景：${backgroundTheme.label}（點擊切換）`}
            >
              <Palette size={14} /> <span>背景</span>
            </button>
            <button
              type="button"
              className="save-access-button"
              onClick={openSaveManager}
            >
              <BookOpen size={14} /> <span>存檔</span>
            </button>
            <button
              type="button"
              className="save-access-button"
              onClick={handleAccountAction}
              disabled={accountLoading}
              title={
                accountUser
                  ? `登出 ${accountUser.name ?? accountUser.email ?? "帳號"}`
                  : "登入以啟用跨裝置同步"
              }
            >
              {accountUser ? <LogOut size={14} /> : <LogIn size={14} />}
              <span>
                {accountLoading
                  ? "帳號…"
                  : accountUser
                    ? "登出"
                    : "登入同步"}
              </span>
            </button>
            <div className="date-chip">
              <CalendarDays size={15} /> {formatDate()}
            </div>
            <button
              type="button"
              className="refresh-time-button"
              onClick={openRefreshSettings}
              aria-label={`調整每日刷新時間，目前為 ${formatResetTime(state.dailyResetMinutes)}`}
            >
              <Clock3 size={15} />
              <span>刷新 {formatResetTime(state.dailyResetMinutes)}</span>
            </button>
            <button
              className="notification-button"
              aria-label="通知"
              onClick={openNotificationSettings}
            >
              <Bell size={18} />
              <span />
            </button>
            <div className="avatar avatar-top">{userInitials}</div>
          </div>
        </header>

        <div className="content-wrap">
          {activePage === "dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    任務簡報
                  </div>
                  <h1>
                    歡迎回來，冒險者 <span className="wave-mark">✦</span>
                  </h1>
                  <p className="welcome-copy">
                    把今天的小事，變成下一段冒險的經驗值。
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() =>
                    firstEmptySlot >= 0
                      ? openNewTask(firstEmptySlot)
                      : showToast("目前棋盤已滿，請先完成或刪除一個任務")
                  }
                >
                  <Plus size={18} /> 新增任務
                </button>
              </section>

              <section className="soul-memory-panel panel-card">
                <div className="soul-memory-symbol">
                  <Sparkles size={21} />
                </div>
                <div className="soul-memory-copy">
                  <span className="mini-kicker">
                    SOUL MEMORY · {soulMemory.roleCount} ROLES
                  </span>
                  <h2>靈魂的記憶</h2>
                  <p>彙整目前所有角色的 10% 經驗與基礎能力，不計入裝備加成。</p>
                </div>
                <div className="soul-memory-stats">
                  <div>
                    <span>經驗</span>
                    <strong>{soulMemory.totalXp.toLocaleString()}</strong>
                    <small>XP · LV.{soulMemory.level}</small>
                  </div>
                  <div>
                    <span>能力</span>
                    <strong>
                      {soulMemory.abilities.health}/
                      {soulMemory.abilities.strength}/
                      {soulMemory.abilities.defense}/
                      {soulMemory.abilities.intelligence}
                    </strong>
                    <small>生命／力／防／智</small>
                  </div>
                  <div>
                    <span>能力等級</span>
                    <strong>{soulMemory.abilityLevel}</strong>
                    <small>10% 累積</small>
                  </div>
                </div>
              </section>

              <section className="hero-panel">
                <div className="hero-glow hero-glow-one" />
                <div className="hero-glow hero-glow-two" />
                <div className="hero-profile">
                  <div className="avatar avatar-hero">
                    {userInitials}
                    <span className="online-dot" />
                  </div>
                  <div className="profile-copy">
                    <div className="profile-kicker">
                      <span>任務騎士</span>
                      <span className="profile-divider">/</span>
                      <span>白銀階級</span>
                    </div>
                    <div className="profile-name">
                      {state.userName}{" "}
                      <span className="verified-mark">
                        <Check size={11} />
                      </span>
                    </div>
                    {equippedTitle && <div className="profile-title">稱號・{equippedTitle.title}</div>}
                    <div className="level-line">
                      <span>LV. {String(player.level).padStart(2, "0")}</span>
                      <span className="level-next">
                        距離下一級還有 {player.neededXp - player.currentXp} XP
                      </span>
                    </div>
                    <div className="xp-track">
                      <div
                        className="xp-fill"
                        style={{ width: `${player.progress}%` }}
                      />
                      <span className="xp-shimmer" />
                    </div>
                    <div className="xp-foot">
                      <span>
                        {player.currentXp.toLocaleString()} /{" "}
                        {player.neededXp.toLocaleString()} XP
                      </span>
                      <span>{player.progress}%</span>
                    </div>
                  </div>
                </div>
                <div className="hero-divider" />
                <div className="hero-stat-grid">
                  <div className="hero-stat">
                    <div className="stat-icon gold">
                      <Coins size={17} />
                    </div>
                    <div>
                      <span>金幣</span>
                      <strong>{state.coins.toLocaleString()}</strong>
                    </div>
                  </div>
                  <div className="hero-stat">
                    <div className="stat-icon fire">
                      <Flame size={17} />
                    </div>
                    <div>
                      <span>連續完成</span>
                      <strong>
                        {state.streak} <em>天</em>
                      </strong>
                    </div>
                  </div>
                  <div className="hero-stat">
                    <div className="stat-icon mint">
                      <CheckCircle2 size={17} />
                    </div>
                    <div>
                      <span>今日進度</span>
                      <strong>
                        {completedTasks}
                        <em>/{activeTasks}</em>
                      </strong>
                    </div>
                  </div>
                </div>
                <button
                  className="reset-character-button"
                  disabled={Boolean(state.runningTimer)}
                  onClick={resetCharacter}
                >
                  <RotateCcw size={14} /> 重製角色
                </button>
              </section>
            </>
          )}

          {activePage === "shop" && (
            <section className="shop-page">
              <div className="section-heading shop-heading">
                <div>
                  <div className="section-kicker"><ShoppingCart size={15} /> ADVENTURE SHOP</div>
                  <h2>冒險商城</h2>
                  <p>用任務與戰鬥累積的金幣，換取成長資源與戰鬥補給。</p>
                </div>
                <div className="shop-balance"><span>目前金幣</span><strong><Coins size={16} /> {state.coins.toLocaleString()}</strong></div>
              </div>
              <div className="shop-notice panel-card"><Sparkles size={18} /><span>每日提供 6 件隨機裝備，午夜 00:00 會刷新；裝備每日限購一次。治療藥水可在戰鬥中與戰鬥外使用；戰鬥藥劑可在戰鬥中使用，但同種效果不會疊加。</span></div>
              {([
                ["growth", "GROWTH", "角色成長", "永久提升角色能力"],
                ["potion", "POTIONS", "治療藥水", `目前生命 ${state.currentHealth}/${effectiveAbilities.health}`],
                ["elixir", "ELIXIRS", "戰鬥藥劑", "下一場戰鬥準備使用"],
                ["equipment", "EQUIPMENT", "裝備商店", "每日 6 件 · 午夜 00:00 刷新 · 不提供寶物、傳說或神話裝備"],
              ] as const).map(([category, kicker, title, note]) => (
                <div className="shop-section" key={category}>
                  <div className="shop-section-heading"><div><span className="mini-kicker">{kicker}</span><h3>{title}</h3></div><small>{note}</small></div>
                  <div className="shop-grid">
                    {(category === "equipment"
                      ? state.shopEquipmentOfferIds
                          .map(id => SHOP_EQUIPMENT_ITEMS.find(item => item.id === id))
                          .filter((item): item is ShopItem => Boolean(item))
                      : SHOP_ITEMS.filter(item => item.category === category)
                    ).map(item => {
                      const Icon = item.icon;
                      const owned = state.shopInventory[item.id] ?? 0;
                      const isExperienceBottle = item.id === EXPERIENCE_BOTTLE_ID;
                      const bottleLimitReached =
                        isExperienceBottle &&
                        state.shopExperienceBottlePurchasedCount >=
                          EXPERIENCE_BOTTLE_DAILY_LIMIT;
                      const equipmentPurchased =
                        category === "equipment" &&
                        state.shopEquipmentPurchasedIds.includes(item.id);
                      return (
                        <article className="shop-item-card panel-card" key={item.id}>
                          <div className={`shop-item-icon shop-icon-${category}`}><Icon size={21} /></div>
                          <div className="shop-item-copy"><div className="shop-item-title"><h4>{item.name}{category === "equipment" && item.equipment && <span className="shop-rarity-label">{item.equipment.rarity}</span>}</h4><strong>{item.price} 金幣</strong></div><p>{item.description}</p>{category === "equipment" ? <span className="shop-owned">購買後加入戰利品庫</span> : isExperienceBottle ? <span className="shop-owned">持有 {owned} · 今日已購 {state.shopExperienceBottlePurchasedCount}/{EXPERIENCE_BOTTLE_DAILY_LIMIT}</span> : item.id === ABILITY_RESET_SCROLL_ID ? <span className="shop-owned">持有 {owned}</span> : category !== "growth" && <span className="shop-owned">持有 {owned}</span>}</div>
                          <div className="shop-item-actions">
                            {(category === "potion" || category === "elixir" || isExperienceBottle || item.id === ABILITY_RESET_SCROLL_ID) && <button className="secondary-button shop-use-button" onClick={() => useShopItem(item)} disabled={owned <= 0}>使用</button>}
                            <button className="primary-button shop-buy-button" onClick={() => buyShopItem(item)} disabled={state.coins < item.price || equipmentPurchased || bottleLimitReached}><Coins size={14} /> {equipmentPurchased ? "今日已售出" : bottleLimitReached ? "今日已達上限" : "購買"}</button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          )}

          {activePage === "abilities" && (
            <section className="abilities-section" id="abilities">
              <div className="section-heading abilities-heading">
                <div>
                  <div className="section-kicker">
                    <ShieldCheck size={15} /> CHARACTER ATTRIBUTES
                  </div>
                  <h2>角色能力</h2>
                  <p>每一次完成，都是下一段冒險的能力值。</p>
                </div>
                <div
                  className={`ability-average ${state.abilityPoints > 0 ? "has-points" : ""}`}
                >
                  <span>可用點數</span>
                  <strong>{state.abilityPoints}</strong>
                  <small>點</small>
                </div>
              </div>
              <div className="abilities-panel panel-card">
                <div className="abilities-panel-intro">
                  <div className="ability-emblem">
                    <Sparkles size={21} />
                  </div>
                  <div>
                    <strong>冒險者狀態</strong>
                    <p>能力會隨著你的任務節奏即時成長</p>
                  </div>
                  <div className="ability-level-badge">
                    <span>RPG RANK</span>
                    <strong>LV. {String(player.level).padStart(2, "0")}</strong>
                  </div>
                </div>
                <div className="class-selection">
                  <div className="class-selection-heading">
                    <div>
                      <span className="mini-kicker">JOB CLASS</span>
                      <strong>{classDefinition.name}</strong>
                      <small>{classDefinition.description}</small>
                      <small className="class-lock-note">
                        職業已鎖定；{classDefinition.levelUpSummary}
                      </small>
                    </div>
                    <div className="class-badge">
                      {getTaskIcon(classDefinition.icon, 19)}
                    </div>
                  </div>
                  <div className="class-options class-options-locked">
                    <div className="class-locked-pill">
                      {getTaskIcon(classDefinition.icon, 15)}
                      <span>{classDefinition.name} · 不可轉職</span>
                    </div>
                  </div>
                </div>
                <div className="ability-equipment-panel">
                  <div className="ability-equipment-heading">
                    <div>
                      <span className="mini-kicker">EQUIPPED ITEMS</span>
                      <strong>裝備道具欄位</strong>
                      <small>
                        頭盔、胸甲、武器、護腿、護身符各一件；屬性即時加入戰鬥計算。
                      </small>
                    </div>
                    <span>{equippedItems.length}/5</span>
                  </div>
                  <div className="ability-equipment-slots">
                    {EQUIPMENT_SLOTS.map(slot => {
                      const item = equippedItems.find(
                        equipped => equipped.slot === slot
                      );
                      const specialAbility = item
                        ? getEquipmentSpecialAbility(
                            item.name,
                            item.rarity,
                            item.specialAbilityId
                          )
                        : undefined;
                      return item ? (
                        <button
                          type="button"
                          className="ability-equipment-slot filled"
                          key={`ability-slot-${slot}`}
                          onClick={() => toggleEquipItem(item)}
                          title="點擊卸下"
                        >
                          <span>{getTaskIcon(item.icon, 14)}</span>
                          <strong>
                            {slot} · {item.name}
                          </strong>
                          <small>
                            {item.element ? `${item.element}元素 · ` : ""}
                            {item.bonus}
                          </small>
                          {specialAbility ? (
                            <small>
                              特殊能力：{specialAbility.description}
                            </small>
                          ) : null}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="ability-equipment-slot"
                          key={`ability-slot-${slot}`}
                          onClick={() => navigateTo("loot")}
                        >
                          <span>{slot}</span>
                          <strong>未裝備</strong>
                          <small>前往戰利品庫</small>
                        </button>
                      );
                    })}
                  </div>
                  <div className="equipment-bonus-summary">
                    <span>裝備加成</span>
                    <b>生命 +{equipmentBonuses.abilities.health}</b>
                    <b>力量 +{equipmentBonuses.abilities.strength}</b>
                    <b>防禦 +{equipmentBonuses.abilities.defense}</b>
                    <b>智力 +{equipmentBonuses.abilities.intelligence}</b>
                    {equipmentBonuses.combat.critRate ? (
                      <b>暴擊 +{equipmentBonuses.combat.critRate}%</b>
                    ) : null}
                    {equipmentBonuses.combat.critDamage ? (
                      <b>暴傷 +{equipmentBonuses.combat.critDamage}%</b>
                    ) : null}
                    {equipmentBonuses.combat.dodgeRate ? (
                      <b>閃避 +{equipmentBonuses.combat.dodgeRate}%</b>
                    ) : null}
                    {equipmentBonuses.combat.castSpeedPercent ? (
                      <b>
                        施法速度 +{equipmentBonuses.combat.castSpeedPercent}%
                      </b>
                    ) : null}
                    {equipmentBonuses.combat.damageReductionPercent ? (
                      <b>
                        受到傷害 −
                        {equipmentBonuses.combat.damageReductionPercent}%
                      </b>
                    ) : null}
                    {equipmentBonuses.combat.magicPenetrationPercent ? (
                      <b>
                        魔法穿透 +
                        {equipmentBonuses.combat.magicPenetrationPercent}%
                      </b>
                    ) : null}
                  </div>
                  <div className="equipment-set-summary">
                    <div className="equipment-set-summary-heading">
                      <div>
                        <span className="mini-kicker">EQUIPMENT SETS</span>
                        <strong>套裝效果</strong>
                      </div>
                      <small>同系列裝備達到 2／4 件時啟用</small>
                    </div>
                    {equipmentBonuses.activeSets.length > 0 ||
                    activeLegendarySpecialSetEntries.length > 0 ? (
                      <div className="equipment-set-list">
                        {equipmentBonuses.activeSets.map(set => (
                          <div className="equipment-set-card" key={set.id}>
                            <div className="equipment-set-card-top">
                              <strong>{set.name}</strong>
                              <span>{set.equippedCount}/4 件</span>
                            </div>
                            <small>{set.description}</small>
                            <div className="equipment-set-effects">
                              {set.activeBonuses.map(bonus => (
                                <span key={`${set.id}-${bonus.pieces}`}>
                                  <b>{bonus.pieces} 件</b> {bonus.label} ·{" "}
                                  {bonus.description}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                        {activeLegendarySpecialSetEntries.map(set => (
                          <div className="equipment-set-card" key={set.name}>
                            <div className="equipment-set-card-top">
                              <strong>{set.name}</strong>
                              <span>
                                {set.description.includes("4 件")
                                  ? "4 件"
                                  : "2 件"}
                              </span>
                            </div>
                            <div className="equipment-set-effects">
                              <span>{set.description}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="equipment-set-empty">
                        目前尚未湊齊任何套裝；裝備名稱前綴相同的部件屬於同一系列。
                      </p>
                    )}
                  </div>
                </div>
                <div className="ability-grid">
                  {abilityStats.map(
                    ({ key, label, value, tone, icon: Icon, description }) => (
                      <div className={`ability-card ability-${tone}`} key={key}>
                        <div className="ability-card-top">
                          <div className="ability-icon">
                            <Icon size={18} />
                          </div>
                          <div className="ability-label">
                            <span>{label}</span>
                            <small>{description}</small>
                          </div>
                          <strong>{value}</strong>
                        </div>
                        <div className="ability-track">
                          <span style={{ width: `${Math.min(100, value)}%` }} />
                        </div>
                        <div className="ability-card-foot">
                          <span>
                            {key === "health"
                              ? "目前生命（加點效果維持原值）"
                              : "目前能力"}
                          </span>
                          <button
                            className="ability-upgrade"
                            disabled={state.abilityPoints <= 0}
                            onClick={() => allocateAbilityPoint(key, label)}
                            aria-label={`將 1 點能力點分配給${label}${key === "health" ? "，增加10 HP" : "，增加1點屬性"}`}
                          >
                            ＋{getAbilityPointAttributeGain(key)}
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
                <div className="attribute-breakdown-panel">
                  <div className="attribute-breakdown-heading">
                    <div>
                      <span className="mini-kicker">COMBAT PROFILE</span>
                      <strong>角色屬性面板</strong>
                      <small>
                        顯示目前實際值，以及基礎、職業、裝備與專精被動的來源拆解。
                      </small>
                    </div>
                    <span className="attribute-breakdown-badge">
                      {classDefinition.name} · Lv.{player.level}
                    </span>
                  </div>
                  <div
                    className="attribute-breakdown-table"
                    role="table"
                    aria-label="角色屬性來源拆解"
                  >
                    <div
                      className="attribute-breakdown-row attribute-breakdown-header"
                      role="row"
                    >
                      <span role="columnheader">屬性</span>
                      <span role="columnheader">目前</span>
                      <span role="columnheader">基礎</span>
                      <span role="columnheader">職業</span>
                      <span role="columnheader">裝備</span>
                      <span role="columnheader">專精</span>
                    </div>
                    {attributeBreakdowns.map(attribute => {
                      const Icon = attribute.icon;
                      const formatValue = (value: number) =>
                        `${value > 0 ? "+" : ""}${value}${attribute.unit}`;
                      return (
                        <div
                          className="attribute-breakdown-row"
                          role="row"
                          key={attribute.key}
                        >
                          <div className="attribute-breakdown-name" role="cell">
                            <span
                              className={`attribute-breakdown-icon attribute-${attribute.tone}`}
                            >
                              <Icon size={14} />
                            </span>
                            <span>
                              <strong>{attribute.label}</strong>
                              <small>{attribute.note}</small>
                            </span>
                          </div>
                          <strong
                            className="attribute-breakdown-total"
                            role="cell"
                          >
                            {attribute.total}
                            {attribute.unit}
                          </strong>
                          <span role="cell">{formatValue(attribute.base)}</span>
                          <span role="cell">
                            {formatValue(attribute.classBonus)}
                          </span>
                          <span role="cell">
                            {formatValue(attribute.equipmentBonus)}
                          </span>
                          <span role="cell">
                            {formatValue(attribute.specializationBonus)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="temporary-buff-summary">
                    <div>
                      <span className="mini-kicker">TEMPORARY BUFF</span>
                      <strong>臨時 Buff</strong>
                    </div>
                    {temporaryBattleBuff ? (
                      <div className="temporary-buff-values">
                        <span>
                          剩餘 {temporaryBattleBuff.turnsRemaining} 回合
                        </span>
                        {temporaryBattleBuff.damageBonusPercent ? (
                          <b>傷害 +{temporaryBattleBuff.damageBonusPercent}%</b>
                        ) : null}
                        {temporaryBattleBuff.damageReductionPercent ? (
                          <b>
                            受傷{" "}
                            {temporaryBattleBuff.damageReductionPercent > 0
                              ? "−"
                              : "+"}
                            {Math.abs(
                              temporaryBattleBuff.damageReductionPercent
                            )}
                            %
                          </b>
                        ) : null}
                        {temporaryBattleBuff.healPercentMaxHealth ? (
                          <b>
                            回復 +{temporaryBattleBuff.healPercentMaxHealth}%
                          </b>
                        ) : null}
                        {temporaryBattleBuff.dodgeRateBonusPercent ? (
                          <b>
                            閃避 +{temporaryBattleBuff.dodgeRateBonusPercent}%
                          </b>
                        ) : null}
                      </div>
                    ) : (
                      <span className="temporary-buff-empty">
                        目前沒有生效中的戰鬥 Buff
                      </span>
                    )}
                  </div>
                </div>
                <div className="combat-stats-row">
                  <div className="combat-stats-label">
                    <span>戰鬥屬性</span>
                    <small>一般升級效果依 50% 效益計算；刺客暴擊率每點 +1%，暴擊傷害每點 +1.5%</small>
                  </div>
                  <div className="combat-stat">
                    <span>暴擊率</span>
                    <strong>
                      {isMage
                        ? "不可暴擊"
                        : `${effectiveCombatStats.critRate.toFixed(1)}%`}
                    </strong>
                    <small>
                      {isMage
                        ? "法師固定無法暴擊"
                        : `升級值 ${combatStats.critRate.toFixed(1)}% / ${PLAYER_COMBAT_STAT_UPGRADE_CAPS.critRate}% · +${getAbilityPointCombatGain("critRate", state.jobClass)}%／點`}
                    </small>
                    <button
                      className="combat-stat-upgrade"
                      disabled={
                        isMage ||
                        state.abilityPoints <= 0 ||
                        combatStats.critRate >=
                          PLAYER_COMBAT_STAT_UPGRADE_CAPS.critRate
                      }
                      onClick={() => upgradeCombatStat("critRate", "暴擊率")}
                      aria-label="升級暴擊率"
                    >
                      ＋{getAbilityPointCombatGain("critRate", state.jobClass)}
                    </button>
                  </div>
                  <div className="combat-stat">
                    <span>暴擊傷害</span>
                    <strong>{effectiveCombatStats.critDamage}%</strong>
                    <small>
                      升級值 {combatStats.critDamage}% / {getPlayerCombatStatUpgradeCap("critDamage", state.jobClass)}% · +{getAbilityPointCombatGain("critDamage", state.jobClass)}%／點
                    </small>
                    <button
                      className="combat-stat-upgrade"
                      disabled={
                        state.abilityPoints <= 0 ||
                        combatStats.critDamage >=
                          getPlayerCombatStatUpgradeCap("critDamage", state.jobClass)
                      }
                      onClick={() =>
                        upgradeCombatStat("critDamage", "暴擊傷害")
                      }
                      aria-label={`升級暴擊傷害，增加${getAbilityPointCombatGain("critDamage", state.jobClass)}%`}
                    >
                      ＋{getAbilityPointCombatGain("critDamage", state.jobClass)}
                    </button>
                  </div>
                  <div className="combat-stat">
                    <span>施法速度</span>
                    <strong>
                      {effectiveCombatStats.castSpeedPercent ?? 0}%
                    </strong>
                    <small>每 10% 魔法技能冷卻 -1 回合</small>
                  </div>
                  <div className="combat-stat">
                    <span>閃避率</span>
                    <strong>{effectiveCombatStats.dodgeRate}%</strong>
                    <small>
                      升級值 {combatStats.dodgeRate}% / {PLAYER_COMBAT_STAT_UPGRADE_CAPS.dodgeRate}% · +0.5%／點
                    </small>
                    <button
                      className="combat-stat-upgrade"
                      disabled={
                        state.abilityPoints <= 0 ||
                        combatStats.dodgeRate >=
                          PLAYER_COMBAT_STAT_UPGRADE_CAPS.dodgeRate
                      }
                      onClick={() => upgradeCombatStat("dodgeRate", "閃避率")}
                      aria-label="升級閃避率"
                    >
                      ＋0.5
                    </button>
                  </div>
                </div>
                {isArcher && (
                  <div className="archer-talent-panel">
                    <div className="archer-talent-heading">
                      <div>
                        <span className="mini-kicker">ARCHER TALENT</span>
                        <strong>游擊本能</strong>
                      </div>
                      <span>固定閃避率 +10%</span>
                    </div>
                    <p>
                      每次閃避失敗累積攻擊 +3%、閃避
                      +5%；加成持續至下一次閃避成功，成功時全部重置。
                    </p>
                    <div className="archer-talent-current">
                      <span>目前累積 {state.archerDodgeFailStacks} 層</span>
                      <strong>
                        攻擊 +{archerTalentBonuses.attackPercent}% · 額外閃避 +
                        {archerTalentBonuses.dodgePercent}%
                      </strong>
                    </div>
                  </div>
                )}
                <div className="intelligence-special">
                  <div>
                    <span>智力特技</span>
                    <strong>
                      經驗獲取 +{experienceBonusPercent.toFixed(1)}%
                    </strong>
                  </div>
                  <small>每 1 智力 +0.5% · 最高 +50%</small>
                </div>
                <div className="class-skill-panel">
                  <div className="class-skill-panel-heading">
                    <div>
                      <span className="mini-kicker">CLASS SKILLS</span>
                      <strong>職業專屬特殊技能</strong>
                    </div>
                    <button
                      type="button"
                      className="skill-page-link"
                      onClick={() =>
                        document
                          .getElementById("skills")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      跳到完整技能樹 <ChevronRight size={13} />
                    </button>
                  </div>
                  {hasClassSkills ? (
                    <>
                      <div className="class-skill-progress">
                        <span>
                          {classDefinition.name} ·{" "}
                          {state.jobClass === "rogue"
                            ? `暴擊傷害 ${skillAttributeValue.toFixed(1)}%`
                            : `基礎${skillAttributeName} ${skillAttributeValue}`}
                        </span>
                        <strong>
                          {nextSkillUnlockThreshold !== null
                            ? `下一技能：${nextSkillUnlockThreshold}${state.jobClass === "rogue" ? "%" : " 點"}`
                            : "已解鎖全部職業技能"}
                        </strong>
                      </div>
                      {battleSpecialSkills.length > 0 ? (
                        <div className="class-skill-list">
                          {battleSpecialSkills.map(skill => (
                            <div className="class-skill-card" key={skill.id}>
                              <div>
                                <strong>{skill.name}</strong>
                                <span>
                                  {skill.unlockLevel
                                    ? `角色 Lv.${skill.unlockLevel} 解鎖`
                                    : `${skill.attributeName} ${skill.requiredValue}${skill.attributeName === "暴擊率" || skill.attributeName === "暴擊傷害" ? "%" : " 點"}`}
                                </span>
                              </div>
                              <small>{skill.description}</small>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="class-skill-empty">
                          {state.jobClass === "rogue"
                            ? "暴擊傷害達到 170%、200%、225%、250% 時依序解鎖盜賊技能。"
                            : `基礎${skillAttributeName}達到 25 點後解鎖第一項職業技能；門檻不計裝備加成。`}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="class-skill-empty">
                      特殊技能開放給戰士（力量物理技能）、弓箭手（暴擊率技能）、法師（智力魔法技能）與盜賊（暴擊傷害技能）。
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {activePage === "abilities" && (
            <section className="skills-page" id="skills">
              <div className="section-heading">
                <div>
                  <div className="section-kicker">
                    <Zap size={15} /> CLASS SKILL ARCHIVE
                  </div>
                  <h2>角色技能</h2>
                  <p>
                    角色能力與技能集中於同一頁；達到基礎能力門檻後解鎖特殊技能。
                  </p>
                </div>
                <div className="skill-page-class-badge">
                  {getTaskIcon(classDefinition.icon, 18)} {classDefinition.name}
                </div>
              </div>
              <div className="specialization-branch-panel panel-card">
                <div className="specialization-branch-heading">
                  <div>
                    <span className="mini-kicker">CLASS SPECIALIZATION</span>
                    <strong>
                      {specializationUnlocked
                        ? `${currentSpecialization.name}專精`
                        : `Lv.${SPECIALIZATION_UNLOCK_LEVEL} 開放轉職（目前 Lv.${player.level}）`}
                    </strong>
                  </div>
                  <small>
                    {specializationUnlocked
                      ? nextSpecializationSkillLevel === null
                        ? `已解鎖此專精的全部 ${SPECIALIZATION_SKILL_UNLOCK_LEVELS.join("／")} 級技能。`
                        : `下一個專精技能：Lv.${nextSpecializationSkillLevel}`
                      : `角色達到 Lv.${SPECIALIZATION_UNLOCK_LEVEL} 後，才能選擇轉職專精分支。`}
                  </small>
                </div>
                <div
                  className={`specialization-identity specialization-identity-${currentSpecializationVisual.colorClass}`}
                >
                  <div className="specialization-identity-art">
                    {getTaskIcon(currentSpecializationVisual.icon, 30)}
                  </div>
                  <div>
                    <span className="mini-kicker">CURRENT ASPECT</span>
                    <strong>
                      {specializationSelected
                        ? currentSpecialization.name
                        : "尚未選擇專精"}
                    </strong>
                    <small>
                      {specializationSelected
                        ? currentSpecializationVisual.subtitle
                        : `Lv.${SPECIALIZATION_UNLOCK_LEVEL} 後可選擇專精分支`}
                    </small>
                  </div>
                  <div className="specialization-identity-skills">
                    <span>專精技能</span>
                    <b>{unlockedSpecializationSkillsForStats.length} / 3</b>
                  </div>
                </div>
                <div className="specialization-branch-grid">
                  {getSpecializations(state.jobClass).map(specialization =>
                    (() => {
                      const visual = specializationVisuals[specialization.id];
                      return (
                        <button
                          type="button"
                          key={specialization.id}
                          className={`specialization-branch-option specialization-option-${visual.colorClass} ${isSpecializationSelected(player.level, specialization.id, state.specialization) ? "is-selected" : ""}`}
                          disabled={!specializationUnlocked}
                          onClick={() =>
                            selectSpecialization(specialization.id)
                          }
                        >
                          <span className="specialization-option-icon">
                            {getTaskIcon(visual.icon, 21)}
                          </span>
                          <strong>{specialization.name}</strong>
                          <small>{visual.subtitle}</small>
                          <span>{specialization.description}</span>
                        </button>
                      );
                    })()
                  )}
                </div>
              </div>
              <div className="skill-page-summary panel-card">
                <div>
                  <span className="mini-kicker">CURRENT PROGRESS</span>
                  <strong>
                    {state.jobClass === "rogue"
                      ? `暴擊傷害 ${skillAttributeValue.toFixed(1)}%`
                      : `基礎${skillAttributeName} ${skillAttributeValue} 點`}
                  </strong>
                </div>
                <div>
                  <span>已解鎖</span>
                  <strong>
                    {battleSpecialSkills.length} / {allSpecialSkills.length}
                  </strong>
                </div>
                <div>
                  <span>下一門檻</span>
                  <strong>
                    {nextSkillUnlockThreshold === null
                      ? "全部解鎖"
                      : `${nextSkillUnlockThreshold}${state.jobClass === "rogue" ? "%" : " 點"}`}
                  </strong>
                </div>
              </div>
              <div className="skill-upgrade-points panel-card">
                <div>
                  <span className="mini-kicker">SKILL UPGRADE POINTS</span>
                  <strong>{state.skillUpgradePoints}</strong>
                  <small>
                    每升 1 級獲得 1 點；傷害技能倍率每級 +2.5%，增傷／減傷技能各增加
                    0.5 個百分點；防禦穿透固定。暴擊傷害被動是固定效果，不隨等級成長且不可升級；
                    其他技能最多升級 {MAX_SKILL_UPGRADE_LEVEL} 次。
                  </small>
                </div>
                <Zap size={24} />
              </div>
              <div className="skill-archive-grid">
                {allSpecialSkills.map(skill => {
                  const unlocked = battleSpecialSkills.some(
                    item => item.id === skill.id
                  );
                  const isBuff = skill.effectType === "buff";
                  const upgradeable = isSkillUpgradeable(skill);
                  const upgradeLevel = state.skillUpgradeLevels[skill.id] ?? 0;
                  const baseSkill =
                    allSpecialSkillsBase.find(item => item.id === skill.id) ??
                    skill;
                  const upgradeBonusLabel =
                    upgradeable && upgradeLevel > 0
                      ? [
                          skill.effectType === "damage"
                            ? `傷害倍率 +${(upgradeLevel * 2.5).toFixed(1)}%`
                            : "",
                          skill.damageBonusPercent !== 0
                            ? `增傷 +${(upgradeLevel * 0.5).toFixed(1)} 個百分點`
                            : "",
                          skill.damageReductionPercent !== 0
                            ? `減傷 +${(upgradeLevel * 0.5).toFixed(1)} 個百分點`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : "";
                  const nextUpgradeSkill =
                    unlocked && upgradeable && upgradeLevel < MAX_SKILL_UPGRADE_LEVEL
                      ? getNextSkillUpgradePreview(baseSkill, upgradeLevel)
                      : null;
                  const damagePreview = unlocked
                    ? getSkillDamagePreview(skill)
                    : null;
                  return (
                    <article
                      className={`skill-archive-card panel-card ${unlocked ? "is-unlocked" : "is-locked"}`}
                      key={skill.id}
                    >
                      <div className="skill-archive-card-top">
                        <div className="skill-archive-icon">
                          <Zap size={18} />
                        </div>
                        <div>
                          <span>{unlocked ? "已解鎖" : "尚未解鎖"}</span>
                          <h3>{skill.name}</h3>
                        </div>
                        <strong>
                          {skill.unlockLevel
                            ? `Lv.${skill.unlockLevel}`
                            : `${skill.requiredValue}${skill.attributeName === "暴擊率" ? "%" : " 點"}`}
                        </strong>
                      </div>
                      <p>{skill.description}</p>
                      {upgradeBonusLabel && (
                        <div className="skill-upgrade-bonus">
                          <Zap size={13} />
                          <span>
                            {upgradeBonusLabel}（Lv.{upgradeLevel}）
                          </span>
                        </div>
                      )}
                      {damagePreview ? (
                        <div className="skill-damage-preview">
                          <div className="skill-damage-preview-heading">
                            <strong>實際傷害預覽</strong>
                            <small>對 {damagePreview.monsterName}</small>
                          </div>
                          <div className="skill-damage-preview-grid">
                            <span>預估傷害</span>
                            <b>
                              {damagePreview.minimumDamage}～
                              {damagePreview.maximumDamage}
                            </b>
                            <span>傷害類型</span>
                            <b>{damagePreview.damageType}</b>
                            <span>
                              {damagePreview.damageType === "魔法"
                                ? "魔法穿透"
                                : "物理穿透"}
                            </span>
                            <b>{damagePreview.penetration}%</b>
                            <span>
                              {damagePreview.damageType === "魔法"
                                ? "魔法抗性"
                                : "物理抗性"}
                              後
                            </span>
                            <b>
                              約 {damagePreview.minimumAfterResistance}～
                              {damagePreview.maximumAfterResistance}
                            </b>
                          </div>
                          <small className="skill-damage-preview-note">
                            目標
                            {damagePreview.damageType === "魔法"
                              ? "魔法"
                              : "物理"}
                            抗性 {damagePreview.resistancePercent}
                            %；預覽已套用技能穿透與目前裝備／能力值。
                          </small>
                        </div>
                      ) : skill.effectType === "damage" ? (
                        <div className="skill-damage-preview is-locked">
                          解鎖後顯示實際傷害、穿透與抗性後數值
                        </div>
                      ) : null}
                      {nextUpgradeSkill && (
                        <div className="skill-upgrade-preview">
                          <strong>下一級預覽</strong>
                          {skill.effectType === "damage" ? (
                            <span>
                              {skill.damageMultiplier.toFixed(2)}× →{" "}
                              {nextUpgradeSkill.damageMultiplier.toFixed(2)}×{" "}
                              {skill.damageType}傷害
                              {skill.damageBonusPercent !== 0 && (
                                <>
                                  {" · 增傷 "}
                                  {skill.damageBonusPercent.toFixed(1)}% →{" "}
                                  {nextUpgradeSkill.damageBonusPercent.toFixed(1)}%
                                </>
                              )}
                              {skill.damageReductionPercent !== 0 && (
                                <>
                                  {" · 減傷 "}
                                  {skill.damageReductionPercent.toFixed(1)}% →{" "}
                                  {nextUpgradeSkill.damageReductionPercent.toFixed(1)}%
                                </>
                              )}
                            </span>
                          ) : skill.effectType === "buff" ? (
                            <span>
                              傷害增益 {skill.damageBonusPercent.toFixed(1)}% →{" "}
                              {nextUpgradeSkill.damageBonusPercent.toFixed(1)}% · 減傷{" "}
                              {skill.damageReductionPercent.toFixed(1)}% →{" "}
                              {nextUpgradeSkill.damageReductionPercent.toFixed(1)}%
                            </span>
                          ) : (
                            <span>
                              暴擊傷害 +{skill.critDamageBonusPercent}% → +
                              {nextUpgradeSkill.critDamageBonusPercent}%
                            </span>
                          )}
                          <small>升級消耗：1 點技能升級點數</small>
                        </div>
                      )}
                      <div className="skill-archive-meta">
                        <span>{skill.attributeName}門檻</span>
                        {isBuff ? (
                          <span>增益技能 · {skill.durationTurns} 回合</span>
                        ) : (
                          <span>
                            {skill.damageMultiplier.toFixed(2)}×
                            {skill.damageType}傷害
                          </span>
                        )}
                        {skill.cooldownTurns > 0 && (
                          <span>冷卻 {skill.cooldownTurns} 回合</span>
                        )}
                        {upgradeable ? (
                          <button
                            type="button"
                            className="skill-upgrade-button"
                            disabled={
                              !unlocked ||
                              state.skillUpgradePoints <= 0 ||
                              upgradeLevel >= MAX_SKILL_UPGRADE_LEVEL
                            }
                            onClick={() => upgradeSkill(skill.id, skill.name)}
                          >
                            {upgradeLevel >= MAX_SKILL_UPGRADE_LEVEL
                              ? "已滿級"
                              : `升級 ${upgradeLevel}/${MAX_SKILL_UPGRADE_LEVEL}`}
                          </button>
                        ) : (
                          <span>固定被動效果 · 不隨等級成長</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="skill-archive-note panel-card">
                <strong>戰鬥規則</strong>
                <span>
                  已解鎖技能可在回合制戰鬥中點擊使用；技能冷卻與持續回合只在該場戰鬥內計算。
                </span>
              </div>
            </section>
          )}

          {activePage === "soulTrial" && (
            <>
              <section className="soul-trial-hero panel-card">
                <div className="soul-trial-hero-icon">
                  <Sparkles size={29} />
                </div>
                <div>
                  <div className="section-kicker soul-trial-kicker">
                    <Sparkles size={15} /> SOUL TRIAL
                  </div>
                  <h2>靈魂的試煉</h2>
                  <p>
                    以所有角色累積的靈魂記憶挑戰試煉；戰鬥使用獨立的「靈魂」職業、靈魂自身的等級、生命、力量、防禦與智力，不套用任何存檔角色的職業、專精、能力或裝備加成，也不消耗角色生命。
                  </p>
                  <small className="soul-trial-cooldown-note">
                    {soulTrialCombatLocked
                      ? `靈魂試煉冷卻中 · ${formatCooldown(soulTrialCooldownRemaining)}`
                      : "靈魂試煉擁有獨立戰鬥冷卻，不會影響當前角色。"}
                  </small>
                </div>
                <div className="soul-trial-level">
                  <span>靈魂等級</span>
                  <strong>LV. {soulMemory.level}</strong>
                  <small>10% 全角色經驗彙總</small>
                </div>
              </section>
              <section className="monsters-section soul-trial-section">
                <div className="section-heading monsters-heading">
                  <div>
                    <div className="section-kicker soul-trial-kicker">
                      <Sparkles size={15} /> SOUL TRIAL CREATURES
                    </div>
                    <h2>靈魂小怪</h2>
                    <p>
                      共 9 隻 · 與怪物區域相同，每日 00:00 刷新 · 倒數{" "}
                      {formatRefreshCountdown(
                        nextSmallMonsterRefreshAt - currentTime
                      )}{" "}
                      · 等級範圍：靈魂等級 ±10
                    </p>
                  </div>
                </div>
                <div className="monster-grid">
                  {soulTrialMonsters.map(renderSoulTrialCard)}
                </div>
              </section>
              <section className="boss-section soul-trial-section">
                <div className="section-heading bosses-heading">
                  <div>
                    <div className="section-kicker soul-trial-kicker">
                      <Sparkles size={15} /> SOUL TRIAL BOSS
                    </div>
                    <h2>靈魂魔王</h2>
                    <p>
                      共 3 隻 · 與怪物區域相同，每週一 00:00 刷新 · 倒數{" "}
                      {formatRefreshCountdown(
                        nextWeeklyBossRefreshAt - currentTime
                      )}{" "}
                      · 魔王等級 100／150／200
                    </p>
                  </div>
                  <div className="boss-warning">
                    <span>挑戰條件</span>
                    <strong>不設等級限制，能力與風險照常生效</strong>
                  </div>
                </div>
                <div className="monster-grid boss-grid">
                  {activeSoulTrialBosses.map(renderSoulTrialCard)}
                </div>
              </section>
            </>
          )}

          {activePage === "monsters" && (
            <section className="monsters-section" id="monsters">
              <div className="section-heading monsters-heading">
                <div>
                  <div className="section-kicker">
                    <Skull size={15} /> MONSTER ZONE
                  </div>
                  <h2>怪物與魔王</h2>
                  <p>
                    {combatLocked
                      ? `戰鬥封鎖中 · 剩餘 ${formatCooldown(combatCooldownRemaining)}`
                      : `目前 ${dailyMonsters.length} 隻小怪 · 從小怪資料庫隨機選取 · 每日 00:00 刷新 · 倒數 ${formatRefreshCountdown(nextSmallMonsterRefreshAt - currentTime)} · 下次 ${formatRefreshDate(nextSmallMonsterRefreshAt)}`}
                  </p>
                </div>
                <div className="monster-zone-stats">
                  <div className="monster-health-summary">
                    <HeartPulse size={14} />
                    <div className="health-summary-copy">
                      <span>生命</span>
                      <strong>{state.currentHealth}</strong>
                      <small>/ {effectiveAbilities.health} · 每分鐘 +1.5%</small>
                    </div>
                    <em>{healthRecoveryLabel}</em>
                  </div>
                  <div className="monster-bounty-summary">
                    <Coins size={14} />
                    <span>已獲得</span>
                    <strong>
                      {allAvailableMonsters
                        .filter(monster =>
                          defeatedMonsterIds.includes(monster.id)
                        )
                        .reduce((total, monster) => total + monster.reward, 0)}
                    </strong>
                    <small>金幣</small>
                  </div>
                </div>
              </div>
              <LootProbabilityGuide
                monsterLevels={dailyMonsters.map(monster => monster.level)}
                bossLevels={activeBosses.map(boss => boss.level)}
              />
              <div className="monster-grid">
                {dailyMonsters.map(monster => {
                  const defeated = defeatedMonsterIds.includes(monster.id);
                  const Icon = monster.icon;
                  const mechanicLabels = getMonsterMechanicLabels(monster);
                  return (
                    <div
                      className={`monster-card panel-card monster-${monster.tone} ${defeated ? "is-defeated" : ""}`}
                      key={monster.id}
                    >
                      <div className="monster-card-top">
                        <div className="monster-avatar">
                          <Icon size={25} />
                        </div>
                        <span className="monster-level">
                          LV. {monster.level}
                        </span>
                      </div>
                      <div className="monster-region-label">
                        {monster.region}
                        {monster.encounterType === "individual" &&
                          " · 個體小怪"}
                        {monster.encounterType === "swarm" && " · 群聚小怪"}
                      </div>
                      <h3>{monster.name}</h3>
                      <p>{monster.description}</p>
                      <div className="monster-requirements">
                        <span>最低門檻</span>
                        {Object.entries(monster.requirements).map(
                          ([key, value]) => (
                            <b key={key}>
                              {abilityLabels[key as AbilityKey]} {value}
                            </b>
                          )
                        )}
                      </div>
                      <div className="monster-risk">
                        <span>戰鬥風險：{monster.risk}</span>
                        <span>生命 -{monster.damage}</span>
                      </div>
                      <div className="monster-combat-stats">
                        <span>攻擊 {monster.damage}</span>
                        <span>減免 {getDefenseReduction(monster.defense)}</span>
                        <span>暴擊 {monster.critRate.toFixed(1)}%</span>
                        <span>閃避 {monster.dodgeRate.toFixed(1)}%</span>
                        <span>暴傷 {monster.critDamage}%</span>
                      </div>
                      {mechanicLabels.length > 0 && (
                        <div
                          className="monster-mechanics"
                          aria-label="特殊機制"
                        >
                          {mechanicLabels.map(label => (
                            <span key={label}>{label}</span>
                          ))}
                        </div>
                      )}
                      <div className="monster-card-bottom">
                        <span className="monster-reward">
                          <Coins size={14} /> +{monster.reward}
                        </span>
                        <button
                          className="monster-attack-button"
                          disabled={defeated || combatLocked}
                          onClick={() => startBattle(monster)}
                        >
                          {defeated
                            ? "已擊倒"
                            : combatLocked
                              ? "恢復中"
                              : "開始戰鬥"}
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {activePage === "monsters" && (
            <section className="boss-section" id="bosses">
              <div className="section-heading bosses-heading">
                <div>
                  <div className="section-kicker boss-kicker">
                    <Skull size={15} /> AREA BOSS
                  </div>
                  <h2>區域魔王</h2>
                  <p>
                    每週一 00:00 刷新 · 倒數{" "}
                    {formatRefreshCountdown(
                      nextWeeklyBossRefreshAt - currentTime
                    )}{" "}
                    · 下次 {formatRefreshDate(nextWeeklyBossRefreshAt)} ·
                    可挑戰各等級魔王，戰鬥風險隨等級提高。
                  </p>
                </div>
                <div className="boss-warning">
                  <span>死亡懲罰</span>
                  <strong>只扣金幣 −50%；不扣經驗、等級或能力</strong>
                </div>
              </div>
              <div className="monster-grid boss-grid">
                {activeBosses.map(boss => {
                  const defeated = defeatedMonsterIds.includes(boss.id);
                  const Icon = boss.icon;
                  const mechanicLabels = [
                    ...getMonsterMechanicLabels(boss),
                    ...(boss.elementalAttack
                      ? [
                          `普通攻擊 100% · 技能攻擊 ${boss.elementalAttack.skillDamagePercent}% · 冷卻${boss.elementalAttack.cooldownTurns}回合`,
                          `${boss.elementalAttack.element}灼燒：魔王實際技能傷害的${boss.elementalAttack.damagePercent}%／回合，持續${boss.elementalAttack.durationTurns}回合 · 物理攻擊傷害-${boss.elementalAttack.damageReductionPercent}%`,
                        ]
                      : []),
                  ];
                  return (
                    <div
                      className={`monster-card boss-card panel-card monster-${boss.tone} ${defeated ? "is-defeated" : ""}`}
                      key={boss.id}
                    >
                      <div className="monster-card-top">
                        <div className="monster-avatar">
                          <Icon size={27} />
                        </div>
                        <span className="monster-level">LV. {boss.level}</span>
                      </div>
                      <h3>{boss.name}</h3>
                      <p>{boss.description}</p>
                      <div className="monster-requirements">
                        <span>最低門檻</span>
                        {Object.entries(boss.requirements).map(
                          ([key, value]) => (
                            <b key={key}>
                              {abilityLabels[key as AbilityKey]} {value}
                            </b>
                          )
                        )}
                      </div>
                      <div className="monster-risk">
                        <span>
                          {combatLocked
                            ? `恢復中 · ${formatCooldown(combatCooldownRemaining)}`
                            : `戰鬥風險：${boss.risk}`}
                        </span>
                        <span>生命 -{boss.damage}</span>
                      </div>
                      <div className="monster-combat-stats">
                        <span>生命 {boss.health}</span>
                        <span>攻擊 {boss.damage}</span>
                        <span>防禦 {boss.defense}</span>
                        <span>減免 {getDefenseReduction(boss.defense)}</span>
                        {boss.intelligence !== undefined && (
                          <span>智力 {boss.intelligence}</span>
                        )}
                        <span>暴擊 {boss.critRate}%</span>
                        <span>閃避 {boss.dodgeRate}%</span>
                        <span>暴傷 {boss.critDamage}%</span>
                      </div>
                      {mechanicLabels.length > 0 && (
                        <div
                          className="monster-mechanics"
                          aria-label="特殊機制"
                        >
                          {mechanicLabels.map(label => (
                            <span key={label}>{label}</span>
                          ))}
                        </div>
                      )}
                      <div className="monster-card-bottom">
                        <span className="monster-reward">
                          <Coins size={14} /> +{boss.reward}
                        </span>
                        <button
                          className="monster-attack-button"
                          disabled={defeated || combatLocked}
                          onClick={() => startBattle(boss)}
                        >
                          {defeated
                            ? "已擊倒"
                            : combatLocked
                              ? "恢復中"
                              : "開始戰鬥"}
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {activePage === "dashboard" && (
            <>
              <section className="section-heading" id="quest-board">
                <div>
                  <div className="section-kicker">
                    <Activity size={15} /> QUEST BOARD
                  </div>
                  <h2>今日冒險任務</h2>
                  <p>完成今日任務，解鎖額外的冒險寶箱。</p>
                </div>
              </section>

              <section className="adventure-layout">
                <div className="bingo-card panel-card">
                  <div className="bingo-card-top">
                    <div className="bingo-label">TODAY'S QUEST BOARD</div>
                    <div className="bingo-card-controls">
                      <label className="board-size-control">
                        <LayoutGrid size={13} />
                        <span>棋盤</span>
                        <select
                          value={boardSize}
                          onChange={event =>
                            setBoardSize(
                              Number(event.target.value) as BoardSize
                            )
                          }
                          aria-label="選擇任務版面尺寸"
                        >
                          <option value="3">3 × 3</option>
                          <option value="4">4 × 4</option>
                          <option value="5">5 × 5</option>
                        </select>
                      </label>
                      <div className="board-action-buttons">
                        <button
                          type="button"
                          className="board-action-button"
                          onClick={shuffleBoardTasks}
                          disabled={boardTasks.length < 2}
                          title="打亂九宮格內任務的順序"
                        >
                          <Shuffle size={13} />
                          <span>打亂排序</span>
                        </button>
                        <button
                          type="button"
                          className="board-action-button board-action-danger"
                          onClick={resetBoardTasks}
                          disabled={boardTasks.length === 0}
                          title="刪除九宮格內的全部任務"
                        >
                          <RotateCcw size={13} />
                          <span>重置九宮格</span>
                        </button>
                      </div>
                      <div className="bingo-count">
                        <span className="count-number">{completedTasks}</span>
                        <span>/ {activeTasks} 完成</span>
                      </div>
                    </div>
                  </div>
                  <div className="task-filter-bar">
                    <div className="task-filter-heading">
                      <Filter size={14} />
                      <span>任務篩選</span>
                      <small>
                        {hasTaskFilters
                          ? `顯示 ${filteredTaskCount}/${activeTasks}`
                          : "全部任務"}
                      </small>
                    </div>
                    <label
                      className={
                        taskCategoryFilter !== "all" ? "is-active" : ""
                      }
                    >
                      <span>分類</span>
                      <select
                        value={taskCategoryFilter}
                        onChange={event =>
                          setTaskCategoryFilter(
                            event.target.value as TaskCategoryFilter
                          )
                        }
                        aria-label="依任務分類篩選"
                      >
                        <option value="all">全部分類</option>
                        {["工作", "學習", "健康", "生活", "心情"].map(
                          category => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                    <label
                      className={
                        taskDifficultyFilter !== "all" ? "is-active" : ""
                      }
                    >
                      <span>難度</span>
                      <select
                        value={taskDifficultyFilter}
                        onChange={event =>
                          setTaskDifficultyFilter(
                            event.target.value as TaskDifficultyFilter
                          )
                        }
                        aria-label="依任務難度篩選"
                      >
                        <option value="all">全部難度</option>
                        {["輕量", "標準", "挑戰"].map(difficulty => (
                          <option key={difficulty} value={difficulty}>
                            {difficulty}
                          </option>
                        ))}
                      </select>
                    </label>
                    {hasTaskFilters && (
                      <button
                        type="button"
                        className="clear-task-filters"
                        onClick={clearTaskFilters}
                      >
                        清除篩選
                      </button>
                    )}
                  </div>
                  <div
                    className="bingo-grid"
                    style={{
                      gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: boardSlotCount }, (_, slot) => {
                      const task = taskBySlot.get(slot);
                      if (!task) {
                        return (
                          <button
                            key={`empty-${slot}`}
                            className="task-tile empty-tile"
                            onClick={() => openNewTask(slot)}
                          >
                            <span className="empty-plus">
                              <Plus size={18} />
                            </span>
                            <span>放置新任務</span>
                            <small>點擊新增</small>
                          </button>
                        );
                      }
                      const matchesFilters =
                        (taskCategoryFilter === "all" ||
                          task.category === taskCategoryFilter) &&
                        (taskDifficultyFilter === "all" ||
                          task.difficulty === taskDifficultyFilter);
                      if (!matchesFilters) {
                        return (
                          <div
                            key={task.id}
                            className="task-tile task-filtered-out"
                          >
                            <Filter size={17} />
                            <strong>已篩選隱藏</strong>
                            <span>
                              {task.category} · {task.difficulty}
                            </span>
                            <small>清除篩選後查看</small>
                          </div>
                        );
                      }
                      const tone = categoryTone[task.category];
                      return (
                        <div
                          key={task.id}
                          className={`task-tile task-${tone} ${task.completed ? "is-complete" : ""}`}
                        >
                          <button
                            className="task-main-button"
                            onClick={() => toggleTask(task)}
                            aria-label={`${task.completed ? "取消完成" : "完成"}：${task.title}`}
                          >
                            <div className="task-tile-head">
                              <span className="task-icon">
                                {getTaskIcon(task.icon, 17)}
                              </span>
                              <span className="task-category">
                                {task.category}
                              </span>
                              {task.repeat && task.repeat !== "none" && (
                                <span className="task-repeat-badge">
                                  {getRepeatLabel(task.repeat)}
                                </span>
                              )}
                              {task.completed && (
                                <span className="task-check">
                                  <Check size={13} />
                                </span>
                              )}
                            </div>
                            <div className="task-title">{task.title}</div>
                            <div className="task-reward">
                              <span>
                                <Zap size={12} /> +{task.xp} XP
                              </span>
                              <span>
                                <Coins size={12} /> +{task.coins}
                              </span>
                            </div>
                          </button>
                          <div className="task-tile-actions">
                            <span
                              className={`difficulty-dot difficulty-${task.difficulty}`}
                            >
                              {task.difficulty}
                            </span>
                            <button
                              aria-label={`編輯${task.title}`}
                              onClick={() => openEditTask(task)}
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              aria-label={`刪除${task.title}`}
                              onClick={() => deleteTask(task)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="bingo-card-footer">
                    <span>
                      <span className="legend-dot complete-dot" /> 已完成
                    </span>
                    <span>
                      <span className="legend-dot pending-dot" /> 待出發
                    </span>
                    <span className="footer-note">
                      <Sparkles size={13} /> 每個任務都會帶你更接近下一級
                    </span>
                  </div>
                </div>

                <div className="progress-column">
                  <div className="progress-card panel-card">
                    <div className="card-heading">
                      <div>
                        <span className="mini-kicker">DAILY PROGRESS</span>
                        <h3>今日進度</h3>
                      </div>
                      <button
                        className="icon-button"
                        aria-label="重新整理進度"
                        onClick={() => showToast("進度已同步")}
                      >
                        <Activity size={17} />
                      </button>
                    </div>
                    <div className="progress-ring-row">
                      <div
                        className="progress-ring"
                        style={
                          {
                            "--progress": `${completionPercent * 3.6}deg`,
                          } as React.CSSProperties
                        }
                      >
                        <div className="progress-ring-inner">
                          <strong>{completionPercent}%</strong>
                          <span>完成度</span>
                        </div>
                      </div>
                      <div className="progress-copy">
                        <strong>
                          {completedTasks} <span>/ {activeTasks} 任務</span>
                        </strong>
                        <p>
                          {completionPercent >= 70
                            ? "很棒，今天的節奏正好。"
                            : "先完成一個最輕的任務吧。"}
                        </p>
                        <div className="micro-progress">
                          <span style={{ width: `${completionPercent}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="next-reward">
                      <div className="next-reward-icon">
                        <Gift size={17} />
                      </div>
                      <div>
                        <span>下一個小里程碑</span>
                        <strong>
                          完成 {Math.min(activeTasks, completedTasks + 2)}{" "}
                          個任務
                        </strong>
                      </div>
                      <ChevronRight size={16} />
                    </div>
                    <div className="daily-chest-progress">
                      <div className="daily-chest-heading">
                        <span>每日任務寶箱</span>
                        <small>金幣 50–75 · XP 50–125 · 裝備／寶物各 35%</small>
                      </div>
                      <div className="daily-chest-milestones">
                        {[3, 6, 9].map(milestone => {
                          const claimed = dailyChestClaims.includes(milestone);
                          const reached = completedTasks >= milestone;
                          return (
                            <div
                              key={milestone}
                              className={`daily-chest-milestone ${claimed ? "claimed" : reached ? "reached" : ""}`}
                            >
                              <Gift size={14} />
                              <strong>{milestone}</strong>
                              <span>
                                {claimed
                                  ? "已領取"
                                  : reached
                                    ? "可領取"
                                    : "待解鎖"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="streak-card panel-card" id="milestones">
                    <div className="card-heading">
                      <div>
                        <span className="mini-kicker">STREAK MILESTONES</span>
                        <h3>連勝里程碑</h3>
                      </div>
                      <Flame className="streak-heading-icon" size={19} />
                    </div>
                    <div className="milestone-list">
                      {[
                        { days: 3, reward: "+50 金幣", label: "初燃之火" },
                        { days: 7, reward: "+120 金幣", label: "不滅意志" },
                        { days: 14, reward: "+300 金幣", label: "傳奇習慣" },
                      ].map(milestone => {
                        const achieved = state.streak >= milestone.days;
                        const current =
                          state.streak < milestone.days &&
                          (milestone.days === 3 ||
                            state.streak >= milestone.days - 4);
                        return (
                          <div
                            key={milestone.days}
                            className={`milestone-row ${achieved ? "achieved" : ""} ${current ? "current" : ""}`}
                          >
                            <div className="milestone-medal">
                              {achieved ? (
                                <Check size={14} />
                              ) : (
                                <span>{milestone.days}</span>
                              )}
                            </div>
                            <div className="milestone-copy">
                              <strong>{milestone.label}</strong>
                              <span>
                                {milestone.days} 天連勝 · {milestone.reward}
                              </span>
                            </div>
                            {achieved ? (
                              <span className="achieved-label">已解鎖</span>
                            ) : (
                              <span className="locked-label">
                                <span>
                                  {Math.max(0, milestone.days - state.streak)}{" "}
                                  天
                                </span>
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {activePage === "achievements" && (
            <section className="achievements-section" id="achievements">
              <div className="section-heading achievements-heading">
                <div>
                  <div className="section-kicker">
                    <Trophy size={15} /> ACHIEVEMENT HALL
                  </div>
                  <h2>成就里程碑</h2>
                  <p>
                    成就進度與一般獎勵依存檔獨立記錄；指定十項成就的永久屬性獎勵共用於所有存檔，每項僅能領取一次。
                  </p>
                </div>
                <div className="achievement-trophy-count">
                  <strong>
                    {achievementStatuses.filter(item => item.claimed).length}
                  </strong>
                  <span>/ {ACHIEVEMENTS.length} 已領取</span>
                </div>
              </div>
              <div className="achievement-summary-grid">
                <div className="achievement-summary-card panel-card">
                  <span>已解鎖</span>
                  <strong>
                    {
                      achievementStatuses.filter(
                        item => item.progress.completed
                      ).length
                    }
                  </strong>
                </div>
                <div className="achievement-summary-card panel-card">
                  <span>待領取</span>
                  <strong>
                    {
                      achievementStatuses.filter(
                        item => item.progress.completed && !item.claimed
                      ).length
                    }
                  </strong>
                </div>
                <div className="achievement-summary-card panel-card">
                  <span>全域永久屬性獎勵</span>
                  <strong>
                    +{achievementStatBonus.health} / {GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS.length}
                  </strong>
                  <small>四項屬性各 +1</small>
                </div>
              </div>
              <div className="achievement-grid">
                {achievementStatuses.map(
                  ({ achievement, progress, claimed, globalStatBonusClaimed }) => {
                    const progressPercent = Math.min(
                      100,
                      Math.round((progress.value / progress.goal) * 100)
                    );
                    const claimRewards = getAchievementClaimRewards(achievement);
                    const permanentStatReward = isGlobalPermanentStatAchievement(
                      achievement.id
                    )
                      ? globalStatBonusClaimed
                        ? "永久四項屬性各 +1（已全域領取）"
                        : "永久四項屬性各 +1（所有存檔限領一次）"
                      : "";
                    const rewardLabels = [
                      isTitleAchievement(achievement)
                        ? `稱號：${getAchievementTitle(achievement)}`
                        : "",
                      permanentStatReward,
                      claimRewards.coins > 0 ? `+${claimRewards.coins} 金幣` : "",
                      claimRewards.abilityPoints > 0
                        ? `+${claimRewards.abilityPoints} 自選能力點`
                        : "",
                      claimRewards.skillUpgradePoints > 0
                        ? `+${claimRewards.skillUpgradePoints} 技能升級點`
                        : "",
                    ].filter(Boolean);
                    return (
                      <article
                        className={`achievement-card panel-card ${progress.completed ? "is-complete" : ""} ${claimed ? "is-claimed" : ""}`}
                        key={achievement.id}
                      >
                        <div className="achievement-card-top">
                          <div className="achievement-icon">
                            {getTaskIcon(achievement.icon, 20)}
                          </div>
                          <div>
                            <span>{achievement.category}</span>
                            <h3>{achievement.title}</h3>
                          </div>
                          {progress.completed && (
                            <CheckCircle2
                              size={18}
                              className="achievement-complete-icon"
                            />
                          )}
                        </div>
                        <p>{achievement.description}</p>
                        <div className="achievement-progress-label">
                          <span>{progress.label}</span>
                          <strong>{progressPercent}%</strong>
                        </div>
                        <div className="achievement-progress-track">
                          <span style={{ width: `${progressPercent}%` }} />
                        </div>
                        <div className="achievement-reward-row">
                          <span>{rewardLabels.join(" · ")}</span>
                          {claimed && isTitleAchievement(achievement) ? (
                            <button
                              type="button"
                              onClick={() =>
                                equipAchievementTitle(
                                  state.equippedTitleId === achievement.id
                                    ? null
                                    : achievement.id
                                )
                              }
                            >
                              {state.equippedTitleId === achievement.id ? "卸下稱號" : "佩戴稱號"}
                            </button>
                          ) : claimed ? (
                            <strong>已領取</strong>
                          ) : progress.completed ? (
                            <button
                              type="button"
                              onClick={() => claimAchievement(achievement.id)}
                            >
                              領取獎勵
                            </button>
                          ) : (
                            <small>尚未完成</small>
                          )}
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            </section>
          )}

          {activePage === "loot" && (
            <section className="loot-section" id="loot">
              <div className="section-heading loot-heading">
                <div>
                  <div className="section-kicker">
                    <Gift size={15} /> LOOT VAULT
                  </div>
                  <h2>裝備工坊</h2>
                  <p>
                    集中管理戰利品、裝備欄位與裝備合成；擊敗怪物有機會帶回新的裝備與道具。
                  </p>
                </div>
                <div className="loot-count">
                  <strong>{inventory.length}</strong>
                  <span>件收藏</span>
                </div>
              </div>
              <nav
                className="equipment-workshop-tabs"
                aria-label="裝備工坊分區"
              >
                <a className="is-active" href="#loot">
                  戰利品庫
                </a>
                <a href="#fusion">裝備合成</a>
              </nav>
              <div className="equipment-benchmark-strip panel-card">
                <div className="equipment-benchmark-title">
                  <span className="mini-kicker">EQUIPMENT LEVEL BENCHMARK</span>
                  <strong>裝備等級基準</strong>
                  <small>掉落裝備會依稀有度套用 Lv.1–6 的數值區間。</small>
                </div>
                <div className="equipment-benchmark-list">
                  {LOOT_RARITIES.map((rarity, index) => {
                    const benchmark = RPG_EQUIPMENT_BENCHMARKS[rarity];
                    return (
                      <div
                        key={rarity}
                        className={`equipment-benchmark-item loot-${LOOT_RARITY_CLASS[rarity]}`}
                      >
                        <strong>
                          Lv.{index + 1} · {rarity}
                        </strong>
                        <span>
                          HP {benchmark.hp} · ATK {benchmark.attack}
                        </span>
                        <span>
                          INT {benchmark.intelligence} · DEF {benchmark.defense}
                        </span>
                        <small>閃避 {benchmark.dodge}%</small>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="equipment-loadout panel-card">
                <div className="loadout-heading">
                  <div>
                    <span className="mini-kicker">ACTIVE LOADOUT</span>
                    <h3>裝備欄位</h3>
                    <p>
                      五個部位各可裝備一件；同部位換裝會自動替換，寶藏可出售換取金幣。
                    </p>
                  </div>
                  <strong>
                    {equippedItems.length}
                    <small>/ 5</small>
                  </strong>
                </div>
                <div className="equipment-slots">
                  {EQUIPMENT_SLOTS.map(slot => {
                    const item = equippedItems.find(
                      equipped => equipped.slot === slot
                    );
                    return (
                      <div
                        className={`equipment-slot ${item ? "filled" : "empty"}`}
                        key={`loadout-slot-${slot}`}
                      >
                        {item ? (
                          <>
                            <div className="equipment-slot-icon">
                              {getTaskIcon(item.icon, 16)}
                            </div>
                            <div>
                              <span>
                                {item.weaponType ? `${item.weaponType} · ` : ""}
                                {slot}
                              </span>
                              <strong>{item.name}</strong>
                            </div>
                            <button
                              aria-label={`卸下${item.name}`}
                              onClick={() => toggleEquipItem(item)}
                            >
                              <X size={13} />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="equipment-slot-number">
                              {slot}
                            </span>
                            <span>尚未裝備</span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="loot-category-section">
                <div className="loot-category-heading">
                  <div>
                    <span className="mini-kicker">LOOT CATEGORIES</span>
                    <h3>戰利品分類格</h3>
                    <p>點選格子後，只在下方顯示該部位的裝備或寶物屬性。</p>
                  </div>
                  <span className="loot-category-selection">
                    目前查看：{selectedLootCategory}
                  </span>
                </div>
                <div
                  className="loot-category-grid"
                  role="tablist"
                  aria-label="戰利品分類"
                >
                  {LOOT_CATEGORY_KEYS.map(category => {
                    const Icon = lootCategoryMeta[category].icon;
                    const itemCount = getLootCategoryItems(category).length;
                    const selected = selectedLootCategory === category;
                    return (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        className={`loot-category-slot ${selected ? "is-selected" : ""}`}
                        key={category}
                        onClick={() => setSelectedLootCategory(category)}
                      >
                        <span className="loot-category-icon">
                          <Icon size={19} />
                        </span>
                        <span className="loot-category-copy">
                          <strong>{category}</strong>
                          <small>
                            {lootCategoryMeta[category].description}
                          </small>
                        </span>
                        <b>{itemCount}</b>
                      </button>
                    );
                  })}
                </div>
              </div>
              {equipmentComparison && selectedEquipmentForComparison ? (
                <div
                  className="equipment-comparison panel-card"
                  aria-live="polite"
                >
                  <div className="equipment-comparison-heading">
                    <div>
                      <span className="mini-kicker">EQUIPMENT COMPARISON</span>
                      <h3>裝備比較</h3>
                      <p>比較替換同一部位後的角色實際屬性變化。</p>
                    </div>
                    <button
                      type="button"
                      className="equipment-comparison-close"
                      aria-label="關閉裝備比較"
                      onClick={() => setSelectedEquipmentForComparison(null)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="equipment-comparison-items">
                    <div className="equipment-comparison-item is-new">
                      <span>新裝備</span>
                      <strong>{selectedEquipmentForComparison.name}</strong>
                      <small>{selectedEquipmentForComparison.bonus}</small>
                    </div>
                    <div className="equipment-comparison-arrow">→</div>
                    <div className="equipment-comparison-item is-current">
                      <span>目前裝備</span>
                      <strong>
                        {equipmentComparison.currentItem?.name ?? "尚未裝備"}
                      </strong>
                      <small>
                        {equipmentComparison.currentItem?.bonus ??
                          "此部位目前沒有裝備"}
                      </small>
                    </div>
                  </div>
                  <div className="equipment-comparison-stats">
                    {equipmentComparison.stats.map(stat => {
                      const delta = stat.replacement - stat.current;
                      return (
                        <div
                          className="equipment-comparison-stat"
                          key={stat.label}
                        >
                          <span>{stat.label}</span>
                          <strong>
                            {stat.replacement}
                            {stat.unit}
                          </strong>
                          <small
                            className={
                              delta > 0
                                ? "is-positive"
                                : delta < 0
                                  ? "is-negative"
                                  : ""
                            }
                          >
                            {delta > 0 ? "+" : ""}
                            {delta}
                            {stat.unit}
                          </small>
                        </div>
                      );
                    })}
                  </div>
                  <small className="equipment-comparison-note">
                    魔法穿透目前由技能提供，裝備若未標示全域穿透則顯示
                    0；替換不會改變既有存檔格式。
                  </small>
                </div>
              ) : null}
              <div className="loot-grid">
                {selectedLootItems.length === 0 ? (
                  <div className="loot-empty panel-card">
                    <div className="loot-empty-icon">
                      <Gift size={22} />
                    </div>
                    <strong>
                      {inventory.length === 0
                        ? "戰利品庫尚未開張"
                        : `${selectedLootCategory}目前沒有物品`}
                    </strong>
                    <span>
                      {inventory.length === 0
                        ? "完成第一場怪物戰鬥，尋找屬於你的第一件戰利品。"
                        : "探索其他分類格，或完成怪物戰鬥取得新的戰利品。"}
                    </span>
                  </div>
                ) : (
                  selectedLootItems
                    .slice()
                    .reverse()
                    .map(item => {
                      const specialAbility =
                        item.kind === "equipment"
                          ? getEquipmentSpecialAbility(
                              item.name,
                              item.rarity,
                              item.specialAbilityId
                            )
                          : undefined;
                      return (
                        <div
                          className={`loot-card panel-card loot-${LOOT_RARITY_CLASS[item.rarity]} loot-${item.kind}`}
                          key={item.id}
                        >
                          <div className="loot-card-top">
                            <div className="loot-icon">
                              {item.kind === "equipment" ? (
                                getTaskIcon(item.icon, 19)
                              ) : (
                                <Coins size={19} />
                              )}
                            </div>
                            <div className="loot-card-labels">
                              <span className="loot-kind-badge">
                                {item.kind === "equipment" ? "裝備" : "寶藏"}
                              </span>
                              <span>
                                {item.rarity}
                                {item.kind === "equipment"
                                  ? ` · Lv.${item.equipmentLevel ?? LOOT_RARITIES.indexOf(item.rarity) + 1}`
                                  : ""}
                              </span>
                            </div>
                          </div>
                          <div className="loot-card-copy">
                            <span>
                              {item.kind === "equipment"
                                ? `${item.element ? `${item.element}元素 · ` : ""}${item.weaponType ? `${item.weaponType} · ` : ""}${item.slot} · 裝備等級 ${item.equipmentLevel ?? LOOT_RARITIES.indexOf(item.rarity) + 1}${item.weaponType ? ` · ${getEquipmentRequiredJobClassName(item)}專用` : ""}`
                                : "可出售寶藏"}
                            </span>
                            <h3>{item.name}</h3>
                            <p>{item.description}</p>
                            {specialAbility ? (
                              <div className="loot-affix">
                                <strong>
                                  特殊能力 · {specialAbility.name}
                                </strong>
                                <small>{specialAbility.description}</small>
                              </div>
                            ) : null}
                            {item.affixes?.length ? (
                              <div
                                className="loot-affix-list"
                                aria-label="特殊詞綴"
                              >
                                {item.affixes.map((affix, index) => (
                                  <div
                                    className="loot-affix"
                                    key={`${item.id}-affix-${index}`}
                                  >
                                    <strong>{affix.name}</strong>
                                    <small>{affix.description}</small>
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </div>
                          <div className="loot-card-bottom">
                            <strong>
                              {item.kind === "equipment"
                                ? item.bonus
                                : `出售價 +${item.sellValue} 金幣`}
                            </strong>
                            <button
                              className={`loot-equip-button ${item.kind === "equipment" && equippedItemIds.includes(item.id) ? "is-equipped" : ""}`}
                              disabled={
                                (item.kind === "equipment" &&
                                  !equippedItemIds.includes(item.id) &&
                                  !canEquipEquipment(item, state.jobClass))
                              }
                              title={
                                item.kind === "equipment" &&
                                !canEquipEquipment(item, state.jobClass)
                                  ? `${getEquipmentRequiredJobClassName(item)}專用武器`
                                  : undefined
                              }
                              onClick={() =>
                                item.kind === "equipment"
                                  ? toggleEquipItem(item)
                                  : sellTreasure(item)
                              }
                            >
                              {item.kind === "equipment"
                                ? equippedItemIds.includes(item.id)
                                  ? "已裝備"
                                  : !canEquipEquipment(item, state.jobClass)
                                    ? `${getEquipmentRequiredJobClassName(item)}專用`
                                    : equippedItems.some(
                                          equipped =>
                                            equipped.slot === item.slot
                                        )
                                      ? "替換裝備"
                                      : "裝備"
                                : `出售 +${item.sellValue} 金幣`}
                            </button>
                            {item.kind === "equipment" &&
                            !equippedItemIds.includes(item.id) &&
                            canEquipEquipment(item, state.jobClass) ? (
                              <button
                                type="button"
                                className="loot-compare-button"
                                onClick={() =>
                                  setSelectedEquipmentForComparison(item)
                                }
                              >
                                比較替換
                              </button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </section>
          )}

          {activePage === "codex" && (
            <section className="codex-section" id="codex">
              <div className="section-heading codex-heading">
                <div>
                  <div className="section-kicker">
                    <BookOpen size={15} /> EQUIPMENT CODEX
                  </div>
                  <h2>裝備圖鑑</h2>
                  <p>
                    完整收錄遊戲內全部裝備；所有冒險存檔共用收藏進度，曾經取得過的裝備即永久解鎖，即使之後合成或出售也會保留。
                  </p>
                </div>
                <div className="codex-total-badge">
                  <strong>{EQUIPMENT_CODEX_TEMPLATES.length}</strong>
                  <span>件裝備</span>
                </div>
              </div>

              <div className="codex-progress-panel panel-card">
                <div className="codex-progress-copy">
                  <span className="mini-kicker">COLLECTION PROGRESS</span>
                  <strong>
                    {codexDiscoveredCount} / {EQUIPMENT_CODEX_TEMPLATES.length}{" "}
                    已發現
                  </strong>
                  <small>
                    尚有 {EQUIPMENT_CODEX_TEMPLATES.length - codexDiscoveredCount}{" "}
                    件裝備等待探索 · 曾取得的裝備永久解鎖，所有存檔共用進度
                  </small>
                </div>
                <div className="codex-progress-visual">
                  <strong>{codexCompletionPercent}%</strong>
                  <div
                    className="codex-progress-track"
                    aria-label={`裝備圖鑑完成度 ${codexCompletionPercent}%`}
                  >
                    <span style={{ width: `${codexCompletionPercent}%` }} />
                  </div>
                </div>
              </div>

              <div className="codex-toolbar panel-card">
                <div className="codex-toolbar-title">
                  <span className="mini-kicker">FILTER ARCHIVE</span>
                  <strong>搜尋完整收藏</strong>
                  <small>已發現與未發現裝備都會保留在結果中。</small>
                </div>
                <div className="codex-filters">
                  <label>
                    <span>稀有度</span>
                    <select
                      value={codexRarity}
                      onChange={event =>
                        setCodexRarity(event.target.value as "all" | LootRarity)
                      }
                    >
                      <option value="all">全部稀有度</option>
                      {LOOT_RARITIES.map(rarity => (
                        <option value={rarity} key={rarity}>
                          {rarity}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>裝備部位</span>
                    <select
                      value={codexSlot}
                      onChange={event =>
                        setCodexSlot(
                          event.target.value as
                            | "all"
                            | (typeof EQUIPMENT_SLOTS)[number]
                        )
                      }
                    >
                      <option value="all">全部部位</option>
                      {EQUIPMENT_SLOTS.map(slot => (
                        <option value={slot} key={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="codex-clear-button"
                    disabled={codexRarity === "all" && codexSlot === "all"}
                    onClick={() => {
                      setCodexRarity("all");
                      setCodexSlot("all");
                    }}
                  >
                    清除篩選
                  </button>
                </div>
              </div>

              <div className="codex-result-summary">
                <span>
                  目前顯示 {codexItems.length} /{" "}
                  {EQUIPMENT_CODEX_TEMPLATES.length} 件裝備
                </span>
                <span>
                  {
                    codexItems.filter(item =>
                      discoveredEquipmentNames.has(item.name)
                    ).length
                  }{" "}
                  件已發現 ·{" "}
                  {
                    codexItems.filter(
                      item => !discoveredEquipmentNames.has(item.name)
                    ).length
                  }{" "}
                  件未發現
                </span>
              </div>

              <div className="codex-grid">
                {codexItems.map(item => {
                  const discovered = discoveredEquipmentNames.has(item.name);
                  const specialAbility = discovered
                    ? getEquipmentSpecialAbility(
                        item.name,
                        item.rarity,
                        item.specialAbilityId
                      )
                    : undefined;
                  const collectionNumber =
                    EQUIPMENT_CODEX_TEMPLATES.indexOf(item) + 1;
                  return (
                    <article
                      className={`codex-card panel-card loot-${LOOT_RARITY_CLASS[item.rarity]} ${discovered ? "is-discovered" : "is-locked"}`}
                      key={`${item.name}-${item.slot}`}
                    >
                      <div className="codex-card-top">
                        <div className="codex-card-icon">
                          {discovered ? (
                            getTaskIcon(item.icon, 22)
                          ) : (
                            <LockKeyhole size={19} />
                          )}
                        </div>
                        <div className="codex-card-meta">
                          <span className="codex-rarity-pill">
                            {item.rarity}
                          </span>
                          <small>
                            #{String(collectionNumber).padStart(3, "0")}
                          </small>
                        </div>
                      </div>
                      <div className="codex-card-copy">
                        <span>
                          {item.weaponType ? `${item.weaponType} · ` : ""}
                          {item.slot}
                          {item.element ? ` · ${item.element}` : ""}
                          {item.weaponType
                            ? ` · ${getEquipmentRequiredJobClassName(item)}專用`
                            : ""}
                        </span>
                        <h3>{discovered ? item.name : "尚未發現的裝備"}</h3>
                        <p>
                          {discovered
                            ? item.description
                            : "探索怪物區域或完成裝備合成，解鎖這張收藏卡的詳細資料。"}
                        </p>
                        <div className="codex-bonus">
                          <small>{discovered ? "裝備效果" : "效果資訊"}</small>
                          <strong>
                            {discovered ? item.bonus : "????????"}
                          </strong>
                        </div>
                        {specialAbility ? (
                          <div className="codex-bonus">
                            <small>特殊能力 · {specialAbility.name}</small>
                            <strong>{specialAbility.description}</strong>
                          </div>
                        ) : null}
                      </div>
                      <div className="codex-card-bottom">
                        <span>
                          裝備等級{" "}
                          {discovered ? `Lv.${item.equipmentLevel}` : "?"}
                        </span>
                        <strong>{discovered ? "已發現" : "尚未發現"}</strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activePage === "monsterCodex" && (
            <section className="monster-codex-section" id="monster-codex">
              <div className="section-heading codex-heading">
                <div>
                  <div className="section-kicker">
                    <Skull size={15} /> MONSTER CODEX
                  </div>
                  <h2>怪物圖鑑</h2>
                  <p>
                    收錄冒險區域的普通魔物與區域魔王；擊敗過的敵人會解鎖完整資料。
                  </p>
                </div>
                <div className="codex-total-badge monster-codex-total-badge">
                  <strong>{monsterCodexEntries.length}</strong>
                  <span>種魔物</span>
                </div>
              </div>
              <div className="codex-progress-panel panel-card">
                <div className="codex-progress-copy">
                  <span className="mini-kicker">HUNTING PROGRESS</span>
                  <strong>
                    {monsterCodexDiscoveredCount} / {monsterCodexEntries.length}{" "}
                    已擊敗
                  </strong>
                  <small>擊敗過的魔物會在所有角色存檔中共用圖鑑進度。</small>
                </div>
                <div className="codex-progress-visual">
                  <strong>
                    {monsterCodexEntries.length
                      ? Math.round(
                          (monsterCodexDiscoveredCount /
                            monsterCodexEntries.length) *
                            100
                        )
                      : 0}
                    %
                  </strong>
                  <div
                    className="codex-progress-track"
                    aria-label="怪物圖鑑完成度"
                  >
                    <span
                      style={{
                        width: `${monsterCodexEntries.length ? Math.round((monsterCodexDiscoveredCount / monsterCodexEntries.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="codex-toolbar panel-card monster-codex-toolbar">
                <div className="codex-toolbar-title">
                  <span className="mini-kicker">FILTER BESTIARY</span>
                  <strong>搜尋怪物資料</strong>
                  <small>可依名稱、描述或區域搜尋。</small>
                </div>
                <div className="codex-filters">
                  <label>
                    <span>搜尋</span>
                    <input
                      value={monsterCodexSearch}
                      onChange={event =>
                        setMonsterCodexSearch(event.target.value)
                      }
                      placeholder="輸入怪物名稱"
                    />
                  </label>
                  <label>
                    <span>區域</span>
                    <select
                      value={monsterCodexRegion}
                      onChange={event =>
                        setMonsterCodexRegion(event.target.value)
                      }
                    >
                      <option value="all">全部區域</option>
                      {monsterCodexRegions.map(region => (
                        <option value={region} key={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="codex-clear-button"
                    disabled={
                      !monsterCodexSearch && monsterCodexRegion === "all"
                    }
                    onClick={() => {
                      setMonsterCodexSearch("");
                      setMonsterCodexRegion("all");
                    }}
                  >
                    清除篩選
                  </button>
                </div>
              </div>
              <div className="codex-result-summary">
                <span>
                  目前顯示 {filteredMonsterCodexEntries.length} /{" "}
                  {monsterCodexEntries.length} 種魔物
                </span>
                <span>
                  {
                    filteredMonsterCodexEntries.filter(
                      monster => monster.discovered
                    ).length
                  }{" "}
                  種已擊敗 ·{" "}
                  {
                    filteredMonsterCodexEntries.filter(
                      monster => !monster.discovered
                    ).length
                  }{" "}
                  種未擊敗
                </span>
              </div>
              <div className="monster-codex-grid">
                {filteredMonsterCodexEntries.map(monster => {
                  const Icon = monster.icon;
                  return (
                    <article
                      className={`monster-codex-card panel-card ${monster.isBoss ? "is-boss" : ""} ${monster.discovered ? "is-discovered" : "is-locked"}`}
                      key={monster.id}
                    >
                      <div className="monster-codex-card-top">
                        <div className="monster-codex-icon">
                          {monster.discovered ? (
                            <Icon size={22} />
                          ) : (
                            <LockKeyhole size={18} />
                          )}
                        </div>
                        <div>
                          <span className="monster-codex-region">
                            {monster.region}
                          </span>
                          <small>
                            {monster.isBoss
                              ? "區域魔王"
                              : monster.encounterType === "individual"
                                ? "個體小怪"
                                : monster.encounterType === "swarm"
                                  ? "群聚小怪"
                                  : "普通魔物"}
                          </small>
                        </div>
                      </div>
                      <div className="monster-codex-copy">
                        <h3>
                          {monster.discovered ? monster.name : "尚未辨識的魔物"}
                        </h3>
                        <p>
                          {monster.discovered
                            ? monster.description
                            : "前往怪物區域挑戰並擊敗牠，解鎖詳細資料。"}
                        </p>
                        {monster.discovered &&
                          monster.mechanicLabels.length > 0 && (
                            <div className="monster-codex-mechanics">
                              {monster.mechanicLabels.map(label => (
                                <span key={label}>{label}</span>
                              ))}
                            </div>
                          )}
                      </div>
                      <div className="monster-codex-card-bottom">
                        <span>
                          {monster.discovered ? "資料已解鎖" : "資料鎖定"}
                        </span>
                        <strong>
                          {monster.discovered ? "已擊敗" : "未擊敗"}
                        </strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activePage === "loot" && (
            <section className="fusion-page" id="fusion">
              <div className="section-heading fusion-page-heading">
                <div>
                  <div className="section-kicker">
                    <Sparkles size={15} /> EQUIPMENT FORGE
                  </div>
                  <h2>裝備合成</h2>
                  <p>親自挑選素材，打造更高品質的下一件裝備。</p>
                </div>
                <div className="loot-count">
                  <strong>{selectedFusionItems.length}/3</strong>
                  <span>已選素材</span>
                </div>
              </div>

              <div className="fusion-rarity-guide panel-card">
                <div className="fusion-guide-title">
                  <span className="mini-kicker">RARITY ORDER</span>
                  <strong>品質稀有順序</strong>
                </div>
                <div className="fusion-rarity-steps" aria-label="品質稀有順序">
                  {LOOT_RARITIES.map(rarity => (
                    <span
                      className={`loot-fusion-rarity loot-${LOOT_RARITY_CLASS[rarity]}`}
                      key={`rarity-order-${rarity}`}
                    >
                      {rarity}
                    </span>
                  ))}
                </div>
                <p>
                  普通 → 精良 → 稀有 → 史詩 → 傳說 → 神話。選 3
                  件相同品質的未裝備裝備，可合成下一級；神話為最高品質。
                </p>
              </div>

              <div className="fusion-workbench">
                <div className="fusion-material-panel panel-card">
                  <div className="fusion-panel-heading">
                    <div>
                      <span className="mini-kicker">CHOOSE MATERIALS</span>
                      <h3>選擇合成裝備</h3>
                      <p>
                        {selectedFusionRarity
                          ? `目前選擇 ${selectedFusionRarity} 品質；請再選擇相同品質裝備。`
                          : "只能選擇同品質裝備；寶藏與已裝備物品不會列入。"}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="fusion-clear-button"
                      disabled={selectedFusionItems.length === 0}
                      onClick={() => setSelectedFusionItemIds([])}
                    >
                      清除選擇
                    </button>
                  </div>

                  {selectableFusionItems.length === 0 ? (
                    <div className="loot-fusion-empty">
                      {inventory.some(item => item.kind === "equipment")
                        ? "目前沒有符合這個品質的未裝備裝備；請清除選擇或到戰利品庫更換裝備。"
                        : "目前沒有未裝備的裝備素材，先到戰利品庫取得裝備吧。"}
                      <button
                        type="button"
                        className="fusion-loot-link"
                        onClick={() => navigateTo("loot")}
                      >
                        前往戰利品庫 <ChevronRight size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="fusion-item-list">
                      {selectableFusionItems.map(item => {
                        const selected = selectedFusionItemIds.includes(
                          item.id
                        );
                        return (
                          <button
                            type="button"
                            className={`fusion-item-option ${selected ? "is-selected" : ""}`}
                            key={item.id}
                            aria-pressed={selected}
                            onClick={() => toggleFusionMaterial(item)}
                          >
                            <span className="fusion-item-check">
                              {selected ? (
                                <Check size={14} />
                              ) : (
                                getTaskIcon(item.icon, 15)
                              )}
                            </span>
                            <span className="fusion-item-copy">
                              <strong>{item.name}</strong>
                              <small>
                                {item.slot} · {item.bonus}
                              </small>
                            </span>
                            <span
                              className={`loot-fusion-rarity loot-${LOOT_RARITY_CLASS[item.rarity]}`}
                            >
                              {item.rarity}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <aside className="fusion-result-panel panel-card">
                  <div className="fusion-panel-heading">
                    <div>
                      <span className="mini-kicker">FORGE PREVIEW</span>
                      <h3>合成預覽</h3>
                    </div>
                    <div className="loot-fusion-icon">
                      <Sparkles size={18} />
                    </div>
                  </div>
                  <div className="fusion-selected-list">
                    {[0, 1, 2].map(index => {
                      const item = selectedFusionItems[index];
                      return (
                        <div
                          className={`fusion-selected-slot ${item ? "has-item" : ""}`}
                          key={`selected-fusion-${index}`}
                        >
                          <span>{index + 1}</span>
                          {item ? (
                            <>
                              <strong>{item.name}</strong>
                              <small>
                                {item.slot} · {item.rarity}
                              </small>
                            </>
                          ) : (
                            <small>選擇第 {index + 1} 件素材</small>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="fusion-outcome-preview">
                    <span>預計品質</span>
                    {selectedFusionRarity &&
                    nextLootRarity(selectedFusionRarity) ? (
                      <strong
                        className={`loot-fusion-rarity loot-${LOOT_RARITY_CLASS[nextLootRarity(selectedFusionRarity)!]}`}
                      >
                        {nextLootRarity(selectedFusionRarity)}
                      </strong>
                    ) : (
                      <strong>
                        {selectedFusionRarity === "神話"
                          ? "最高品質"
                          : "等待選擇素材"}
                      </strong>
                    )}
                    {selectedFusionItems.length === 3 && (
                      <small>
                        輸出部位：頭盔、胸甲、武器、護腿、護身符等機率隨機 · 詞綴重新生成
                      </small>
                    )}
                  </div>
                  <button
                    type="button"
                    className="loot-fusion-button fusion-submit-button"
                    disabled={
                      selectedFusionItems.length !== 3 ||
                      !selectedFusionRarity ||
                      !nextLootRarity(selectedFusionRarity)
                    }
                    onClick={fuseSelectedEquipment}
                  >
                    <Sparkles size={15} />
                    {selectedFusionRarity === "神話"
                      ? "神話已達最高級"
                      : "合成所選裝備"}
                  </button>
                </aside>
              </div>
            </section>
          )}

          {activePage === "rewards" && (
            <section className="rewards-section" id="rewards">
              <div className="section-heading rewards-heading">
                <div>
                  <div className="section-kicker">
                    <Gift size={15} /> REWARD VAULT
                  </div>
                  <h2>獎勵寶庫</h2>
                  <p>所有存檔共用獎勵清單與兌換歷史；金幣仍由目前角色獨立支付。</p>
                </div>
                <button className="secondary-button" onClick={openNewReward}>
                  <Plus size={17} /> 自訂獎勵
                </button>
              </div>
              <div className="reward-grid">
                {sharedRewardVault.rewards.map(reward => {
                  const canRedeem = state.coins >= reward.cost;
                  return (
                    <div
                      className={`reward-card panel-card ${canRedeem ? "" : "reward-locked"}`}
                      key={reward.id}
                    >
                      <div className="reward-card-top">
                        <div className="reward-icon">
                          <Gift size={21} />
                        </div>
                        <div className="reward-card-actions">
                          <button
                            className="reward-edit"
                            aria-label={`編輯${reward.title}`}
                            onClick={() => openEditReward(reward)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="reward-delete"
                            aria-label={`刪除${reward.title}`}
                            onClick={() => deleteReward(reward)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <h3>{reward.title}</h3>
                      <p>{reward.description}</p>
                      <div className="reward-card-bottom">
                        <span className="cost">
                          <Coins size={15} /> {reward.cost}
                        </span>
                        <button
                          className={`redeem-button ${canRedeem ? "can-redeem" : ""}`}
                          disabled={!canRedeem}
                          onClick={() => redeemReward(reward)}
                        >
                          {canRedeem ? "兌換" : "金幣不足"}
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <section
                className="reward-history panel-card"
                aria-labelledby="reward-history-title"
              >
                <div className="reward-history-heading">
                  <div>
                    <div className="section-kicker">
                      <ScrollText size={14} /> REDEMPTION LOG
                    </div>
                    <h3 id="reward-history-title">兌換歷史</h3>
                    <p>查看所有角色共用的兌換紀錄；花費只從目前角色扣除。</p>
                  </div>
                  <strong>{sharedRewardVault.redemptions.length} 筆紀錄</strong>
                </div>
                <label className="reward-history-search">
                  <Search size={15} />
                  <span className="sr-only">搜尋兌換歷史</span>
                  <input
                    type="search"
                    value={rewardHistoryQuery}
                    onChange={event =>
                      setRewardHistoryQuery(event.target.value)
                    }
                    placeholder="搜尋獎勵名稱"
                  />
                </label>
                {filteredRewardRedemptions.length === 0 ? (
                  <div className="reward-history-empty">
                    <ScrollText size={20} />
                    <span>
                      {sharedRewardVault.redemptions.length === 0
                        ? "目前還沒有兌換紀錄"
                        : "找不到符合的兌換紀錄"}
                    </span>
                  </div>
                ) : (
                  <div className="reward-history-list">
                    {filteredRewardRedemptions.map(entry => (
                      <div className="reward-history-row" key={entry.id}>
                        <div className="reward-history-icon">
                          <Gift size={16} />
                        </div>
                        <div className="reward-history-copy">
                          <strong>{entry.title}</strong>
                          <small>
                            {formatRewardRedemptionDate(entry.redeemedAt)}
                          </small>
                        </div>
                        <span className="reward-history-cost">
                          <Coins size={14} /> -{entry.cost}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </section>
          )}

          {activePage === "timers" && (
            <section
              className={`timer-page ${state.runningTimer ? "is-timer-running" : ""}`}
              id="timers"
            >
              <div className="section-heading timer-page-heading">
                <div>
                  <div className="section-kicker">
                    <Clock3 size={15} /> FOCUS TRACKER
                  </div>
                  <h2>事務計時器</h2>
                  <p>專注每一分鐘，讓工作、學習與日常事務持續累積 XP。</p>
                </div>
                <div className="timer-points-badge">
                  <span>可用能力點</span>
                  <strong>{state.abilityPoints}</strong>
                </div>
              </div>

              <div className="timer-rule-note">
                <Sparkles size={17} />
                <p>
                  今日計時每天 00:00
                  依裝置本地時區歸零；正在運行的計時器不中斷，午夜後從零累積今日時間。歷次紀錄與已獲能力點永久保留。
                  每項事務每完整累積 1 分鐘固定獲得 1 XP，另有一次獨立的 5%
                  機會獲得 1
                  點能力點。獎勵進度與未滿一分鐘的秒數不受每日顯示歸零影響；所有角色存檔與瀏覽器分頁共用計時鎖，同一時間只計時一項事務。
                  {activeTimerProfile &&
                    ` 目前「${activeTimerProfile.name}」存檔${activeTimerProfileActivity ? ` 的「${activeTimerProfileActivity.name}」` : ""}正在計時；請在持有計時鎖的分頁停止後再開始其他事務。`}
                </p>
              </div>

              <section className="pomodoro-settings panel-card">
                <div className="pomodoro-settings-heading">
                  <div>
                    <span className="mini-kicker">POMODORO MODE</span>
                    <h3>番茄鐘進階模式</h3>
                    <p>
                      完成一輪專注可獲得 +{POMODORO_ROUND_XP}{" "}
                      XP；休息階段會暫停一般計時獎勵並禁止開始戰鬥。
                    </p>
                  </div>
                  <label className="pomodoro-toggle">
                    <input
                      type="checkbox"
                      checked={state.pomodoroSettings.enabled}
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        updatePomodoroSettings({
                          enabled: event.target.checked,
                        })
                      }
                    />
                    <span>啟用</span>
                  </label>
                </div>
                <div className="pomodoro-controls">
                  <label>
                    <span>專注／短休息</span>
                    <select
                      value={
                        state.pomodoroSettings.focusMinutes === 25 &&
                        state.pomodoroSettings.shortBreakMinutes === 5
                          ? "25-5"
                          : state.pomodoroSettings.focusMinutes === 50 &&
                              state.pomodoroSettings.shortBreakMinutes === 10
                            ? "50-10"
                            : "custom"
                      }
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        selectPomodoroPreset(
                          event.target.value as "25-5" | "50-10" | "custom"
                        )
                      }
                    >
                      <option value="25-5">25／5</option>
                      <option value="50-10">50／10</option>
                      <option value="custom">自訂週期</option>
                    </select>
                  </label>
                  <label>
                    <span>專注分鐘</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={state.pomodoroSettings.focusMinutes}
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        updatePomodoroSettings({
                          focusMinutes: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>短休息分鐘</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={state.pomodoroSettings.shortBreakMinutes}
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        updatePomodoroSettings({
                          shortBreakMinutes: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>長休息分鐘</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={state.pomodoroSettings.longBreakMinutes}
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        updatePomodoroSettings({
                          longBreakMinutes: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>幾輪後長休息</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={state.pomodoroSettings.roundsBeforeLongBreak}
                      disabled={Boolean(state.runningTimer)}
                      onChange={event =>
                        updatePomodoroSettings({
                          roundsBeforeLongBreak: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                </div>
                <label className="pomodoro-auto-start">
                  <input
                    type="checkbox"
                    checked={state.pomodoroSettings.autoStartNextPhase}
                    disabled={Boolean(state.runningTimer)}
                    onChange={event =>
                      updatePomodoroSettings({
                        autoStartNextPhase: event.target.checked,
                      })
                    }
                  />
                  <span>階段結束後自動開始下一階段</span>
                </label>
              </section>

              {state.runningTimer && runningTimerActivity && (
                <div className="timer-mobile-live panel-card">
                  <div className="timer-mobile-live-copy">
                    <span>
                      <span className="timer-live-dot" /> 手機即時計時
                      {state.runningTimer.pomodoro &&
                        ` · ${pomodoroPhaseLabel(state.runningTimer.pomodoro.phase)}`}
                    </span>
                    <strong>{runningTimerActivity.name}</strong>
                    <small>
                      {state.runningTimer.pomodoro
                        ? state.runningTimer.pomodoro.phase === "focus"
                          ? `完成一輪獲得 +${POMODORO_ROUND_XP} XP · 支援的裝置會保持螢幕喚醒`
                          : "休息期間禁止開始戰鬥 · 支援的裝置會保持螢幕喚醒"
                        : "網頁內即時更新 · 支援的裝置會保持螢幕喚醒"}
                    </small>
                  </div>
                  <strong className="timer-mobile-live-clock">
                    {state.runningTimer.pomodoro
                      ? formatTimerDuration(
                          getPomodoroPhaseElapsed(
                            state.runningTimer.pomodoro,
                            currentTime
                          )
                        )
                      : formatTimerDuration(
                          getTimerTodaySeconds(
                            runningTimerActivity,
                            state.runningTimer,
                            currentTime
                          )
                        )}
                  </strong>
                </div>
              )}

              <div className="timer-summary-grid">
                <div className="timer-summary-card">
                  <span>今日專注時間 · 00:00 歸零</span>
                  <strong>{formatTimerDuration(totalTimerSeconds)}</strong>
                </div>
                <div className="timer-summary-card">
                  <span>今日完成番茄鐘輪次</span>
                  <strong>{todayPomodoroRounds} 輪</strong>
                </div>
                <div className="timer-summary-card">
                  <span>角色目前總 XP</span>
                  <strong>{state.totalXp}</strong>
                </div>
                <div className="timer-summary-card">
                  <span>歷來計時 XP</span>
                  <strong>+{totalTimerXp} XP</strong>
                </div>
                <div className="timer-summary-card">
                  <span>歷來計時獲得能力點</span>
                  <strong>+{totalTimerAbilityPoints}</strong>
                </div>
              </div>

              <form
                className="timer-create-form panel-card"
                onSubmit={event => {
                  event.preventDefault();
                  addTimerActivity();
                }}
              >
                <label htmlFor="timer-activity-name">新增要追蹤的事務</label>
                <div className="timer-create-controls">
                  <input
                    id="timer-activity-name"
                    value={timerNameDraft}
                    maxLength={40}
                    onChange={event => setTimerNameDraft(event.target.value)}
                    placeholder="例如：讀書、寫程式、運動"
                  />
                  <button
                    type="submit"
                    className="primary-button timer-create-button"
                    disabled={!timerNameDraft.trim()}
                  >
                    <Plus size={16} /> 建立事務
                  </button>
                </div>
              </form>

              {state.timerActivities.length === 0 ? (
                <div className="timer-empty-state panel-card">
                  <Clock3 size={26} />
                  <strong>還沒有追蹤中的事務</strong>
                  <span>先建立一項事務，就能開始累積時間與能力點機會。</span>
                </div>
              ) : (
                <div className="timer-activity-list">
                  {state.timerActivities.map(activity => {
                    const isRunning =
                      state.runningTimer?.activityId === activity.id;
                    const anotherTimerRunning =
                      !isRunning &&
                      (state.runningTimer !== null || anyProfileTimerRunning);
                    const displaySeconds = getTimerTodaySeconds(
                      activity,
                      state.runningTimer,
                      currentTime
                    );
                    const allSessions = activity.sessions.slice().reverse();
                    return (
                      <article
                        className={`timer-activity-card panel-card ${isRunning ? "is-running" : ""}`}
                        key={activity.id}
                      >
                        <div className="timer-activity-heading">
                          <div className="timer-activity-icon">
                            <Clock3 size={18} />
                          </div>
                          <div className="timer-activity-name">
                            <h3>{activity.name}</h3>
                            <span>
                              {isRunning
                                ? timerLockOwned
                                  ? "正在計時 · 本分頁管理"
                                  : "另一分頁正在管理計時"
                                : "已保存"}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="timer-delete-button"
                            aria-label={`刪除${activity.name}與其計時紀錄`}
                            disabled={anyProfileTimerRunning}
                            onClick={() => deleteTimerActivity(activity)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="timer-activity-total">
                          <span>今日累積時間 · 每天 00:00 歸零</span>
                          <strong>{formatTimerDuration(displaySeconds)}</strong>
                        </div>

                        <div className="timer-activity-metrics">
                          <div>
                            <span>歷來完整分鐘</span>
                            <strong>{activity.xpEarned}</strong>
                          </div>
                          <div>
                            <span>歷來計時 XP</span>
                            <strong>+{activity.xpEarned}</strong>
                          </div>
                          <div>
                            <span>歷來獲得能力點</span>
                            <strong>+{activity.abilityPointsEarned}</strong>
                          </div>
                          <div>
                            <span>歷來計時時段</span>
                            <strong>{activity.sessions.length}</strong>
                          </div>
                        </div>

                        {isRunning && state.runningTimer && (
                          <div className="timer-live-reward">
                            {state.runningTimer.pomodoro ? (
                              <>
                                <span>
                                  {pomodoroPhaseLabel(
                                    state.runningTimer.pomodoro.phase
                                  )}
                                  階段 · 已完成{" "}
                                  {state.runningTimer.pomodoro.completedRounds}{" "}
                                  輪
                                </span>
                                <strong>
                                  本段 +{state.runningTimer.xpEarned} XP ·
                                  {state.runningTimer.pomodoro.phase === "focus"
                                    ? `完成後獲得 +${POMODORO_ROUND_XP} XP`
                                    : "休息中不可開始戰鬥"}
                                </strong>
                                {!state.pomodoroSettings.autoStartNextPhase &&
                                  getPomodoroPhaseElapsed(
                                    state.runningTimer.pomodoro,
                                    currentTime
                                  ) >=
                                    state.runningTimer.pomodoro
                                      .phaseDurationSeconds && (
                                    <button
                                      type="button"
                                      className="timer-phase-button"
                                      onClick={advancePomodoroPhase}
                                    >
                                      進入下一階段
                                    </button>
                                  )}
                              </>
                            ) : (
                              <>
                                <span>
                                  本段已完成 {state.runningTimer.xpEarned}{" "}
                                  個完整分鐘
                                </span>
                                <strong>
                                  {timerLockOwned
                                    ? `本段 +${state.runningTimer.xpEarned} XP · +${state.runningTimer.abilityPointsEarned} 能力點`
                                    : "由持鎖分頁結算 XP 與能力點"}
                                </strong>
                              </>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          className={
                            isRunning
                              ? "timer-stop-button"
                              : "primary-button timer-start-button"
                          }
                          disabled={
                            anotherTimerRunning ||
                            (isRunning && !timerLockOwned)
                          }
                          onClick={() =>
                            isRunning
                              ? stopActivityTimer()
                              : startActivityTimer(activity.id)
                          }
                        >
                          {isRunning
                            ? timerLockOwned
                              ? "停止並保存此段"
                              : "其他分頁管理中"
                            : anotherTimerRunning
                              ? "另一角色或分頁計時中"
                              : "開始計時"}
                        </button>

                        <details className="timer-history-details">
                          <summary>
                            全部歷史紀錄（{activity.sessions.length}）
                          </summary>
                          {allSessions.length === 0 ? (
                            <p className="timer-history-empty">
                              停止計時後，這裡會保留每段紀錄。
                            </p>
                          ) : (
                            <div className="timer-history-list">
                              {allSessions.map(session => (
                                <div
                                  className="timer-history-row"
                                  key={session.id}
                                >
                                  <div>
                                    <strong>
                                      {new Date(
                                        session.startedAt
                                      ).toLocaleString("zh-TW", {
                                        month: "2-digit",
                                        day: "2-digit",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </strong>
                                    <span>
                                      XP +{session.xpEarned} · 抽取{" "}
                                      {session.rewardChecks} 次 · 能力點 +
                                      {session.abilityPointsEarned}
                                    </span>
                                  </div>
                                  <b>
                                    {formatTimerDuration(
                                      session.durationSeconds
                                    )}
                                  </b>
                                </div>
                              ))}
                            </div>
                          )}
                        </details>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <footer className="quest-footer">
            <span>
              <span className="footer-logo">
                <Sword size={14} />
              </span>{" "}
              QuestBoard
            </span>
            <span>你的日常，也值得一場史詩冒險。</span>
            <span className="footer-status">
              <span /> 本地進度已保存
            </span>
          </footer>
        </div>
      </main>

      {state.runningTimer && runningTimerActivity && (
        <FloatingTimer
          activity={runningTimerActivity}
          runningTimer={state.runningTimer}
          currentTime={currentTime}
          expanded={floatingTimerExpanded}
          onToggleExpanded={() => setFloatingTimerExpanded(value => !value)}
          onOpenTimerPage={() => {
            navigateTo("timers");
            setFloatingTimerExpanded(true);
          }}
          onStop={stopActivityTimer}
        />
      )}

      {setupOpen && (
        <div className="setup-backdrop">
          <div className="setup-card" role="dialog" aria-modal="true">
            <div className="setup-symbol">
              <Sparkles size={25} />
            </div>
            <span className="mini-kicker">CREATE YOUR FIRST SAVE</span>
            <h2>建立第一個存檔</h2>
            <p>
              先命名存檔並選擇職業。職業一旦確定就會鎖定，只能建立新的存檔重新選擇。
            </p>
            <label className="setup-name-label">
              冒險名稱
              <input
                autoFocus
                value={setupName}
                maxLength={24}
                onChange={event => setSetupName(event.target.value)}
                placeholder="例如：Mira 的冒險"
              />
            </label>
            <div className="setup-job-grid">
              {(Object.keys(jobClasses) as JobClass[]).map(jobClass => (
                <button
                  type="button"
                  key={jobClass}
                  className={setupJobClass === jobClass ? "is-selected" : ""}
                  onClick={() => setSetupJobClass(jobClass)}
                >
                  {getTaskIcon(jobClasses[jobClass].icon, 22)}
                  <strong>{jobClasses[jobClass].name}</strong>
                  <span>{jobClasses[jobClass].description}</span>
                  <small>
                    生命 +{jobClasses[jobClass].bonuses.health} · 力量 +
                    {jobClasses[jobClass].bonuses.strength} · 防禦 +
                    {jobClasses[jobClass].bonuses.defense} · 智力 +
                    {jobClasses[jobClass].bonuses.intelligence}
                  </small>
                </button>
              ))}
            </div>
            <button
              className="primary-button setup-submit"
              onClick={completeSetup}
            >
              開始任務冒險 <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      {newProfileSetupOpen && (
        <div
          className="setup-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget)
              setNewProfileSetupOpen(false);
          }}
        >
          <div className="setup-card" role="dialog" aria-modal="true">
            <button
              type="button"
              className="setup-dismiss"
              onClick={() => setNewProfileSetupOpen(false)}
              aria-label="取消建立新存檔"
            >
              <X size={18} />
            </button>
            <div className="setup-symbol">
              <Sparkles size={25} />
            </div>
            <span className="mini-kicker">NEW SAVE PROFILE</span>
            <h2>建立新的冒險存檔</h2>
            <p>
              新存檔會從零開始遊玩。請選擇職業；建立後該存檔的職業將永久鎖定。
            </p>
            <label className="setup-name-label">
              存檔名稱
              <input
                autoFocus
                value={setupName}
                maxLength={24}
                onChange={event => setSetupName(event.target.value)}
                placeholder="例如：法師的新旅程"
              />
            </label>
            <div className="setup-job-grid">
              {(Object.keys(jobClasses) as JobClass[]).map(jobClass => (
                <button
                  type="button"
                  key={jobClass}
                  className={setupJobClass === jobClass ? "is-selected" : ""}
                  onClick={() => setSetupJobClass(jobClass)}
                >
                  {getTaskIcon(jobClasses[jobClass].icon, 22)}
                  <strong>{jobClasses[jobClass].name}</strong>
                  <span>{jobClasses[jobClass].description}</span>
                  <small>{jobClasses[jobClass].levelUpSummary}</small>
                </button>
              ))}
            </div>
            <button
              className="primary-button setup-submit"
              onClick={completeNewProfileSetup}
            >
              建立存檔並開始冒險 <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-message">
          <div className="toast-icon">
            <Sparkles size={16} />
          </div>
          <span>{toast}</span>
          {undoAction ? (
            <button
              type="button"
              className="toast-undo-button"
              onClick={() => undoAction.restore()}
            >
              {undoAction.label}
            </button>
          ) : null}
          <button
            aria-label="關閉提示"
            onClick={() => {
              clearUndoAction();
              setToast(null);
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {battle && activeBattleMonster && (
        <div
          className="battle-backdrop"
          onClick={event => {
            if (
              battle.outcome !== "fighting" &&
              event.target === event.currentTarget
            ) {
              setBattle(null);
            }
          }}
        >
          <div className="battle-card" role="dialog" aria-modal="true">
            <div className="battle-header">
              <div>
                <span className="mini-kicker">TURN-BASED COMBAT</span>
                <h2>
                  {battle.outcome === "victory"
                    ? "戰鬥勝利"
                    : battle.outcome === "defeat"
                      ? "戰鬥失敗"
                      : `對戰：${activeBattleMonster.name}`}
                </h2>
              </div>
              {battle.outcome !== "fighting" && (
                <button
                  className="modal-close"
                  onClick={() => setBattle(null)}
                  aria-label="關閉戰鬥報告"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="battle-arena">
              <div
                className={`battle-unit player-unit ${battleFx?.playerDefeated ? "is-defeated" : ""}`}
              >
                <span className="battle-unit-label">
                  {isSoulTrialBattle ? "靈魂" : state.userName || "冒險者"} · LV. {battleLevel}
                </span>
                <strong>{battle.playerHealth}</strong>
                <div className="battle-hp-track">
                  <span
                    style={{
                      width: `${Math.max(0, Math.min(100, (battle.playerHealth / battleAbilities.health) * 100))}%`,
                    }}
                  />
                </div>
                <small>/ {battleAbilities.health} 生命</small>
              </div>
              <div className="battle-vs">
                <span>VS</span>
                <i />
              </div>
              <div
                className={`battle-unit enemy-unit ${battleFx?.monsterDefeated ? "is-defeated" : ""}`}
              >
                <span className="battle-unit-label">
                  {activeBattleMonster.name} · LV. {activeBattleMonster.level}
                </span>
                <strong>{battle.monsterHealth}</strong>
                <div className="battle-hp-track">
                  <span
                    style={{
                      width: `${Math.max(0, Math.min(100, (battle.monsterHealth / (battle.groupMembers?.reduce((total, member) => total + member.maxHealth, 0) ?? activeBattleMonster.health)) * 100))}%`,
                    }}
                  />
                </div>
                <small>
                  /{" "}
                  {battle.groupMembers?.reduce(
                    (total, member) => total + member.maxHealth,
                    0
                  ) ?? activeBattleMonster.health}{" "}
                  生命
                </small>
                {battle.groupMembers && (
                  <div
                    className="battle-group-members"
                    aria-label="群聚小怪成員"
                  >
                    {battle.groupMembers.map((member, index) => (
                      <button
                        type="button"
                        className={`battle-group-member ${
                          battle.targetMonsterMemberId === member.id
                            ? "is-targeted"
                            : ""
                        }`}
                        key={member.id}
                        disabled={
                          member.health <= 0 || battle.outcome !== "fighting"
                        }
                        onClick={() =>
                          setBattle(previous =>
                            previous
                              ? {
                                  ...previous,
                                  targetMonsterMemberId: member.id,
                                }
                              : previous
                          )
                        }
                        aria-label={`選擇群聚成員 ${index + 1} 為攻擊目標`}
                      >
                        <small>成員 {index + 1}</small>
                        <div className="battle-hp-track">
                          <span
                            style={{
                              width: `${Math.max(0, Math.min(100, (member.health / member.maxHealth) * 100))}%`,
                            }}
                          />
                        </div>
                        <small>
                          {member.health} / {member.maxHealth}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="battle-turn-label">
              {battle.outcome === "fighting"
                ? `第 ${battle.turn} 回合`
                : "戰鬥統計報告"}
            </div>
            {battle.monsterStatuses.length > 0 && (
              <div className="battle-status-row" aria-label="怪物異常狀態">
                {battle.monsterStatuses.map(status => (
                  <span
                    className={`battle-status battle-status-${status.kind}`}
                    key={status.kind}
                  >
                    {status.element}·{status.kind} · {status.turnsRemaining}{" "}
                    回合
                    {status.kind === "聖光陣界"
                      ? " · 每回合每名敵人最大生命 3% 光系傷害"
                      : status.damagePerTurn > 0
                        ? ` · 每回合 ${status.damagePerTurn} 傷害`
                        : status.kind === "冰凍" ||
                          status.kind === "石化" ||
                          status.kind === "暈眩" ||
                          status.kind === "麻痺"
                          ? " · 無法行動"
                          : ""}
                    {status.armorReductionPercent
                      ? ` · 護甲 -${status.armorReductionPercent}%`
                      : ""}
                    {status.outgoingDamageReductionPercent
                      ? ` · 造成傷害 -${status.outgoingDamageReductionPercent}%`
                      : ""}
                    {status.healingReceivedReductionPercent
                      ? ` · 受到治療 -${status.healingReceivedReductionPercent}%`
                      : ""}
                    {status.accuracyReductionPercent
                      ? ` · 命中率 -${status.accuracyReductionPercent}%`
                      : ""}
                    {status.damagePerTurn <= 0 &&
                    !status.armorReductionPercent &&
                    !status.outgoingDamageReductionPercent &&
                    !status.healingReceivedReductionPercent &&
                    !status.accuracyReductionPercent &&
                    status.kind !== "聖光陣界" &&
                    status.kind !== "冰凍" &&
                    status.kind !== "石化" &&
                    status.kind !== "暈眩" &&
                    status.kind !== "麻痺"
                      ? " · 持續中"
                      : ""}
                  </span>
                ))}
              </div>
            )}
            {(battle.playerStatuses ?? []).length > 0 && (
              <div className="battle-status-row" aria-label="角色異常狀態">
                {(battle.playerStatuses ?? []).map(status => (
                  <span
                    className="battle-status battle-status-debuff"
                    key={status.kind}
                  >
                    你受到{status.element}·{status.kind} ·{" "}
                    {status.turnsRemaining} 回合 · 每回合 {status.damagePerTurn}{" "}
                    傷害
                    {status.damageReductionPercent
                      ? ` · 物理攻擊傷害 -${status.damageReductionPercent}%`
                      : ""}
                  </span>
                ))}
              </div>
            )}
            {battle.outcome === "fighting" && (
              <div
                className="battle-player-effects"
                aria-label="角色目前戰鬥效果"
              >
                <span className="battle-effects-label">你的目前效果</span>
                {battlePassiveEquipmentBuffs.map(buff => (
                  <span
                    className="battle-effect battle-effect-equipment-passive"
                    key={buff.id}
                  >
                    <strong>{buff.name}</strong>
                    <small>目前生效</small>
                    {buff.details.map(detail => (
                      <small key={detail}>{detail}</small>
                    ))}
                  </span>
                ))}
                {temporaryBattleBuff && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>
                      {activeCombatSkills.find(
                        skill => skill.id === temporaryBattleBuff.skillId
                      )?.name ?? "戰鬥增益"}
                    </strong>
                    <small>{temporaryBattleBuff.turnsRemaining} 回合</small>
                    {temporaryBattleBuff.damageBonusPercent > 0 && (
                      <small>
                        傷害 +{temporaryBattleBuff.damageBonusPercent}%
                      </small>
                    )}
                    {temporaryBattleBuff.damageReductionPercent > 0 && (
                      <small>
                        減傷 +{temporaryBattleBuff.damageReductionPercent}%
                      </small>
                    )}
                    {temporaryBattleBuff.dodgeRateBonusPercent > 0 && (
                      <small>
                        閃避 +{temporaryBattleBuff.dodgeRateBonusPercent}%
                      </small>
                    )}
                    {temporaryBattleBuff.healPercentMaxHealth > 0 && (
                      <small>
                        每回合恢復 {temporaryBattleBuff.healPercentMaxHealth}%
                        生命
                      </small>
                    )}
                  </span>
                )}
                {(battle.shopElixirIds ?? []).map(elixirId => {
                  const elixir = SHOP_ITEMS.find(item => item.id === elixirId);
                  return elixir ? (
                    <span className="battle-effect battle-effect-buff" key={elixirId}>
                      <strong>{elixir.name}</strong>
                      <small>
                        {elixirId === "strength-elixir"
                          ? "物理傷害 +10%"
                          : elixirId === "spell-elixir"
                            ? "魔法傷害 +10%"
                            : "受到傷害 -10%"}
                      </small>
                    </span>
                  ) : null;
                })}
                {(battle.shopShield ?? 0) > 0 && (battle.shopShieldTurnsRemaining ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>治療聖劑護盾</strong>
                    <small>可吸收 {battle.shopShield} 點傷害 · 剩餘 {battle.shopShieldTurnsRemaining} 回合</small>
                  </span>
                )}
                {(battle.weaponTimedBuffs ?? []).map(buff => (
                  <span
                    className="battle-effect battle-effect-buff"
                    key={buff.id}
                  >
                    <strong>
                      {buff.id === "swiftfang-dagger"
                        ? "迅捷牙襲"
                        : buff.id === "astral-sage-leggings"
                          ? "星軌步履"
                          : "日輪灼燒"}
                    </strong>
                    <small>{buff.turnsRemaining} 回合</small>
                    {buff.attackDamageBonusPercent ? (
                      <small>攻擊 +{buff.attackDamageBonusPercent}%</small>
                    ) : null}
                    {buff.critRateBonusPercent ? (
                      <small>暴擊率 +{buff.critRateBonusPercent}%</small>
                    ) : null}
                    {buff.dodgeRateBonusPercent ? (
                      <small>閃避 +{buff.dodgeRateBonusPercent}%</small>
                    ) : null}
                  </span>
                ))}
                {(battle.weaponPassiveState?.ironGuardStacks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>鐵壁防禦</strong>
                    <small>
                      {battle.weaponPassiveState?.ironGuardStacks} 層
                    </small>
                    <small>
                      物理減傷 +
                      {(battle.weaponPassiveState?.ironGuardStacks ?? 0) *
                        (getEquippedSpecialAbility("武器")?.effects
                          .ironGuardDamageReductionPercentPerStack ?? 10)}%
                    </small>
                  </span>
                )}
                {(battle.weaponPassiveState?.starrealmCritStacks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>星界能量</strong>
                    <small>
                      {battle.weaponPassiveState?.starrealmCritStacks}/3 層
                    </small>
                  </span>
                )}
                {(battle.weaponPassiveState?.fireVeinMarks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>炎脈印記</strong>
                    <small>
                      {battle.weaponPassiveState?.fireVeinMarks}/5 層
                    </small>
                  </span>
                )}
                {(battle.weaponPassiveState?.hunterCritStacks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>獵影本能</strong>
                    <small>
                      暴擊率 +
                      {(battle.weaponPassiveState?.hunterCritStacks ?? 0) *
                        (getEquippedSpecialAbility("武器")?.effects
                          .hunterCritRateBonusPerCriticalPercent ?? 15)}%
                      ，暴擊傷害 +
                      {(battle.weaponPassiveState?.hunterCritStacks ?? 0) *
                        (getEquippedSpecialAbility("武器")?.effects
                          .hunterCritDamageBonusPerCriticalPercent ?? 15)}%
                    </small>
                  </span>
                )}
                {battle.weaponPassiveState?.moonstringArrowReady && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>月華穿透已充能</strong>
                    <small>等待下一次弓類攻擊</small>
                  </span>
                )}
                {battle.weaponPassiveState?.arcaneEchoReady && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>
                      {getEquippedSpecialAbility("武器")?.id ===
                      "astral-sage-staff"
                        ? "奧術共鳴已準備"
                        : "星語共鳴已準備"}
                    </strong>
                    <small>
                      {getEquippedSpecialAbility("武器")?.id ===
                      "astral-sage-staff"
                        ? "下一次傷害或治療技能連續施放兩次，且不進入冷卻"
                        : "下一次技能傷害 +30%，不進入冷卻"}
                    </small>
                  </span>
                )}
                {(battle.stormSwordSoulGuaranteedCritsRemaining ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>風暴涅槃</strong>
                    <small>
                      剩餘 {battle.stormSwordSoulGuaranteedCritsRemaining} 次攻擊必定暴擊
                    </small>
                  </span>
                )}
                {!battle.soulCombatant &&
                  equippedHelmetAbility?.id === "azure-dragon-helmet" &&
                  battle.playerHealth / Math.max(1, battleAbilities.health) > 0.6 && (
                    <span className="battle-effect battle-effect-buff">
                      <strong>天穹龍威</strong>
                      <small>
                        攻擊 +{equippedHelmetAbility.effects.azureDragonAttackBonusAbove60HealthPercent ?? 10}% · 防禦 +{equippedHelmetAbility.effects.azureDragonDefenseBonusAbove60HealthPercent ?? 10}%
                      </small>
                    </span>
                  )}
                {(battle.astralSageShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>星界護盾</strong>
                    <small>可吸收 {battle.astralSageShield} 點傷害</small>
                  </span>
                )}
                {(battle.dawnWardenShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>聖光護體</strong>
                    <small>
                      可吸收 {battle.dawnWardenShield} 點傷害 · 剩餘
                      {battle.dawnWardenShieldTurnsRemaining ?? 0} 回合
                    </small>
                  </span>
                )}
                {(battle.azureDragonShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>天命護盾</strong>
                    <small>
                      可吸收 {battle.azureDragonShield} 點傷害 · 剩餘
                      {battle.azureDragonShieldTurnsRemaining ?? 0} 回合
                    </small>
                  </span>
                )}
                {(battle.leggingsPassiveState
                  ?.azureDragonNextAttackBonusDamage ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>影月龍行</strong>
                    <small>
                      下一擊追加{" "}
                      {
                        battle.leggingsPassiveState
                          ?.azureDragonNextAttackBonusDamage
                      }{" "}
                      點傷害與暴擊率 +
                      {equippedLeggingsAbility?.effects
                        .azureDragonLeggingsCritRateBonusOnDodgePercent ?? 10}
                      %
                    </small>
                  </span>
                )}
                {!battle.soulCombatant &&
                  equippedLeggingsAbility?.id === "titan-bastion-leggings" && (
                    <span className="battle-effect battle-effect-buff">
                      <strong>不動根基</strong>
                      <small>免疫負面與控制效果</small>
                      <small>
                        每回合恢復最大生命 {equippedLeggingsAbility.effects.titanLeggingsHealMaxHealthPercent ?? 3}% · 防禦 +{equippedLeggingsAbility.effects.titanLeggingsDefenseBonusPercent ?? 10}%
                      </small>
                    </span>
                  )}
                {!battle.soulCombatant &&
                  equippedAmuletAbility?.id === "titan-bastion-amulet" && (
                    <span className="battle-effect battle-effect-buff">
                      <strong>巨獸獵殺</strong>
                      <small>
                        總防禦的 {equippedAmuletAbility.effects.titanAmuletDefenseToAttackPercent ?? 10}% 轉為力量與智力
                      </small>
                      {(battle.groupMembers?.find(
                        member => member.id === battle.targetMonsterMemberId
                      )?.health ?? battle.monsterHealth) /
                        Math.max(
                          1,
                          battle.groupMembers?.find(
                            member => member.id === battle.targetMonsterMemberId
                          )?.maxHealth ?? battle.monsterSnapshot.health
                        ) >
                        battle.playerHealth / Math.max(1, battleAbilities.health) && (
                        <small>
                          攻擊生命比例較高的敵人時傷害 +{equippedAmuletAbility.effects.titanAmuletDamageBonusHigherHealthPercent ?? 10}%
                        </small>
                      )}
                    </span>
                  )}
                {(battle.titanBastionState?.helmetShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>山脈硬化</strong>
                    <small>
                      護盾 {battle.titanBastionState?.helmetShield} 點 ·
                      剩餘
                      {battle.titanBastionState?.helmetShieldTurnsRemaining ??
                        0}{" "}
                      回合
                    </small>
                  </span>
                )}
                {(battle.titanBastionState?.guardianShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>巨神守護</strong>
                    <small>
                      可吸收 {battle.titanBastionState?.guardianShield} 點傷害 ·
                      剩餘
                      {battle.titanBastionState?.guardianShieldTurnsRemaining ??
                        0}{" "}
                      回合
                    </small>
                  </span>
                )}
                {(battle.titanBastionState?.staffShield ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>炎脈盾壁</strong>
                    <small>
                      可吸收 {battle.titanBastionState?.staffShield} 點傷害 ·
                      剩餘
                      {battle.titanBastionState?.staffShieldTurnsRemaining ??
                        0}{" "}
                      回合
                    </small>
                    {(battle.titanBastionState?.staffFieldTurnsRemaining ?? 0) >
                      0 && (
                      <small>
                        熔岩盾陣剩餘
                        {
                          battle.titanBastionState?.staffFieldTurnsRemaining
                        }{" "}
                        回合
                      </small>
                    )}
                  </span>
                )}
                {(battle.titanBastionState?.setInvincibilityTurnsRemaining ??
                  0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>鐵壁不屈</strong>
                    <small>
                      致命傷害無敵 · 剩餘
                      {
                        battle.titanBastionState?.setInvincibilityTurnsRemaining
                      }{" "}
                      回合
                    </small>
                  </span>
                )}
                {(battle.stormSwordSoulSetStacks ?? []).some(
                  turns => turns > 0
                ) && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>風暴疾風</strong>
                    <small>
                      {
                        (battle.stormSwordSoulSetStacks ?? []).filter(
                          turns => turns > 0
                        ).length
                      }
                      /5 層 · 剩餘
                      {Math.max(
                        0,
                        ...(battle.stormSwordSoulSetStacks ?? [])
                      )}{" "}
                      回合
                    </small>
                  </span>
                )}
                {(battle.stormSwordSoulChestStacks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>疾風氣勁</strong>
                    <small>
                      閃避率 +{(battle.stormSwordSoulChestStacks ?? 0) * (equippedChestAbility?.effects.stormChestDodgePercentPerStack ?? 3)}% · {battle.stormSwordSoulChestStacks}/{equippedChestAbility?.effects.stormChestMaxStacks ?? 5} 層
                    </small>
                    {(battle.stormSwordSoulChestStacks ?? 0) >=
                      (equippedChestAbility?.effects.stormChestMaxStacks ?? 5) && (
                      <small>
                        承受單體傷害 -{equippedChestAbility?.effects.stormChestSingleTargetDamageReductionAtMaxStacks ?? 15}%
                      </small>
                    )}
                  </span>
                )}
                {(battle.stormSwordSoulAmuletStacks ?? []).some(
                  turns => turns > 0
                ) && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>風暴徽記充能</strong>
                    <small>
                      攻擊 +{(battle.stormSwordSoulAmuletStacks ?? []).filter(turns => turns > 0).length * (equippedAmuletAbility?.effects.stormAmuletAttackBonusPercent ?? 8)}%
                    </small>
                    <small>
                      {(battle.stormSwordSoulAmuletStacks ?? []).filter(turns => turns > 0).length}/{equippedAmuletAbility?.effects.stormAmuletMaxStacks ?? 3} 層 · 各層剩餘 {(battle.stormSwordSoulAmuletStacks ?? []).filter(turns => turns > 0).join("、")} 回合
                    </small>
                  </span>
                )}
                {(battle.moonStalkerSetDodgeStacks ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>月影殘響</strong>
                    <small>
                      閃避率 +{(battle.moonStalkerSetDodgeStacks ?? 0) * 5}% ·
                      {battle.moonStalkerSetDodgeStacks}/3 層
                    </small>
                    <small>
                      剩餘 {battle.moonStalkerSetDodgeTurnsRemaining ?? 0} 回合
                    </small>
                  </span>
                )}
                {battleAstralSageTwoPieceActive && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>星能湧動</strong>
                    <small>{battle.astralEnergyStacks ?? 0}/5 層</small>
                    {(battle.astralEnergyStacks ?? 0) > 0 && (
                      <small>
                        魔法傷害 +{(battle.astralEnergyStacks ?? 0) * 3}% ·
                        技能傷害 +{(battle.astralEnergyStacks ?? 0) * 2}%
                      </small>
                    )}
                    {battleAstralSageFourPieceActive &&
                      (battle.astralEnergyStacks ?? 0) >= 5 && (
                        <small>下一次傷害技能觸發星辰隕落</small>
                      )}
                  </span>
                )}
                {(battle.weaponPassiveState
                  ?.enemyAccuracyReductionNextPercent ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>月華迷矢</strong>
                    <small>
                      敵人下次攻擊命中率 -
                      {
                        battle.weaponPassiveState
                          ?.enemyAccuracyReductionNextPercent
                      }
                      %
                    </small>
                  </span>
                )}
                {(battle.nextAttackDamageBonusPercent ?? 0) > 0 ||
                (battle.nextAttackCritRateBonusPercent ?? 0) > 0 ||
                (battle.nextAttackDefensePiercePercent ?? 0) > 0 ? (
                  <span className="battle-effect battle-effect-buff">
                    <strong>下一擊強化</strong>
                    {(battle.nextAttackDamageBonusPercent ?? 0) > 0 && (
                      <small>
                        傷害 +{battle.nextAttackDamageBonusPercent}%
                      </small>
                    )}
                    {(battle.nextAttackCritRateBonusPercent ?? 0) > 0 && (
                      <small>
                        暴擊率 +{battle.nextAttackCritRateBonusPercent}%
                      </small>
                    )}
                    {(battle.nextAttackDefensePiercePercent ?? 0) > 0 && (
                      <small>
                        防禦穿透 +{battle.nextAttackDefensePiercePercent}%
                      </small>
                    )}
                  </span>
                ) : null}
                {(battle.actionLockTurns ?? 0) > 0 && (
                  <span className="battle-effect battle-effect-debuff">
                    <strong>終焉狙殺反噬</strong>
                    <small>{battle.actionLockTurns} 回合</small>
                    <small>停滯，無法使用技能</small>
                  </span>
                )}
                {isArcher && battleArcherDodgeFailStacks > 0 && (
                  <span className="battle-effect battle-effect-buff">
                    <strong>游擊本能</strong>
                    <small>{battleArcherDodgeFailStacks} 層</small>
                    <small>攻擊 +{battleArcherTalentBonuses.attackPercent}%</small>
                    <small>閃避 +{battleArcherTalentBonuses.dodgePercent}%</small>
                  </span>
                )}
                {battleRecentEquipmentTriggers.length > 0 && (
                  <div
                    className="battle-equipment-trigger-list"
                    aria-label="最近觸發的裝備效果"
                  >
                    <span className="battle-effects-label">
                      最近觸發的裝備效果
                    </span>
                    {battleRecentEquipmentTriggers.map((effect, index) => (
                      <span
                        className="battle-effect battle-effect-equipment-trigger"
                        key={`${effect}-${index}`}
                      >
                        <small>{effect}</small>
                      </span>
                    ))}
                  </div>
                )}
                {!temporaryBattleBuff &&
                  !battlePassiveEquipmentBuffs.length &&
                  !battleRecentEquipmentTriggers.length &&
                  (battle.stormSwordSoulGuaranteedCritsRemaining ?? 0) === 0 &&
                  (battle.soulCombatant ||
                    (equippedLeggingsAbility?.id !== "titan-bastion-leggings" &&
                      equippedAmuletAbility?.id !== "titan-bastion-amulet" &&
                      !(equippedHelmetAbility?.id === "azure-dragon-helmet" &&
                        battle.playerHealth / Math.max(1, battleAbilities.health) > 0.6))) &&
                  !(battle.astralSageShield ?? 0) &&
                  !(battle.dawnWardenShield ?? 0) &&
                  !(battle.azureDragonShield ?? 0) &&
                  !(
                    battle.leggingsPassiveState
                      ?.azureDragonNextAttackBonusDamage ?? 0
                  ) &&
                  !(battle.titanBastionState?.helmetShield ?? 0) &&
                  !(battle.titanBastionState?.guardianShield ?? 0) &&
                  !(battle.titanBastionState?.staffShield ?? 0) &&
                  !(battle.titanBastionState?.staffFieldTurnsRemaining ?? 0) &&
                  !(
                    battle.titanBastionState?.setInvincibilityTurnsRemaining ??
                    0
                  ) &&
                  !(battle.stormSwordSoulChestStacks ?? 0) &&
                  !(battle.stormSwordSoulSetStacks ?? []).some(
                    turns => turns > 0
                  ) &&
                  !(battle.stormSwordSoulAmuletStacks ?? []).some(
                    turns => turns > 0
                  ) &&
                  !(battle.moonStalkerSetDodgeStacks ?? 0) &&
                  !battleAstralSageTwoPieceActive &&
                  !(battle.weaponTimedBuffs ?? []).length &&
                  !(battle.weaponPassiveState?.ironGuardStacks ?? 0) &&
                  !(battle.weaponPassiveState?.starrealmCritStacks ?? 0) &&
                  !(battle.weaponPassiveState?.fireVeinMarks ?? 0) &&
                  !(battle.weaponPassiveState?.hunterCritStacks ?? 0) &&
                  !battle.weaponPassiveState?.moonstringArrowReady &&
                  !battle.weaponPassiveState?.arcaneEchoReady &&
                  !(
                    battle.weaponPassiveState
                      ?.enemyAccuracyReductionNextPercent ?? 0
                  ) &&
                  !(battle.nextAttackDamageBonusPercent ?? 0) &&
                  !(battle.nextAttackCritRateBonusPercent ?? 0) &&
                  !(battle.nextAttackDefensePiercePercent ?? 0) &&
                  (battle.actionLockTurns ?? 0) === 0 &&
                  (!isArcher || battleArcherDodgeFailStacks === 0) && (
                    <span className="battle-effects-empty">
                      目前沒有增益或負面效果
                    </span>
                  )}
              </div>
            )}
            <div className="battle-log">
              {battle.logs.slice(-5).map((log, index) => (
                <div className="battle-log-row" key={`${log}-${index}`}>
                  <span>▸</span>
                  {log}
                </div>
              ))}
            </div>
            {isArcher && (
              <div className="archer-battle-talent">
                <span>游擊本能 · 累積 {battleArcherDodgeFailStacks} 層</span>
                <strong>
                  攻擊 +{battleArcherTalentBonuses.attackPercent}% · 額外閃避 +
                  {battleArcherTalentBonuses.dodgePercent}%
                </strong>
              </div>
            )}
            {battle.outcome === "fighting" ? (
              <>
                {SHOP_ITEMS.some(item => {
                  const hasStock = (state.shopInventory[item.id] ?? 0) > 0;
                  const trackedElixir =
                    item.category === "elixir" &&
                    ((battle.shopElixirIds ?? []).includes(item.id) ||
                      (battle.shopElixirUsedIds ?? battle.shopElixirIds ?? []).includes(
                        item.id
                      ));
                  return (
                    (item.category === "potion" || item.category === "elixir") &&
                    (hasStock || trackedElixir)
                  );
                }) && (
                  <div className="battle-elixir-panel">
                    <div className="battle-skill-heading">
                      <strong>商城藥水與藥劑</strong>
                      <small>治療藥水可恢復生命；戰鬥藥劑同種效果不會疊加</small>
                    </div>
                    <div className="battle-elixir-list">
                      {SHOP_ITEMS.filter(item => {
                        const hasStock = (state.shopInventory[item.id] ?? 0) > 0;
                        const trackedElixir =
                          item.category === "elixir" &&
                          ((battle.shopElixirIds ?? []).includes(item.id) ||
                            (battle.shopElixirUsedIds ?? battle.shopElixirIds ?? []).includes(
                              item.id
                            ));
                        return (
                          (item.category === "potion" ||
                            item.category === "elixir") &&
                          (hasStock || trackedElixir)
                        );
                      }).map(item => {
                        const owned = state.shopInventory[item.id] ?? 0;
                        const alreadyUsed = item.category === "elixir" && (battle.shopElixirUsedIds ?? battle.shopElixirIds ?? []).includes(item.id);
                        const alreadyActive = item.category === "elixir" && (battle.shopElixirIds ?? []).includes(item.id);
                        const shieldActive = item.id === "holy-elixir" && (battle.shopShieldTurnsRemaining ?? 0) > 0;
                        const healthFull =
                          item.category === "potion" &&
                          item.id !== "holy-elixir" &&
                          battle.playerHealth >= battleAbilities.health;
                        return (
                          <button
                            type="button"
                            className="battle-elixir-button"
                            key={item.id}
                            disabled={owned <= 0 || alreadyActive || shieldActive || healthFull}
                            onClick={() => useShopItem(item)}
                          >
                            <strong>{item.name}</strong>
                            <small>
                              {alreadyActive || shieldActive
                                ? "效果中"
                                : alreadyUsed
                                  ? "本場已使用"
                                : healthFull
                                  ? "生命已滿"
                                  : `持有 ${owned} · 使用`}
                            </small>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {activeCombatSkills.some(
                  skill => skill.effectType !== "passive"
                ) && (
                  <div className="battle-skill-panel">
                    <div className="battle-skill-heading">
                      <strong>職業特殊技能</strong>
                      <small>技能可重複使用；每項技能依設定進入冷卻</small>
                    </div>
                    <div className="battle-skill-list">
                      {activeCombatSkills
                        .filter(skill => skill.effectType !== "passive")
                        .map(skill => {
                          const cooldown = battle.skillCooldowns[skill.id] ?? 0;
                          return (
                            <button
                              type="button"
                              className="battle-skill-button"
                              key={skill.id}
                              disabled={
                                cooldown > 0 ||
                                (battle.actionLockTurns ?? 0) > 0
                              }
                              onClick={() => runBattleTurn(skill.id)}
                              aria-label={`使用${skill.name}，${skill.description}`}
                            >
                              <span>
                                <strong>{skill.name}</strong>
                                <small>
                                  {skill.effectType === "buff"
                                    ? "攻防增益"
                                    : `${skill.damageMultiplier.toFixed(2)}×${skill.damageType}`}
                                </small>
                                {skill.statusEffect && (
                                  <small className="skill-element-effect">
                                    {skill.statusEffect.element}元素 ·{" "}
                                    {skill.statusEffect.kind} ·
                                    {Math.round(
                                      skill.statusEffect.chance * 100
                                    )}
                                    % ·{skill.statusEffect.durationTurns}回合
                                    {skill.statusEffect.damagePerTurn > 0
                                      ? ` · 每回合 ${skill.statusEffect.damagePerTurn} 傷害`
                                      : skill.statusEffect.damagePercentOfSkill
                                        ? ` · 每回合該技能 ${skill.statusEffect.damagePercentOfSkill}% 傷害`
                                        : skill.statusEffect.kind === "冰凍" ||
                                            skill.statusEffect.kind === "石化"
                                          ? " · 無法反擊"
                                          : " · 持續中"}
                                  </small>
                                )}
                              </span>
                              <small>
                                {cooldown > 0
                                  ? `冷卻 ${cooldown} 回合`
                                  : skill.effectType === "buff"
                                    ? `持續 ${skill.durationTurns} 回合`
                                    : `破防 ${skill.defensePiercePercent}%`}
                              </small>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
                <button
                  className="primary-button battle-action-button"
                  onClick={() => runBattleTurn()}
                >
                  {(battle.actionLockTurns ?? 0) > 0
                    ? "停滯中 · 跳過本回合"
                    : `普通攻擊 · 第 ${battle.turn} 回合`}{" "}
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="secondary-button battle-escape-button"
                  onClick={() => runBattleTurn(undefined, "escape")}
                  aria-label="嘗試逃跑，成功率 70%；失敗時消耗本回合並遭受魔物反擊"
                >
                  <LogOut size={15} />
                  嘗試逃跑 · 成功率 70%
                </button>
                <small className="battle-escape-note">
                  失敗機率 30%：本回合無法攻擊或施放技能，魔物會反擊。
                </small>
              </>
            ) : (
              <>
                <div className="battle-report-grid">
                  <div>
                    <span>回合數</span>
                    <strong>{battle.turn - 1}</strong>
                  </div>
                  <div>
                    <span>造成傷害</span>
                    <strong>{battle.damageDealt}</strong>
                  </div>
                  <div>
                    <span>承受傷害</span>
                    <strong>{battle.damageTaken}</strong>
                  </div>
                  <div>
                    <span>暴擊／閃避</span>
                    <strong>
                      {battle.criticalHits}／{battle.dodges}
                    </strong>
                  </div>
                  <div>
                    <span>XP 結果</span>
                    <strong>
                      {battle.xpReward ? `+${battle.xpReward}` : "0"}
                    </strong>
                  </div>
                  <div>
                    <span>金幣結果</span>
                    <strong>
                      {battle.outcome === "victory"
                        ? `+${activeBattleMonster.reward}`
                        : "−50%"}
                    </strong>
                  </div>
                </div>
                <div
                  className={`battle-loot-result ${battle.lootDrop ? "has-loot" : ""}`}
                >
                  {battle.lootDrops?.length || battle.lootDrop ? (
                    <>
                      <span>戰利品掉落</span>
                      {(battle.lootDrops?.length
                        ? battle.lootDrops
                        : battle.lootDrop
                          ? [battle.lootDrop]
                          : []
                      ).map(item => (
                        <div key={item.id}>
                          <strong>{item.name}</strong>
                          <small>
                            {item.rarity} ·{" "}
                            {item.kind === "equipment"
                              ? `${item.bonus} · 商城${getShopEquipmentPrice(item) === null ? "不提供此品質" : `售價 ${getShopEquipmentPrice(item)} 金幣`}`
                              : `出售可得 ${item.sellValue} 金幣`}
                            {item.affixes?.length
                              ? ` · 詞綴：${item.affixes.map(affix => `${affix.name}（${affix.description}）`).join("、")}`
                              : ""}
                          </small>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      <span>戰利品掉落</span>
                      <strong>這次沒有新掉落</strong>
                      <small>再挑戰其他怪物試試</small>
                    </>
                  )}
                </div>
                <button
                  className="primary-button battle-action-button"
                  onClick={() => setBattle(null)}
                >
                  關閉戰鬥報告 <Check size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {weeklyReportOpen && (
        <div
          className="weekly-report-backdrop"
          onClick={event => {
            if (event.target !== event.currentTarget) return;
            setState(previous => ({
              ...previous,
              weeklyStats: {
                ...previous.weeklyStats,
                reportShownWeekKey: previous.weeklyStats.weekKey,
              },
            }));
            setWeeklyReportOpen(false);
          }}
        >
          <div className="weekly-report-card" role="dialog" aria-modal="true">
            <div className="weekly-report-header">
              <div className="weekly-report-symbol">
                <CalendarDays size={22} />
              </div>
              <div>
                <span className="mini-kicker">WEEKLY ADVENTURE REPORT</span>
                <h2>本週冒險統計</h2>
                <p>每週一 00:00 至週日 23:59 的累積成果</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => {
                  setState(previous => ({
                    ...previous,
                    weeklyStats: {
                      ...previous.weeklyStats,
                      reportShownWeekKey: previous.weeklyStats.weekKey,
                    },
                  }));
                  setWeeklyReportOpen(false);
                }}
                aria-label="關閉每週統計"
              >
                <X size={18} />
              </button>
            </div>
            <div className="weekly-report-grid">
              <div>
                <CheckCircle2 size={17} />
                <span>完成任務</span>
                <strong>{state.weeklyStats.tasksCompleted}</strong>
                <small>個任務</small>
              </div>
              <div>
                <Skull size={17} />
                <span>打倒魔物</span>
                <strong>{state.weeklyStats.monstersDefeated}</strong>
                <small>隻魔物</small>
              </div>
              <div>
                <Trophy size={17} />
                <span>升級</span>
                <strong>{state.weeklyStats.levelsGained}</strong>
                <small>個等級</small>
              </div>
              <div>
                <Coins size={17} />
                <span>獲得金幣</span>
                <strong>{state.weeklyStats.coinsEarned}</strong>
                <small>枚金幣</small>
              </div>
              <div>
                <Sparkles size={17} />
                <span>能力增加</span>
                <strong>
                  {Object.values(state.weeklyStats.abilitiesGained).reduce(
                    (total, value) => total + value,
                    0
                  )}
                </strong>
                <small>點屬性</small>
              </div>
            </div>
            <div className="weekly-report-abilities">
              <span>能力增加明細</span>
              <div>
                <b>生命 +{state.weeklyStats.abilitiesGained.health}</b>
                <b>力量 +{state.weeklyStats.abilitiesGained.strength}</b>
                <b>防禦 +{state.weeklyStats.abilitiesGained.defense}</b>
                <b>智力 +{state.weeklyStats.abilitiesGained.intelligence}</b>
              </div>
            </div>
            <button
              type="button"
              className="primary-button weekly-report-submit"
              onClick={() => {
                setState(previous => ({
                  ...previous,
                  weeklyStats: {
                    ...previous.weeklyStats,
                    reportShownWeekKey: previous.weeklyStats.weekKey,
                  },
                }));
                setWeeklyReportOpen(false);
              }}
            >
              收下本週成果 <Check size={16} />
            </button>
          </div>
        </div>
      )}

      {modal && (
        <div
          className="modal-backdrop"
          onClick={event => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <div className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <span className="mini-kicker">
                  {modal.kind === "task"
                    ? "NEW QUEST"
                    : modal.kind === "adventurer"
                      ? "ADVENTURER MENU"
                    : modal.kind === "profile"
                      ? "PROFILE SETTINGS"
                      : modal.kind === "refresh"
                        ? "REFRESH SETTINGS"
                        : modal.kind === "notifications"
                          ? "MOBILE APP"
                          : modal.kind === "saves"
                            ? "SAVE PROFILES"
                            : modal.kind === "reward" && modal.rewardId
                              ? "EDIT REWARD"
                              : "NEW REWARD"}
                </span>
                <h2>
                  {modal.kind === "task"
                    ? modal.taskId
                      ? "編輯任務"
                      : "加入新任務"
                    : modal.kind === "adventurer"
                      ? "冒險者選單"
                    : modal.kind === "profile"
                      ? "使用者設定"
                      : modal.kind === "refresh"
                        ? "調整刷新時間"
                        : modal.kind === "notifications"
                          ? "手機 App 與通知"
                          : modal.kind === "saves"
                            ? "冒險存檔"
                            : modal.kind === "reward" && modal.rewardId
                              ? "編輯獎勵"
                              : "建立自訂獎勵"}
                </h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModal(null)}
                aria-label="關閉"
              >
                <X size={18} />
              </button>
            </div>
            {modal.kind === "adventurer" ? (
              <div className="modal-form adventurer-menu-form">
                <div className="adventurer-menu-hero">
                  <div className="avatar avatar-large">{userInitials}</div>
                  <div>
                    <strong>{state.userName}</strong>
                    <span>
                      {jobClasses[state.jobClass].name} · Lv.{player.level}
                      {player.level >= SPECIALIZATION_UNLOCK_LEVEL
                        ? ` · ${currentSpecialization.name}`
                        : " · 專精未解鎖"}
                    </span>
                    {equippedTitle && <small className="adventurer-equipped-title">佩戴稱號：{equippedTitle.title}</small>}
                  </div>
                  <div className="adventurer-title-badge">
                    {player.level >= SPECIALIZATION_UNLOCK_LEVEL
                      ? `${currentSpecialization.name}・精英`
                      : player.level >= 25
                        ? "進階冒險者"
                        : "新手冒險者"}
                  </div>
                </div>
                <div className="adventurer-stat-grid">
                  <div><span>目前 XP</span><strong>{state.totalXp.toLocaleString()}</strong></div>
                  <div><span>金幣</span><strong>{state.coins.toLocaleString()}</strong></div>
                  <div><span>完成任務</span><strong>{achievementContext.completedTasks}</strong></div>
                  <div><span>擊敗魔物</span><strong>{state.totalMonstersDefeated}</strong></div>
                  <div><span>計時分鐘</span><strong>{Math.floor(totalTimerSeconds / 60).toLocaleString()}</strong></div>
                  <div><span>計時 XP</span><strong>{totalTimerXp.toLocaleString()}</strong></div>
                </div>
                <div className="adventurer-menu-links">
                  <button type="button" onClick={() => { setModal(null); navigateTo("abilities"); }}><ShieldCheck size={16} /><span><strong>角色資料</strong><small>屬性、技能與職業專精</small></span><ChevronRight size={15} /></button>
                  <button type="button" onClick={() => { setModal(null); navigateTo("loot"); }}><Gift size={16} /><span><strong>裝備與背包</strong><small>查看裝備、寶物與合成</small></span><ChevronRight size={15} /></button>
                  <button type="button" onClick={() => { setModal(null); navigateTo("achievements"); }}><Trophy size={16} /><span><strong>稱號與成就</strong><small>{achievementStatuses.filter(item => item.progress.completed).length}/{ACHIEVEMENTS.length} 項成就已完成</small></span><ChevronRight size={15} /></button>
                  <button type="button" onClick={() => { setModal(null); openProfileSettings(); }}><Settings2 size={16} /><span><strong>遊戲偏好</strong><small>目前背景：{backgroundTheme.label}</small></span><ChevronRight size={15} /></button>
                </div>
                <div className="adventurer-quick-items">
                  <div className="adventurer-subheading"><span>快速使用道具</span><small>持有中的消耗品</small></div>
                  <div className="adventurer-item-list">
                    {SHOP_ITEMS.filter(item =>
                      (item.category === "potion" || item.category === "elixir" || item.id === EXPERIENCE_BOTTLE_ID || item.id === ABILITY_RESET_SCROLL_ID) &&
                      (state.shopInventory[item.id] ?? 0) > 0
                    ).map(item => {
                      const Icon = item.icon;
                      return (
                        <button type="button" className="adventurer-item-button" key={item.id} onClick={() => useShopItem(item)}>
                          <Icon size={15} /><span>{item.name}</span><strong>×{state.shopInventory[item.id]}</strong>
                        </button>
                      );
                    })}
                    {!SHOP_ITEMS.some(item =>
                      (item.category === "potion" || item.category === "elixir" || item.id === EXPERIENCE_BOTTLE_ID || item.id === ABILITY_RESET_SCROLL_ID) &&
                      (state.shopInventory[item.id] ?? 0) > 0
                    ) && <small className="adventurer-empty-note">目前沒有可快速使用的道具，可前往冒險商城補給。</small>}
                  </div>
                </div>
                <div className="adventurer-menu-footer">
                  <button type="button" className="secondary-button" onClick={cycleBackgroundTheme}><Palette size={14} /> 切換背景色</button>
                  <button type="button" className="primary-button" onClick={() => setModal(null)}>返回冒險</button>
                </div>
              </div>
            ) : modal.kind === "notifications" ? (
              <div className="modal-form notification-settings-form">
                <div className="profile-setting-note">
                  <Bell size={20} />
                  <span>
                    {notificationPermission === "granted"
                      ? "此裝置已允許 QuestBoard 顯示通知。"
                      : notificationPermission === "denied"
                        ? "通知目前被瀏覽器拒絕，請至網站權限重新允許。"
                        : "允許通知後，在手機上接收每日任務提醒。"}
                  </span>
                </div>
                <label className="setting-toggle-row">
                  <span>
                    <strong>手機通知</strong>
                    <small>每日刷新時間提醒未完成任務</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={
                      notificationSettings.enabled &&
                      notificationPermission === "granted"
                    }
                    onChange={() => {
                      if (notificationPermission !== "granted") {
                        void requestNotificationAccess();
                      } else {
                        setNotificationSettings(previous => ({
                          ...previous,
                          enabled: !previous.enabled,
                        }));
                      }
                    }}
                  />
                </label>
                <label className="setting-toggle-row">
                  <span>
                    <strong>每日任務提醒</strong>
                    <small>使用目前設定的每日刷新時間</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={notificationSettings.dailyTaskReminder}
                    disabled={
                      !notificationSettings.enabled ||
                      notificationPermission !== "granted"
                    }
                    onChange={event =>
                      setNotificationSettings(previous => ({
                        ...previous,
                        dailyTaskReminder: event.target.checked,
                      }))
                    }
                  />
                </label>
                <small className="form-help">
                  通知使用瀏覽器權限與本機 Service
                  Worker；若瀏覽器限制背景執行，請重新開啟 QuestBoard
                  以接收最新提醒。
                </small>
                <div className="save-manager-actions">
                  {notificationPermission !== "granted" && (
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => void requestNotificationAccess()}
                      disabled={notificationPermission === "unsupported"}
                    >
                      <Bell size={15} /> 允許手機通知
                    </button>
                  )}
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void installQuestBoard()}
                  >
                    加入手機主畫面
                  </button>
                </div>
              </div>
            ) : modal.kind === "saves" ? (
              <div className="modal-form save-manager-form">
                <input
                  ref={saveImportInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="visually-hidden"
                  onChange={event => void importSaveArchive(event)}
                />
                <label>
                  目前存檔名稱
                  <input
                    autoFocus
                    maxLength={24}
                    value={saveNameDraft}
                    onChange={event => setSaveNameDraft(event.target.value)}
                    placeholder="例如：主線冒險"
                  />
                </label>
                <div className="save-manager-actions">
                  <button
                    className="primary-button"
                    onClick={saveCurrentProfile}
                  >
                    <Check size={15} /> 保存目前進度
                  </button>
                  <button
                    className="secondary-button"
                    disabled={state.runningTimer !== null}
                    onClick={startNewProfileSetup}
                  >
                    <Plus size={15} />
                    {state.runningTimer ? "先停止計時" : "建立新存檔"}
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={exportSaveArchive}
                  >
                    <Cloud size={15} /> 匯出存檔
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => saveImportInputRef.current?.click()}
                  >
                    <Cloud size={15} /> 匯入存檔
                  </button>
                </div>
                <div className="save-profile-list">
                  {profiles.map(profile => (
                    <div
                      className={`save-profile-row ${profile.id === activeProfileId ? "is-active" : ""}`}
                      key={profile.id}
                    >
                      <div>
                        <strong>{profile.name}</strong>
                        <span>
                          LV.{getPlayerStats(profile.state.totalXp).level} ·{" "}
                          {profile.state.totalXp.toLocaleString()} XP ·{" "}
                          {jobClasses[profile.state.jobClass]?.name ?? "冒險者"}
                        </span>
                      </div>
                      <div>
                        <button
                          type="button"
                          className="save-switch-button"
                          disabled={
                            profile.id === activeProfileId ||
                            state.runningTimer !== null
                          }
                          onClick={() => switchProfile(profile)}
                        >
                          {profile.id === activeProfileId
                            ? "使用中"
                            : state.runningTimer
                              ? "先停止計時"
                              : "載入"}
                        </button>
                        <button
                          type="button"
                          className="save-delete-button"
                          disabled={
                            profile.id === activeProfileId &&
                            state.runningTimer !== null
                          }
                          onClick={() => deleteProfile(profile)}
                          aria-label={`刪除${profile.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <small className="form-help">
                  每個存檔會獨立保存任務、職業、等級、能力、裝備與獎勵；匯入會取代目前本機存檔。
                </small>
              </div>
            ) : modal.kind === "task" ? (
              <div className="modal-form">
                <label>
                  任務名稱
                  <input
                    autoFocus
                    value={taskDraft.title}
                    onChange={event =>
                      setTaskDraft(draft => ({
                        ...draft,
                        title: event.target.value,
                      }))
                    }
                    placeholder="例如：整理房間 15 分鐘"
                  />
                </label>
                <div className="form-two-col">
                  <label>
                    類別
                    <select
                      value={taskDraft.category}
                      onChange={event =>
                        setTaskDraft(draft => ({
                          ...draft,
                          category: event.target.value as Category,
                        }))
                      }
                    >
                      {["工作", "學習", "健康", "生活", "心情"].map(
                        category => (
                          <option key={category}>{category}</option>
                        )
                      )}
                    </select>
                  </label>
                  <label>
                    難度
                    <select
                      value={taskDraft.difficulty}
                      onChange={event =>
                        setTaskDraft(draft => ({
                          ...draft,
                          difficulty: event.target.value as TaskDifficulty,
                        }))
                      }
                    >
                      {["輕量", "標準", "挑戰"].map(difficulty => (
                        <option key={difficulty}>{difficulty}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  重複週期
                  <select
                    value={taskDraft.repeat}
                    onChange={event =>
                      setTaskDraft(draft => ({
                        ...draft,
                        repeat: event.target.value as TaskRepeat,
                      }))
                    }
                  >
                    <option value="none">不重複</option>
                    <option value="daily">每天重複</option>
                    <option value="weekly">每週重複</option>
                  </select>
                  <small className="form-help">
                    每週任務會在每週一的刷新時間恢復未完成。
                  </small>
                </label>
                <label>
                  任務圖示
                  <div className="icon-picker">
                    {iconOptions.map(icon => (
                      <button
                        type="button"
                        key={icon}
                        className={taskDraft.icon === icon ? "selected" : ""}
                        onClick={() =>
                          setTaskDraft(draft => ({ ...draft, icon }))
                        }
                      >
                        {getTaskIcon(icon, 17)}
                      </button>
                    ))}
                  </div>
                </label>
                <div className="modal-reward-preview">
                  <Zap size={15} /> 完成後可獲得{" "}
                  <strong>
                    +{TASK_DIFFICULTY_REWARDS[taskDraft.difficulty].xp} XP
                  </strong>{" "}
                  與{" "}
                  <strong>
                    +{TASK_DIFFICULTY_REWARDS[taskDraft.difficulty].coins} 金幣
                  </strong>
                </div>
                <button
                  className="primary-button modal-submit"
                  onClick={saveTask}
                >
                  {modal.taskId ? "保存變更" : "加入冒險盤"}
                  <ChevronRight size={16} />
                </button>
              </div>
            ) : modal.kind === "profile" ? (
              <div className="modal-form">
                <label>
                  使用者名稱
                  <input
                    autoFocus
                    value={profileDraft}
                    maxLength={24}
                    onChange={event => setProfileDraft(event.target.value)}
                    placeholder="例如：Mira Chen"
                  />
                  <small className="form-help">
                    名稱會同步顯示在冒險者狀態、側邊欄與右上角頭像。
                  </small>
                </label>
                <div className="profile-setting-note">
                  <div className="avatar avatar-preview">
                    {getInitials(profileDraft)}
                  </div>
                  <span>{profileDraft.trim() || "預覽名稱"}</span>
                </div>
                <button
                  type="button"
                  className="primary-button modal-submit"
                  onClick={saveProfileSettings}
                >
                  保存使用者名稱 <Check size={16} />
                </button>
              </div>
            ) : modal.kind === "refresh" ? (
              <div className="modal-form">
                <label>
                  每日刷新時間
                  <input
                    autoFocus
                    type="time"
                    value={refreshDraft}
                    onChange={event => setRefreshDraft(event.target.value)}
                  />
                  <small className="form-help">
                    時間到會刪除九宮格內全部任務，再將「每天重複」任務重新生成到九宮格；累積
                    XP、計時資料與九宮格外任務會保留。
                  </small>
                </label>
                <div className="refresh-setting-note">
                  <Clock3 size={16} />
                  <span>
                    目前設定：每天 {formatResetTime(state.dailyResetMinutes)}{" "}
                    刷新任務
                  </span>
                </div>
                <button
                  className="primary-button modal-submit"
                  onClick={saveRefreshSettings}
                >
                  保存刷新時間 <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="modal-form">
                <label>
                  獎勵名稱
                  <input
                    autoFocus
                    value={rewardDraft.title}
                    onChange={event =>
                      setRewardDraft(draft => ({
                        ...draft,
                        title: event.target.value,
                      }))
                    }
                    placeholder="例如：買一杯喜歡的飲料"
                  />
                </label>
                <label>
                  獎勵描述
                  <textarea
                    value={rewardDraft.description}
                    onChange={event =>
                      setRewardDraft(draft => ({
                        ...draft,
                        description: event.target.value,
                      }))
                    }
                    placeholder="完成後，讓自己開心一下"
                    rows={3}
                  />
                </label>
                <label>
                  需要金幣
                  <input
                    type="number"
                    min="1"
                    value={rewardDraft.cost}
                    onChange={event =>
                      setRewardDraft(draft => ({
                        ...draft,
                        cost: event.target.value,
                      }))
                    }
                  />
                </label>
                <button
                  className="primary-button modal-submit"
                  onClick={saveReward}
                >
                  {modal.kind === "reward" && modal.rewardId
                    ? "保存獎勵設定"
                    : "放入獎勵寶庫"}{" "}
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
