import { vi } from 'vitest';
import type { Robot, RobotFactory, RobotType } from './types';

export function fakeRobot(type: Partial<RobotType> = {}): Robot {
  const robot: Robot = {
    type: { typeName: 'fake', maxHealth: 10, meleeDamage: 1, ...type },
    destroyed: false,
    currentHealth: type.maxHealth ?? 10,
    setTeam: vi.fn(),
    stun: vi.fn(),
    receiveDamage: vi.fn((_source: string, damage: number) => {
      robot.currentHealth -= damage;
    }),
    receiveHealing: vi.fn((_source: string, amount: number) => {
      robot.currentHealth = Math.min(robot.type.maxHealth, robot.currentHealth + amount);
    }),
    resetHealth: vi.fn(() => {
      robot.currentHealth = robot.type.maxHealth;
    }),
  };
  return robot;
}

export function fakeFactory(): RobotFactory {
  return {
    createAvatar: vi.fn((type: RobotType) => fakeRobot(type)),
    createRobotUsingTypeName: vi.fn((typeName: string) => fakeRobot({ typeName })),
  };
}
