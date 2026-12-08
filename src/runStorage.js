export const RUN_STORAGE_KEY = 'ash-and-threshold-run-v1';
export const ACHIEVEMENT_STORAGE_KEY = 'ash-and-threshold-achievements-v1';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const parseRunSave = (raw) => {
  if (!raw) return null;

  const save = JSON.parse(raw);
  if (
    !isRecord(save) ||
    save.version !== 1 ||
    !isRecord(save.game) ||
    !isRecord(save.game.warden) ||
    !isRecord(save.game.resources) ||
    !Array.isArray(save.game.companions) ||
    !Array.isArray(save.game.nodes) ||
    !Array.isArray(save.placedStamps) ||
    !isRecord(save.customUnitArt)
  ) {
    throw new Error('The saved run is incomplete or from an unsupported version.');
  }

  return save;
};

export const readRunSave = () => parseRunSave(window.localStorage.getItem(RUN_STORAGE_KEY));

export const writeRunSave = (save) =>
  window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify({ version: 1, ...save }));

export const parseAchievementSave = (raw, knownIds) => {
  if (!raw) return [];
  const savedIds = JSON.parse(raw);
  if (!Array.isArray(savedIds)) {
    throw new Error('The saved achievement profile is invalid.');
  }
  const known = new Set(knownIds);
  return [...new Set(savedIds.filter((id) => known.has(id)))];
};

export const readAchievementSave = (knownIds) =>
  parseAchievementSave(window.localStorage.getItem(ACHIEVEMENT_STORAGE_KEY), knownIds);

export const writeAchievementSave = (ids) =>
  window.localStorage.setItem(ACHIEVEMENT_STORAGE_KEY, JSON.stringify(ids));
