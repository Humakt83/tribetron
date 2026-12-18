import { vi } from 'vitest';
import type { Robot, RobotFactory, RobotType, Team } from './types';

export function fakeRobot(type: Partial<RobotType> = {}): Robot {
  const robot: Robot = {
    type: { typeName: 'fake', maxHealth: 10, meleeDamage: 1, takeTurn: () => undefined, ...type },
    destroyed: false,
    currentHealth: type.maxHealth ?? 10,
    team: undefined as unknown as Team,
    shield: 0,
    stunned: 0,
    isInjured: () => robot.currentHealth < robot.type.maxHealth,
    setTeam: vi.fn((team: Team) => {
      robot.team = team;
    }),
    takeTurn: vi.fn(),
    stun: vi.fn((turns: number) => {
      robot.stunned += turns;
    }),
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
