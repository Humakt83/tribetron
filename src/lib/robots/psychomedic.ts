import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { findTargetInStraightLine, locate, moveNextToTarget, moveToClosestReachableOpponent } from './robottype';

export class PsychoMedic implements RobotType {
  levelRequirement = 3;
  price = 21;
  maxHealth = 14;
  meleeDamage = 9;
  heal = 11;
  intelligence = 'insane';
  typeName = 'psycho-medic';
  description =
    'Psycho-medic will act like a normal medic, but there is a 10% chance for the medic to go berserk each turn.';
  declare psychoMode?: boolean;

  psychoTurn(bot: Robot, map: AreaMap): void {
    const area = locate(bot, map);
    const target = findTargetInStraightLine(map, area, map.findAreasWithOtherBots(bot, false));
    if (target?.robot && !target.robot.destroyed) {
      moveNextToTarget(map, bot, area, target);
      add('Psycho-medic rams its target');
      target.robot.receiveDamage('Psycho-medic', this.meleeDamage, map, bot, true);
    } else {
      add('Psycho-medic did not find suitable target to destroy.');
    }
  }

  medicTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const injuredAreas = map.findInjuredAllies(team, bot);
    if (injuredAreas.length > 0) {
      const closestInjured = area.findClosest(injuredAreas);
      if (!closestInjured) return;
      if (area.calculateDistance(closestInjured) < 2) closestInjured.robot?.receiveHealing('Psycho-medic', this.heal);
      else {
        moveToClosestReachableOpponent(map, area, closestInjured, injuredAreas);
        add('Psycho-medic moves towards injured ally');
      }
    } else add('Psycho-medic does nothing.');
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    this.psychoMode = this.psychoMode || Math.floor(Math.random() * 10) === 0;
    if (this.psychoMode) this.psychoTurn(bot, map);
    else this.medicTurn(bot, map, team);
  }
}
