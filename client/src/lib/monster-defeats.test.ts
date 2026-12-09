import { describe, expect, it } from "vitest";
import {
  getMonsterCodexIdentity,
  getSharedMonsterCodexIdentities,
  getUniqueDefeatedMonsterCount,
  normalizeDefeatedMonsterIds,
  normalizeTotalMonsterDefeats,
  recordMonsterVictory,
} from "./monster-defeats";

describe("monster defeat tracking", () => {
  it("keeps historical defeat records and deduplicates legacy daily IDs", () => {
    expect(
      normalizeDefeatedMonsterIds([
        "daily-small-2026-12-7-4-20",
        "daily-small-2026-12-7-4",
        "daily-small-2026-12-6-4",
        "boss-shadow-king-week-1",
        "boss-shadow-king-week-1",
      ])
    ).toEqual([
      "daily-small-2026-12-7-4",
      "daily-small-2026-12-6-4",
      "boss-shadow-king-week-1",
    ]);
  });

  it("maps rotating encounters to stable codex identities", () => {
    expect(
      getMonsterCodexIdentity("daily-small-2026-12-7-4", ["boss-shadow-king"])
    ).toBe("daily:4");
    expect(
      getMonsterCodexIdentity("daily-small-2026-12-8-4", ["boss-shadow-king"])
    ).toBe("daily:4");
    expect(
      getMonsterCodexIdentity("boss-shadow-king-week-52", ["boss-shadow-king"])
    ).toBe("boss:boss-shadow-king");
    expect(
      getMonsterCodexIdentity("soul-trial-week-52-3", ["boss-shadow-king"])
    ).toBe("soul-trial:3");
    expect(
      getMonsterCodexIdentity("soul-trial-boss-week-52-150", [
        "boss-shadow-king",
      ])
    ).toBe("soul-trial-boss:150");
  });

  it("does not merge different daily monster slots into one codex entry", () => {
    const ids = [
      "daily-small-2026-12-7-4",
      "daily-small-2026-12-8-4",
      "daily-small-2026-12-8-5",
    ];
    expect(
      ids.map(id => getMonsterCodexIdentity(id)).sort()
    ).toEqual(["daily:4", "daily:4", "daily:5"]);
    expect(getUniqueDefeatedMonsterCount(ids)).toBe(2);
  });

  it("uses the longest known boss ID when boss IDs share a prefix", () => {
    expect(
      getMonsterCodexIdentity("boss-shadow-king-elite-week-52", [
        "boss-shadow-king",
        "boss-shadow-king-elite",
      ])
    ).toBe("boss:boss-shadow-king-elite");
    expect(
      getMonsterCodexIdentity("boss-shadow-king-week-52", [
        "boss-shadow-king",
        "boss-shadow-king-elite",
      ])
    ).toBe("boss:boss-shadow-king");
  });

  it("shares codex discoveries across profiles and counts distinct species once", () => {
    const identities = getSharedMonsterCodexIdentities(
      [
        ["daily-small-2026-12-7-4", "boss-shadow-king-week-52"],
        ["daily-small-2026-12-8-4", "soul-trial-week-52-3"],
      ],
      ["boss-shadow-king"]
    );
    expect([...identities].sort()).toEqual(
      ["boss:boss-shadow-king", "daily:4", "soul-trial:3"].sort()
    );
    expect(
      getUniqueDefeatedMonsterCount(
        ["daily-small-2026-12-7-4", "daily-small-2026-12-8-4"],
        ["boss-shadow-king"]
      )
    ).toBe(1);
  });

  it("preserves cumulative kill counts and backfills legacy saves", () => {
    expect(normalizeTotalMonsterDefeats(12, ["one", "two"])).toBe(12);
    expect(
      normalizeTotalMonsterDefeats(undefined, [
        "same-id",
        "same-id",
        "other-id",
      ])
    ).toBe(3);
    expect(normalizeTotalMonsterDefeats(-3, [])).toBe(0);
  });

  it("counts every victory while storing a species encounter only once", () => {
    const firstVictory = recordMonsterVictory([], 0, "daily-small-2026-12-7-4");
    const secondVictory = recordMonsterVictory(
      firstVictory.defeatedMonsterIds,
      firstVictory.totalMonstersDefeated,
      "daily-small-2026-12-7-4"
    );
    expect(firstVictory).toEqual({
      defeatedMonsterIds: ["daily-small-2026-12-7-4"],
      totalMonstersDefeated: 1,
    });
    expect(secondVictory).toEqual({
      defeatedMonsterIds: ["daily-small-2026-12-7-4"],
      totalMonstersDefeated: 2,
    });
  });

  it("backfills every legacy victory while deduplicating stored encounter IDs", () => {
    expect(
      recordMonsterVictory(
        [
          "daily-small-2026-12-7-4-20",
          "daily-small-2026-12-7-4",
          "daily-small-2026-12-7-5",
          null,
        ],
        undefined,
        "daily-small-2026-12-7-6"
      )
    ).toEqual({
      defeatedMonsterIds: [
        "daily-small-2026-12-7-4",
        "daily-small-2026-12-7-5",
        "daily-small-2026-12-7-6",
      ],
      totalMonstersDefeated: 4,
    });
  });
});
