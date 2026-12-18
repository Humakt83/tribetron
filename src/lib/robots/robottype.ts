import type { Area, AreaMap } from '../area.svelte';
import type { Robot, RobotType } from '../types';
import type { GraphicsUtil } from './graphics';

/** The part of GameState robot types need to keep the turn queue in sync. */
export interface GameStateQueue {
  addBotToQueue(bot: Robot): void;
  removeBotFromQueue(bot: Robot): void;
}

/** Everything robot types need from the outside world. Injected instead of Angular DI. */
export interface RobotDeps {
  graphics: GraphicsUtil;
  /** Returns the current game state, if a game is running. */
  gameState(): GameStateQueue | undefined;
  /** Creates a fresh robot of the given type name (used by types that spawn robots). */
  createRobotUsingTypeName(typeName: string): Robot;
}

export type RobotTypeConstructor = new (deps: RobotDeps) => RobotType;

/** Finds the area where the bot stands. Robot types act only on bots that are on the map. */
export function locate(bot: Robot, map: AreaMap): Area {
  const area = map.findAreaWhereBotIs(bot);
  if (!area) throw new Error('Bot ' + bot.type.typeName + ' is not on the map');
  return area;
}

/** Walks towards the closest opponent that can be reached, discarding unreachable ones. */
export function moveToClosestReachableOpponent(
  map: AreaMap,
  botArea: Area,
  closestOpponent: Area | undefined,
  opponentAreas: Area[],
  avoidTraps?: boolean,
): void {
  let closest = closestOpponent;
  while (opponentAreas.length > 0 && closest && !map.moveBotTowardsUsingFinder(botArea, closest, avoidTraps)) {
    opponentAreas.splice(opponentAreas.indexOf(closest), 1);
    closest = botArea.findClosest(opponentAreas);
  }
}

/** First area in a straight, unobstructed line from the bot's area. */
export function findTargetInStraightLine(map: AreaMap, area: Area, candidates: Area[]): Area | undefined {
  return candidates.find(
    (candidate) => map.areaCanbeReachedInStraightLine(area, candidate) && !map.anythingBetweenAreas(area, candidate),
  );
}

/** Moves the bot along a straight line until it is next to the target. */
export function moveNextToTarget(map: AreaMap, bot: Robot, startArea: Area, target: Area): Area {
  let area = startArea;
  while (area.calculateDistance(target) > 1) {
    map.moveBotTowardsInStraightLine(area, target);
    const next = locate(bot, map);
    // Guard against an endless loop when the bot cannot advance.
    if (next === area) break;
    area = next;
  }
  return area;
}

function areasAround(map: AreaMap, area: Area, depth: number): Area[] {
  const near = map.findAreasCloseToArea(area);
  if (depth <= 1) return near;
  return near.flatMap((nearArea) => [...areasAround(map, nearArea, depth - 1), nearArea]);
}

/**
 * Areas within the given blast depth of the area (1 = adjacent areas, 2 = adjacent of adjacent, ...)
 * including the area itself, that hold a robot that is not destroyed.
 */
export function findLiveBotAreasInBlast(map: AreaMap, area: Area, depth: number): Area[] {
  const areas = [...new Set([...areasAround(map, area, depth), area])];
  return areas.filter((candidate) => candidate.robot && !candidate.robot.destroyed);
}
