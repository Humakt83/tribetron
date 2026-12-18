import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget } from './robottype';

export class Tauron implements RobotType {
  levelRequirement = 3;
  price = 30;
  maxHealth = 25;
  meleeDamage = 15;
  intelligence = 'low';
  typeName = 'tauron';
  description = 'Tauron will charge towards enemy dealing massive damage';

  takeTurn(bot: Robot, map: AreaMap): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(bot.team, false);
    const target = findTargetInStraightLine(map, area, opponentAreas);
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Tauron rams its target');
      target.robot.receiveDamage('Tauron', this.meleeDamage, map, bot, true);
    } else {
      const closestOpponent = area.findClosest(opponentAreas);
      add('Tauron moves towards enemy.');
      if (closestOpponent) map.moveBotTowards(area, closestOpponent);
    }
  }
}
