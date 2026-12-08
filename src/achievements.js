const milestoneGroup = (category, metric, milestones) =>
  milestones.map(([id, name, description, target]) => ({
    id,
    category,
    name,
    description,
    target,
    progress: metric,
  }));

const daysSurvived = (game) => game?.day ?? 0;
const resourceProgress = (resource) => (game) => game?.resources?.[resource] ?? 0;
const recruitedCount = (game) => game?.companions?.filter((companion) => companion.recruited).length ?? 0;
const completedChronicles = (game) =>
  Object.entries(game?.storyProgress ?? {}).filter(([id, chapter]) => id !== 'sentinel' && chapter >= 3).length;
const levelTwoNodes = (game) => game?.nodes?.filter((node) => node.level >= 2).length ?? 0;
const levelThreeNodes = (game) => game?.nodes?.filter((node) => node.level >= 3).length ?? 0;
const inventoryCount = (game) => game?.inventory?.length ?? 0;
const defeatedEnemies = (game) => game?.enemiesDefeated ?? 0;

export const ACHIEVEMENTS = [
  ...milestoneGroup('Survival', daysSurvived, [
    ['first_dawn', 'First Dawn', 'Survive through the first night.', 2],
    ['three_days', 'Three Days at the Threshold', 'Reach Day 3.', 3],
    ['five_days', 'Still Standing', 'Reach Day 5.', 5],
    ['one_week', 'A Week in the Fog', 'Reach Day 7.', 7],
    ['ten_days', 'Tenacious', 'Reach Day 10.', 10],
    ['fortnight', 'Fortnight Keeper', 'Reach Day 14.', 14],
    ['three_weeks', 'Three Weeks of Watch', 'Reach Day 21.', 21],
    ['one_month', 'A Month at Blackwood', 'Reach Day 30.', 30],
    ['long_watch', 'The Long Watch', 'Reach Day 50.', 50],
    ['century_watch', 'A Hundred Dawns', 'Reach Day 100.', 100],
  ]),
  ...milestoneGroup('Stockpiles', resourceProgress('wood'), [
    ['wood_20', 'Kindling Reserve', 'Hold 20 Wood at once.', 20],
    ['wood_30', 'Timber Stacked', 'Hold 30 Wood at once.', 30],
    ['wood_50', 'Lumber Baron', 'Hold 50 Wood at once.', 50],
  ]),
  ...milestoneGroup('Stockpiles', resourceProgress('food'), [
    ['food_20', 'Larder Stocked', 'Hold 20 Food at once.', 20],
    ['food_30', 'Pantry Keeper', 'Hold 30 Food at once.', 30],
    ['food_50', 'Feast Against the Fog', 'Hold 50 Food at once.', 50],
  ]),
  ...milestoneGroup('Stockpiles', resourceProgress('water'), [
    ['water_20', 'Water Bearer', 'Hold 20 Water at once.', 20],
    ['water_30', 'Deep Reserves', 'Hold 30 Water at once.', 30],
    ['water_50', 'Well Supplied', 'Hold 50 Water at once.', 50],
  ]),
  ...milestoneGroup('Stockpiles', resourceProgress('scrap'), [
    ['scrap_15', 'Useful Salvage', 'Hold 15 Scrap at once.', 15],
    ['scrap_25', 'Iron Harvest', 'Hold 25 Scrap at once.', 25],
    ['scrap_40', 'Scrap Empire', 'Hold 40 Scrap at once.', 40],
  ]),
  ...milestoneGroup('Stockpiles', resourceProgress('salt'), [
    ['salt_8', 'Pinch of Protection', 'Hold 8 Rock Salt at once.', 8],
    ['salt_12', 'Salt the Threshold', 'Hold 12 Rock Salt at once.', 12],
    ['salt_20', 'Consecrated Stores', 'Hold 20 Rock Salt at once.', 20],
  ]),
  ...milestoneGroup('Squad', recruitedCount, [
    ['squad_three', 'Found Family', 'Have 3 companions in the homestead.', 3],
    ['squad_four', 'A Few Good Survivors', 'Recruit 4 companions.', 4],
    ['squad_five', 'Close-Knit Company', 'Recruit 5 companions.', 5],
    ['squad_six', 'Full Watch', 'Recruit all 6 companions available before the Sentinel.', 6],
  ]),
  ...milestoneGroup('Chronicles', completedChronicles, [
    ['chronicle_one', 'A Story Unburied', 'Complete 1 survivor chronicle.', 1],
    ['chronicle_four', 'Keeper of Memories', 'Complete 4 survivor chronicles.', 4],
    ['chronicle_all', 'Every Voice Remembered', 'Complete all 7 chronicles available before the Sentinel.', 7],
  ]),
  ...milestoneGroup('Homestead', levelTwoNodes, [
    ['upgrade_one', 'A Better Foundation', 'Upgrade any homestead node to Level 2.', 1],
    ['upgrade_three', 'Built to Last', 'Upgrade 3 homestead nodes to Level 2.', 3],
  ]),
  ...milestoneGroup('Homestead', levelThreeNodes, [
    ['masterwork_one', 'Master Builder', 'Upgrade any homestead node to Level 3.', 1],
    ['masterwork_three', 'Fortress of Blackwood', 'Upgrade 3 homestead nodes to Level 3.', 3],
  ]),
  ...milestoneGroup('Locker', inventoryCount, [
    ['gear_one', 'First Craft', 'Own 1 unique crafted item.', 1],
    ['gear_three', 'Well Equipped', 'Own 3 unique crafted items.', 3],
    ['gear_all', 'Master of the Locker', 'Own all 5 unique equippable items.', 5],
  ]),
  ...milestoneGroup('Locker', (game) => Number(Boolean(game?.equippedWeapon)), [
    ['weapon_equipped', 'Armed for the Watch', 'Equip a weapon.', 1],
  ]),
  ...milestoneGroup('Locker', (game) => Number(Boolean(game?.equippedWard)), [
    ['ward_equipped', 'Warded Threshold', 'Equip a protective ward.', 1],
  ]),
  ...milestoneGroup('Locker', (game) => Number(Boolean(game?.equippedTrinket)), [
    ['trinket_equipped', 'A Token to Hold', 'Equip a trinket.', 1],
  ]),
  ...milestoneGroup('Combat', defeatedEnemies, [
    ['enemy_one', 'First Blood', 'Defeat an enemy.', 1],
    ['enemy_ten', 'Perimeter Defender', 'Defeat 10 enemies.', 10],
    ['enemy_twenty_five', 'Fog Breaker', 'Defeat 25 enemies.', 25],
    ['enemy_fifty', 'Nightmare Slayer', 'Defeat 50 enemies.', 50],
  ]),
  ...milestoneGroup('Warden', (game) => Number(game?.wardenArchetype === 'watchman'), [
    ['archetype_watchman', 'Eyes in the Dark', 'Begin a run as the Ember-Eyed Watchman.', 1],
  ]),
  ...milestoneGroup('Warden', (game) => Number(game?.wardenArchetype === 'keeper'), [
    ['archetype_keeper', 'Consecrated Keeper', 'Begin a run as the Brass-Clasp Keeper.', 1],
  ]),
  ...milestoneGroup('Warden', (game) => Number(game?.wardenArchetype === 'stalker'), [
    ['archetype_stalker', 'Twin Flames', 'Begin a run as the Twin-Lantern Stalker.', 1],
  ]),
  ...milestoneGroup('Warden', (game) => Number(game?.wardenArchetype === 'outrider'), [
    ['archetype_outrider', 'Frontier Runner', 'Begin a run as the Ash-Coat Outrider.', 1],
  ]),
];

export const getAchievementProgress = (game, achievement) => {
  const progress = achievement.progress(game);
  return Math.min(achievement.target, Math.max(0, progress));
};

export const getNewlyUnlockedAchievements = (game, unlockedIds) => {
  const unlocked = new Set(unlockedIds);
  return ACHIEVEMENTS.filter(
    (achievement) =>
      !unlocked.has(achievement.id) &&
      getAchievementProgress(game, achievement) >= achievement.target
  );
};

export const isSentinelUnlocked = (unlockedIds) =>
  new Set(unlockedIds).size >= ACHIEVEMENTS.length;
