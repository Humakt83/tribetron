import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findLiveBotAreasInBlast, locate, type RobotDeps } from './robottype';

export class Bomb implements RobotType {
  levelRequirement = 3;
  price = 28;
  maxHealth = 18;
  explosiveDamage = 14;
  meleeDamage = 2;
  turnsToExplode = 8;
  intelligence = 'low';
  typeName = 'bomb';
  description = 'Bomb will inflict great explosive damage upon its destruction.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    this.turnsToExplode--;
    if (this.turnsToExplode < 1) {
      add('Timer is up for bomb.');
      this.destroyEffect(bot, map, team);
    } else this.normalTurn(bot, map, team);
  }

  normalTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2) {
      closestOpponent.robot?.receiveDamage('Bomb', this.meleeDamage, map, bot, true);
    } else {
      add('Bomb moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    for (const areaNear of findLiveBotAreasInBlast(map, area, 2)) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Bomb', this.explosiveDamage, map, bot);
    }
    area.setRobot(null);
    area.setExplosion(true);
    team.removeBot(bot);
    this.#deps.gameState()?.removeBotFromQueue(bot);
  }
}
