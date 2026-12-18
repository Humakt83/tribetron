import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Quicko implements RobotType {
  levelRequirement = 2;
  price = 16;
  maxHealth = 10;
  meleeDamage = 4;
  intelligence = 'low';
  typeName = 'quicko';
  description = 'Quicko moves or attacks twice each turn.';

  takeTurn(bot: Robot, map: AreaMap, team: Team, doNotRepeat?: boolean): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (closestOpponent) {
      if (area.calculateDistance(closestOpponent) < 2)
        closestOpponent.robot?.receiveDamage('Quicko', this.meleeDamage, map, bot, true);
      else {
        add('Quicko moves towards enemy.');
        map.moveBotTowards(area, closestOpponent);
      }
    }
    if (!doNotRepeat) this.takeTurn(bot, map, team, true);
  }
}
