export type RewardVaultReward = {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  custom?: boolean;
};

export type RewardVaultRedemption = {
  id: string;
  rewardId: string;
  title: string;
  cost: number;
  redeemedAt: number;
};

export type SharedRewardVault = {
  rewards: RewardVaultReward[];
  redemptions: RewardVaultRedemption[];
};

export type RewardVaultSource = {
  rewards?: unknown;
  rewardRedemptions?: unknown;
};

function normalizeRewards(value: unknown): RewardVaultReward[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => {
      if (!entry || typeof entry !== "object") return false;
      return (
        typeof entry.id === "string" &&
        entry.id.length > 0 &&
        typeof entry.title === "string" &&
        typeof entry.description === "string" &&
        typeof entry.cost === "number" &&
        Number.isFinite(entry.cost) &&
        entry.cost > 0 &&
        typeof entry.icon === "string"
      );
    })
    .map(entry => ({
      id: entry.id as string,
      title: entry.title as string,
      description: entry.description as string,
      cost: Math.floor(entry.cost as number),
      icon: entry.icon as string,
      ...(entry.custom === true ? { custom: true } : {}),
    }));
}

function normalizeRedemptions(value: unknown): RewardVaultRedemption[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => {
      if (!entry || typeof entry !== "object") return false;
      return (
        typeof entry.id === "string" &&
        entry.id.length > 0 &&
        typeof entry.rewardId === "string" &&
        typeof entry.title === "string" &&
        typeof entry.cost === "number" &&
        Number.isFinite(entry.cost) &&
        entry.cost >= 0 &&
        typeof entry.redeemedAt === "number" &&
        Number.isFinite(entry.redeemedAt) &&
        entry.redeemedAt > 0
      );
    })
    .map(entry => ({
      id: entry.id as string,
      rewardId: entry.rewardId as string,
      title: entry.title as string,
      cost: Math.floor(entry.cost as number),
      redeemedAt: Math.floor(entry.redeemedAt as number),
    }));
}

function rewardSignature(reward: RewardVaultReward) {
  return JSON.stringify([
    reward.title,
    reward.description,
    reward.cost,
    reward.icon,
    reward.custom === true,
  ]);
}

function stableHash(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Merge profile-local vaults during the one-time migration to a shared vault.
 * Source order is significant: the active profile should be passed first.
 * Conflicting edits that reuse one reward ID are retained as separate entries.
 */
export function mergeRewardVaults(
  sources: readonly RewardVaultSource[],
  fallbackRewards: readonly RewardVaultReward[] = []
): SharedRewardVault {
  const rewards: RewardVaultReward[] = [];
  const rewardSignaturesById = new Map<string, string>();
  const rewardIdsByVariant = new Map<string, string>();

  for (const source of sources) {
    for (const reward of normalizeRewards(source.rewards)) {
      const signature = rewardSignature(reward);
      const variantKey = `${reward.id}\u0000${signature}`;
      if (rewardIdsByVariant.has(variantKey)) continue;

      let id = reward.id;
      const existingSignature = rewardSignaturesById.get(id);
      if (existingSignature !== undefined && existingSignature !== signature) {
        const baseId = `${reward.id}-variant-${stableHash(signature)}`;
        id = baseId;
        let suffix = 2;
        while (rewardSignaturesById.has(id)) {
          id = `${baseId}-${suffix}`;
          suffix += 1;
        }
      }

      const normalizedReward = { ...reward, id };
      rewards.push(normalizedReward);
      rewardSignaturesById.set(id, signature);
      rewardIdsByVariant.set(variantKey, id);
    }
  }

  const hasLegacyCatalog = sources.some(source =>
    Array.isArray(source.rewards)
  );
  if (rewards.length === 0 && !hasLegacyCatalog) {
    rewards.push(...normalizeRewards(fallbackRewards));
  }

  const redemptionsById = new Map<string, RewardVaultRedemption>();
  for (const source of sources) {
    for (const redemption of normalizeRedemptions(source.rewardRedemptions)) {
      if (!redemptionsById.has(redemption.id)) {
        redemptionsById.set(redemption.id, redemption);
      }
    }
  }

  return {
    rewards,
    redemptions: [...redemptionsById.values()].sort(
      (left, right) =>
        left.redeemedAt - right.redeemedAt || left.id.localeCompare(right.id)
    ),
  };
}

export function normalizeSharedRewardVault(value: unknown): SharedRewardVault {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { rewards: [], redemptions: [] };
  }
  const source = value as Record<string, unknown>;
  return mergeRewardVaults([
    { rewards: source.rewards, rewardRedemptions: source.redemptions },
  ]);
}
