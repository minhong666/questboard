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
  const normalizedIds = normalizeDefeatedMonsterIds(defeatedIds);
  const normalizedEncounterId = normalizeDailyMonsterId(encounterId);
  return {
    defeatedMonsterIds: normalizedIds.includes(normalizedEncounterId)
      ? normalizedIds
      : [...normalizedIds, normalizedEncounterId],
    totalMonstersDefeated:
      normalizeTotalMonsterDefeats(totalDefeats, defeatedIds) + 1,
  };
}

export function getMonsterCodexIdentity(
  encounterId: string,
  knownBossIds: readonly string[] = []
) {
  const normalizedId = normalizeDailyMonsterId(encounterId);
  const dailyMonster = normalizedId.match(/^daily-small-\d+-\d+-\d+-(\d+)$/);
  if (dailyMonster) return `daily:${dailyMonster[1]}`;

  const bossId = [...knownBossIds]
    .sort((first, second) => second.length - first.length)
    .find(id => normalizedId === id || normalizedId.startsWith(`${id}-`));
  if (bossId) return `boss:${bossId}`;

  const soulTrialBoss = normalizedId.match(/^soul-trial-boss-.+-(\d+)$/);
  if (soulTrialBoss) return `soul-trial-boss:${soulTrialBoss[1]}`;

  const soulTrialMonster = normalizedId.match(/^soul-trial-.+-(\d+)$/);
  if (soulTrialMonster) return `soul-trial:${soulTrialMonster[1]}`;

  return `encounter:${normalizedId}`;
}

export function getSharedMonsterCodexIdentities(
  defeatedIdsByProfile: readonly (readonly string[])[],
  knownBossIds: readonly string[] = []
) {
  return new Set(
    defeatedIdsByProfile.flatMap(ids =>
      normalizeDefeatedMonsterIds(ids).map(id =>
        getMonsterCodexIdentity(id, knownBossIds)
      )
    )
  );
}

export function getUniqueDefeatedMonsterCount(
  defeatedMonsterIds: readonly string[],
  knownBossIds: readonly string[] = []
) {
  return getSharedMonsterCodexIdentities([defeatedMonsterIds], knownBossIds)
    .size;
}
