import { describe, expect, it } from "vitest";
import {
  createSaveArchive,
  CURRENT_SAVE_SCHEMA_VERSION,
  parseSaveArchive,
} from "./save-format";

describe("save archive format", () => {
  it("creates the current versioned envelope", () => {
    const archive = createSaveArchive({
      savedAt: 123,
      profiles: [{ id: "save-1" }],
      activeProfileId: "save-1",
      boardSize: 5,
      discoveredEquipmentNames: ["晨星"],
      notificationSettings: { enabled: true },
      backgroundThemeId: "forest",
    });

    expect(archive.format).toBe("questboard-save");
    expect(archive.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);
    expect(archive).not.toHaveProperty("sharedAchievementClaimedIds");
  });

  it("migrates a legacy bare profile array", () => {
    const legacyProfile = {
      id: "legacy",
      state: { achievementClaimedIds: ["first-quest"] },
    };
    const archive = parseSaveArchive(JSON.stringify([legacyProfile]));
    expect(archive.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);
    expect(archive.profiles).toEqual([legacyProfile]);
    expect(archive.boardSize).toBe(4);
  });

  it("round-trips new per-profile achievement claims without sharing them", () => {
    const profiles = [
      {
        id: "save-a",
        state: { achievementClaimedIds: ["first-quest"] },
      },
      {
        id: "save-b",
        state: { achievementClaimedIds: ["xp-hunter"] },
      },
    ];
    const archive = createSaveArchive({
      savedAt: 456,
      profiles,
      activeProfileId: "save-a",
      boardSize: 4,
      discoveredEquipmentNames: [],
      notificationSettings: null,
      backgroundThemeId: "midnight",
    });
    const restored = parseSaveArchive(JSON.stringify(archive));

    expect(restored.profiles).toEqual(profiles);
    expect(restored).not.toHaveProperty("sharedAchievementClaimedIds");
  });

  it("ignores legacy global achievement claims and keeps claims on their own profiles", () => {
    const profileA = {
      id: "save-a",
      state: { achievementClaimedIds: ["first-quest"] },
    };
    const profileB = {
      id: "save-b",
      state: { achievementClaimedIds: [] },
    };
    const archive = parseSaveArchive(
      JSON.stringify({
        schemaVersion: 2,
        profiles: [profileA, profileB],
        sharedAchievementClaimedIds: ["ending", "first-quest"],
      })
    );

    expect(archive.profiles).toEqual([profileA, profileB]);
    expect(archive).not.toHaveProperty("sharedAchievementClaimedIds");
  });

  it("rejects invalid or future formats", () => {
    expect(() => parseSaveArchive("not-json")).toThrow("有效的 JSON");
    expect(() =>
      parseSaveArchive(JSON.stringify({ format: "other-game" }))
    ).toThrow("QuestBoard 存檔");
    expect(() =>
      parseSaveArchive(JSON.stringify({ schemaVersion: 99 }))
    ).toThrow("不支援");
  });
});
