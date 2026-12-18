import { beforeEach, describe, expect, it } from 'vitest';
import { getLootTypesAsObjects } from './loot';
import { createPlayer, type Player } from './player';
import { fakeFactory } from './testdoubles';

describe('loot', () => {
  let player: Player;

  beforeEach(() => {
    player = createPlayer('Player', 'Team', fakeFactory());
  });

  const find = (name: string) => getLootTypesAsObjects().find((loot) => loot.name === name)!;

  it('returns an array of loot', () => {
    expect(getLootTypesAsObjects().length).toBeGreaterThan(0);
  });

  it('loot types have goal, pickup message and names defined', () => {
    getLootTypesAsObjects().forEach((loot) => {
      expect(loot.name).toBeDefined();
      expect(loot.cssName).toBeDefined();
      expect(loot.pickupMessage).toBeDefined();
      expect(loot.goal).toBeDefined();
    });
  });

  it('treasure is a goal', () => {
    expect(find('Treasure').goal).toBe(true);
  });

  it('picking up money increases the money of the player', () => {
    const before = player.money;
    const money = find('Money');
    money.pickup(player);
    expect(player.money).toEqual(before + money.baseValue);
  });

  it('picking up toolkit repairs avatar', () => {
    player.avatar.receiveDamage('test', 5);
    expect(player.avatar.currentHealth).toBeLessThan(player.avatar.type.maxHealth);
    find('Toolkit').pickup(player);
    expect(player.avatar.currentHealth).toEqual(player.avatar.type.maxHealth);
  });
});
