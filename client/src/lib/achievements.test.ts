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
    distinctDefeatedMonsters: 3,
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

  it("requires three different monster species for the monster hunter achievement", () => {
    const achievement = ACHIEVEMENTS.find(item => item.id === "monster-hunter")!;
    expect(
      getAchievementProgress(achievement, {
        ...context,
        defeatedMonsters: 10,
        distinctDefeatedMonsters: 1,
      }).completed
    ).toBe(false);
    expect(
      getAchievementProgress(achievement, {
        ...context,
        defeatedMonsters: 3,
        distinctDefeatedMonsters: 3,
      }).completed
    ).toBe(true);
  });

  it("does not let repeated victories substitute for a third monster species", () => {
    const achievement = ACHIEVEMENTS.find(item => item.id === "monster-hunter")!;
    const progress = getAchievementProgress(achievement, {
      ...context,
      defeatedMonsters: 100,
      distinctDefeatedMonsters: 2,
    });
    expect(progress).toMatchObject({
      value: 2,
      completed: false,
      label: "2 / 3",
    });
  });

  it("uses total victories rather than species count for monster milestones", () => {
    const achievement = ACHIEVEMENTS.find(
      item => item.id === "milestone-monsters-10"
    )!;
    expect(
      getAchievementProgress(achievement, {
        ...context,
        defeatedMonsters: 9,
        distinctDefeatedMonsters: 10,
      }).completed
    ).toBe(false);
    expect(
      getAchievementProgress(achievement, {
        ...context,
        defeatedMonsters: 10,
        distinctDefeatedMonsters: 1,
      })
    ).toMatchObject({ completed: true, label: "10 / 10" });
  });

  it("keeps 45 milestones after removing skill collection milestones", () => {
    expect(ACHIEVEMENTS).toHaveLength(55);
    expect(new Set(ACHIEVEMENTS.map(achievement => achievement.id)).size).toBe(55);
    expect(
      ACHIEVEMENTS.filter(achievement => achievement.id.startsWith("milestone-"))
    ).toHaveLength(45);
    expect(
      ACHIEVEMENTS.some(achievement => achievement.id.startsWith("milestone-skills-"))
    ).toBe(false);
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

  it("keeps only the ten final milestones as title rewards", () => {
    const titleNames = [
      "結局",
      "任務不朽者",
      "世界級冒險家",
      "專注賢者",
      "永燃之火",
      "深淵終結者",
      "神話寶庫主",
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

  it("returns configured rewards for every achievement", () => {
    const reward = (id: string) =>
      getAchievementClaimRewards(ACHIEVEMENTS.find(item => item.id === id)!);
    const baseRewards: Record<string, [number, number, number]> = {
      "first-quest": [30, 0, 0],
      "quest-master": [50, 0, 0],
      "xp-hunter": [50, 0, 0],
      "focus-hour": [50, 1, 0],
      "unbroken-will": [100, 0, 0],
      "monster-hunter": [30, 0, 0],
      "skill-collector": [150, 0, 1],
      "skill-awakening": [0, 0, 1],
      "loot-collector": [50, 0, 0],
      ending: [1000, 0, 5],
    };
    for (const [id, expected] of Object.entries(baseRewards)) {
      const value = reward(id);
      expect([value.coins, value.abilityPoints, value.skillUpgradePoints]).toEqual(
        expected
      );
    }

    const checkSeries = (
      prefix: string,
      goals: number[],
      coins: number[],
      abilityPoints: (number | undefined)[] = [],
      skillPoints: (number | undefined)[] = []
    ) => {
      expect(
        goals.map(goal => {
          const value = reward(`${prefix}-${goal}`);
          return [value.coins, value.abilityPoints, value.skillUpgradePoints];
        })
      ).toEqual(
        goals.map((_, index) => [
          coins[index],
          abilityPoints[index] ?? 0,
          skillPoints[index] ?? 0,
        ])
      );
    };
    checkSeries(
      "milestone-tasks",
      [50, 100, 250, 500, 1000],
      [100, 250, 500, 800, 1000],
      [undefined, 1, undefined, 2, 35],
      [undefined, undefined, undefined, undefined, 3]
    );
    checkSeries(
      "milestone-xp",
      [2500, 5000, 10000, 25000, 50000],
      [100, 200, 300, 500, 700],
      [undefined, undefined, 1, 2, 3]
    );
    checkSeries(
      "milestone-focus",
      [10, 30, 60, 120, 300],
      [50, 100, 150, 200, 300],
      [undefined, undefined, undefined, 1, 3]
    );
    checkSeries(
      "milestone-streak",
      [14, 30, 60, 100, 180],
      [150, 250, 350, 600, 2000],
      [undefined, undefined, 1, 3, 4]
    );
    checkSeries(
      "milestone-monsters",
      [10, 25, 50, 100, 200],
      [50, 150, 200, 350, 500],
      [undefined, undefined, undefined, 2, 3]
    );
    checkSeries("milestone-loot", [10, 20, 30, 40, 50], [50, 80, 120, 150, 200]);
    checkSeries(
      "milestone-upgrades",
      [5, 10, 20, 35, 50],
      [100, 200, 300, 400, 500],
      [],
      [undefined, 1, 1, 2, 3]
    );
    checkSeries("milestone-level", [10, 20, 30, 50, 75], [100, 200, 380, 500, 900]);
    checkSeries(
      "milestone-coins",
      [1000, 2500, 5000, 10000, 25000],
      [150, 220, 320, 500, 800]
    );

    expect(
      getAchievementClaimRewards({
        rewardCoins: -2,
        rewardAbilityPoints: -1,
        rewardSkillPoints: -1,
      })
    ).toEqual({ coins: 0, abilityPoints: 0, skillUpgradePoints: 0 });
  });
});
