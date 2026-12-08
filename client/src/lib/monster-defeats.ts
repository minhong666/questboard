import { normalizeDailyMonsterId } from "./daily-monster-ids";

export function normalizeDefeatedMonsterIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value
        .filter((id): id is string => typeof id === "string" && id.length > 0)
        .map(normalizeDailyMonsterId)
    ),
  ];
}

export function normalizeTotalMonsterDefeats(
  value: unknown,
  legacyIds: unknown
) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.floor(value));
  }
  return Array.isArray(legacyIds)
    ? legacyIds.filter((id): id is string => typeof id === "string").length
    : 0;
}

export function recordMonsterVictory(
  defeatedIds: unknown,
  totalDefeats: unknown,
  encounterId: string
) {
  const existingIds = Array.isArray(defeatedIds) ? defeatedIds : [];
  const normalizedIds: string[] = [];
  const normalizedIdSet = new Set<string>();
  let legacyVictoryCount = 0;

  for (const id of existingIds) {
    if (typeof id !== "string") continue;
    legacyVictoryCount += 1;
    if (!id) continue;
    const normalizedId = normalizeDailyMonsterId(id);
    if (normalizedIdSet.has(normalizedId)) continue;
    normalizedIdSet.add(normalizedId);
    normalizedIds.push(normalizedId);
  }

  const normalizedEncounterId = normalizeDailyMonsterId(encounterId);
  if (!normalizedIdSet.has(normalizedEncounterId)) {
    normalizedIdSet.add(normalizedEncounterId);
    normalizedIds.push(normalizedEncounterId);
  }

  const normalizedTotal =
    typeof totalDefeats === "number" && Number.isFinite(totalDefeats)
      ? normalizeTotalMonsterDefeats(totalDefeats, [])
      : legacyVictoryCount;

  return {
    defeatedMonsterIds: normalizedIds,
    totalMonstersDefeated: normalizedTotal + 1,
  };
}

function getMonsterCodexIdentityFromNormalizedId(
  normalizedId: string,
  sortedBossIds: readonly string[]
) {
  const dailyMonster = normalizedId.match(/^daily-small-\d+-\d+-\d+-(\d+)$/);
  if (dailyMonster) return `daily:${dailyMonster[1]}`;

  const bossId = sortedBossIds.find(
    id => normalizedId === id || normalizedId.startsWith(`${id}-`)
  );
  if (bossId) return `boss:${bossId}`;

  const soulTrialBoss = normalizedId.match(/^soul-trial-boss-.+-(\d+)$/);
  if (soulTrialBoss) return `soul-trial-boss:${soulTrialBoss[1]}`;

  const soulTrialMonster = normalizedId.match(/^soul-trial-.+-(\d+)$/);
  if (soulTrialMonster) return `soul-trial:${soulTrialMonster[1]}`;

  return `encounter:${normalizedId}`;
}

function sortBossIds(knownBossIds: readonly string[]) {
  return [...knownBossIds].sort(
    (first, second) => second.length - first.length
  );
}

export function getMonsterCodexIdentity(
  encounterId: string,
  knownBossIds: readonly string[] = []
) {
  return getMonsterCodexIdentityFromNormalizedId(
    normalizeDailyMonsterId(encounterId),
    sortBossIds(knownBossIds)
  );
}

export function getSharedMonsterCodexIdentities(
  defeatedIdsByProfile: readonly (readonly string[])[],
  knownBossIds: readonly string[] = []
) {
  const sortedBossIds = sortBossIds(knownBossIds);
  const identities = new Set<string>();

  for (const profileIds of defeatedIdsByProfile) {
    for (const id of normalizeDefeatedMonsterIds(profileIds)) {
      identities.add(getMonsterCodexIdentityFromNormalizedId(id, sortedBossIds));
    }
  }

  return identities;
}

export function getUniqueDefeatedMonsterCount(
  defeatedMonsterIds: readonly string[],
  knownBossIds: readonly string[] = []
) {
  return getSharedMonsterCodexIdentities([defeatedMonsterIds], knownBossIds).size;
}
