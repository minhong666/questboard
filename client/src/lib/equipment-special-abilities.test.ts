import { describe, expect, it } from "vitest";
import { RPG_EQUIPMENT_TEMPLATES } from "./equipment-database";
import { capCombinedDamageModifierPercent } from "./combat-damage-modifiers";
import { parseLootItem } from "./loot";
import {
  advanceAsuraCritStackTurns,
  canTriggerVoidPhaseCooldownReduction,
  calculateAzureDragonAmuletBaseDamage,
  expireStarCoreShieldAtTurnEnd,
  getSpacetimeReversalHeal,
  getLeviathanHealing,
  getStarCoreShieldGain,
  getActiveLegendaryEquipmentSetBonuses,
  getActiveEquipmentSpecialEffects,
  getEquipmentSpecialAbility,
  getEquipmentSpecialAbilityIdByName,
  resolveAstralEnergyAction,
  resolveAstralLeggingsSkillEffect,
  resolveDodgeCounterState,
  resolveAzureDragonSetAbilityBonusPercent,
  resolveDivineShieldDamage,
  resolveGaleStackCount,
  resolveLethalProtection,
  resolveNonStackingShield,
  reduceSkillCooldownsByTurns,
  restoreStormPhoenixHealth,
  resolveShadowmoonLethalEvasion,
  resolveStarCoreShieldDamage,
  rollMedusaEyeProc,
  rollSolarEyeProc,
  rollSpacetimeReversal,
  rollTruthDoubleCast,
  MOUNTAIN_SET_BONUS,
} from "./equipment-special-abilities";
import {
  addCappedStack,
  advanceIronGuardStacks,
  advanceWeaponTimedBuffs,
  getWeaponTimedBuffBonuses,
  rollHunterCritStack,
  rollPercentChance,
} from "./equipment-weapon-combat";

describe("legendary helmet abilities", () => {
  it("assigns the requested passives to all six legendary helmets", () => {
    expect(
      getEquipmentSpecialAbility("阿修羅戰神兜盔", "傳說")?.effects
    ).toMatchObject({ damageBonusBelowHalfHealthPercent: 20 });
    expect(
      getEquipmentSpecialAbility("夜魔主宰面具", "傳說")?.effects
    ).toMatchObject({ lifestealBelowHalfHealthPercent: 25 });
    expect(
      getEquipmentSpecialAbility("星辰智者之冠", "傳說")?.effects
    ).toMatchObject({ cooldownReductionOnSkill: 1 });
    expect(
      getEquipmentSpecialAbility("永恆山脈巨盔", "傳說")?.effects
    ).toMatchObject({
      physicalResistanceBelowHalfHealthPercent: 10,
      magicResistanceBelowHalfHealthPercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("鳳凰涅槃面具", "傳說")?.effects
    ).toMatchObject({
      preventLethalDamageOnce: true,
      nextAttackLifestealPercent: 15,
    });
    expect(
      getEquipmentSpecialAbility("天穹王盔", "傳說")?.effects
    ).toMatchObject({
      attackBonusAboveHalfHealthPercent: 15,
      damageReductionAboveHalfHealthPercent: 10,
    });
  });

  it("assigns the requested passives to all six mythic helmets", () => {
    const mythicItems = [
      ["創世者·秩序之冠", "law-calibration", { lawCalibrationIntervalTurns: 3, lawCalibrationStatBonusPercent: 10, lawCalibrationMaxStacks: 3 }],
      ["虛空之主·終焉面具", "void-gaze", { voidGazeCritAfterDodge: true, voidGazeDefensePiercePercent: 15 }],
      ["全知者·真理之冠", "omniscient-vision", { omniscientSkillRefreshChancePercent: 20, omniscientSkillDamageBonusPercent: 15 }],
      ["滅世巨神·荒古重盔 (極品)", "titan-awe", { titanAweCritDamageReductionPercent: 50, titanAweEnemyAttackReductionPercent: 15, titanAweDurationTurns: 3 }],
      ["末日狂刃·血神之面 (極品)", "blood-god-frenzy", { bloodFrenzyLifeLossStepPercent: 15, bloodFrenzyLifestealPerStepPercent: 5, bloodFrenzyDamagePerStepPercent: 5, bloodFrenzyMaxStacks: 5 }],
      ["萬象冠冕", "myriad-cosmos", { myriadShieldIntelligencePercent: 60, myriadShieldDamageReductionPercent: 15 }],
    ] as const;

    for (const [name, abilityId, effects] of mythicItems) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話", abilityId)?.id).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話", abilityId)?.effects).toMatchObject(effects);
    }
  });

  it("resolves set helmet abilities only for explicitly supported mythic helmets", () => {
    const setHelmetPairs = [
      ["曙光聖衛·傳說盔", "曙光聖衛·神話盔", "dawn-guardian-vision"],
      ["影月獵行·傳說盔", "影月獵行·神話盔", "moon-stalker-vision"],
      ["星界賢者·傳說盔", "星界賢者·神話盔", "astral-sage-vision"],
      ["鐵壁巨神·傳說盔", "鐵壁巨神·神話盔", "titan-bastion-helmet"],
      ["風暴劍魂·傳說盔", "風暴劍魂·神話盔", "storm-sword-soul-helmet"],
      ["蒼龍天命·傳說盔", "蒼龍天命·神話盔", "azure-dragon-helmet"],
    ] as const;

    for (const [legendaryName, mythicName, abilityId] of setHelmetPairs) {
      expect(getEquipmentSpecialAbilityIdByName(legendaryName)).toBe(abilityId);
      const hasMythicAbility =
        mythicName === "曙光聖衛·神話盔" ||
        mythicName === "影月獵行·神話盔" ||
        mythicName === "星界賢者·神話盔" ||
        mythicName === "鐵壁巨神·神話盔" ||
        mythicName === "風暴劍魂·神話盔" ||
        mythicName === "蒼龍天命·神話盔";
      expect(getEquipmentSpecialAbilityIdByName(mythicName)).toBe(
        hasMythicAbility ? abilityId : undefined
      );
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === legendaryName)
          ?.specialAbilityId
      ).toBe(abilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === mythicName)
          ?.specialAbilityId
      ).toBe(hasMythicAbility ? abilityId : undefined);
    }
  });

  it("applies the requested mythic Dawn, Moon, Astral Sage, and Titan Bastion armor effects", () => {
    const mythicItems = [
      ["曙光聖衛·神話盔", "dawn-guardian-vision", { dawnGuardianDefensePiercePercent: 20, dawnGuardianResistancePiercePercent: 20 }],
      ["曙光聖衛·神話胸甲", "dawn-guardian-armor", { dawnArmorDamageReductionPercentPerStack: 5, dawnArmorMaxStacks: 5, dawnArmorHealingReceivedPercentPerStack: 2, dawnArmorFullStackHealMaxHealthPercent: 5 }],
      ["曙光聖衛·神話護腿", "dawn-guardian-step", { dawnStepDodgeRateBonusPercent: 20, dawnStepDisarmChancePercent: 25 }],
      ["曙光聖衛·神話徽記", "dawn-guardian-sunmark", { dawnMarkDamageBonusPercent: 20, dawnMarkLifestealPercent: 12 }],
      ["影月獵行·神話盔", "moon-stalker-vision", { moonStalkerEnemyAttackStealPercent: 5, moonStalkerAttackBonusPercent: 20, moonStalkerCriticalDamageBonusPercent: 30, moonStalkerEffectDurationTurns: 3 }],
      ["影月獵行·神話胸甲", "moon-stalker-chest", { moonStalkerDodgeHealMaxHealthPercent: 5, moonStalkerAfterimageDamageReductionPercent: 30, moonStalkerEffectDurationTurns: 1 }],
      ["影月獵行·神話護腿", "moon-stalker-leggings", { moonStalkerLeggingsHealthThresholdPercent: 40, moonStalkerStealthDamageTakenBonusPercent: 15, moonStalkerStealthDamageBonusPercent: 50, moonStalkerStealthDodgeBonusPercent: 20, moonStalkerStealthDurationTurns: 3 }],
      ["影月獵行·神話徽記", "moon-stalker-amulet", { moonStalkerMarkChancePercent: 20, moonStalkerMarkDefensePiercePercent: 40, moonStalkerMarkCritRateBonusPercent: 15 }],
      ["星界賢者·神話盔", "astral-sage-vision", { astralSageSkillProcChancePercent: 30, astralSageCooldownReductionTurns: 1, astralSageNextAttackDamageBonusPercent: 25 }],
      ["星界賢者·神話胸甲", "astral-sage-chest", { astralSageChestShieldConversionPercent: 10, astralSageChestHighHealthThresholdPercent: 70, astralSageChestDamageReductionPercent: 25, enemyDamageReductionAbove70HealthPercent: 25 }],
      ["星界賢者·神話護腿", "astral-sage-leggings", { astralSageLeggingsProcChancePercent: 50, astralSageLeggingsMaxStacks: 3, astralSageLeggingsAttackBonusPercent: 15, astralSageLeggingsDotDamagePercentIntelligence: 40, astralSageLeggingsDotDurationTurns: 3 }],
      ["星界賢者·神話徽記", "deep-sea-star-core", { deepSeaStarCoreHealthThresholdPercent: 40, deepSeaStarCoreShieldMaxHealthPercent: 25 }],
      ["鐵壁巨神·神話盔", "titan-bastion-helmet", { titanHelmetShieldFromDamagePercent: 20, titanHelmetShieldDurationTurns: 3 }],
      ["鐵壁巨神·神話胸甲", "titan-bastion-chest", { titanChestHitsToTrigger: 4, titanChestShieldDefenseMultiplier: 150, titanChestShieldDurationTurns: 2, titanChestCooldownTurns: 3, titanChestShieldNonStacking: true }],
      ["鐵壁巨神·神話護腿", "titan-bastion-leggings", { titanLeggingsHealMaxHealthPercent: 5, titanLeggingsDefenseBonusPercent: 20, titanLeggingsImmuneToNegativeStatuses: true }],
      ["鐵壁巨神·神話徽記", "titan-bastion-amulet", { titanAmuletDefenseToAttackPercent: 20, titanAmuletDamageBonusHigherHealthPercent: 15 }],
    ] as const;

    for (const [name, abilityId, effects] of mythicItems) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話")?.id).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話")?.effects).toMatchObject(
        effects
      );
    }
  });

  it("restores the ability for already-saved equipment without an ability ID", () => {
    const savedItem = parseLootItem({
      id: "saved-helmet",
      kind: "equipment",
      name: "鳳凰涅槃面具",
      rarity: "傳說",
      slot: "頭盔",
      description: "舊存檔裝備",
      bonus: "生命 +260",
      icon: "shield-check",
    });

    expect(savedItem).toMatchObject({
      kind: "equipment",
      specialAbilityId: "phoenix-rebirth",
    });

    const savedMythicItem = parseLootItem({
      id: "saved-mythic-helmet",
      kind: "equipment",
      name: "萬象冠冕",
      rarity: "神話",
      slot: "頭盔",
      description: "舊版神話裝備",
      bonus: "生命 +360",
      icon: "shield-check",
      specialAbilityId: "high-health-dominance",
    });
    expect(savedMythicItem).toMatchObject({
      kind: "equipment",
      specialAbilityId: "myriad-cosmos",
    });
  });

  it("prevents lethal damage once and queues the correct next-hit lifesteal", () => {
    const legendaryAbility = getEquipmentSpecialAbility("鳳凰涅槃面具", "傳說");
    expect(resolveLethalProtection(legendaryAbility, 10, 10, false)).toEqual({
      triggered: true,
      health: 10,
      nextAttackLifestealPercent: 15,
    });
    expect(resolveLethalProtection(legendaryAbility, 10, 10, true)).toEqual({
      triggered: false,
      health: 0,
      nextAttackLifestealPercent: 0,
    });

    const mythicAbility = getEquipmentSpecialAbility(
      "末日狂刃·血神之面 (極品)",
      "神話"
    );
    expect(mythicAbility?.id).toBe("blood-god-frenzy");
    expect(resolveLethalProtection(mythicAbility, 10, 11, false)).toEqual({
      triggered: false,
      health: 0,
      nextAttackLifestealPercent: 0,
    });
  });

  it("activates health-threshold effects only below or above one half", () => {
    const lowHealthAbility = getEquipmentSpecialAbility(
      "阿修羅戰神兜盔",
      "傳說"
    );
    const lowHealth = getActiveEquipmentSpecialEffects(
      lowHealthAbility,
      49,
      100
    );
    const halfHealth = getActiveEquipmentSpecialEffects(
      lowHealthAbility,
      50,
      100
    );
    expect(lowHealth.attackDamageBonusPercent).toBe(20);
    expect(halfHealth.attackDamageBonusPercent).toBe(0);

    const highHealthAbility = getEquipmentSpecialAbility("天穹王盔", "傳說");
    expect(
      getActiveEquipmentSpecialEffects(highHealthAbility, 51, 100)
    ).toMatchObject({ attackDamageBonusPercent: 15, enemyDamageReductionPercent: 10 });
    expect(
      getActiveEquipmentSpecialEffects(highHealthAbility, 50, 100)
    ).toMatchObject({ attackDamageBonusPercent: 0, enemyDamageReductionPercent: 0 });
  });
});

describe("legendary legging abilities", () => {
  const leggingPairs = [
    [
      "阿修羅戰神護腿",
      "曙光聖衛·傳說護腿",
      "asura-leggings",
      "dawn-guardian-step",
    ],
    [
      "夜魔主宰護腿",
      "影月獵行·傳說護腿",
      "night-leggings",
      "moon-stalker-leggings",
    ],
    [
      "星辰智者長褲",
      "星界賢者·傳說護腿",
      "astral-leggings",
      "astral-sage-leggings",
    ],
    [
      "永恆山脈護腿",
      "鐵壁巨神·傳說護腿",
      "mountain-leggings",
      "titan-bastion-leggings",
    ],
    [
      "疾風劍聖護腿",
      "風暴劍魂·傳說護腿",
      "gale-leggings",
      "storm-sword-soul-leggings",
    ],
    [
      "影月護腿",
      "蒼龍天命·傳說護腿",
      "shadowmoon-leggings",
      "azure-dragon-leggings",
    ],
  ] as const;

  it("assigns legendary leggings passives and only explicitly supported mythic copies", () => {
    for (const [
      name,
      setName,
      abilityId,
      expectedSetAbilityId,
    ] of leggingPairs) {
      const setAbilityId = expectedSetAbilityId ?? abilityId;
      const mythicSetName = setName.replace("傳說", "神話");
      const mythicAbilityId =
        mythicSetName === "曙光聖衛·神話護腿" ||
        mythicSetName === "影月獵行·神話護腿" ||
        mythicSetName === "星界賢者·神話護腿" ||
        mythicSetName === "鐵壁巨神·神話護腿" ||
        mythicSetName === "風暴劍魂·神話護腿" ||
        mythicSetName === "蒼龍天命·神話護腿"
          ? setAbilityId
          : undefined;
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbilityIdByName(setName)).toBe(setAbilityId);
      expect(getEquipmentSpecialAbilityIdByName(mythicSetName)).toBe(mythicAbilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === name)
          ?.specialAbilityId
      ).toBe(abilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === setName)
          ?.specialAbilityId
      ).toBe(setAbilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === mythicSetName)
          ?.specialAbilityId
      ).toBe(mythicAbilityId);
      expect(getEquipmentSpecialAbility(mythicSetName, "神話", abilityId)?.id).toBe(
        mythicAbilityId
      );
    }

    expect(
      getEquipmentSpecialAbility("阿修羅戰神護腿", "傳說")?.effects
    ).toMatchObject({
      asuraPhysicalDamageBonusPerCritPercent: 10,
      asuraMaxCritStacks: 3,
      asuraCritStackDurationTurns: 3,
    });
    expect(
      getEquipmentSpecialAbility("夜魔主宰護腿", "傳說")?.effects
    ).toMatchObject({
      nightDodgeBelowHalfHealthPercent: 12,
      nightDefenseBelowHalfHealthPercent: 8,
    });
    expect(
      getEquipmentSpecialAbility("星辰智者長褲", "傳說")?.effects
    ).toMatchObject({
      astralSkillHealChancePercent: 30,
      astralSkillHealMaxHealthPercent: 8,
      astralNextSkillCritRateBonusPercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("永恆山脈護腿", "傳說")?.effects
    ).toMatchObject({
      mountainDefenseBelowHalfHealthPercent: 20,
      mountainPhysicalResistanceBelowHalfHealthPercent: 5,
      mountainMagicResistanceBelowHalfHealthPercent: 5,
    });
    expect(
      getEquipmentSpecialAbility("疾風劍聖護腿", "傳說")?.effects
    ).toMatchObject({
      galeNextAttackBonusPercentStrength: 30,
    });
    expect(
      getEquipmentSpecialAbility("疾風劍聖護腿", "傳說")?.description
    ).toContain("自身力量 30%");
    expect(
      getEquipmentSpecialAbility("影月護腿", "傳說")?.effects
    ).toMatchObject({
      shadowmoonDodgeRateBonusAtBattleStartPercent: 10,
      shadowmoonLethalEvasionChancePercent: 20,
    });
  });

  it("activates low-health defense, resistance, dodge, and physical-damage effects at the correct thresholds", () => {
    const night = getEquipmentSpecialAbility("夜魔主宰護腿", "傳說");
    expect(getActiveEquipmentSpecialEffects(night, 49, 100)).toMatchObject({
      defenseBonusPercent: 8,
      dodgeRateBonusPercent: 12,
    });
    expect(getActiveEquipmentSpecialEffects(night, 50, 100)).toMatchObject({
      defenseBonusPercent: 0,
      dodgeRateBonusPercent: 0,
    });

    const mountain = getEquipmentSpecialAbility("永恆山脈護腿", "傳說");
    expect(getActiveEquipmentSpecialEffects(mountain, 49, 100)).toMatchObject({
      defenseBonusPercent: 20,
      physicalResistancePercent: 5,
      magicResistancePercent: 5,
    });
    expect(getActiveEquipmentSpecialEffects(mountain, 50, 100)).toMatchObject({
      defenseBonusPercent: 0,
      physicalResistancePercent: 0,
      magicResistancePercent: 0,
    });
    expect(getActiveEquipmentSpecialEffects(mountain, 51, 100)).toMatchObject({
      defenseBonusPercent: 10,
      physicalResistancePercent: 10,
      magicResistancePercent: 10,
    });

    const asura = getEquipmentSpecialAbility("阿修羅戰神護腿", "傳說");
    expect(
      getActiveEquipmentSpecialEffects(asura, 100, 100, 1, 0, 3)
    ).toMatchObject({
      physicalDamageBonusPercent: 30,
    });
    expect(
      getActiveEquipmentSpecialEffects(asura, 100, 100, 1, 0, 4)
    ).toMatchObject({
      physicalDamageBonusPercent: 30,
    });

    const shadowmoon = getEquipmentSpecialAbility("影月護腿", "傳說");
    expect(
      getActiveEquipmentSpecialEffects(shadowmoon, 100, 100)
    ).toMatchObject({
      dodgeRateBonusPercent: 10,
    });
  });

  it("ages and caps Asura stacks, resolves Astral skill procs, and evades only lethal hits", () => {
    expect(advanceAsuraCritStackTurns([], true)).toEqual([3]);
    expect(advanceAsuraCritStackTurns([3, 2], true)).toEqual([2, 1, 3]);
    expect(advanceAsuraCritStackTurns([3, 2, 1], true)).toEqual([2, 1, 3]);
    expect(advanceAsuraCritStackTurns([1], false)).toEqual([]);

    const astral = getEquipmentSpecialAbility("星辰智者長褲", "傳說");
    expect(resolveAstralLeggingsSkillEffect(astral, 1000, true, 0.299)).toEqual(
      {
        triggered: true,
        healing: 80,
        nextSkillCritRateBonusPercent: 10,
      }
    );
    expect(
      resolveAstralLeggingsSkillEffect(astral, 1000, true, 0.3)
    ).toMatchObject({
      triggered: false,
      healing: 0,
    });
    expect(
      resolveAstralLeggingsSkillEffect(astral, 1000, false, 0)
    ).toMatchObject({
      triggered: false,
      healing: 0,
    });

    const shadowmoon = getEquipmentSpecialAbility("影月護腿", "傳說");
    expect(resolveShadowmoonLethalEvasion(shadowmoon, 30, 30, 0.199)).toEqual({
      triggered: true,
      damageTaken: 0,
    });
    expect(resolveShadowmoonLethalEvasion(shadowmoon, 30, 29, 0)).toEqual({
      triggered: false,
      damageTaken: 29,
    });
    expect(resolveShadowmoonLethalEvasion(shadowmoon, 30, 30, 0.2)).toEqual({
      triggered: false,
      damageTaken: 30,
    });
  });
});

describe("legendary two-piece set bonuses", () => {
  it("keeps the mountain set below the 80% damage-reduction cap, even below half health", () => {
    const helmet = getEquipmentSpecialAbility("永恆山脈巨盔", "傳說");
    const leggings = getEquipmentSpecialAbility("永恆山脈護腿", "傳說");
    const lowHealthHelmet = getActiveEquipmentSpecialEffects(helmet, 49, 100);
    const lowHealthLeggings = getActiveEquipmentSpecialEffects(
      leggings,
      49,
      100
    );

    expect(
      capCombinedDamageModifierPercent([
        MOUNTAIN_SET_BONUS.damageReductionPercent,
        MOUNTAIN_SET_BONUS.resistancePercent,
      ])
    ).toBe(45);
    expect(
      capCombinedDamageModifierPercent([
        MOUNTAIN_SET_BONUS.damageReductionPercent,
        MOUNTAIN_SET_BONUS.resistancePercent,
        lowHealthHelmet.physicalResistancePercent,
        lowHealthLeggings.physicalResistancePercent,
      ])
    ).toBe(60);
    expect(MOUNTAIN_SET_BONUS.healingPercentMaxHealth).toBe(1);
  });

  it("activates only the five matching legendary helmet/chest and legging pairs", () => {
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "low-health-damage",
        undefined,
        "asura-leggings"
      )
    ).toMatchObject({
      asura: true,
      night: false,
      astral: false,
      mountain: false,
      gale: false,
    });
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "low-health-lifesteal",
        undefined,
        "night-leggings"
      ).night
    ).toBe(true);
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "skill-cooldown",
        undefined,
        "astral-leggings"
      ).astral
    ).toBe(true);
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "low-health-resistance",
        undefined,
        "mountain-leggings"
      ).mountain
    ).toBe(true);
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        undefined,
        "gale-dancer",
        "gale-leggings"
      ).gale
    ).toBe(true);
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "skill-cooldown",
        undefined,
        "mountain-leggings"
      )
    ).toEqual({
      asura: false,
      night: false,
      astral: false,
      mountain: false,
      gale: false,
    });
    expect(
      getActiveLegendaryEquipmentSetBonuses(
        "low-health-damage",
        undefined,
        undefined
      ).asura
    ).toBe(false);
  });
});

describe("legendary talisman abilities", () => {
  it("maps all six talismans and their stated effects", () => {
    const cases = [
      [
        "太陽神之眼",
        "solar-eye",
        {
          solarEyeProcChancePercent: 25,
          solarEyeHybridDamagePercent: 35,
          solarEyeAccuracyReductionPercent: 15,
          solarEyeAccuracyReductionDurationTurns: 2,
        },
      ],
      [
        "美杜莎之瞳",
        "medusa-eye",
        {
          medusaEyeProcChancePercent: 20,
          medusaEyeDamageBonusVsPetrifiedPercent: 20,
        },
      ],
      [
        "利維坦之心",
        "leviathan-heart",
        {
          leviathanHealIntervalTurns: 3,
          leviathanHealMaxHealthPercent: 4,
          leviathanLowHealthThresholdPercent: 30,
          leviathanLowHealthHealMultiplier: 2,
          leviathanLowHealthResistancePercent: 10,
        },
      ],
      [
        "獵王之牙",
        "hunter-king-fang",
        {
          hunterFangHighHealthThresholdPercent: 70,
          hunterFangCritRateBonusPercent: 10,
          hunterFangDefensePiercePercent: 15,
          hunterFangCooldownReductionOnKill: 1,
        },
      ],
      [
        "時空交界水晶",
        "spacetime-crystal",
        { spacetimeReversalChancePercent: 30 },
      ],
      [
        "永恆星核",
        "eternal-star-core",
        {
          starCoreShieldPercentIntelligence: 10,
          starCoreShieldDurationTurns: 1,
          starCoreMagicDamageBonusPercent: 15,
        },
      ],
      [
        "星界賢者·傳說徽記",
        "deep-sea-star-core",
        {
          deepSeaStarCoreHealthThresholdPercent: 40,
          deepSeaStarCoreShieldMaxHealthPercent: 10,
        },
      ],
    ] as const;

    for (const [name, id, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(id);
      expect(getEquipmentSpecialAbility(name, "傳說")?.effects).toMatchObject(
        effects
      );
      const mythicName = name.replace("傳說徽記", "神話徽記");
      expect(
        getEquipmentSpecialAbility(mythicName, "神話", id)?.id
      ).toBe(mythicName === "星界賢者·神話徽記" ? id : undefined);
    }
  });

  it("resolves Solar Eye and Medusa procs only after a qualifying event", () => {
    const solar = getEquipmentSpecialAbility("太陽神之眼", "傳說");
    const medusa = getEquipmentSpecialAbility("美杜莎之瞳", "傳說");
    expect(rollSolarEyeProc(solar, true, 0.249)).toBe(true);
    expect(rollSolarEyeProc(solar, true, 0.25)).toBe(false);
    expect(rollSolarEyeProc(solar, false, 0)).toBe(false);
    expect(rollMedusaEyeProc(medusa, true, 0.199)).toBe(true);
    expect(rollMedusaEyeProc(medusa, true, 0.2)).toBe(false);
    expect(rollMedusaEyeProc(medusa, false, 0)).toBe(false);
  });

  it("recovers Leviathan health every three turns, doubling below 30%", () => {
    const leviathan = getEquipmentSpecialAbility("利維坦之心", "傳說");
    expect(getLeviathanHealing(leviathan, 1000, 500, 3)).toBe(40);
    expect(getLeviathanHealing(leviathan, 1000, 299, 3)).toBe(80);
    expect(getLeviathanHealing(leviathan, 1000, 300, 3)).toBe(40);
    expect(getLeviathanHealing(leviathan, 1000, 100, 2)).toBe(0);
  });

  it("gives Spacetime Crystal one 30% fatal reversal and lets Star Core absorb damage", () => {
    const spacetime = getEquipmentSpecialAbility("時空交界水晶", "傳說");
    expect(rollSpacetimeReversal(spacetime, 50, 50, false, 0.999)).toBe(true);
    expect(rollSpacetimeReversal(spacetime, 50, 50, true, 0.299)).toBe(true);
    expect(rollSpacetimeReversal(spacetime, 50, 50, true, 0.3)).toBe(false);
    expect(getSpacetimeReversalHeal(spacetime, 1000, false)).toBe(0);
    expect(getSpacetimeReversalHeal(spacetime, 1000, true)).toBe(50);
    expect(rollSpacetimeReversal(spacetime, 50, 49, false, 0)).toBe(false);

    const starCore = getEquipmentSpecialAbility("永恆星核", "傳說");
    expect(getStarCoreShieldGain(starCore, 200, true)).toBe(20);
    expect(getStarCoreShieldGain(starCore, 200, false)).toBe(0);
    expect(expireStarCoreShieldAtTurnEnd(20, 1)).toBe(0);
    expect(expireStarCoreShieldAtTurnEnd(20, 2)).toBe(20);
    expect(resolveStarCoreShieldDamage(100, 65)).toEqual({
      shieldRemaining: 35,
      damageRemaining: 0,
      absorbedDamage: 65,
    });
    expect(resolveStarCoreShieldDamage(20, 65)).toEqual({
      shieldRemaining: 0,
      damageRemaining: 45,
      absorbedDamage: 20,
    });
  });
});

describe("legendary chest armor abilities", () => {
  it("assigns legendary chest passives and only explicitly supported mythic copies", () => {
    const armorPairs = [
      [
        "帝王光輝聖甲",
        "曙光聖衛·傳說胸甲",
        "imperial-pressure",
        "dawn-guardian-armor",
      ],
      [
        "深淵獵手皮革",
        "影月獵行·傳說胸甲",
        "abyssal-counter",
        "moon-stalker-chest",
      ],
      [
        "真理之門法袍",
        "星界賢者·傳說胸甲",
        "truth-awakening",
        "astral-sage-chest",
      ],
      [
        "神聖守護者之壁",
        "鐵壁巨神·傳說胸甲",
        "sacred-wall",
        "titan-bastion-chest",
      ],
      [
        "疾風劍聖法衣",
        "風暴劍魂·傳說胸甲",
        "gale-dancer",
        "storm-sword-soul-chest",
      ],
      [
        "神諭聖甲",
        "蒼龍天命·傳說胸甲",
        "oracle-blessing",
        "azure-dragon-chest",
      ],
    ] as const;

    for (const [name, setName, abilityId, expectedSetAbilityId] of armorPairs) {
      const setAbilityId = expectedSetAbilityId ?? abilityId;
      const mythicSetName = setName.replace("傳說", "神話");
      const mythicAbilityId =
        mythicSetName === "曙光聖衛·神話胸甲" ||
        mythicSetName === "影月獵行·神話胸甲" ||
        mythicSetName === "星界賢者·神話胸甲" ||
        mythicSetName === "鐵壁巨神·神話胸甲" ||
        mythicSetName === "風暴劍魂·神話胸甲" ||
        mythicSetName === "蒼龍天命·神話胸甲"
          ? setAbilityId
          : undefined;
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbilityIdByName(setName)).toBe(setAbilityId);
      expect(getEquipmentSpecialAbilityIdByName(mythicSetName)).toBe(mythicAbilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === name)
          ?.specialAbilityId
      ).toBe(abilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === setName)
          ?.specialAbilityId
      ).toBe(setAbilityId);
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === mythicSetName)
          ?.specialAbilityId
      ).toBe(mythicAbilityId);
      expect(getEquipmentSpecialAbility(mythicSetName, "神話", abilityId)?.id).toBe(
        mythicAbilityId
      );
    }

    expect(
      getEquipmentSpecialAbility("帝王光輝聖甲", "傳說")?.effects
    ).toMatchObject({
      attackBonusAbove70HealthPercent: 10,
      defenseBonusAbove70HealthPercent: 10,
      enemyDamageReductionAbove70HealthPercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("深淵獵手皮革", "傳說")?.effects
    ).toMatchObject({
      guaranteedCritOnNextAttackAfterDodge: true,
      nextAttackDamageBonusAfterDodgePercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("真理之門法袍", "傳說")?.effects
    ).toMatchObject({ doubleCastSkillChancePercent: 10 });
    expect(
      getEquipmentSpecialAbility("星界賢者·傳說胸甲", "傳說")?.effects
    ).toMatchObject({
      astralSageChestShieldConversionPercent: 5,
      astralSageChestDamageReductionPercent: 15,
      enemyDamageReductionAbove70HealthPercent: 15,
    });
    expect(getEquipmentSpecialAbility("星界賢者·傳說盔", "傳說")?.effects).toMatchObject({
      astralSageSkillProcChancePercent: 30,
      astralSageCooldownReductionTurns: 1,
      astralSageNextAttackDamageBonusPercent: 10,
    });
    expect(getEquipmentSpecialAbility("星界賢者·傳說護腿", "傳說")?.effects).toMatchObject({
      astralSageLeggingsProcChancePercent: 40,
      astralSageLeggingsMaxStacks: 3,
      astralSageLeggingsAttackBonusPercent: 10,
      astralSageLeggingsDotDamagePercentIntelligence: 30,
      astralSageLeggingsDotDurationTurns: 3,
    });
    expect(getEquipmentSpecialAbility("星界賢者·傳說徽記", "傳說")?.effects).toMatchObject({
      deepSeaStarCoreHealthThresholdPercent: 40,
      deepSeaStarCoreShieldMaxHealthPercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("神聖守護者之壁", "傳說")?.effects
    ).toMatchObject({
      sacredShieldBelowHealthPercent: 30,
      sacredShieldAbsorbPercentMaxHealth: 15,
      sacredShieldDurationTurns: 2,
    });
    expect(
      getEquipmentSpecialAbility("疾風劍聖法衣", "傳說")?.effects
    ).toMatchObject({
      galeMaxStacks: 5,
      galeAttackPercentPerStack: 3,
      galeDodgePercentPerStack: 2,
      galePhysicalDamageBonusAtMaxStacks: 10,
    });
    expect(
      getEquipmentSpecialAbility("神諭聖甲", "傳說")?.effects
    ).toMatchObject({
      oracleFirstTurnsDamageReductionPercent: 20,
      oracleFirstTurnsDuration: 3,
      oracleStunEnemiesOnHitAtTurnEnd: true,
    });
  });

  it("activates the threshold and duration-based effects at their boundaries", () => {
    const emperor = getEquipmentSpecialAbility("帝王光輝聖甲", "傳說");
    expect(getActiveEquipmentSpecialEffects(emperor, 71, 100)).toMatchObject({
      attackDamageBonusPercent: 10,
      defenseBonusPercent: 10,
      enemyDamageReductionPercent: 10,
    });
    expect(getActiveEquipmentSpecialEffects(emperor, 70, 100)).toMatchObject({
      attackDamageBonusPercent: 0,
      defenseBonusPercent: 0,
      enemyDamageReductionPercent: 0,
    });

    const gale = getEquipmentSpecialAbility("疾風劍聖法衣", "傳說");
    expect(getActiveEquipmentSpecialEffects(gale, 50, 100, 1, 4)).toMatchObject(
      {
        attackDamageBonusPercent: 12,
        dodgeRateBonusPercent: 8,
        physicalDamageBonusPercent: 0,
      }
    );
    expect(getActiveEquipmentSpecialEffects(gale, 50, 100, 1, 5)).toMatchObject(
      {
        attackDamageBonusPercent: 15,
        dodgeRateBonusPercent: 10,
        physicalDamageBonusPercent: 10,
      }
    );

    const oracle = getEquipmentSpecialAbility("神諭聖甲", "傳說");
    expect(getActiveEquipmentSpecialEffects(oracle, 50, 100, 3)).toMatchObject({
      physicalResistancePercent: 20,
      magicResistancePercent: 20,
    });
    expect(getActiveEquipmentSpecialEffects(oracle, 50, 100, 4)).toMatchObject({
      physicalResistancePercent: 0,
      magicResistancePercent: 0,
    });
  });

  it("rolls truth double-cast chance and retains abyssal counter until a hit connects", () => {
    const truth = getEquipmentSpecialAbility("真理之門法袍", "傳說");
    expect(rollTruthDoubleCast(truth, 0.099)).toBe(true);
    expect(rollTruthDoubleCast(truth, 0.1)).toBe(false);

    const abyssal = getEquipmentSpecialAbility("深淵獵手皮革", "傳說");
    const counter = resolveDodgeCounterState(
      abyssal,
      { guaranteedCrit: false, damageBonusPercent: 0 },
      true,
      false
    );
    expect(counter).toEqual({ guaranteedCrit: true, damageBonusPercent: 10 });
    expect(resolveDodgeCounterState(abyssal, counter, false, false)).toEqual(
      counter
    );
    expect(resolveDodgeCounterState(abyssal, counter, false, true)).toEqual({
      guaranteedCrit: false,
      damageBonusPercent: 0,
    });
  });

  it("reduces all skill cooldowns by one turn and rate-limits Phase Shift to once per three turns", () => {
    expect(reduceSkillCooldownsByTurns({ fire: 3, ice: 1, wind: 0 }, 1)).toEqual({
      fire: 2,
      ice: 0,
      wind: 0,
    });
    expect(canTriggerVoidPhaseCooldownReduction(1, undefined, 3)).toBe(true);
    expect(canTriggerVoidPhaseCooldownReduction(3, 1, 3)).toBe(false);
    expect(canTriggerVoidPhaseCooldownReduction(4, 1, 3)).toBe(true);
  });

  it("adds one gale stack only after a successful dodge and caps at five", () => {
    expect(resolveGaleStackCount(0, false)).toBe(0);
    expect(resolveGaleStackCount(0, true)).toBe(1);
    expect(resolveGaleStackCount(1, true)).toBe(2);
    expect(resolveGaleStackCount(4, true)).toBe(5);
    expect(resolveGaleStackCount(5, true)).toBe(5);
  });

  it("activates the one-time divine shield below 30% and absorbs up to 25% max HP", () => {
    const sacredWall = getEquipmentSpecialAbility("神聖守護者之壁", "傳說");
    const emptyState = {
      charge: 0,
      remainingAbsorb: 0,
      turnsRemaining: 0,
      used: false,
    };
    const activated = resolveDivineShieldDamage(
      sacredWall,
      emptyState,
      20,
      100,
      10
    );
    expect(activated).toMatchObject({
      health: 20,
      damageTaken: 0,
      absorbedDamage: 10,
      triggered: true,
      state: {
        charge: 0,
        remainingAbsorb: 5,
        turnsRemaining: 2,
        used: true,
      },
    });

    const firstRound = resolveDivineShieldDamage(
      sacredWall,
      activated.state,
      20,
      100,
      2,
      true
    );
    expect(firstRound).toMatchObject({
      health: 20,
      absorbedDamage: 2,
      state: { remainingAbsorb: 3, turnsRemaining: 1, used: true },
    });

    const secondRound = resolveDivineShieldDamage(
      sacredWall,
      firstRound.state,
      20,
      100,
      10,
      true
    );
    expect(secondRound).toMatchObject({
      health: 13,
      damageTaken: 7,
      absorbedDamage: 3,
      triggered: false,
      state: { remainingAbsorb: 0, turnsRemaining: 0, used: true },
    });
  });

  it("maps the new relics to their dedicated effects", () => {
    expect(getEquipmentSpecialAbility("時光之輪·永恆交響", "神話")?.effects)
      .toMatchObject({ chronoCastsRequired: 2, chronoResistancePiercePercent: 20, chronoCooldownReductionTurns: 1 });
    expect(getEquipmentSpecialAbility("終界斬艦", "神話")?.effects)
      .toMatchObject({ endrealmTargetMaxHealthDamagePercent: 3, endrealmTriggerIntervalTurns: 2 });
    expect(getEquipmentSpecialAbility("星界賢者·神話法杖武器", "神話")?.description)
      .toContain("傷害 +30%");
  });
});

describe("legendary weapon abilities", () => {
  const weaponNames = [
    "焚星神弓",
    "傳說·曙光劍",
    "傳說·鐵衛劍",
    "傳說·月影劍",
    "傳說·王道劍",
    "傳說·星界劍",
    "傳說·獵影短刀",
    "傳說·迅牙短刀",
    "傳說·毒棘短刀",
    "傳說·幻步短刀",
    "傳說·虛空短刀",
    "傳說·林風弓",
    "傳說·沙羽弓",
    "傳說·月弦弓",
    "傳說·天穹弓",
    "傳說·日輪弓",
    "傳說·木靈法杖",
    "傳說·藍晶法杖",
    "傳說·星語法杖",
    "傳說·炎脈法杖",
    "傳說·創世法杖",
    "曙光聖衛·傳說劍武器",
    "曙光聖衛·傳說短刀武器",
    "曙光聖衛·傳說弓武器",
    "曙光聖衛·傳說法杖武器",
    "影月獵行·傳說劍武器",
    "影月獵行·傳說短刀武器",
    "影月獵行·傳說弓武器",
    "影月獵行·傳說法杖武器",
    "星界賢者·傳說劍武器",
    "星界賢者·傳說短刀武器",
    "星界賢者·傳說弓武器",
    "星界賢者·傳說法杖武器",
  ];

  it("assigns every requested passive to its matching legendary weapon only", () => {
    for (const name of weaponNames) {
      const abilityId = getEquipmentSpecialAbilityIdByName(name);
      expect(abilityId, name).toBeDefined();
      expect(
        RPG_EQUIPMENT_TEMPLATES.find(item => item.name === name)
          ?.specialAbilityId,
        name
      ).toBe(abilityId);
      expect(
        getEquipmentSpecialAbility(name, "傳說", abilityId),
        name
      ).toBeDefined();

      const mythicName = name.startsWith("傳說·")
        ? name.replace("傳說·", "神話·")
        : name;
      if (mythicName.startsWith("神話·") && getEquipmentSpecialAbilityIdByName(mythicName)) {
        expect(getEquipmentSpecialAbility(mythicName, "神話", abilityId), mythicName).toBeDefined();
      } else {
        expect(getEquipmentSpecialAbility(mythicName, "神話", abilityId), mythicName).toBeUndefined();
      }
      if (name.startsWith("傳說·")) {
        if (!mythicName.startsWith("神話·") || !getEquipmentSpecialAbilityIdByName(mythicName)) {
          expect(getEquipmentSpecialAbilityIdByName(mythicName)).toBeUndefined();
        }
      }
    }
  });

  it("keeps requested proc values, durations, counters and damage rules", () => {
    expect(
      getEquipmentSpecialAbility("焚星神弓", "傳說")?.effects
    ).toMatchObject({
      starfireBurnPercentOfCriticalDamage: 10,
      starfireDurationTurns: 3,
      starfireArmorReductionPercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("傳說·曙光劍", "傳說")?.effects
    ).toMatchObject({
      dawnProcChancePercent: 20,
      dawnBonusDamagePercentAttack: 25,
    });
    expect(
      getEquipmentSpecialAbility("傳說·迅牙短刀", "傳說")?.effects
    ).toMatchObject({
      swiftfangAttackBonusPercent: 20,
      swiftfangDodgeRateBonusPercent: 5,
      swiftfangDurationTurns: 2,
    });
    expect(
      getEquipmentSpecialAbility("星界賢者·傳說劍武器", "傳說")?.effects
    ).toMatchObject({
      astralSageSwordStrengthToMagicPercent: 30,
      astralSageSwordBurstChancePercent: 25,
      astralSageSwordBurstDamagePercentStrength: 50,
    });
    expect(
      getEquipmentSpecialAbility("星界賢者·傳說短刀武器", "傳說")?.effects
    ).toMatchObject({
      astralSageDaggerPoisonMaxHealthPercent: 5,
      astralSageDaggerDefenseReductionPercent: 10,
      astralSageDaggerPoisonDurationTurns: 3,
    });
    expect(
      getEquipmentSpecialAbility("星界賢者·傳說弓武器", "傳說")?.effects
    ).toMatchObject({
      astralSageBowBonusDamagePercentIntelligence: 60,
      astralSageBowMagicResistancePiercePercent: 10,
    });
    expect(
      getEquipmentSpecialAbility("星界賢者·傳說法杖武器", "傳說")?.effects
    ).toMatchObject({ astralSageStaffCastsPerEcho: 2 });
    expect(
      getEquipmentSpecialAbility("傳說·創世法杖", "傳說")?.effects
    ).toMatchObject({
      genesisStaffProcChancePercent: 25,
      genesisStaffBonusMagicDamage: 30,
      genesisStaffMaxAdditionalTargets: 3,
      genesisStaffParalysisChancePercent: 15,
      genesisStaffParalysisDurationTurns: 1,
    });
    expect(
      getEquipmentSpecialAbility("傳說·炎脈法杖", "傳說")?.effects
    ).toMatchObject({
      fireVeinMarksToBurst: 5,
      fireVeinAoeMagicAttackPercent: 75,
    });
    expect(
      getEquipmentSpecialAbility("曙光聖衛·傳說劍", "傳說")?.effects
    ).toMatchObject({
      dawnWardenSwordProcChancePercent: 20,
      dawnWardenSwordAoeDamagePercentAttack: 50,
      dawnWardenSwordStunDurationTurns: 1,
    });
    expect(
      getEquipmentSpecialAbility("影月獵行·傳說法杖", "傳說")?.effects
    ).toMatchObject({
      moonStalkerStaffFrostChancePercent: 30,
      moonStalkerStaffFrostDurationTurns: 2,
      moonStalkerStaffEnemyDamageReductionPercent: 20,
      moonStalkerStaffEnemyDefenseBonusPercent: 20,
      moonStalkerStaffBonusDamagePercent: 10,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說盔", "傳說")?.effects).toMatchObject({
      moonStalkerEnemyAttackStealPercent: 5,
      moonStalkerAttackBonusPercent: 10,
      moonStalkerCriticalDamageBonusPercent: 20,
      moonStalkerEffectDurationTurns: 3,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說胸甲", "傳說")?.effects).toMatchObject({
      moonStalkerDodgeHealMaxHealthPercent: 3,
      moonStalkerAfterimageDamageReductionPercent: 20,
      moonStalkerEffectDurationTurns: 1,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說護腿", "傳說")?.effects).toMatchObject({
      moonStalkerLeggingsHealthThresholdPercent: 40,
      moonStalkerStealthDamageBonusPercent: 30,
      moonStalkerStealthDodgeBonusPercent: 20,
      moonStalkerStealthDamageTakenBonusPercent: 30,
      moonStalkerStealthDurationTurns: 3,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說徽記", "傳說")?.effects).toMatchObject({
      moonStalkerMarkChancePercent: 20,
      moonStalkerMarkDefensePiercePercent: 20,
      moonStalkerMarkCritRateBonusPercent: 10,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說劍武器", "傳說")?.effects).toMatchObject({
      moonStalkerSwordCounterChancePercent: 50,
      moonStalkerSwordCounterDamagePercentStrength: 60,
      moonStalkerSwordCounterDamageBonusPerSuccessPercent: 5,
      moonStalkerSwordHealingReductionPercent: 50,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說短刀武器", "傳說")?.effects).toMatchObject({
      moonStalkerDaggerDoubleStrikeChancePercent: 35,
      moonStalkerDaggerBonusDamagePercent: 25,
      moonStalkerDaggerDefensePiercePercent: 10,
    });
    expect(getEquipmentSpecialAbility("影月獵行·傳說弓武器", "傳說")?.effects).toMatchObject({
      moonStalkerBowBlindAccuracyReductionPercent: 20,
      moonStalkerBowBlindDurationTurns: 1,
      moonStalkerBowGuaranteedHits: 3,
      moonStalkerBowCritRateBonusPercent: 5,
    });
  });

  it("keeps revised legendary weapon and Dawn Warden values", () => {
    expect(getEquipmentSpecialAbility("傳說·鐵衛劍", "傳說")?.effects).toMatchObject({
      ironGuardProcChancePercent: 50,
      ironGuardDamageReductionPercentPerStack: 10,
      ironGuardMaxStacks: 2,
      ironGuardDurationTurns: 3,
    });
    expect(getEquipmentSpecialAbility("傳說·獵影短刀", "傳說")?.effects).toMatchObject({
      hunterCritProcChancePercent: 50,
      hunterCritMaxStacks: 2,
      hunterCritRateBonusPerCriticalPercent: 15,
      hunterCritDamageBonusPerCriticalPercent: 15,
    });
    expect(getEquipmentSpecialAbility("傳說·幻步短刀", "傳說")?.effects).toMatchObject({
      phantomStepNextAttackCritRateBonusPercent: 30,
      phantomStepDefensePiercePercent: 20,
    });
    expect(getEquipmentSpecialAbility("傳說·天穹弓", "傳說")?.effects).toMatchObject({
      firmamentProcChancePercent: 50,
      firmamentBonusDamagePercentStrength: 25,
    });
    expect(getEquipmentSpecialAbility("傳說·木靈法杖", "傳說")?.effects).toMatchObject({
      natureStaffHealChancePercent: 25,
      natureStaffHealPercentIntelligence: 15,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說盔", "傳說")?.effects).toMatchObject({
      dawnGuardianDefensePiercePercent: 15,
      dawnGuardianResistancePiercePercent: 15,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說胸甲", "傳說")?.effects).toMatchObject({
      dawnArmorDamageReductionPercentPerStack: 3,
      dawnArmorMaxStacks: 5,
      dawnArmorHealingReceivedPercentPerStack: 2,
      dawnArmorFullStackHealMaxHealthPercent: 3,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說護腿", "傳說")?.effects).toMatchObject({
      dawnStepDodgeRateBonusPercent: 10,
      dawnStepDisarmChancePercent: 15,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說徽記", "傳說")?.effects).toMatchObject({
      dawnMarkDamageBonusPercent: 12,
      dawnMarkLifestealPercent: 8,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說短刀", "傳說")?.effects).toMatchObject({
      dawnWardenDaggerProcChancePercent: 25,
      dawnWardenDaggerEchoDamagePercentAttack: 30,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說弓", "傳說")?.effects).toMatchObject({
      dawnWardenBowDamageBonusPerTargetPercent: 10,
      dawnWardenBowMaxDamageBonusPercent: 30,
    });
    expect(getEquipmentSpecialAbility("曙光聖衛·傳說法杖", "傳說")?.effects).toMatchObject({
      dawnWardenStaffDotMaxHealthPercent: 3,
      dawnWardenStaffDotDurationTurns: 3,
      dawnWardenStaffDamageReductionPercent: 20,
    });
  });

  it("resolves proc boundaries, capped stacks and timed buff refresh", () => {
    expect(rollPercentChance(25, 0.249)).toBe(true);
    expect(rollPercentChance(25, 0.25)).toBe(false);
    expect(rollHunterCritStack(50, true, 0.499)).toBe(true);
    expect(rollHunterCritStack(50, true, 0.5)).toBe(false);
    expect(rollHunterCritStack(50, false, 0)).toBe(false);
    expect(advanceIronGuardStacks([], true)).toEqual([3]);
    expect(advanceIronGuardStacks([3], true)).toEqual([2, 3]);
    expect(advanceIronGuardStacks([2, 3], true)).toEqual([1, 2]);
    expect(advanceIronGuardStacks([1, 2])).toEqual([1]);
    expect(advanceIronGuardStacks([1])).toEqual([]);
    expect(addCappedStack(1, 2)).toBe(2);
    expect(addCappedStack(2, 2)).toBe(2);

    const active = advanceWeaponTimedBuffs(
      [],
      [
        {
          id: "swiftfang-dagger",
          turnsRemaining: 2,
          attackDamageBonusPercent: 20,
          dodgeRateBonusPercent: 5,
        },
      ]
    );
    expect(getWeaponTimedBuffBonuses(active)).toEqual({
      attackDamageBonusPercent: 20,
      critRateBonusPercent: 0,
      dodgeRateBonusPercent: 5,
    });
    expect(advanceWeaponTimedBuffs(active)).toMatchObject([
      { id: "swiftfang-dagger", turnsRemaining: 1 },
    ]);
    let astralStacks = advanceWeaponTimedBuffs([], [{
      id: "astral-sage-leggings", turnsRemaining: 3,
      attackDamageBonusPercent: 10, maxStacks: 3,
    }]);
    astralStacks = advanceWeaponTimedBuffs(astralStacks, [{
      id: "astral-sage-leggings", turnsRemaining: 3,
      attackDamageBonusPercent: 10, maxStacks: 3,
    }]);
    astralStacks = advanceWeaponTimedBuffs(astralStacks, [{
      id: "astral-sage-leggings", turnsRemaining: 3,
      attackDamageBonusPercent: 10, maxStacks: 3,
    }]);
    astralStacks = advanceWeaponTimedBuffs(astralStacks, [{
      id: "astral-sage-leggings", turnsRemaining: 3,
      attackDamageBonusPercent: 10, maxStacks: 3,
    }]);
    expect(astralStacks).toMatchObject([
      { id: "astral-sage-leggings", stacks: 3, turnsRemaining: 3 },
    ]);
    expect(getWeaponTimedBuffBonuses(astralStacks).attackDamageBonusPercent).toBe(30);
    expect(advanceWeaponTimedBuffs(advanceWeaponTimedBuffs(active))).toEqual(
      []
    );
    expect(
      advanceWeaponTimedBuffs(active, [
        {
          id: "swiftfang-dagger",
          turnsRemaining: 2,
          attackDamageBonusPercent: 20,
          dodgeRateBonusPercent: 5,
        },
      ])
    ).toMatchObject([{ id: "swiftfang-dagger", turnsRemaining: 2 }]);
  });
});

describe("astral sage set energy", () => {
  it("gains one stack per skill, caps at five, and triggers a meteor on the next damage skill", () => {
    expect(resolveAstralEnergyAction(0, true, true, true, true)).toEqual({
      energyStacksForAction: 1,
      nextEnergyStacks: 1,
      meteorTriggered: false,
    });
    expect(resolveAstralEnergyAction(4, true, true, true, true)).toEqual({
      energyStacksForAction: 5,
      nextEnergyStacks: 5,
      meteorTriggered: false,
    });
    expect(resolveAstralEnergyAction(5, true, true, true, true)).toEqual({
      energyStacksForAction: 5,
      nextEnergyStacks: 0,
      meteorTriggered: true,
    });
  });

  it("keeps five stacks through a non-damaging skill and disables without the two-piece set", () => {
    expect(resolveAstralEnergyAction(5, true, false, true, true)).toEqual({
      energyStacksForAction: 5,
      nextEnergyStacks: 5,
      meteorTriggered: false,
    });
    expect(resolveAstralEnergyAction(5, true, true, false, false)).toEqual({
      energyStacksForAction: 0,
      nextEnergyStacks: 0,
      meteorTriggered: false,
    });
  });
});

describe("Azure Dragon set ability bonuses", () => {
  it("uses the four-piece bonus instead of stacking it with the two-piece bonus", () => {
    expect(resolveAzureDragonSetAbilityBonusPercent(true, false)).toEqual({
      health: 5,
      strength: 5,
      defense: 5,
      intelligence: 5,
    });
    expect(resolveAzureDragonSetAbilityBonusPercent(true, true)).toEqual({
      health: 8,
      strength: 8,
      defense: 8,
      intelligence: 8,
    });
    expect(
      resolveAzureDragonSetAbilityBonusPercent(false, true, [
        [0.149, 0.01, 0.15],
        [0.15, 0.3, 0.4],
        [0, 0.14, 0.15],
        [0.16, 0.1, 0.3],
      ])
    ).toEqual({
      health: 24,
      strength: 8,
      defense: 24,
      intelligence: 16,
    });
    expect(resolveAzureDragonSetAbilityBonusPercent(false, false)).toEqual({
      health: 0,
      strength: 0,
      defense: 0,
      intelligence: 0,
    });
  });
});

describe("Titan Bastion legendary passives", () => {
  it("uses the requested defense-shield and mixed-stat damage calculations", () => {
    expect(resolveNonStackingShield(80, 12, true)).toBe(12);
    expect(resolveNonStackingShield(80, 12, false)).toBe(80);
    expect(calculateAzureDragonAmuletBaseDamage(100, 60)).toBe(240);
    expect(restoreStormPhoenixHealth(5, 200, 20, true)).toBe(45);
    expect(restoreStormPhoenixHealth(5, 200, 20, false)).toBe(5);
  });

  it("configures the requested armor and amulet values", () => {
    const cases = [
      [
        "鐵壁巨神·傳說盔",
        "titan-bastion-helmet",
        {
          titanHelmetShieldFromDamagePercent: 10,
          titanHelmetShieldDurationTurns: 3,
        },
      ],
      [
        "鐵壁巨神·傳說胸甲",
        "titan-bastion-chest",
        {
          titanChestHitsToTrigger: 4,
          titanChestShieldDefenseMultiplier: 100,
          titanChestShieldDurationTurns: 2,
          titanChestCooldownTurns: 5,
        },
      ],
      [
        "鐵壁巨神·傳說護腿",
        "titan-bastion-leggings",
        {
          titanLeggingsHealMaxHealthPercent: 3,
          titanLeggingsDefenseBonusPercent: 10,
          titanLeggingsImmuneToNegativeStatuses: true,
        },
      ],
      [
        "鐵壁巨神·傳說徽記",
        "titan-bastion-amulet",
        {
          titanAmuletDefenseToAttackPercent: 10,
          titanAmuletDamageBonusHigherHealthPercent: 10,
        },
      ],
    ] as const;

    for (const [name, abilityId, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "傳說")?.effects).toMatchObject(
        effects
      );
      const mythicName = name.replace("傳說", "神話");
      expect(getEquipmentSpecialAbility(mythicName, "神話", abilityId)?.id).toBe(
        abilityId
      );
    }
  });

  it("configures each Titan Bastion weapon passive using the supplied values", () => {
    const cases = [
      [
        "鐵壁巨神·傳說劍武器",
        "titan-bastion-sword",
        {
          titanSwordProcChancePercent: 50,
          titanSwordTrueDamageDefensePercent: 60,
          titanSwordStunChanceOnCriticalPercent: 20,
          titanSwordStunDurationTurns: 1,
        },
      ],
      [
        "鐵壁巨神·傳說短刀武器",
        "titan-bastion-dagger",
        {
          titanDaggerCounterChancePercent: 25,
          titanDaggerCounterDamageDefensePercent: 100,
          titanDaggerDefenseReductionPercent: 15,
          titanDaggerEffectDurationTurns: 2,
        },
      ],
      [
        "鐵壁巨神·傳說弓武器",
        "titan-bastion-bow",
        {
          titanBowProcChancePercent: 30,
          titanBowDamageBonusDefensePercent: 80,
          titanBowEnemyDamageReductionPercent: 12,
          titanBowEffectDurationTurns: 2,
        },
      ],
      [
        "鐵壁巨神·傳說法杖武器",
        "titan-bastion-staff",
        {
          titanStaffShieldDefensePercent: 15,
          titanStaffAoeDamagePercentDefenseAndIntelligence: 25,
          titanStaffEffectDurationTurns: 2,
        },
      ],
    ] as const;

    for (const [name, abilityId, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "傳說")?.effects).toMatchObject(
        effects
      );
      expect(
        getEquipmentSpecialAbility(name.replace("武器", ""), "傳說")?.id
      ).toBe(abilityId);
    }
  });

  it("configures requested Storm Soul and Azure Dragon legendary passive values", () => {
    expect(getEquipmentSpecialAbility("風暴劍魂·傳說劍武器", "傳說")?.effects).toMatchObject({
      stormSwordProcChancePercent: 30,
      stormSwordAoeDamagePercentStrength: 60,
    });
    expect(getEquipmentSpecialAbility("風暴劍魂·傳說短刀武器", "傳說")?.effects).toMatchObject({
      stormDaggerProcChancePercent: 30,
      stormDaggerTrueDamagePercentAttack: 50,
      stormDaggerCriticalDamageTakenBonusPercent: 20,
      stormDaggerDurationTurns: 2,
    });
    expect(getEquipmentSpecialAbility("風暴劍魂·傳說法杖武器", "傳說")?.effects).toMatchObject({
      stormStaffProcChancePercent: 30,
      stormStaffChainDamagePercentSkill: 50,
      stormStaffMaxAdditionalBounces: 2,
      stormStaffSingleTargetExplosionPercentIntelligence: 60,
    });
    expect(getEquipmentSpecialAbility("風暴劍魂·傳說盔", "傳說")?.effects).toMatchObject({
      stormHelmetHealPercent: 20,
      stormHelmetGuaranteedCritAttacks: 3,
    });
    expect(getEquipmentSpecialAbility("風暴劍魂·傳說徽記", "傳說")?.effects).toMatchObject({
      stormAmuletProcChancePercent: 25,
      stormAmuletAttackBonusPercent: 8,
      stormAmuletMaxStacks: 3,
      stormAmuletDurationTurns: 3,
    });
    expect(getEquipmentSpecialAbility("蒼龍天命·傳說護腿", "傳說")?.effects).toMatchObject({
      azureDragonLeggingsCritRateBonusOnDodgePercent: 10,
      azureDragonLeggingsBonusDamagePercentStrengthAndIntelligence: 30,
    });
    expect(getEquipmentSpecialAbility("蒼龍天命·傳說徽記", "傳說")?.effects).toMatchObject({
      azureDragonAmuletDamageStatMultiplier: 1.5,
      azureDragonAmuletHealChancePercent: 25,
      azureDragonAmuletHealMaxHealthPercent: 3,
    });
  });

  it("configures the requested Storm Soul and Azure Dragon mythic armor passives", () => {
    const cases = [
      ["風暴劍魂·神話盔", "storm-sword-soul-helmet", { stormHelmetHealPercent: 30, stormHelmetGuaranteedCritAttacks: 3 }],
      ["風暴劍魂·神話胸甲", "storm-sword-soul-chest", { stormChestMaxStacks: 5, stormChestDodgePercentPerStack: 3, stormChestSingleTargetDamageReductionAtMaxStacks: 25 }],
      ["風暴劍魂·神話護腿", "storm-sword-soul-leggings", { stormLeggingsBonusDamagePercentStrength: 65, stormLeggingsParalysisChancePercent: 50, stormLeggingsParalysisDurationTurns: 3, stormLeggingsStunChancePercent: 60 }],
      ["風暴劍魂·神話徽記", "storm-sword-soul-amulet", { stormAmuletProcChancePercent: 35, stormAmuletCooldownReductionTurns: 1, stormAmuletAttackBonusPercent: 8, stormAmuletMaxStacks: 5, stormAmuletDurationTurns: 3 }],
      ["蒼龍天命·神話盔", "azure-dragon-helmet", { azureDragonAttackBonusAbove60HealthPercent: 15, azureDragonDefenseBonusAbove60HealthPercent: 15, azureDragonShieldBelowHealthThresholdPercent: 40, azureDragonShieldBelow40HealthPercentMaxHealth: 20, azureDragonShieldDurationTurns: 3 }],
      ["蒼龍天命·神話胸甲", "azure-dragon-chest", { azureDragonChestProcChancePercent: 25, azureDragonEnemyDamageReductionPercent: 25, azureDragonEnemyDefenseReductionPercent: 25, azureDragonChestDurationTurns: 2 }],
      ["蒼龍天命·神話護腿", "azure-dragon-leggings", { azureDragonLeggingsCritRateBonusOnDodgePercent: 15, azureDragonLeggingsBonusDamagePercentStrengthAndIntelligence: 45 }],
      ["蒼龍天命·神話徽記", "azure-dragon-amulet", { azureDragonAmuletDamageStatMultiplier: 1.5, azureDragonAmuletHealChancePercent: 35, azureDragonAmuletHealMaxHealthPercent: 5 }],
    ] as const;

    for (const [name, abilityId, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      const ability = getEquipmentSpecialAbility(name, "神話");
      expect(ability?.id).toBe(abilityId);
      expect(ability?.effects).toMatchObject(effects);
    }
  });

  it("assigns the requested unique passives to all six mythic chest armors", () => {
    const cases = [
      ["創世者·不朽聖軀", "genesis-immortal-chest", { genesisBodyHealPercent: 20, genesisBodyInvulnerabilityTurns: 1 }],
      ["虛空之主·無形影甲", "void-phase-chest", { voidArmorDodgeRateBonusPercent: 10, voidArmorCooldownReductionCooldownTurns: 3 }],
      ["全知者·元素起源法袍", "omniscient-elemental-chest", { omniscientChestSkillDamageBonusPerStackPercent: 8, omniscientChestMaxStacks: 3, omniscientChestNextSkillTrueDamagePercent: 35 }],
      ["滅世巨神·永恆堡壘 (極品)", "eternal-fortress-chest", { eternalFortressDamageReductionPercentPerStack: 2, eternalFortressMaxStacks: 10, eternalFortressMaxStackDamageReductionPercent: 10 }],
      ["末日狂刃·屠戮胸甲 (極品)", "slaying-armor-chest", { slayingArmorSelfDamageMaxHealthPercent: 8, slayingArmorBonusDamageMaxHealthPercent: 5, slayingArmorLifestealPercent: 5 }],
      ["創星神鎧", "star-creation-chest", { starCreationIntervalTurns: 3, starCreationDefenseDamagePercent: 40, starCreationStrengthDamagePercent: 30, starCreationHealingPercent: 5 }],
    ] as const;
    for (const [name, abilityId, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話")?.effects).toMatchObject(effects);
      expect(RPG_EQUIPMENT_TEMPLATES.some(item => item.name === name && item.slot === "胸甲")).toBe(true);
    }
    expect(getActiveEquipmentSpecialEffects(getEquipmentSpecialAbility("虛空之主·無形影甲", "神話"), 100, 100).dodgeRateBonusPercent).toBe(10);
  });
});


describe("mythic leggings abilities", () => {
  it("maps all six user-designed mythic leggings to their effects", () => {
    const mythicItems = [
      ["創世者·踏空神履", "creation-sky-leggings", { creationSkyIntervalTurns: 2, creationSkyDamageBonusPerStackPercent: 12, creationSkyDodgeBonusPerStackPercent: 4, creationSkyMaxStacks: 4 }],
      ["虛空之主·幻影護腿", "void-rift-leggings", { voidRiftDodgeBonusPercent: 5, voidRiftBonusDamagePercent: 18, voidRiftDurationTurns: 2 }],
      ["全知者·星軌長褲", "omniscient-star-chart-leggings", { omniscientStarChartCritBonusPerStackPercent: 5, omniscientStarChartDamageBonusPerStackPercent: 10, omniscientStarChartMaxStacks: 5 }],
      ["滅世巨神·大地之足", "titan-earth-pulse-leggings", { titanEarthPulseChancePercent: 50, titanEarthPulseDamageReductionPercent: 30, titanEarthPulseReflectDefensePercent: 35 }],
      ["末日狂刃·疾風戰腿", "slaying-wind-combo-leggings", { slayingWindComboHitsRequired: 2, slayingWindComboBonusDamagePercent: 22, slayingWindComboCooldownReductionTurns: 1 }],
      ["逐日神腿", "sun-ember-leggings", { sunEmberDamageBonusPercent: 8, sunEmberBurnPercentAttack: 3, sunEmberBurnMaxStacks: 3 }],
    ] as const;

    for (const [name, abilityId, effects] of mythicItems) {
      expect(getEquipmentSpecialAbilityIdByName(name)).toBe(abilityId);
      expect(getEquipmentSpecialAbility(name, "神話", abilityId)?.effects).toMatchObject(effects);
    }
  });
});

describe("mythic weapon ability variants", () => {
  const cases = [
    ["神話·曙光劍", "dawn-sword", { dawnProcChancePercent: 25, dawnBonusDamagePercentAttack: 35 }],
    ["神話·鐵衛劍", "iron-guard-sword", { ironGuardProcChancePercent: 55, ironGuardDamageReductionPercentPerStack: 15, ironGuardMaxStacks: 3, ironGuardDurationTurns: 3 }],
    ["神話·月影劍", "moonshadow-sword", { moonshadowProcChancePercent: 25, moonshadowDodgeRateBonusPercent: 10, moonshadowNextAttackDamageBonusPercent: 20 }],
    ["神話·王道劍", "kings-sword", { kingsSwordCritDamageBonusPercent: 35 }],
    ["神話·星界劍", "starrealm-sword", { starrealmAoeAttackPercent: 100 }],
    ["神話·獵影短刀", "hunter-dagger", { hunterCritRateBonusPerCriticalPercent: 25, hunterCritDamageBonusPerCriticalPercent: 25 }],
    ["神話·迅牙短刀", "swiftfang-dagger", { swiftfangAttackBonusPercent: 30, swiftfangDodgeRateBonusPercent: 8, swiftfangDurationTurns: 3 }],
    ["神話·毒棘短刀", "poison-thorn-dagger", { poisonThornDamagePercentOfHit: 5, poisonThornHealingReceivedReductionPercent: 20 }],
    ["神話·幻步短刀", "phantom-step-dagger", { phantomStepNextAttackCritRateBonusPercent: 50, phantomStepDefensePiercePercent: 20 }],
    ["神話·虛空短刀", "void-dagger", { voidDaggerProcChancePercent: 25, voidDaggerOutgoingDamageReductionPercent: 25, voidDaggerDurationTurns: 2 }],
    ["神話·林風弓", "forestwind-bow", { forestwindDamageBonusPerTurnPercent: 10, forestwindMaxDamageBonusPercent: 50 }],
    ["神話·沙羽弓", "sandfeather-bow", { sandfeatherProcChancePercent: 30, sandfeatherAccuracyReductionPercent: 30, sandfeatherDurationTurns: 3 }],
    ["神話·月弦弓", "moonstring-bow", { moonstringChargeIntervalTurns: 2, moonstringDefensePiercePercent: 40, moonstringNextEnemyAccuracyReductionPercent: 15 }],
    ["神話·天穹弓", "firmament-bow", { firmamentProcChancePercent: 65, firmamentBonusDamagePercentStrength: 50 }],
    ["神話·日輪弓", "sunwheel-bow", { sunwheelProcChancePercent: 50, sunwheelBurnPercentAttack: 5, sunwheelDurationTurns: 2, sunwheelCritRateBonusPercent: 10 }],
    ["神話·木靈法杖", "nature-staff", { natureStaffHealChancePercent: 35, natureStaffHealPercentIntelligence: 20 }],
    ["神話·藍晶法杖", "sapphire-staff", { sapphireStaffFreezeChancePercent: 30, sapphireStaffFreezeDurationTurns: 2, sapphireStaffDamageBonusVsFrozenPercent: 20 }],
    ["神話·星語法杖", "starlight-staff", { starlightStaffCastsPerEcho: 2, starlightStaffEchoDamageBonusPercent: 50 }],
    ["神話·炎脈法杖", "fire-vein-staff", { fireVeinMarksToBurst: 5, fireVeinAoeMagicAttackPercent: 135 }],
    ["神話·創世法杖", "genesis-staff", { genesisStaffProcChancePercent: 40, genesisStaffBonusMagicDamage: 50, genesisStaffMaxAdditionalTargets: 3, genesisStaffParalysisChancePercent: 30, genesisStaffParalysisDurationTurns: 2 }],
  ] as const;

  it("maps all twenty mythic weapons and returns their requested values", () => {
    for (const [name, id, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name), name).toBe(id);
      expect(getEquipmentSpecialAbility(name, "神話")?.effects, name).toMatchObject(effects);
    }
  });

  it("does not change the corresponding legendary weapon values", () => {
    expect(getEquipmentSpecialAbility("傳說·曙光劍", "傳說")?.effects).toMatchObject({
      dawnProcChancePercent: 20,
      dawnBonusDamagePercentAttack: 25,
    });
  });
});

describe("mythic set weapon ability variants", () => {
  const cases = [
    ["曙光聖衛·神話劍", "dawn-warden-sword", { dawnWardenSwordProcChancePercent: 30, dawnWardenSwordAoeDamagePercentAttack: 60 }],
    ["曙光聖衛·神話短刀", "dawn-warden-dagger", { dawnWardenDaggerProcChancePercent: 35, dawnWardenDaggerEchoDamagePercentAttack: 50 }],
    ["曙光聖衛·神話弓", "dawn-warden-bow", { dawnWardenBowDamageBonusPerTargetPercent: 15, dawnWardenBowMaxDamageBonusPercent: 60 }],
    ["曙光聖衛·神話法杖", "dawn-warden-staff", { dawnWardenStaffDamageReductionPercent: 35 }],
    ["影月獵行·神話劍", "moon-stalker-sword", { moonStalkerSwordCounterDamagePercentStrength: 70, moonStalkerSwordCounterDamageBonusPerSuccessPercent: 10, moonStalkerSwordHealingReductionPercent: 55 }],
    ["影月獵行·神話短刀", "moon-stalker-dagger", { moonStalkerDaggerBonusDamagePercent: 40, moonStalkerDaggerDefensePiercePercent: 15 }],
    ["影月獵行·神話弓", "moon-stalker-bow", { moonStalkerBowBlindAccuracyReductionPercent: 30, moonStalkerBowCritRateBonusPercent: 10 }],
    ["影月獵行·神話法杖", "moon-stalker-staff", { moonStalkerStaffEnemyDamageReductionPercent: 25, moonStalkerStaffEnemyDefenseBonusPercent: 10, moonStalkerStaffBonusDamagePercent: 15 }],
    ["星界賢者·神話劍", "astral-sage-sword", { astralSageSwordStrengthToMagicPercent: 30, astralSageSwordBurstChancePercent: 35, astralSageSwordBurstDamagePercentStrength: 60 }],
    ["星界賢者·神話短刀", "astral-sage-dagger", { astralSageDaggerPoisonMaxHealthPercent: 5, astralSageDaggerDefenseReductionPercent: 20 }],
    ["星界賢者·神話弓", "astral-sage-bow", { astralSageBowBonusDamagePercentIntelligence: 65, astralSageBowMagicResistancePiercePercent: 20 }],
    ["星界賢者·神話法杖", "astral-sage-staff", { astralSageStaffCastsPerEcho: 2 }],
    ["鐵壁巨神·神話劍", "titan-bastion-sword", { titanSwordTrueDamageDefensePercent: 70, titanSwordStunChanceOnCriticalPercent: 25 }],
    ["鐵壁巨神·神話短刀", "titan-bastion-dagger", { titanDaggerCounterChancePercent: 35, titanDaggerDefenseReductionPercent: 20 }],
    ["鐵壁巨神·神話弓", "titan-bastion-bow", { titanBowProcChancePercent: 30, titanBowDamageBonusDefensePercent: 80, titanBowEnemyDamageReductionPercent: 12 }],
    ["鐵壁巨神·神話法杖", "titan-bastion-staff", { titanStaffShieldDefensePercent: 25, titanStaffAoeDamagePercentDefenseAndIntelligence: 30 }],
    ["風暴劍魂·神話劍", "storm-sword-soul-sword", { stormSwordProcChancePercent: 30, stormSwordAoeDamagePercentStrength: 75 }],
    ["風暴劍魂·神話短刀", "storm-sword-soul-dagger", { stormDaggerProcChancePercent: 40, stormDaggerTrueDamagePercentAttack: 60 }],
    ["風暴劍魂·神話弓", "storm-sword-soul-bow", { stormBowProcChancePercent: 25, stormBowTrueDamagePercentAttack: 65 }],
    ["風暴劍魂·神話法杖", "storm-sword-soul-staff", { stormStaffProcChancePercent: 35, stormStaffChainDamagePercentSkill: 60, stormStaffMaxAdditionalBounces: 2 }],
    ["蒼龍天命·神話弓", "azure-dragon-bow", { azureDragonBowProcChancePercent: 35, azureDragonBowAoeDamagePercentStrengthAndIntelligence: 60, azureDragonBowCritDamageTakenBonusPercent: 30 }],
  ] as const;

  it("maps every mythic set weapon to its ability and uses the requested values", () => {
    for (const [name, id, effects] of cases) {
      expect(getEquipmentSpecialAbilityIdByName(name), name).toBe(id);
      expect(getEquipmentSpecialAbility(name, "神話")?.id, name).toBe(id);
      expect(getEquipmentSpecialAbility(name, "神話")?.effects, name).toMatchObject(effects);
      const existsInDatabase = RPG_EQUIPMENT_TEMPLATES.some(
        item => item.name === `${name}武器`
      );
      expect(existsInDatabase, name).toBe(true);
    }
  });
});
