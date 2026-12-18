import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, type RobotDeps } from './robottype';

export class Totter implements RobotType {
  levelRequirement = 1;
  price = 1;
  maxHealth = 9;
  meleeDamage = 8;
  intelligence = 'insane';
  typeName = 'totter';
  description =
    'Totter tots around randomly until hitting obstacle, damaging itself and the target greatly in the process. Will explode when destroyed damaging surrounding bots.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  takeTurn(bot: Robot, map: AreaMap): void {
    const area = locate(bot, map);
    const areasNear = map.findAreasCloseToArea(area);
    const areaToMove = areasNear[Math.floor(Math.random() * areasNear.length)];
    if (!areaToMove) return;
    if (areaToMove.robot) {
      bot.receiveDamage('self', this.meleeDamage, map);
      if (areaToMove.robot) areaToMove.robot.receiveDamage('Totter', this.meleeDamage, map, bot, true);
    } else if (areaToMove.isWall) {
      bot.receiveDamage('Wall', this.meleeDamage, map);
    } else {
      add('Totter randomly tots around');
      map.moveBot(area, areaToMove);
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const areasNear = map.findAreasCloseToArea(area);
    area.setRobot(null);
    area.setExplosion(false);
    for (const areaNear of areasNear) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Totter', this.meleeDamage, map, bot);
    }
    team.removeBot(bot);
    this.#deps.gameState()?.removeBotFromQueue(bot);
  }
}
