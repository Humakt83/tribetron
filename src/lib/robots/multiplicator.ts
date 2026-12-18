import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, type RobotDeps } from './robottype';

export class Multiplicator implements RobotType {
  levelRequirement = 4;
  price = 20;
  maxHealth = 1;
  meleeDamage = 1;
  intelligence = 'low';
  lifeSpan = 3;
  typeName = 'multiplicator';
  description =
    'Multiplicator will move itself towards closest opponent leaving a fresh clone on the previous spot. Due to short life span, Multiplicator will vanish after the battle.';
  readonly #deps: RobotDeps;

  constructor(deps: RobotDeps) {
    this.#deps = deps;
  }

  reduceLifeSpan(bot: Robot, map: AreaMap, team: Team): boolean {
    this.lifeSpan -= 1;
    if (this.lifeSpan < 1) {
      add('Multiplicator expires after having existed a rich full life');
      team.removeBot(bot);
      const area = map.findAreaWhereBotIs(bot);
      if (area) area.robot = null;
      this.#deps.gameState()?.removeBotFromQueue(bot);
    }
    return this.lifeSpan > 0;
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    if (!this.reduceLifeSpan(bot, map, team)) {
      return;
    }
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2)
      closestOpponent.robot?.receiveDamage('Multiplicator', this.meleeDamage, map, bot, true);
    else {
      const botClone = this.#deps.createRobotUsingTypeName(bot.type.typeName);
      area.setRobot(botClone);
      team.addBot(botClone);
      this.#deps.gameState()?.addBotToQueue(botClone);
      if (map.moveBotTowards(area, closestOpponent)) {
        add('Multiplicator creates a clone.');
        area.setRobot(bot);
      } else {
        area.setRobot(bot);
        team.removeBot(botClone);
        this.#deps.gameState()?.removeBotFromQueue(botClone);
      }
    }
  }

  destroyEffect(bot: Robot, map: AreaMap, team: Team): void {
    map.findAreaWhereBotIs(bot)?.setRobot(null);
    team.removeBot(bot);
    this.#deps.gameState()?.removeBotFromQueue(bot);
  }
}
