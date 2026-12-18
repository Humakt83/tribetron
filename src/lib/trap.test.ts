import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTrap, getTrapTypes } from './trap';
import type { Area, Robot } from './types';

describe('traps', () => {
  let robot: Robot;
  let area: Area;

  beforeEach(() => {
    robot = { stun: vi.fn(), receiveDamage: vi.fn() } as unknown as Robot;
    area = { setTrap: vi.fn() };
  });

  it('returns array of trap types', () => {
    expect(getTrapTypes().length).toBeGreaterThan(0);
  });

  it('traps have cssName and jsonName', () => {
    getTrapTypes().forEach((Type) => {
      const type = new Type();
      expect(type.cssName).toBeDefined();
      expect(type.jsonName).toBeDefined();
    });
  });

  it('creates trap with type', () => {
    const trap = createTrap(getTrapTypes()[0]);
    expect(trap.trapType).toBeDefined();
    expect(trap.triggerTrap).toBeDefined();
  });

  it('mine damages robot and disappears', () => {
    const trap = createTrap(getTrapTypes()[0]);
    trap.triggerTrap(area, robot);
    expect(trap.trapType.name).toEqual('Mine');
    expect(robot.receiveDamage).toHaveBeenCalledWith('Mine', trap.trapType.damage, undefined);
    expect(area.setTrap).toHaveBeenCalledWith();
  });

  it('passes the map to receiveDamage', () => {
    const map = {};
    createTrap(getTrapTypes()[0]).triggerTrap(area, robot, map);
    expect(robot.receiveDamage).toHaveBeenCalledWith('Mine', 5, map);
  });

  it('stun mine stuns robot and disappears', () => {
    const trap = createTrap(getTrapTypes()[1]);
    trap.triggerTrap(area, robot);
    expect(trap.trapType.name).toEqual('Stun mine');
    expect(area.setTrap).toHaveBeenCalledWith();
    expect(robot.receiveDamage).not.toHaveBeenCalled();
    expect(robot.stun).toHaveBeenCalledWith(trap.trapType.stunTime);
  });

  it('plasma pool damages robot and stays', () => {
    const trap = createTrap(getTrapTypes()[2]);
    trap.triggerTrap(area, robot);
    expect(trap.trapType.name).toEqual('Plasma pool');
    expect(area.setTrap).not.toHaveBeenCalled();
    expect(robot.receiveDamage).toHaveBeenCalledWith('Plasma pool', 2, undefined);
  });
});
