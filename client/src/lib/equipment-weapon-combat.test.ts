import { describe, expect, it } from "vitest";
import { canTriggerArcaneEcho } from "./equipment-weapon-combat";

describe("canTriggerArcaneEcho", () => {
  it("allows the Astral Sage staff echo on damage and buff skills", () => {
    expect(canTriggerArcaneEcho("astral-sage-staff", true, "damage", true)).toBe(
      true
    );
    expect(canTriggerArcaneEcho("astral-sage-staff", true, "buff", true)).toBe(
      true
    );
  });

  it("does not trigger for passive skills, missing skills, or an unready echo", () => {
    expect(canTriggerArcaneEcho("astral-sage-staff", true, "passive", true)).toBe(
      false
    );
    expect(canTriggerArcaneEcho("astral-sage-staff", false, "damage", true)).toBe(
      false
    );
    expect(canTriggerArcaneEcho("astral-sage-staff", true, "damage", false)).toBe(
      false
    );
  });

  it("keeps the Starlight staff limited to damage skills", () => {
    expect(canTriggerArcaneEcho("starlight-staff", true, "damage", true)).toBe(
      true
    );
    expect(canTriggerArcaneEcho("starlight-staff", true, "buff", true)).toBe(
      false
    );
  });
});
