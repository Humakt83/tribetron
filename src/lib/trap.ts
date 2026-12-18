import type { Area, Robot } from './types';

export interface TrapType {
  name: string;
  cssName: string;
  jsonName: string;
  damage?: number;
  permanent?: boolean;
  stunTime?: number;
  specialEffect?(robot: Robot): void;
}

export class Mine implements TrapType {
  name = 'Mine';
  cssName = 'mine';
  damage = 5;
  jsonName = 'mine';
}

export class StunMine implements TrapType {
  name = 'Stun mine';
  cssName = 'stun-mine';
  stunTime = 3;
  jsonName = 'stunmine';
  specialEffect(robot: Robot): void {
    robot.stun(this.stunTime);
  }
}

export class PlasmaPool implements TrapType {
  name = 'Plasma pool';
  cssName = 'plasma-pool';
  damage = 2;
  permanent = true;
  jsonName = 'plasma';
}

export type TrapTypeConstructor = new () => TrapType;

const trapTypes: TrapTypeConstructor[] = [Mine, StunMine, PlasmaPool];

export class Trap {
  constructor(public trapType: TrapType) {}

  triggerTrap(area: Area, robot: Robot, map?: unknown): void {
    if (this.trapType.damage) robot.receiveDamage(this.trapType.name, this.trapType.damage, map);
    if (this.trapType.specialEffect) this.trapType.specialEffect(robot);
    if (!this.trapType.permanent) area.setTrap();
  }
}

export function getTrapTypes(): TrapTypeConstructor[] {
  return trapTypes;
}

export function createTrap(TrapTypeCtor: TrapTypeConstructor): Trap {
  return new Trap(new TrapTypeCtor());
}
