import { describe, expect, it } from "vitest";
import {
  applyFinalBossDamageModifiers,
  getFinalBossAttacksSinceRestAfterTurn,
  getFinalBossDamageVulnerabilityTurnsAfterTurn,
  getFinalBossRestHealing,
  isFinalBossResting,
} from "./final-boss-combat";

describe("final boss combat effects", () => {
  it("schedules a rest after two attack turns and resets the cycle after resting", () => {
    expect(isFinalBossResting(0)).toBe(false);
    expect(getFinalBossAttacksSinceRestAfterTurn(0, false, true)).toBe(1);
    expect(getFinalBossAttacksSinceRestAfterTurn(1, false, true)).toBe(2);
    expect(isFinalBossResting(2)).toBe(true);
    expect(getFinalBossAttacksSinceRestAfterTurn(2, true, false)).toBe(0);
  });

  it("does not count a turn in which the boss could not attack", () => {
    expect(getFinalBossAttacksSinceRestAfterTurn(1, false, false)).toBe(1);
  });

  it("modifies all damage received during rest or the post-dodge vulnerability turn", () => {
    expect(applyFinalBossDamageModifiers(100, true)).toBe(50);
    expect(applyFinalBossDamageModifiers(1, true)).toBe(1);
    expect(applyFinalBossDamageModifiers(100, false)).toBe(100);
    expect(applyFinalBossDamageModifiers(100, false, true)).toBe(130);
    expect(applyFinalBossDamageModifiers(100, true, true)).toBe(65);
    expect(applyFinalBossDamageModifiers(0, true, true)).toBe(0);
  });

  it("heals five percent of maximum health after resting, capped at maximum health", () => {
    expect(getFinalBossRestHealing(20_000, 35_000, true)).toBe(1_750);
    expect(getFinalBossRestHealing(34_000, 35_000, true)).toBe(1_000);
    expect(getFinalBossRestHealing(35_000, 35_000, true)).toBe(0);
    expect(getFinalBossRestHealing(20_000, 35_000, false)).toBe(0);
    expect(getFinalBossRestHealing(0, 35_000, true)).toBe(0);
  });

  it("makes the boss vulnerable for the next turn after a successful evade", () => {
    expect(getFinalBossDamageVulnerabilityTurnsAfterTurn(0, true)).toBe(1);
    expect(getFinalBossDamageVulnerabilityTurnsAfterTurn(1, false)).toBe(0);
    expect(getFinalBossDamageVulnerabilityTurnsAfterTurn(0, false)).toBe(0);
  });
});
