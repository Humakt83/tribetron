import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget, type RobotDeps } from './robottype';

export class HotTot implements RobotType {
  levelRequirement = 3;
  price = 27;
  maxHealth = 14;
  meleeDamage = 9;
  intelligence = 'insane';
  typeName = 'hottot';
  description = 'Hottot is like a Psycho, but will create Totters when destroyed.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  takeTurn(bot: Robot, map: AreaMap): void {
    const area = locate(bot, map);
    const target = findTargetInStraightLine(map, area, map.findAreasWithOtherBots(bot, false));
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Hottot rams its target');
      target.robot.receiveDamage('Hottot', this.meleeDamage, map, bot);
    } else {
      add('Hottot did not find suitable target to destroy.');
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const deps = this.#deps;
    const botArea = locate(bot, map);
    const areas = map.findAreasCloseToArea(botArea);
    botArea.setRobot(null);
    botArea.setExplosion(false);
    team.removeBot(bot);
    areas.push(botArea);
    deps.gameState()?.removeBotFromQueue(bot);
    for (const area of areas) {
      if (map.botCanBePlacedOnArea(area, true)) {
        const totter = deps.createRobotUsingTypeName('totter');
        team.addBot(totter);
        area.setRobot(totter);
        deps.gameState()?.addBotToQueue(totter);
      }
    }
  }
}
