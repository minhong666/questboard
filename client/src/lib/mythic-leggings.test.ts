import { describe, expect, it } from "vitest";
import {
  advanceCreationSkyTurn,
  advanceStarChartTurnStart,
  advanceVoidRiftTurn,
  applySunEmberAtActionEnd,
  applySunEmberDamageBonus,
  getStarChartBonuses,
  getSunEmberBurnDamage,
  getVoidRiftDodgeBonus,
  initialMythicLeggingsState,
  resolveSlayingWindHit,
  resolveVoidRiftEvasion,
  rollTitanEarthPulse,
} from "./mythic-leggings";

describe("mythic leggings helpers", () => {
  it("gains creation-sky stacks every two turns up to four and keeps them", () => {
    let state = initialMythicLeggingsState.creationSky;
    state = advanceCreationSkyTurn(state);
    expect(state.stacks).toBe(0);
    state = advanceCreationSkyTurn(state);
    expect(state.stacks).toBe(1);
    for (let i = 0; i < 8; i++) state = advanceCreationSkyTurn(state);
    expect(state.stacks).toBe(4);
    expect(advanceCreationSkyTurn(state).stacks).toBe(4);
  });

  it("uses a strict above-50% star-chart threshold and caps its bonuses", () => {
    const initial = initialMythicLeggingsState.starChart;
    expect(advanceStarChartTurnStart(initial, 50, 100).stacks).toBe(0);
    expect(advanceStarChartTurnStart(initial, 51, 100).stacks).toBe(1);
    expect(advanceStarChartTurnStart({ stacks: 5 }, 100, 100).stacks).toBe(5);
    expect(getStarChartBonuses(5)).toEqual({ critPercent: 25, damagePercent: 50 });
  });

  it("activates a two-turn phantom buff and deals its evasion counter damage", () => {
    const proc = resolveVoidRiftEvasion({ buffTurnsRemaining: 0 }, true, 100);
    expect(proc.counterDamage).toBe(18);
    expect(getVoidRiftDodgeBonus(proc.state)).toBe(5);
    const oneTurnLeft = advanceVoidRiftTurn(proc.state);
    expect(getVoidRiftDodgeBonus(oneTurnLeft)).toBe(5);
    expect(getVoidRiftDodgeBonus(advanceVoidRiftTurn(oneTurnLeft))).toBe(0);
    expect(resolveVoidRiftEvasion(proc.state, false, 100).counterDamage).toBe(0);
  });

  it("rolls the titan proc at 50%, reduces the hit, and reflects defense", () => {
    expect(rollTitanEarthPulse(100, 200, 0.49)).toEqual({
      triggered: true,
      incomingDamage: 70,
      reflectedDamage: 70,
    });
    expect(rollTitanEarthPulse(100, 200, 0.5)).toEqual({
      triggered: false,
      incomingDamage: 100,
      reflectedDamage: 0,
    });
  });

  it("resets wind combo on a target change or miss and injects cooldown selections", () => {
    let streak = { targetId: null as string | null, successfulHits: 0 };
    streak = resolveSlayingWindHit(streak, "a", 100, true).state;
    streak = resolveSlayingWindHit(streak, "a", 100, true).state;
    const changed = resolveSlayingWindHit(streak, "b", 100, true);
    expect(changed.comboTriggered).toBe(false);
    expect(changed.state.successfulHits).toBe(1);
    const miss = resolveSlayingWindHit(changed.state, "b", 100, false);
    expect(miss.state).toEqual({ targetId: null, successfulHits: 0 });

    streak = { targetId: "a", successfulHits: 2 };
    const combo = resolveSlayingWindHit(streak, "a", 100, true, ["skill-3", "skill-1", "skill-3"]);
    expect(combo.comboTriggered).toBe(true);
    expect(combo.damage).toBe(122);
    expect(combo.cooldownReductions).toEqual(["skill-3", "skill-1"]);
    expect(combo.state.successfulHits).toBe(0);
  });

  it("applies sun-ember damage, burns every enemy at action end, and ticks by stacks", () => {
    expect(applySunEmberDamageBonus(100)).toBe(108);
    const one = applySunEmberAtActionEnd({}, ["a", "b"]);
    expect(one).toEqual({ a: 1, b: 1 });
    const two = applySunEmberAtActionEnd(one, ["a"]);
    const three = applySunEmberAtActionEnd(two, ["a"]);
    expect(three.a).toBe(3);
    expect(applySunEmberAtActionEnd(three, ["a"]).a).toBe(3);
    expect(getSunEmberBurnDamage(100, three.a)).toBe(9);
  });
});
