import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent, type RobotDeps } from './robottype';

export class MegaHunter implements RobotType {
  levelRequirement = 6;
  price = 50;
  maxHealth = 30;
  meleeDamage = 15;
  intelligence = 'medium';
  typeName = 'megahunter';
  description = 'MegaHunter is three times as strong as Hunter and upon destruction will split into them.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2)
      closestOpponent.robot?.receiveDamage('MegaHunter', this.meleeDamage, map, bot, true);
    else {
      add('MegaHunter moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const deps = this.#deps;
    const botArea = locate(bot, map);
    const areas = map.findAreasCloseToArea(botArea);
    botArea.setRobot(null);
    team.removeBot(bot);
    areas.push(botArea);
    deps.gameState()?.removeBotFromQueue(bot);
    for (const area of areas) {
      if (map.botCanBePlacedOnArea(area, true)) {
        const hunter = deps.createRobotUsingTypeName('hunter');
        team.addBot(hunter);
        area.setRobot(hunter);
        deps.gameState()?.addBotToQueue(hunter);
      }
    }
  }
}
