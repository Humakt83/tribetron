import { add } from '../battlelog.svelte';
import { createArea, type Area, type AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, type RobotDeps } from './robottype';

export class Lazor implements RobotType {
  levelRequirement = 4;
  price = 35;
  maxHealth = 15;
  rangedDamage = 5;
  range = 9000;
  intelligence = 'low';
  typeName = 'lazor';
  description = 'Lazor attacks every bot in the same line with lazer.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  fireLazer(map: AreaMap, botArea: Area, targetArea: Area, bot: Robot): void {
    const areaTowardsTargetArea =
      botArea.xCoord === targetArea.xCoord
        ? createArea(botArea.xCoord, (botArea.yCoord - targetArea.yCoord) * -map.height)
        : createArea((botArea.xCoord - targetArea.xCoord) * -map.width, botArea.yCoord);
    for (const area of map.getAreasBetween(botArea, areaTowardsTargetArea) ?? []) {
      if (area.robot) area.robot.receiveDamage('Lazor', this.rangedDamage, map, bot);
    }
    this.#deps.graphics.drawLazer(botArea, targetArea);
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const opponentAreaOnSameLine = opponentAreas.find((opponentArea) =>
      map.areaCanbeReachedInStraightLine(area, opponentArea),
    );
    if (opponentAreaOnSameLine) this.fireLazer(map, area, opponentAreaOnSameLine, bot);
    else {
      add('Lazor moves towards enemy.');
      const closestOpponent = area.findClosest(opponentAreas);
      if (closestOpponent) map.moveBotTowardsCloserAxis(area, closestOpponent);
    }
  }
}
