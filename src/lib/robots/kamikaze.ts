import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget, type RobotDeps } from './robottype';

export class Kamikaze implements RobotType {
  levelRequirement = 4;
  price = 30;
  maxHealth = 30;
  explosiveDamage = 30;
  intelligence = 'low';
  typeName = 'kamikaze';
  description = 'Kamikaze will ram against enemy and suicide in fiery explosion.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const areasNear = map.findAreasCloseToArea(area);
    area.setRobot(null);
    area.setExplosion(false);
    for (const areaNear of areasNear) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Kamikaze', this.explosiveDamage, map, bot);
    }
    team.removeBot(bot);
    this.#deps.gameState()?.removeBotFromQueue(bot);
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(bot.team, false);
    const target = findTargetInStraightLine(map, area, opponentAreas);
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Kamikaze rams its target exploding in the process');
      this.destroyEffect(bot, map, team);
    } else {
      const closestOpponent = area.findClosest(opponentAreas);
      add('Kamikaze moves towards enemy.');
      if (closestOpponent) map.moveBotTowards(area, closestOpponent);
    }
  }
}
