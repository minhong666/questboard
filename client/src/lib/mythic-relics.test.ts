import { describe, expect, it } from "vitest";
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
} from "./mythic-relics";

describe("mythic relic abilities", () => {
  it("sums applied attack, retaliation, and damage-over-time without duplicate components", () => {
    expect(sumCombatDamage(120, 18, 9)).toBe(147);
    expect(sumCombatDamage(120, -18, Number.NaN, 9)).toBe(129);
  });

  it("converts accumulated damage to a non-stacking three-turn shield every four turns", () => {
    const created = updateCreationCoreShield(initialMythicRelicState.creationCoreShield, 0, 4, 1234);
    expect(created).toEqual({ state: { amount: 246, turnsRemaining: 3 }, triggered: true });
    const ongoing = updateCreationCoreShield(created.state, 100, 5, 2000);
    expect(ongoing).toEqual({ state: { amount: 100, turnsRemaining: 2 }, triggered: false });
    const expired = updateCreationCoreShield({ amount: 100, turnsRemaining: 1 }, 0, 8, 1000);
    expect(expired).toEqual({ state: { amount: 0, turnsRemaining: 0 }, triggered: false });
  });

  it("counts distinct status kinds and caps critical-damage bonuses at 60%", () => {
    const count = countAbyssalStatusKinds(
      [{ kind: "燃燒" }, { kind: "燃燒" }, { kind: "中毒" }],
      [{ kind: "中毒" }, { kind: "暈眩" }],
    );
    expect(count).toBe(3);
    expect(getAbyssalEyeBonuses(count)).toEqual({ critDamageBonusPercent: 36, enemyAccuracyReductionPercent: 18 });
    expect(getAbyssalEyeBonuses(12).critDamageBonusPercent).toBe(60);
  });

  it("heals 14% of missing health without damage and grants up to four persistent stacks", () => {
    expect(getAvalonHeal(50, 100)).toBe(7);
    let state = advanceAvalonStacks({ stacks: 0 }, false);
    expect(state.stacks).toBe(1);
    state = advanceAvalonStacks(state, false);
    expect(state.stacks).toBe(2);
    expect(advanceAvalonStacks({ stacks: 4 }, false).stacks).toBe(4);
    expect(advanceAvalonStacks({ stacks: 3 }, true).stacks).toBe(3);
  });

  it("adds uncapped final-damage stacks for each critical hit or kill", () => {
    const state = advanceRagnarokStacks({ stacks: 0 }, 2);
    expect(state.stacks).toBe(2);
    expect(getRagnarokDamageMultiplier(state.stacks)).toBe(1.1);
    expect(getRagnarokDamageMultiplier(20)).toBe(2);
  });

  it("makes every third skill cast trigger Chrono, then resets the cycle", () => {
    const first = resolveChronoCast({ skillCasts: 0, ready: false }, true);
    expect(first).toEqual({ state: { skillCasts: 1, ready: false }, triggered: false });
    const second = resolveChronoCast(first.state, true);
    expect(second).toEqual({ state: { skillCasts: 0, ready: true }, triggered: false });
    expect(resolveChronoCast(second.state, true)).toEqual({ state: { skillCasts: 0, ready: false }, triggered: true });
  });

  it("allows Endrealm Sunder every other turn only against a healthier target", () => {
    expect(canEndrealmSunder(2, 0, 101, 100)).toBe(true);
    expect(canEndrealmSunder(3, 0, 101, 100)).toBe(false);
    expect(canEndrealmSunder(4, 2, 101, 100)).toBe(true);
    expect(canEndrealmSunder(4, 0, 100, 100)).toBe(false);
    expect(getEndrealmSunderDamage(1000)).toBe(30);
  });

  it("scales all attributes and mitigation by at most six mythic items", () => {
    expect(getCosmicHeartBonuses(3)).toEqual({ count: 3, statBonusPercent: 12, damageReductionPercent: 9 });
    expect(getCosmicHeartBonuses(8)).toEqual({ count: 6, statBonusPercent: 24, damageReductionPercent: 18 });
  });
});
