import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget, moveToClosestReachableOpponent } from './robottype';

export class Hackram implements RobotType {
  levelRequirement = 5;
  price = 50;
  maxHealth = 13;
  intelligence = 'medium';
  typeName = 'hackram';
  description = 'Hackram will charge towards enemy and convert them to your cause';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(bot.team, false);
    const target = findTargetInStraightLine(map, area, opponentAreas);
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Hackram rams its target');
      const targetBot = target.robot;
      // The legacy code passed the target area to removeBot, which removed nothing, so the hacked
      // bot stayed on its old team too. The bot itself is removed here, as Hacker does.
      targetBot.team.removeBot(targetBot);
      targetBot.hacked = !targetBot.hacked;
      team.addBot(targetBot);
    } else {
      const closestOpponent = area.findClosest(opponentAreas);
      add('Hackram moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas, false);
    }
  }
}
