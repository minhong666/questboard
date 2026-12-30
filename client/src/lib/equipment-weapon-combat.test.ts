import { describe, expect, it } from "vitest";
import {
  calculateMoonStalkerCounterDamage,
  calculateMoonStalkerDaggerBonusPhysicalDamage,
  canTriggerArcaneEcho,
  getDawnWardenBowSharedDamage,
  getDawnWardenSanctuaryDamage,
  getEffectiveMonsterAttackPower,
  getMonsterStatusesForTarget,
  getMoonStalkerStolenAttackPower,
  isArcaneEchoEligibleSkill,
  rollMoonStalkerCounter,
  shouldDawnWardenBowDistributeDamage,
} from "./equipment-weapon-combat";

describe("arcane staff echo skill eligibility", () => {
  it("allows every active Astral Sage skill, including ordinary buffs", () => {
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "damage")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "buff")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "passive")
    ).toBe(false);
  });

  it("does not count missing skills or an unready echo", () => {
    expect(
      canTriggerArcaneEcho("astral-sage-staff", false, "damage", true)
    ).toBe(false);
    expect(
      canTriggerArcaneEcho("astral-sage-staff", true, "damage", false)
    ).toBe(false);
  });

  it("allows active Starlight staff skills but excludes passives", () => {
    expect(
      isArcaneEchoEligibleSkill("starlight-staff", true, "damage")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("starlight-staff", true, "buff")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("starlight-staff", true, "passive")
    ).toBe(false);
  });
});

describe("Dawn guardian weapon combat helpers", () => {
  it("shares Dawn Arrow attack damage across the living target count", () => {
    expect(getDawnWardenBowSharedDamage(120, 1, 0)).toBe(120);
    expect(getDawnWardenBowSharedDamage(120, 3, 0)).toBe(40);
    expect(getDawnWardenBowSharedDamage(120, 3, 1)).toBe(44);
    expect(getDawnWardenBowSharedDamage(120, 3, 2)).toBe(48);
  });

  it("caps Dawn Arrow's progressive per-target bonus at 30 percent", () => {
    expect(getDawnWardenBowSharedDamage(1000, 5, 0)).toBe(200);
    expect(getDawnWardenBowSharedDamage(1000, 5, 1)).toBe(220);
    expect(getDawnWardenBowSharedDamage(1000, 5, 2)).toBe(240);
    expect(getDawnWardenBowSharedDamage(1000, 5, 3)).toBe(260);
    expect(getDawnWardenBowSharedDamage(1000, 5, 4)).toBe(260);
  });

  it("keeps execute skills for a lone target but distributes them against groups", () => {
    expect(shouldDawnWardenBowDistributeDamage(true, 1)).toBe(false);
    expect(shouldDawnWardenBowDistributeDamage(true, 3)).toBe(true);
    expect(shouldDawnWardenBowDistributeDamage(false, 3)).toBe(false);
  });

  it("uses each Sanctuary target's own maximum health", () => {
    const maxHealthByTarget = [100, 250, 1200];
    expect(
      maxHealthByTarget.map(maxHealth => getDawnWardenSanctuaryDamage(maxHealth))
    ).toEqual([3, 7, 36]);
  });
});

describe("Shadowmoon weapon combat helpers", () => {
  it("limits marked and weakened statuses to their target and steals flat attack", () => {
    const statuses = [
      { targetMonsterMemberId: "a", attackPowerReductionFlat: 5 },
      { targetMonsterMemberId: "b", attackPowerReductionFlat: 2 },
      { attackPowerReductionFlat: 1 },
    ];
    expect(getMonsterStatusesForTarget(statuses, "a")).toHaveLength(2);
    expect(getEffectiveMonsterAttackPower(20, statuses, "a")).toBe(14);
    expect(getEffectiveMonsterAttackPower(20, statuses, "b")).toBe(17);
    expect(getMoonStalkerStolenAttackPower(101, 5)).toBe(5);
  });

  it("only counters on a successful 50 percent roll and grows counter damage by 5 percent", () => {
    expect(rollMoonStalkerCounter(true, 50, 0.499)).toBe(true);
    expect(rollMoonStalkerCounter(true, 50, 0.5)).toBe(false);
    expect(rollMoonStalkerCounter(false, 50, 0)).toBe(false);
    expect(calculateMoonStalkerCounterDamage(100, 60, 0, 0, 0, 5)).toBe(60);
    expect(calculateMoonStalkerCounterDamage(100, 60, 0, 0, 1, 5)).toBe(65);
  });

  it("calculates the dagger's separate physical follow-up after defense piercing", () => {
    expect(
      calculateMoonStalkerDaggerBonusPhysicalDamage(100, 25, 0, 10, 0)
    ).toBe(25);
    expect(
      calculateMoonStalkerDaggerBonusPhysicalDamage(1000, 25, 100, 10, 0)
    ).toBeGreaterThan(0);
    expect(
      calculateMoonStalkerDaggerBonusPhysicalDamage(1000, 40, 100, 15, 0)
    ).toBeLessThan(400);
  });
});
