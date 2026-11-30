import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENTS,
  GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS,
  getAchievementClaimRewards,
  getAchievementProgress,
  getAchievementStatBonus,
  isTitleAchievement,
  normalizeGlobalPermanentStatAchievementIds,
} from "./achievements";

describe("achievements", () => {
  const context = {
    completedTasks: 1,
    totalXp: 1000,
    timerSeconds: 3600,
    streak: 7,
    defeatedMonsters: 3,
    inventoryItems: 4,
    unlockedSkills: 2,
    skillUpgradeLevels: 0,
  };

  it("marks first quest, XP, focus and streak achievements complete", () => {
    for (const id of ["first-quest", "xp-hunter", "focus-hour", "unbroken-will"]) {
      const achievement = ACHIEVEMENTS.find(item => item.id === id);
      expect(achievement).toBeDefined();
      expect(getAchievementProgress(achievement!, context).completed).toBe(true);
    }
  });

  it("formats focus time as minutes and caps progress at the goal", () => {
    const achievement = ACHIEVEMENTS.find(item => item.id === "focus-hour")!;
    const progress = getAchievementProgress(achievement, {
      ...context,
      timerSeconds: 4200,
    });
    expect(progress.label).toBe("60 / 60 分鐘");
    expect(progress.value).toBe(4200);
    expect(progress.completed).toBe(true);
  });

  it("keeps incomplete collection achievements locked", () => {
    const achievement = ACHIEVEMENTS.find(item => item.id === "skill-collector")!;
    const progress = getAchievementProgress(achievement, context);
    expect(progress.label).toBe("2 / 4");
    expect(progress.completed).toBe(false);
  });

  it("adds 50 medium-to-hard milestone achievements", () => {
    expect(ACHIEVEMENTS).toHaveLength(60);
    expect(new Set(ACHIEVEMENTS.map(achievement => achievement.id)).size).toBe(60);
    expect(
      ACHIEVEMENTS.filter(achievement => achievement.id.startsWith("milestone-"))
    ).toHaveLength(50);
  });

  it("uses level, coin and complete focus-minute milestones", () => {
    const levelMilestone = ACHIEVEMENTS.find(item => item.id === "milestone-level-50")!;
    const coinMilestone = ACHIEVEMENTS.find(item => item.id === "milestone-coins-5000")!;
    const focusMilestone = ACHIEVEMENTS.find(item => item.id === "milestone-focus-60")!;
    expect(getAchievementProgress(levelMilestone, { ...context, playerLevel: 50 }).completed).toBe(true);
    expect(getAchievementProgress(coinMilestone, { ...context, coins: 4999 }).completed).toBe(false);
    expect(
      getAchievementProgress(focusMilestone, { ...context, timerSeconds: 3599 }).completed
    ).toBe(false);
    expect(
      getAchievementProgress(focusMilestone, { ...context, timerSeconds: 3600 }).label
    ).toBe("60 / 60 分鐘");
  });

  it("unlocks the ending achievement only after defeating the final boss", () => {
    const ending = ACHIEVEMENTS.find(item => item.id === "ending")!;
    expect(getAchievementProgress(ending, { ...context, defeatedFinalBoss: false }).completed).toBe(false);
    expect(getAchievementProgress(ending, { ...context, defeatedFinalBoss: true })).toMatchObject({
      completed: true,
      label: "1 / 1",
    });
  });

  it("keeps only the eleven final milestones as title rewards", () => {
    const titleNames = [
      "結局",
      "任務不朽者",
      "世界級冒險家",
      "專注賢者",
      "永燃之火",
      "深淵終結者",
      "神話寶庫主",
      "技能宗師",
      "百鍊成鋼",
      "巔峰之境",
      "黃金帝國",
    ];
    expect(
      ACHIEVEMENTS.filter(isTitleAchievement).map(achievement => achievement.title)
    ).toEqual(titleNames);
  });

  it("grants global permanent stat bonuses once for the selected achievements", () => {
    expect(GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS).toHaveLength(10);
    const selectedIds = new Set<string>(
      GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS
    );
    expect(
      ACHIEVEMENTS.filter(achievement => selectedIds.has(achievement.id))
        .map(achievement => achievement.title)
        .sort()
    ).toEqual(
      [
        "結局",
        "任務不朽者",
        "任務傳奇",
        "傳奇旅者",
        "世界級冒險家",
        "專注賢者",
        "永燃之火",
        "深淵終結者",
        "傳奇等級",
        "巔峰之境",
      ].sort()
    );
    expect(
      GLOBAL_PERMANENT_STAT_ACHIEVEMENT_IDS.every(id =>
        ACHIEVEMENTS.some(achievement => achievement.id === id)
      )
    ).toBe(true);
    expect(
      normalizeGlobalPermanentStatAchievementIds([
        "ending",
        "ending",
        "first-quest",
      ])
    ).toEqual(["ending"]);
    expect(
      getAchievementStatBonus([
        "ending",
        "ending",
        "milestone-level-50",
        "first-quest",
      ])
    ).toEqual({
      health: 2,
      strength: 2,
      defense: 2,
      intelligence: 2,
    });
  });

  it("returns configured coin and skill-point rewards", () => {
    expect(getAchievementClaimRewards(ACHIEVEMENTS.find(item => item.id === "first-quest")!)).toEqual({
      coins: 30,
      skillUpgradePoints: 0,
    });
    expect(getAchievementClaimRewards(ACHIEVEMENTS.find(item => item.id === "quest-master")!)).toEqual({
      coins: 120,
      skillUpgradePoints: 1,
    });
    expect(getAchievementClaimRewards({ rewardCoins: -2, rewardSkillPoints: -1 })).toEqual({
      coins: 0,
      skillUpgradePoints: 0,
    });
  });
});
