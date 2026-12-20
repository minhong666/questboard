import { describe, expect, it } from "vitest";
import {
  shouldTimeEaterSkipOpponentTurn,
  TIME_EATER_DODGE_RATE_PERCENT,
  TIME_EATER_SKIP_TURN_CHANCE_PERCENT,
} from "./time-eater-combat";

describe("time eater combat effects", () => {
  it("has no dodge chance", () => {
    expect(TIME_EATER_DODGE_RATE_PERCENT).toBe(0);
  });

  it("skips the opponent's turn at a ten percent chance", () => {
    expect(TIME_EATER_SKIP_TURN_CHANCE_PERCENT).toBe(10);
    expect(shouldTimeEaterSkipOpponentTurn(0)).toBe(true);
    expect(shouldTimeEaterSkipOpponentTurn(0.0999)).toBe(true);
    expect(shouldTimeEaterSkipOpponentTurn(0.1)).toBe(false);
    expect(shouldTimeEaterSkipOpponentTurn(0.9999)).toBe(false);
    expect(shouldTimeEaterSkipOpponentTurn(-0.01)).toBe(false);
  });
});
