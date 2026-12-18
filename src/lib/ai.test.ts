import { describe, expect, it } from 'vitest';
import { createOpponent, getOpponentByName, getOpponents } from './ai';
import { getAbilityByName, reset } from './abilities';
import { createCoord, createMap } from './area.svelte';
import { fakeRobot } from './testdoubles';
import type { Team } from './types';

describe('Testing AI', () => {
  it('service returns an array of opponents', () => {
    expect(getOpponents().length).toBeGreaterThan(0);
  });

  it('returns opponent by name', () => {
    expect(getOpponentByName('aaaaaaaaaaaabareraw')).not.toBeDefined();
    expect(getOpponentByName('NPE')).toBeDefined();
    expect(getOpponentByName('Base')).toBeDefined();
  });

  it('creates opponent from given type', () => {
    expect(createOpponent(getOpponentByName('NPE')!)).toBeDefined();
  });

  it('opponents have attributes defined', () => {
    getOpponents().forEach((type) => {
      const opponent = createOpponent(type);
      expect(opponent.type.name).toBeDefined();
      expect(opponent.type.image).toBeDefined();
      expect(opponent.type.helloMessage).toBeDefined();
      expect(opponent.type.intelligence).toBeDefined();
      expect(opponent.type.taunts.length).toBeGreaterThan(0);
    });
  });

  describe('playing turns', () => {
    const aiTeam = { name: 'AI' } as Team;
    const humanTeam = { name: 'Human' } as Team;

    function setup() {
      reset();
      const map = createMap(9, 5);
      const target = fakeRobot({ maxHealth: 100 });
      target.team = humanTeam;
      map.getAreaByCoord(createCoord(5, 2))!.setRobot(target);
      return { map, target };
    }

    it('NPE does nothing but taunts', () => {
      const { map, target } = setup();
      const taunt = createOpponent(getOpponentByName('NPE')!).playTurn(aiTeam, map);
      expect(taunt.length).toBeGreaterThan(0);
      expect(target.receiveDamage).not.toHaveBeenCalled();
    });

    it('low intelligence attacks an opponent', () => {
      const { map, target } = setup();
      createOpponent(getOpponentByName('Base')!).playTurn(aiTeam, map);
      expect(target.receiveDamage).toHaveBeenCalled();
    });

    it('low intelligence repairs an injured ally first', () => {
      const { map, target } = setup();
      const ally = fakeRobot({ maxHealth: 100 });
      ally.team = aiTeam;
      ally.currentHealth = 50;
      map.getAreaByCoord(createCoord(2, 2))!.setRobot(ally);
      createOpponent(getOpponentByName('Base')!).playTurn(aiTeam, map);
      expect(ally.receiveHealing).toHaveBeenCalled();
      expect(target.receiveDamage).not.toHaveBeenCalled();
    });

    it('medium intelligence attacks a bot it can destroy', () => {
      const { map, target } = setup();
      target.currentHealth = 1;
      createOpponent(getOpponentByName('Mega')!).playTurn(aiTeam, map);
      expect(target.receiveDamage).toHaveBeenCalled();
    });

    it('medium intelligence stuns a dangerous opponent', () => {
      const { map } = setup();
      const titan = fakeRobot({ typeName: 'titan', maxHealth: 100 });
      titan.team = humanTeam;
      map.getAreaByCoord(createCoord(6, 3))!.setRobot(titan);
      map.getAreaByCoord(createCoord(5, 2))!.setRobot(null);
      createOpponent(getOpponentByName('Mega')!).playTurn(aiTeam, map);
      expect(titan.stun).toHaveBeenCalledWith(1);
      expect(getAbilityByName('Stun')!.cooldownLeft).toBe(0);
    });

    it('medium intelligence teleports a distant dangerous bot next to an opponent', () => {
      const { map } = setup();
      const hottot = fakeRobot({ typeName: 'hottot', maxHealth: 100 });
      hottot.team = aiTeam;
      const area = map.getAreaByCoord(createCoord(1, 1))!;
      area.setRobot(hottot);
      createOpponent(getOpponentByName('Mega')!).playTurn(aiTeam, map);
      expect(area.robot).toBeNull();
      const now = map.findAreaWhereBotIs(hottot)!;
      expect(now.calculateDistance(map.getAreaByCoord(createCoord(5, 2))!)).toBe(1);
    });
  });
});
