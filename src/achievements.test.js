import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  getNewlyUnlockedAchievements,
  isSentinelUnlocked,
} from './achievements.js';

test('achievement catalog contains 50 uniquely identified milestones', () => {
  assert.equal(ACHIEVEMENTS.length, 50);
  assert.equal(new Set(ACHIEVEMENTS.map((achievement) => achievement.id)).size, 50);
});

test('achievements unlock at their thresholds and the Sentinel requires all 50', () => {
  const game = { day: 7, resources: {}, companions: [], storyProgress: {}, nodes: [] };
  const unlocked = getNewlyUnlockedAchievements(game, []);
  const unlockedIds = unlocked.map((achievement) => achievement.id);

  assert.ok(unlockedIds.includes('one_week'));
  assert.equal(getAchievementProgress(game, ACHIEVEMENTS.find((item) => item.id === 'one_week')), 7);
  assert.equal(isSentinelUnlocked(unlockedIds), false);
  assert.equal(isSentinelUnlocked(ACHIEVEMENTS.map((achievement) => achievement.id)), true);
});
