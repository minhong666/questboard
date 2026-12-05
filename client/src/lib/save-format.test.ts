import { describe, expect, it } from "vitest";
import {
  createSaveArchive,
  CURRENT_SAVE_SCHEMA_VERSION,
  parseSaveArchive,
} from "./save-format";

describe("save archive format", () => {
  it("creates the current versioned envelope with shared reward data", () => {
    const sharedRewards = [{ id: "reward-1", title: "休息" }];
    const sharedRewardRedemptions = [{ id: "redemption-1", title: "休息" }];
    const archive = createSaveArchive({
      savedAt: 123,
      profiles: [{ id: "save-1" }],
      activeProfileId: "save-1",
      globalPermanentStatAchievementIds: ["ending"],
      sharedRewards,
      sharedRewardRedemptions,
      boardSize: 5,
      discoveredEquipmentNames: ["晨星"],
      notificationSettings: { enabled: true },
      backgroundThemeId: "forest",
    });

    expect(archive.format).toBe("questboard-save");
    expect(archive.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);
    expect(archive.sharedRewards).toEqual(sharedRewards);
    expect(archive.sharedRewardRedemptions).toEqual(sharedRewardRedemptions);
    expect(archive.globalPermanentStatAchievementIds).toEqual(["ending"]);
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
    expect(archive.globalPermanentStatAchievementIds).toEqual([]);
    expect(archive.sharedRewards).toEqual([]);
    expect(archive.sharedRewardRedemptions).toEqual([]);
    expect(archive.boardSize).toBe(4);
  });

  it("migrates all profile-local vaults from a schema v3 export", () => {
    const rewardA = { id: "reward-a", title: "休息" };
    const rewardB = { id: "reward-b", title: "看電影" };
    const redemptionA = { id: "redemption-a", title: "休息" };
    const redemptionB = { id: "redemption-b", title: "看電影" };
    const archive = parseSaveArchive(
      JSON.stringify({
        format: "questboard-save",
        schemaVersion: 3,
        activeProfileId: "save-b",
        profiles: [
          {
            id: "save-a",
            state: { rewards: [rewardA], rewardRedemptions: [redemptionA] },
          },
          {
            id: "save-b",
            state: { rewards: [rewardB], rewardRedemptions: [redemptionB] },
          },
        ],
      })
    );

    expect(archive.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION);
    expect(archive.activeProfileId).toBe("save-b");
    expect(archive.sharedRewards).toEqual([rewardB, rewardA]);
    expect(archive.sharedRewardRedemptions).toEqual([redemptionB, redemptionA]);
  });

  it("preserves per-profile achievement claims and shared vault data", () => {
    const profiles = [
      { id: "save-a", state: { achievementClaimedIds: ["first-quest"] } },
      { id: "save-b", state: { achievementClaimedIds: ["xp-hunter"] } },
    ];
    const sharedRewards = [{ id: "shared-reward", title: "休假" }];
    const sharedRewardRedemptions = [
      { id: "shared-redemption", title: "休假" },
    ];
    const archive = createSaveArchive({
      savedAt: 456,
      profiles,
      activeProfileId: "save-a",
      globalPermanentStatAchievementIds: ["milestone-tasks-500"],
      sharedRewards,
      sharedRewardRedemptions,
      boardSize: 4,
      discoveredEquipmentNames: [],
      notificationSettings: null,
      backgroundThemeId: "midnight",
    });
    const restored = parseSaveArchive(JSON.stringify(archive));

    expect(restored.profiles).toEqual(profiles);
    expect(restored.sharedRewards).toEqual(sharedRewards);
    expect(restored.sharedRewardRedemptions).toEqual(sharedRewardRedemptions);
    expect(restored.globalPermanentStatAchievementIds).toEqual([
      "milestone-tasks-500",
    ]);
    expect(restored).not.toHaveProperty("sharedAchievementClaimedIds");
  });

  it("does not resurrect profile-local rewards when a v4 shared vault is empty", () => {
    const archive = parseSaveArchive(
      JSON.stringify({
        format: "questboard-save",
        schemaVersion: 4,
        profiles: [
          {
            id: "save-a",
            state: { rewards: [{ id: "old", title: "舊獎勵" }] },
          },
        ],
        sharedRewards: [],
        sharedRewardRedemptions: [],
      })
    );

    expect(archive.sharedRewards).toEqual([]);
    expect(archive.sharedRewardRedemptions).toEqual([]);
  });

  it("ignores legacy global achievement claims", () => {
    const profileA = {
      id: "save-a",
      state: { achievementClaimedIds: ["first-quest"] },
    };
    const profileB = { id: "save-b", state: { achievementClaimedIds: [] } };
    const archive = parseSaveArchive(
      JSON.stringify({
        schemaVersion: 2,
        profiles: [profileA, profileB],
        sharedAchievementClaimedIds: ["ending", "first-quest"],
      })
    );

    expect(archive.profiles).toEqual([profileA, profileB]);
    expect(archive.globalPermanentStatAchievementIds).toEqual([]);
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
