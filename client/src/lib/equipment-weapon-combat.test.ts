import { describe, expect, it } from "vitest";
import {
  canTriggerArcaneEcho,
  isArcaneEchoEligibleSkill,
} from "./equipment-weapon-combat";

describe("arcane staff echo skill eligibility", () => {
  it("allows Astral Sage staff damage skills and healing buffs", () => {
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "damage")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "buff", 5)
    ).toBe(true);
  });

  it("rejects ordinary buffs and passive skills for the Astral Sage staff", () => {
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "buff", 0)
    ).toBe(false);
    expect(
      isArcaneEchoEligibleSkill("astral-sage-staff", true, "passive", 5)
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

  it("keeps the Starlight staff limited to damage skills", () => {
    expect(
      isArcaneEchoEligibleSkill("starlight-staff", true, "damage")
    ).toBe(true);
    expect(
      isArcaneEchoEligibleSkill("starlight-staff", true, "buff", 5)
    ).toBe(false);
  });
});
