import PF from 'pathfinding';
import { getGameSpeed } from './settings';
import type { Trap } from './trap';
import type { Robot } from './types';

/** Schedules a callback after a delay in milliseconds. Injected so tests need no real timers. */
export type Scheduler = (callback: () => void, delayMs: number) => void;

const defaultScheduler: Scheduler = (callback, delayMs) => {
  setTimeout(callback, delayMs);
};

export interface Coord {
  x: number;
  y: number;
}

function shuffle<T>(items: T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

export class Area {
  robot = $state.raw<Robot | null>(null);
  trap = $state.raw<Trap | null>(null);
  loot = $state.raw<unknown>(null);
  explosion = $state(false);
  bigExplosion = $state(false);
  nuke = $state<boolean | undefined>(false);

  constructor(
    public xCoord: number,
    public yCoord: number,
    public isWall: boolean = false,
    private scheduler: Scheduler = defaultScheduler,
  ) {}

  calculateDistance(toArea: Area): number {
    return Math.abs(this.xCoord - toArea.xCoord) + Math.abs(this.yCoord - toArea.yCoord);
  }

  findClosest(areas: Area[]): Area | undefined {
    let closest: Area | undefined;
    let closestDistance = 0;
    for (const area of areas) {
      const distance = this.calculateDistance(area);
      if (!closest || closestDistance > distance) {
        closest = area;
        closestDistance = distance;
      }
    }
    return closest;
  }

  isBetween(from: Area, to: Area): boolean {
    if (from.xCoord === to.xCoord && this.xCoord === from.xCoord) {
      return (
        (this.yCoord > from.yCoord && this.yCoord < to.yCoord) ||
        (this.yCoord < from.yCoord && this.yCoord > to.yCoord)
      );
    }
    if (from.yCoord === to.yCoord && this.yCoord === from.yCoord) {
      return (
        (this.xCoord > from.xCoord && this.xCoord < to.xCoord) ||
        (this.xCoord < from.xCoord && this.xCoord > to.xCoord)
      );
    }
    return false;
  }

  setRobot(robot: Robot | null): void {
    this.robot = robot;
  }

  setTrap(trap?: Trap | null): void {
    this.trap = trap ?? null;
  }

  setLoot(loot: unknown): void {
    this.loot = loot;
  }

  setExplosion(big: boolean, nuke?: boolean): void {
    this.explosion = true;
    this.bigExplosion = big;
    this.nuke = nuke;
    this.scheduler(() => {
      this.explosion = false;
      this.nuke = false;
    }, 100 * getGameSpeed());
  }

  isEmpty(): boolean {
    return !(this.isWall || this.trap || this.robot);
  }
}

export class AreaMap {
  lines: unknown[];
  rows: unknown[];

  constructor(
    public areas: Area[],
    public width: number,
    public height: number,
  ) {
    this.lines = new Array(width);
    this.rows = new Array(height);
  }

  findAreaWhereBotIs(bot: Robot): Area | null {
    let found: Area | null = null;
    for (const area of this.areas) {
      if (area.robot === bot) found = area;
    }
    return found;
  }

  findAreasWithOtherBots(bot: Robot, botsAreDestroyed: boolean): Area[] {
    return this.areas.filter(
      (area) => area.robot && area.robot !== bot && area.robot.destroyed == botsAreDestroyed,
    );
  }

  findAreasCloseToArea(area: Area): Area[] {
    return [
      this.getAreaByCoord({ x: area.xCoord - 1, y: area.yCoord }),
      this.getAreaByCoord({ x: area.xCoord + 1, y: area.yCoord }),
      this.getAreaByCoord({ x: area.xCoord, y: area.yCoord - 1 }),
      this.getAreaByCoord({ x: area.xCoord, y: area.yCoord + 1 }),
    ].filter(isDefined);
  }

  moveBot(from: Area, to: Area | null | undefined): boolean {
    if (to && this.botCanBePlacedOnArea(to)) {
      const robotTo = to.robot;
      to.setRobot(from.robot);
      from.setRobot(robotTo);
      if (to.trap && to.robot) {
        to.trap.triggerTrap(to, to.robot, this);
      }
      return true;
    }
    return false;
  }

  moveBotTowardsUsingFinder(botArea: Area, targetArea: Area, avoidTraps?: boolean): boolean {
    const walkable = (area: Area): boolean =>
      area === targetArea ||
      (!area.isWall && !(area.robot && !area.robot.destroyed) && (!avoidTraps || !area.trap));
    const grid = new PF.Grid(this.width, this.height);
    for (const area of this.areas) {
      grid.setWalkableAt(area.xCoord, area.yCoord, walkable(area));
    }
    const finder = new PF.BestFirstFinder();
    const path = finder.findPath(botArea.xCoord, botArea.yCoord, targetArea.xCoord, targetArea.yCoord, grid);
    return path && path.length > 1
      ? this.moveBot(botArea, this.getAreaByCoord({ x: path[1][0], y: path[1][1] }))
      : false;
  }

  private moveFirstPossible(botArea: Area, moveOptions: (Area | undefined)[][]): Area | undefined {
    return moveOptions
      .flat()
      .filter(isDefined)
      .find((option) => this.moveBot(botArea, option));
  }

  moveBotTowards(botArea: Area, targetArea: Area): Area | undefined {
    const xDistance = botArea.xCoord - targetArea.xCoord;
    const yDistance = botArea.yCoord - targetArea.yCoord;
    const at = (x: number, y: number) => this.getAreaByCoord({ x, y });
    const moveOptions: (Area | undefined)[][] = [];
    if (Math.abs(xDistance) >= Math.abs(yDistance)) {
      moveOptions.push([at(botArea.xCoord + Math.sign(xDistance) * -1, botArea.yCoord)]);
      if (yDistance !== 0) moveOptions.push([at(botArea.xCoord, botArea.yCoord + Math.sign(yDistance) * -1)]);
      moveOptions.push(shuffle([at(botArea.xCoord, botArea.yCoord + 1), at(botArea.xCoord, botArea.yCoord - 1)]));
    } else {
      moveOptions.push([at(botArea.xCoord, botArea.yCoord + Math.sign(yDistance) * -1)]);
      if (xDistance !== 0) moveOptions.push([at(botArea.xCoord + Math.sign(xDistance) * -1, botArea.yCoord)]);
      moveOptions.push(shuffle([at(botArea.xCoord + 1, botArea.yCoord), at(botArea.xCoord - 1, botArea.yCoord)]));
    }
    return this.moveFirstPossible(botArea, moveOptions);
  }

  moveBotTowardsCloserAxis(botArea: Area, targetArea: Area): boolean {
    const xDistance = botArea.xCoord - targetArea.xCoord;
    const yDistance = botArea.yCoord - targetArea.yCoord;
    if (Math.abs(xDistance) > Math.abs(yDistance)) {
      return this.moveBot(botArea, this.getAreaByCoord({ x: botArea.xCoord, y: botArea.yCoord + Math.sign(yDistance) * -1 }));
    }
    return this.moveBot(botArea, this.getAreaByCoord({ x: botArea.xCoord + Math.sign(xDistance) * -1, y: botArea.yCoord }));
  }

  moveBotAway(botArea: Area, fromArea: Area): Area | undefined {
    const xDistance = botArea.xCoord - fromArea.xCoord;
    const yDistance = botArea.yCoord - fromArea.yCoord;
    const at = (x: number, y: number) => this.getAreaByCoord({ x, y });
    const moveOptions: (Area | undefined)[][] = [];
    // Legacy used Math.floor(Math.random()) == 1, which is never true; kept as is.
    if (Math.abs(xDistance) >= Math.abs(yDistance)) {
      moveOptions.push([at(botArea.xCoord + Math.sign(xDistance), botArea.yCoord)]);
      if (yDistance !== 0) moveOptions.push([at(botArea.xCoord, botArea.yCoord + Math.sign(yDistance))]);
      moveOptions.push(shuffle([at(botArea.xCoord, botArea.yCoord + 1), at(botArea.xCoord, botArea.yCoord - 1)]));
    } else {
      moveOptions.push([at(botArea.xCoord, botArea.yCoord + Math.sign(yDistance))]);
      if (xDistance !== 0) moveOptions.push([at(botArea.xCoord + Math.sign(xDistance), botArea.yCoord)]);
      moveOptions.push(shuffle([at(botArea.xCoord + 1, botArea.yCoord), at(botArea.xCoord - 1, botArea.yCoord)]));
    }
    return this.moveFirstPossible(botArea, moveOptions);
  }

  moveBotTowardsInStraightLine(botArea: Area, targetArea: Area): void {
    const xDistance = botArea.xCoord - targetArea.xCoord;
    const yDistance = botArea.yCoord - targetArea.yCoord;
    if (xDistance !== 0) {
      this.moveBot(botArea, this.getAreaByCoord({ x: botArea.xCoord + Math.sign(xDistance) * -1, y: botArea.yCoord }));
    } else {
      this.moveBot(botArea, this.getAreaByCoord({ x: botArea.xCoord, y: botArea.yCoord + Math.sign(yDistance) * -1 }));
    }
  }

  areaCanbeReachedInStraightLine(area: Area, targetArea: Area): boolean {
    return area.yCoord == targetArea.yCoord || area.xCoord == targetArea.xCoord;
  }

  anythingBetweenAreas(area: Area, targetArea: Area): boolean {
    if (area.yCoord == targetArea.yCoord) {
      const minX = Math.min(area.xCoord, targetArea.xCoord);
      const maxX = Math.max(area.xCoord, targetArea.xCoord);
      return this.getAreasByRow(area.yCoord).some(
        (a) => (a.robot || a.isWall) && a.xCoord > minX && a.xCoord < maxX,
      );
    }
    if (area.xCoord == targetArea.xCoord) {
      const minY = Math.min(area.yCoord, targetArea.yCoord);
      const maxY = Math.max(area.yCoord, targetArea.yCoord);
      return this.getAreasByColumn(area.xCoord).some(
        (a) => (a.robot || a.isWall) && a.yCoord > minY && a.yCoord < maxY,
      );
    }
    return true;
  }

  findAreaWithBotByTypeName(typeName: string, team?: unknown, onlyUndestroyed?: boolean): Area[] {
    return this.areas.filter(
      (area) =>
        area.robot &&
        area.robot.type.typeName == typeName &&
        (!team || team === area.robot.team) &&
        (!onlyUndestroyed || !area.robot.destroyed),
    );
  }

  findAreaWithOpponentsBotByTypeName(typeName: string, team: unknown): Area[] {
    return this.areas.filter(
      (area) =>
        area.robot && area.robot.type.typeName == typeName && team !== area.robot.team && !area.robot.destroyed,
    );
  }

  findOpponents(team: unknown, includeDestroyed?: boolean): Area[] {
    return this.areas.filter(
      (area) => area.robot && (includeDestroyed || !area.robot.destroyed) && area.robot.team !== team,
    );
  }

  findClosestOpponent(botArea: Area, team: unknown, includeDestroyed?: boolean): Area | undefined {
    const opponents = this.findOpponents(team, includeDestroyed);
    return botArea.findClosest(opponents.filter((opp) => opp !== botArea));
  }

  findInjuredAllies(team: unknown, bot?: Robot, doNotIncludeDestroyed?: boolean): Area[] {
    return this.areas.filter(
      (area) =>
        area.robot &&
        area.robot.isInjured() &&
        area.robot.team === team &&
        area.robot !== bot &&
        (!doNotIncludeDestroyed || !area.robot.destroyed),
    );
  }

  getAreasByRow(row: number): Area[] {
    return this.areas.filter((area) => area.yCoord === row);
  }

  getAreasByColumn(column: number): Area[] {
    return this.areas.filter((area) => area.xCoord === column);
  }

  getAreaByCoord(coord: Coord): Area | undefined {
    return this.areas.find((area) => area.yCoord === coord.y && area.xCoord === coord.x);
  }

  botCanBePlacedOnArea(area: Area | null | undefined, mustNotContainBot?: boolean): boolean {
    return !!area && !area.isWall && !(area.robot && (mustNotContainBot || !area.robot.destroyed));
  }

  getAreasBetween(from: Area, to: Area): Area[] | undefined {
    if (!this.areaCanbeReachedInStraightLine(from, to)) return undefined;
    return this.areas.filter((area) => area.isBetween(from, to));
  }

  tryToPlaceRobot(robot: Robot, coord: Coord): boolean {
    const area = this.getAreaByCoord(coord);
    if (area && this.botCanBePlacedOnArea(area)) {
      area.setRobot(robot);
      return true;
    }
    return false;
  }

  placeRobotAtRandomFreeSpot(robot: Robot, isEnemyTeam?: boolean): void {
    const { width, height } = this;
    const randomCoord = (): Coord =>
      isEnemyTeam
        ? {
            x: Math.floor(width / 2 + 1 + Math.random() * (width / 2)),
            y: Math.floor(Math.random() * height),
          }
        : { x: Math.floor(Math.random() * (width / 2 - 1)), y: Math.floor(Math.random() * height) };
    while (!this.tryToPlaceRobot(robot, randomCoord())) {
      // retry until a free spot is found
    }
  }

  tryToPlaceTrap(trap: Trap, coord: Coord): boolean {
    const area = this.getAreaByCoord(coord);
    if (area && !area.isWall && !area.robot && !area.trap) {
      area.setTrap(trap);
      return true;
    }
    return false;
  }

  placeTrapAtRandomFreeSpot(trap: Trap): void {
    const { width, height } = this;
    const randomCoord = (): Coord => ({
      x: Math.floor(Math.random() * width),
      y: Math.floor(Math.random() * height),
    });
    while (!this.tryToPlaceTrap(trap, randomCoord())) {
      // retry until a free spot is found
    }
  }
}

export function createMap(width: number, height: number, scheduler: Scheduler = defaultScheduler): AreaMap {
  const areas: Area[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const wall = y === 0 || x === 0 || y === height - 1 || x === width - 1;
      areas.push(new Area(x, y, wall, scheduler));
    }
  }
  return new AreaMap(areas, width, height);
}

export function createCoord(x: number, y: number): Coord {
  return { x, y };
}

export function createArea(x: number, y: number, wall?: boolean, scheduler?: Scheduler): Area {
  return new Area(x, y, wall, scheduler);
}
