import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget } from './robottype';

export class Psycho implements RobotType {
  levelRequirement = 2;
  price = 20;
  maxHealth = 17;
  meleeDamage = 10;
  intelligence = 'insane';
  typeName = 'psycho';
  description = 'Psycho will attack any robot that enters its radar in diagonal or horizontal line';

  takeTurn(bot: Robot, map: AreaMap): void {
    const area = locate(bot, map);
    const target = findTargetInStraightLine(map, area, map.findAreasWithOtherBots(bot, false));
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Psycho rams its target');
      target.robot.receiveDamage('Psycho', this.meleeDamage, map, bot, true);
    } else {
      add('Psycho did not find suitable target to destroy.');
    }
  }
}
