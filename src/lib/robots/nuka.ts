import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findLiveBotAreasInBlast, locate, moveToClosestReachableOpponent, type RobotDeps } from './robottype';

export class Nuka implements RobotType {
  levelRequirement = 7;
  price = 65;
  maxHealth = 25;
  explosiveDamage = 30;
  meleeDamage = 5;
  turnsToExplode = 9;
  intelligence = 'medium';
  cannotBeTeleported = true;
  typeName = 'nuka';
  description = 'Nuka will inflict devastating explosive damage upon its destruction on a large area.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    this.turnsToExplode--;
    if (this.turnsToExplode < 1) {
      add('Timer is up for nuka.');
      this.destroyEffect(bot, map, team);
    } else this.normalTurn(bot, map, team);
  }

  normalTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2) {
      closestOpponent.robot?.receiveDamage('Nuka', this.meleeDamage, map, bot, true);
    } else {
      add('Nuka moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    for (const areaNear of findLiveBotAreasInBlast(map, area, 3)) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Nuka', this.explosiveDamage, map, bot);
    }
    area.setRobot(null);
    area.setExplosion(false, true);
    team.removeBot(bot);
    this.#deps.gameState()?.removeBotFromQueue(bot);
  }
}
