import { describe, expect, it } from "vitest";
import { mergeRewardVaults, normalizeSharedRewardVault } from "./reward-vault";

const reward = (overrides: Record<string, unknown> = {}) => ({
  id: "reward-break",
  title: "休息",
  description: "休息一下",
  cost: 50,
  icon: "gift",
  custom: true,
  ...overrides,
});

const redemption = (overrides: Record<string, unknown> = {}) => ({
  id: "redemption-1",
  rewardId: "reward-break",
  title: "休息",
  cost: 50,
  redeemedAt: 100,
  ...overrides,
});

describe("shared reward vault", () => {
  it("merges reward lists and redemption histories from every profile", () => {
    const vault = mergeRewardVaults([
      {
        rewards: [reward()],
        rewardRedemptions: [redemption()],
      },
      {
        rewards: [reward({ id: "reward-movie", title: "看電影", cost: 200 })],
        rewardRedemptions: [
          redemption({ id: "redemption-2", title: "看電影", redeemedAt: 200 }),
        ],
      },
    ]);

    expect(vault.rewards.map(item => item.id)).toEqual([
      "reward-break",
      "reward-movie",
    ]);
    expect(vault.redemptions.map(item => item.id)).toEqual([
      "redemption-1",
      "redemption-2",
    ]);
  });

  it("keeps active-profile reward data first and preserves conflicting versions", () => {
    const vault = mergeRewardVaults([
      { rewards: [reward({ title: "先看書", cost: 70 })] },
      { rewards: [reward({ title: "買咖啡", cost: 90 })] },
    ]);

    expect(vault.rewards).toHaveLength(2);
    expect(vault.rewards[0]).toMatchObject({
      id: "reward-break",
      title: "先看書",
      cost: 70,
    });
    expect(vault.rewards[1]).toMatchObject({
      id: expect.stringMatching(/^reward-break-variant-/),
      title: "買咖啡",
      cost: 90,
    });
  });

  it("deduplicates records with the same ID and validates legacy entries", () => {
    const vault = mergeRewardVaults([
      {
        rewards: [reward(), reward()],
        rewardRedemptions: [redemption(), redemption()],
      },
      {
        rewards: [{ id: "bad" }, reward()],
        rewardRedemptions: [{ id: "bad" }, redemption()],
      },
    ]);

    expect(vault.rewards).toHaveLength(1);
    expect(vault.redemptions).toHaveLength(1);
  });

  it("keeps an explicitly empty catalog empty instead of restoring defaults", () => {
    const vault = mergeRewardVaults(
      [{ rewards: [], rewardRedemptions: [] }],
      [reward()]
    );

    expect(vault.rewards).toEqual([]);
    expect(vault.redemptions).toEqual([]);
  });

  it("normalizes a stored shared vault", () => {
    expect(
      normalizeSharedRewardVault({
        rewards: [reward()],
        redemptions: [redemption()],
      })
    ).toMatchObject({
      rewards: [reward()],
      redemptions: [redemption()],
    });
  });
});
