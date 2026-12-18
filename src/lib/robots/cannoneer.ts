import type { Area, AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Cannoneer implements RobotType {
  levelRequirement = 2;
  price = 12;
  maxHealth = 12;
  explosiveDamage = 1;
  range = 8;
  intelligence = 'low';
  typeName = 'cannoneer';
  description =
    'While unable to move, Cannoneer strikes opponents from afar damaging it and all the surrounding targets';

  inflictDamage(map: AreaMap, area: Area, bot: Robot): void {
    const areasNear = map.findAreasCloseToArea(area);
    areasNear.push(area);
    for (const areaNear of areasNear) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Cannoneer', this.explosiveDamage, map, bot);
    }
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (closestOpponent && area.calculateDistance(closestOpponent) < this.range) {
      this.inflictDamage(map, closestOpponent, bot);
    }
  }
}
