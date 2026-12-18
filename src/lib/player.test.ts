import { describe, expect, it } from 'vitest';
import { createPlayer, getPlayer, loadPlayer, reset } from './player';
import { getPlayerTeam } from './team';
import { fakeFactory } from './testdoubles';

describe('player', () => {
  it('creates player with name and team', () => {
    const player = createPlayer('testPlayer', 'test-team', fakeFactory());
    expect(player.team.name).toEqual('test-team');
    expect(player.name).toEqual('testPlayer');
    expect(player.money).toEqual(5);
    expect(getPlayer()).toBe(player);
    expect(getPlayerTeam()).toBe(player.team);
  });

  it('levels up player', () => {
    const player = createPlayer('Teppo', 'Testaaja', fakeFactory());
    expect(player.level).toEqual(1);
    player.levelUp();
    expect(player.level).toEqual(2);
    player.levelUp();
    player.levelUp();
    expect(player.level).toEqual(4);
  });

  it('enables tactics after level 2', () => {
    const player = createPlayer('Teppo', 'Testaaja', fakeFactory());
    player.levelUp();
    expect(player.tactics).toBe(false);
    player.levelUp();
    expect(player.tactics).toBe(true);
  });

  it('levelling up increases stats of avatar', () => {
    const player = createPlayer('Teppo', 'Testaaja', fakeFactory());
    const expectStats = (health: number, damage: number) => {
      expect(player.avatar.currentHealth).toEqual(health);
      expect(player.avatar.type.maxHealth).toEqual(health);
      expect(player.avatar.type.meleeDamage).toEqual(damage);
    };
    expectStats(20, 5);
    player.levelUp();
    expectStats(25, 7);
    player.levelUp();
    expectStats(30, 9);
    player.levelUp();
    expectStats(35, 11);
  });

  it('resets the player', () => {
    createPlayer('a', 'b', fakeFactory());
    reset();
    expect(getPlayer()).toBeUndefined();
  });

  it('loads a saved player', () => {
    const factory = fakeFactory();
    const player = loadPlayer(
      {
        name: 'Saved',
        money: 42,
        level: 3,
        team: { name: 'Tribe', robots: [{ typeName: 'hunter', currentHealth: 4 }] },
      },
      factory,
    );
    expect(getPlayer()).toBe(player);
    expect(player.money).toEqual(42);
    expect(player.level).toEqual(3);
    expect(player.avatar.type.maxHealth).toEqual(30);
    expect(player.team.robots).toHaveLength(1);
    expect(player.team.robots[0].currentHealth).toEqual(4);
    expect(factory.createRobotUsingTypeName).toHaveBeenCalledWith('hunter');
  });
});
