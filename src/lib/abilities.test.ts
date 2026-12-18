import { beforeEach, describe, expect, it } from 'vitest';
import {
  actionPossible,
  getAbilities,
  getAbilitiesByLevel,
  getAbilityByName,
  reduceCooldowns,
  reset,
  wouldAttackDestroyBot,
} from './abilities';
import { createCoord, createMap } from './area.svelte';
import { fakeRobot } from './testdoubles';

describe('Testing abilities', () => {
  beforeEach(() => reset());

  it('service returns an array of abilities', () => {
    expect(getAbilities().length).toBeGreaterThan(0);
  });

  it('returns an ability by name', () => {
    expect(getAbilityByName('Teleport')).toBeDefined();
  });

  it('all abilities have name and level requirement', () => {
    getAbilities().forEach((ability) => {
      expect(ability.name).toBeDefined();
      expect(ability.levelRequirement).toBeGreaterThan(0);
    });
  });

  it('returns abilities by level', () => {
    expect(getAbilitiesByLevel(1).map((a) => a.name)).toEqual(['Attack', 'Repair']);
  });

  describe('Cooldown', () => {
    const stun = () => getAbilityByName('Stun')!;

    it('cooldown timer is at zero initially', () => {
      expect(stun().cooldownLeft).not.toEqual(stun().cooldown);
    });

    it('using and ability with cooldown sets cooldown', () => {
      stun().activate('test', fakeRobot());
      expect(stun().cooldownLeft).toEqual(stun().cooldown);
    });

    it('reduces abilities cooldown left value', () => {
      stun().activate('test', fakeRobot());
      reduceCooldowns();
      expect(stun().cooldownLeft).toEqual(stun().cooldown! - 1);
    });

    it('resets abilities cooldown values', () => {
      stun().activate('test', fakeRobot());
      reset();
      expect(stun().cooldownLeft).toEqual(0);
    });
  });

  describe('Attack', () => {
    it('returns whether an attack would destroy a bot', () => {
      const bot = fakeRobot({ maxHealth: 100 });
      expect(wouldAttackDestroyBot(bot)).toBeFalsy();
      bot.currentHealth = 1;
      expect(wouldAttackDestroyBot(bot)).toBeTruthy();
    });

    it('damages 15 percent of max health but not destroyed bots', () => {
      const bot = fakeRobot({ maxHealth: 100 });
      expect(getAbilityByName('Attack')!.activate('test', bot)).toBe(true);
      expect(bot.receiveDamage).toHaveBeenCalledWith('test', 15, undefined);
      bot.destroyed = true;
      expect(getAbilityByName('Attack')!.activate('test', bot)).toBe(false);
    });
  });

  describe('Stun', () => {
    it('stuns the bot', () => {
      const bot = fakeRobot();
      getAbilityByName('Stun')!.activate('test', bot);
      expect(bot.stunned).toBeGreaterThan(0);
    });

    it('does not set cooldown when told not to', () => {
      getAbilityByName('Stun')!.activate('test', fakeRobot(), true);
      expect(getAbilityByName('Stun')!.cooldownLeft).toEqual(0);
    });
  });

  describe('Repair and Shield', () => {
    it('repairs and shields a bot', () => {
      const bot = fakeRobot({ maxHealth: 100 });
      bot.currentHealth = 50;
      expect(getAbilityByName('Repair')!.activate('test', bot)).toBe(true);
      expect(bot.currentHealth).toBe(60);
      getAbilityByName('Shield')!.activate('test', bot);
      expect(bot.shield).toBe(1);
    });
  });

  describe('Teleport and actionPossible', () => {
    it('selects a bot first, then moves it to an empty area', () => {
      const map = createMap(5, 5);
      const bot = fakeRobot();
      const from = map.getAreaByCoord(createCoord(1, 1))!;
      const to = map.getAreaByCoord(createCoord(3, 3))!;
      from.setRobot(bot);
      const teleport = getAbilityByName('Teleport')!;
      expect(teleport.activate('test', bot, map, from)).toBe(false);
      expect(actionPossible('Teleport', to, bot)).toBe(true);
      expect(teleport.activate('test', bot, map, to)).toBe(true);
      expect(to.robot).toBe(bot);
      expect(teleport.cooldownLeft).toBe(teleport.cooldown);
      expect(actionPossible('Teleport', from, undefined)).toBe(false);
    });

    it('reports possible actions by area content', () => {
      const map = createMap(5, 5);
      const area = map.getAreaByCoord(createCoord(1, 1))!;
      expect(actionPossible('Attack', area)).toBeFalsy();
      const bot = fakeRobot({ maxHealth: 10 });
      area.setRobot(bot);
      expect(actionPossible('Attack', area)).toBe(true);
      expect(actionPossible('Repair', area)).toBe(false);
      bot.currentHealth = 5;
      expect(actionPossible('Repair', area)).toBe(true);
      expect(actionPossible('Nonsense', area)).toBe(false);
    });
  });
});
