import { describe, expect, it } from 'vitest';
import { createArea, createCoord, createMap } from './area.svelte';
import { createTrap, Mine } from './trap';
import { fakeRobot } from './testdoubles';

describe('Testing Areas and Map', () => {
  it('creates coord with given x and y', () => {
    const coord = createCoord(5, 7);
    expect(coord.x).toEqual(5);
    expect(coord.y).toEqual(7);
  });

  it('creates map with given dimensions', () => {
    const map = createMap(10, 9);
    expect(map.width).toEqual(10);
    expect(map.height).toEqual(9);
    expect(map.lines.length).toEqual(10);
    expect(map.rows.length).toEqual(9);
    expect(map.areas.length).toEqual(90);
  });

  it('map is surrounded by walls', () => {
    const width = 5;
    const height = 7;
    const map = createMap(width, height);
    [
      ...map.getAreasByRow(0),
      ...map.getAreasByRow(height - 1),
      ...map.getAreasByColumn(0),
      ...map.getAreasByColumn(width - 1),
    ].forEach((area) => expect(area.isWall).toBeTruthy());
  });

  it('everything else is not a wall in map', () => {
    const map = createMap(3, 4);
    expect(map.getAreaByCoord(createCoord(1, 1))?.isWall).toBeFalsy();
    expect(map.getAreaByCoord(createCoord(1, 2))?.isWall).toBeFalsy();
  });

  it('returns areas by column', () => {
    const areas = createMap(9, 12).getAreasByColumn(8);
    expect(areas[0].yCoord).toEqual(0);
    expect(areas[11].yCoord).toEqual(11);
    expect(areas.length).toEqual(12);
  });

  it('returns areas by row', () => {
    const areas = createMap(15, 12).getAreasByRow(11);
    expect(areas[0].xCoord).toEqual(0);
    expect(areas[14].xCoord).toEqual(14);
    expect(areas.length).toEqual(15);
  });

  it('clears explosion through the injected scheduler', () => {
    const scheduled: (() => void)[] = [];
    const area = createArea(1, 1, false, (cb) => scheduled.push(cb));
    area.setExplosion(true, true);
    expect(area.explosion).toBe(true);
    expect(area.nuke).toBe(true);
    scheduled[0]();
    expect(area.explosion).toBe(false);
    expect(area.nuke).toBe(false);
  });

  it('moves a bot and triggers a trap', () => {
    const map = createMap(5, 5);
    const bot = fakeRobot();
    const from = map.getAreaByCoord(createCoord(1, 1))!;
    const to = map.getAreaByCoord(createCoord(2, 1))!;
    from.setRobot(bot);
    to.setTrap(createTrap(Mine));
    expect(map.moveBot(from, to)).toBe(true);
    expect(to.robot).toBe(bot);
    expect(from.robot).toBeNull();
    expect(bot.receiveDamage).toHaveBeenCalled();
    expect(to.trap).toBeNull();
  });

  it('does not move a bot into a wall', () => {
    const map = createMap(5, 5);
    const from = map.getAreaByCoord(createCoord(1, 1))!;
    from.setRobot(fakeRobot());
    expect(map.moveBot(from, map.getAreaByCoord(createCoord(0, 1)))).toBe(false);
  });

  it('moves a bot one step along a path found with the pathfinder', () => {
    const map = createMap(7, 5);
    const from = map.getAreaByCoord(createCoord(1, 2))!;
    const target = map.getAreaByCoord(createCoord(5, 2))!;
    const bot = fakeRobot();
    from.setRobot(bot);
    expect(map.moveBotTowardsUsingFinder(from, target)).toBe(true);
    expect(map.getAreaByCoord(createCoord(2, 2))!.robot).toBe(bot);
  });

  it('pathfinder goes around obstacles and fails when none exists', () => {
    const map = createMap(5, 5);
    const from = map.getAreaByCoord(createCoord(1, 1))!;
    const target = map.getAreaByCoord(createCoord(3, 1))!;
    from.setRobot(fakeRobot());
    map.getAreaByCoord(createCoord(2, 1))!.setRobot(fakeRobot());
    expect(map.moveBotTowardsUsingFinder(from, target)).toBe(true);
    expect(from.robot).toBeNull();
    const blocked = createMap(5, 5);
    const a = blocked.getAreaByCoord(createCoord(1, 1))!;
    a.setRobot(fakeRobot());
    blocked.getAreaByCoord(createCoord(2, 1))!.isWall = true;
    blocked.getAreaByCoord(createCoord(1, 2))!.isWall = true;
    expect(blocked.moveBotTowardsUsingFinder(a, blocked.getAreaByCoord(createCoord(3, 3))!)).toBe(false);
  });

  it('detects blockers between areas and straight-line reachability', () => {
    const map = createMap(7, 5);
    const a = map.getAreaByCoord(createCoord(1, 2))!;
    const b = map.getAreaByCoord(createCoord(5, 2))!;
    expect(map.areaCanbeReachedInStraightLine(a, b)).toBe(true);
    expect(map.anythingBetweenAreas(a, b)).toBe(false);
    map.getAreaByCoord(createCoord(3, 2))!.setRobot(fakeRobot());
    expect(map.anythingBetweenAreas(a, b)).toBe(true);
    expect(map.getAreasBetween(a, b)?.length).toBe(3);
  });

  it('finds opponents and closest opponent', () => {
    const map = createMap(7, 5);
    const teamA = { name: 'A' } as never;
    const teamB = { name: 'B' } as never;
    const mine = fakeRobot();
    mine.team = teamA;
    const near = fakeRobot();
    near.team = teamB;
    const far = fakeRobot();
    far.team = teamB;
    const myArea = map.getAreaByCoord(createCoord(1, 1))!;
    myArea.setRobot(mine);
    map.getAreaByCoord(createCoord(2, 1))!.setRobot(near);
    map.getAreaByCoord(createCoord(5, 3))!.setRobot(far);
    expect(map.findOpponents(teamA).length).toBe(2);
    expect(map.findClosestOpponent(myArea, teamA)?.robot).toBe(near);
    expect(map.findAreaWhereBotIs(far)?.xCoord).toBe(5);
  });
});
