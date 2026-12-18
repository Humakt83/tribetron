import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { Colossus } from './colossus';
import { locate, moveToClosestReachableOpponent, type RobotDeps } from './robottype';

export class CombinatorPlutan implements RobotType {
  levelRequirement = 5;
  price = 32;
  maxHealth = 22;
  meleeDamage = 6;
  intelligence = 'medium';
  typeName = 'plutan';
  cannotBeTeleported = true;
  unplaceable = true;
  description = 'Plutan tries to reach its other half, Atomitum, and combine with it into Colossus.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  seekEnemyInstead(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team, true);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2) {
      closestOpponent.robot?.receiveDamage('Plutan', this.meleeDamage, map, bot, true);
    } else {
      add('Plutan moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const targets = map.findAreaWithBotByTypeName('atomitum', team, true);
    if (targets && targets.length > 0) {
      const closestTarget = area.findClosest(targets);
      if (!closestTarget) return;
      const distance = area.calculateDistance(closestTarget);
      if (distance < 2) {
        bot.type = new Colossus();
        bot.resetHealth();
        if (closestTarget.robot) {
          team.removeBot(closestTarget.robot);
          this.#deps.gameState()?.removeBotFromQueue(closestTarget.robot);
        }
        closestTarget.setRobot(null);
      } else {
        add('Plutan moves towards Atomitum.');
        map.moveBotTowardsUsingFinder(area, closestTarget, false);
      }
    } else this.seekEnemyInstead(bot, map, team);
  }
}
