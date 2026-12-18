import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCoord, createMap, type AreaMap } from '../area.svelte';
import { getLog } from '../battlelog.svelte';
import { createGameState } from '../game.svelte';
import { createTeam } from '../team';
import type { Robot } from '../types';
import type { GraphicsUtil } from './graphics';
import { createRobotRegistry, type RobotRegistry } from './registry';

describe('Testing bots', () => {
  let registry: RobotRegistry;
  let graphics: GraphicsUtil;
  let log: ReturnType<typeof getLog>;
  let map: AreaMap;

  beforeEach(() => {
    graphics = { drawLazer: vi.fn() };
    registry = createRobotRegistry({ graphics, scheduler: () => undefined });
    log = getLog();
    log.reset();
    map = createMap(12, 12);
  });

  const createRobotIntoTeamAndPlaceOnMap = (typeName: string, team: Robot['team'], x: number, y: number): Robot => {
    const bot = registry.createRobotUsingTypeName(typeName);
    map.tryToPlaceRobot(bot, createCoord(x, y));
    team.addBot(bot);
    return bot;
  };

  const createTeamWithRobotAndPlaceOnMap = (typeName: string, isEnemy: boolean, x: number, y: number): Robot => {
    const bot = registry.createRobotUsingTypeName(typeName);
    map.tryToPlaceRobot(bot, createCoord(x, y));
    createTeam('name', [bot], isEnemy);
    return bot;
  };

  const calculateDistanceBetweenBots = (bot: Robot, enemyBot: Robot): number => {
    const from = map.findAreaWhereBotIs(bot);
    const to = map.findAreaWhereBotIs(enemyBot);
    if (!from || !to) throw new Error('bot is not on the map');
    return from.calculateDistance(to);
  };

  const robotAt = (x: number, y: number): Robot | null => map.getAreaByCoord(createCoord(x, y))?.robot ?? null;

  const coordsOf = (bot: Robot) => {
    const area = map.findAreaWhereBotIs(bot);
    return { x: area?.xCoord, y: area?.yCoord };
  };

  it('service should be defined', () => {
    expect(registry).toBeDefined();
  });

  it('service returns array of robot types', () => {
    expect(registry.getTypes().length).toBeGreaterThan(0);
  });

  it('bot types have maxHealth, description, level requirement and price attributes', () => {
    for (const botType of registry.getTypesAsObjects()) {
      expect(botType.maxHealth).toBeDefined();
      expect(botType.price).toBeDefined();
      expect(botType.description).toBeDefined();
      expect(botType.levelRequirement).toBeDefined();
    }
  });

  it('returns details of given bot type', () => {
    const details = registry.getDetails(registry.getTypesAsObjects()[0]);
    expect(details.length).toBeGreaterThan(0);
    expect(details).toContain('levelRequirement: 1');
  });

  it('creates robot with type', () => {
    const bot = registry.createRobot(registry.getTypesAsObjects()[0]);
    expect(bot).toBeDefined();
    expect(bot.currentHealth).toBeDefined();
    expect(bot.type).toBeDefined();
  });

  it('throws when creating a robot with an unknown type name', () => {
    expect(() => registry.createRobotUsingTypeName('nonexistent')).toThrow(
      'Could not find bot type with typename: nonexistent',
    );
  });

  it('robot is destroyed if it receives more damage than its current health', () => {
    const bot = registry.createRobot(registry.getTypesAsObjects()[1]);
    expect(bot.destroyed).toBeFalsy();
    expect(bot.currentHealth).toEqual(bot.type.maxHealth);
    bot.receiveDamage('test', 900);
    expect(bot.destroyed).toBeTruthy();
    expect(bot.currentHealth).toEqual(0);
  });

  it('destroyed robot will be undestroyed if it receives healing', () => {
    const bot = registry.createRobot(registry.getTypesAsObjects()[1]);
    bot.receiveDamage('test', 900);
    expect(bot.destroyed).toBeTruthy();
    bot.receiveHealing('test', 2);
    expect(bot.destroyed).toBeFalsy();
    expect(bot.currentHealth).toEqual(2);
  });

  describe('Box', () => {
    it('does nothing', () => {
      registry.createRobotUsingTypeName('box').takeTurn(map);
      expect(log.log[0]).toEqual('Box does nothing.\n');
    });
  });

  describe('Crate', () => {
    it('does nothing', () => {
      registry.createRobotUsingTypeName('crate').takeTurn(map);
      expect(log.log[0]).toEqual('Crate does nothing.\n');
    });
  });

  describe('Hunter', () => {
    it('moves towards enemy', () => {
      const hunter = createTeamWithRobotAndPlaceOnMap('hunter', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 5, 1);
      expect(calculateDistanceBetweenBots(hunter, enemy)).toEqual(4);
      hunter.takeTurn(map);
      expect(calculateDistanceBetweenBots(hunter, enemy)).toEqual(3);
    });

    it('attacks enemy next to it', () => {
      const hunter = createTeamWithRobotAndPlaceOnMap('hunter', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 1, 2);
      expect(enemy.currentHealth).toEqual(enemy.type.maxHealth);
      hunter.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
    });
  });

  describe('Psycho', () => {
    it('charges enemy bot on the same line', () => {
      const psycho = createTeamWithRobotAndPlaceOnMap('psycho', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 1, 6);
      psycho.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
    });

    it('charges ally on the same line', () => {
      const psycho = createTeamWithRobotAndPlaceOnMap('psycho', false, 1, 1);
      const ally = createTeamWithRobotAndPlaceOnMap('box', false, 6, 1);
      psycho.takeTurn(map);
      expect(ally.currentHealth).toBeLessThan(ally.type.maxHealth);
    });

    it('does nothing when there is no target on the same line', () => {
      const psycho = createTeamWithRobotAndPlaceOnMap('psycho', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 6, 2);
      psycho.takeTurn(map);
      expect(enemy.currentHealth).toEqual(enemy.type.maxHealth);
    });
  });

  describe('Medic', () => {
    it('does nothing when no ally is injured', () => {
      const medic = createTeamWithRobotAndPlaceOnMap('medic', false, 1, 1);
      medic.takeTurn(map);
      expect(log.log[0]).toEqual('Medic does nothing.\n');
    });

    it('moves towards injured ally', () => {
      const medic = createTeamWithRobotAndPlaceOnMap('medic', false, 1, 1);
      const ally = createRobotIntoTeamAndPlaceOnMap('hunter', medic.team, 1, 4);
      expect(calculateDistanceBetweenBots(medic, ally)).toEqual(3);
      ally.receiveDamage('test', 3);
      medic.takeTurn(map);
      expect(calculateDistanceBetweenBots(medic, ally)).toEqual(2);
    });

    it('heals injured ally', () => {
      const medic = createTeamWithRobotAndPlaceOnMap('medic', false, 1, 1);
      const ally = createRobotIntoTeamAndPlaceOnMap('box', medic.team, 1, 2);
      ally.receiveDamage('test', 2);
      expect(ally.currentHealth).not.toEqual(ally.type.maxHealth);
      medic.takeTurn(map);
      expect(ally.currentHealth).toEqual(ally.type.maxHealth);
    });

    it('revives destroyed ally', () => {
      const medic = createTeamWithRobotAndPlaceOnMap('medic', false, 1, 1);
      const ally = createRobotIntoTeamAndPlaceOnMap('hunter', medic.team, 1, 2);
      ally.receiveDamage('test', 9000);
      expect(ally.destroyed).toBeTruthy();
      medic.takeTurn(map);
      expect(ally.destroyed).toBeFalsy();
    });
  });

  describe('Lazor', () => {
    it('attacks enemy bot on the same line', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 6);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 6, 6);
      lazor.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
    });

    it('draws the lazer through the injected graphics', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 6);
      createTeamWithRobotAndPlaceOnMap('hunter', true, 6, 6);
      lazor.takeTurn(map);
      expect(graphics.drawLazer).toHaveBeenCalledTimes(1);
    });

    it('does damage to multiple enemy bots on the same line', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 1, 6);
      const enemy2 = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 4);
      const enemy3 = createTeamWithRobotAndPlaceOnMap('zipper', true, 1, 5);
      lazor.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
      expect(enemy2.currentHealth).toBeLessThan(enemy2.type.maxHealth);
      expect(enemy3.destroyed).toBeTruthy();
    });

    it('does damage to allies on the same line as enemy', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('hunter', true, 1, 6);
      const ally = createRobotIntoTeamAndPlaceOnMap('medic', lazor.team, 1, 4);
      lazor.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
      expect(ally.currentHealth).toBeLessThan(ally.type.maxHealth);
    });

    it('moves towards enemy using x-axis', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 1);
      createTeamWithRobotAndPlaceOnMap('hunter', true, 2, 6);
      lazor.takeTurn(map);
      expect(coordsOf(lazor)).toEqual({ x: 2, y: 1 });
    });

    it('moves towards enemy using y-axis', () => {
      const lazor = createTeamWithRobotAndPlaceOnMap('lazor', false, 1, 6);
      createTeamWithRobotAndPlaceOnMap('hunter', true, 6, 3);
      lazor.takeTurn(map);
      expect(coordsOf(lazor)).toEqual({ x: 1, y: 5 });
    });
  });

  describe('Multiplicator', () => {
    it('removes itself after enough time has passed', () => {
      const multiplicator = createTeamWithRobotAndPlaceOnMap('multiplicator', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('lazor', true, 1, 2);
      createGameState([multiplicator.team, enemy.team], 25);
      const team = multiplicator.team;
      multiplicator.takeTurn(map);
      expect(team.robots.length).toEqual(1);
      multiplicator.takeTurn(map);
      multiplicator.takeTurn(map);
      expect(team.robots.length).toEqual(0);
    });

    it('creates a clone of itself when no enemy is close', () => {
      const multiplicator = createTeamWithRobotAndPlaceOnMap('multiplicator', false, 3, 5);
      const enemy = createTeamWithRobotAndPlaceOnMap('box', true, 1, 2);
      createGameState([multiplicator.team, enemy.team], 25);
      multiplicator.takeTurn(map);
      expect(multiplicator.team.robots.length).toEqual(2);
      multiplicator.takeTurn(map);
      expect(multiplicator.team.robots.length).toEqual(3);
    });

    it('deals damage to enemy instead of creating a clone', () => {
      const multiplicator = createTeamWithRobotAndPlaceOnMap('multiplicator', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('box', true, 1, 2);
      multiplicator.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
      expect(multiplicator.team.robots.length).toEqual(1);
    });

    it('created clone is created into a spot that is closer to enemy while original remains in the original spot', () => {
      const multiplicator = createTeamWithRobotAndPlaceOnMap('multiplicator', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('lazor', true, 1, 6);
      createGameState([multiplicator.team, enemy.team], 25);
      multiplicator.takeTurn(map);
      expect(multiplicator.type.lifeSpan).toEqual(2);
      expect(multiplicator === robotAt(1, 1)).toBeTruthy();
      const clone = robotAt(1, 2) as Robot;
      expect(clone.type.lifeSpan).toEqual(3);
      clone.takeTurn(map);
      expect(clone.type.lifeSpan).toEqual(2);
      expect(clone === robotAt(1, 2)).toBeTruthy();
      expect(robotAt(1, 2)?.type.typeName).toEqual('multiplicator');
    });
  });

  describe('Nuka', () => {
    it('moves towards enemy', () => {
      const nuka = createTeamWithRobotAndPlaceOnMap('nuka', false, 1, 1);
      createTeamWithRobotAndPlaceOnMap('crate', true, 1, 5);
      nuka.takeTurn(map);
      expect(robotAt(1, 2)).toEqual(nuka);
    });

    it('moves towards enemy it can reach', () => {
      const nuka = createTeamWithRobotAndPlaceOnMap('nuka', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 4);
      createRobotIntoTeamAndPlaceOnMap('colossus', enemy.team, 5, 1);
      for (const [x, y] of [[1, 3], [1, 5], [2, 4]]) {
        const area = map.getAreaByCoord(createCoord(x, y));
        if (area) area.isWall = true;
      }
      nuka.takeTurn(map);
      expect(coordsOf(nuka)).toEqual({ x: 2, y: 1 });
    });

    it('explodes when countdown reaches zero', () => {
      const nuka = createTeamWithRobotAndPlaceOnMap('nuka', false, 1, 1);
      const nukasTeam = nuka.team;
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 5, 5);
      createGameState([nukasTeam, enemy.team], 25);
      for (let i = nuka.type.turnsToExplode ?? 0; i > 0; i--) {
        expect(nukasTeam.robots.length).toEqual(1);
        nuka.takeTurn(map);
      }
      expect(nukasTeam.robots.length).toEqual(0);
    });

    it('explodes when destroyed damaging all surrounding bots', () => {
      const nuka = createTeamWithRobotAndPlaceOnMap('nuka', false, 1, 1);
      const ally = createRobotIntoTeamAndPlaceOnMap('medic', nuka.team, 1, 2);
      const allyCrate = createRobotIntoTeamAndPlaceOnMap('crate', nuka.team, 2, 1);
      const allyCrate2 = createRobotIntoTeamAndPlaceOnMap('crate', nuka.team, 1, 5);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 4);
      const enemyColossus = createRobotIntoTeamAndPlaceOnMap('colossus', enemy.team, 3, 1);
      createGameState([nuka.team, enemy.team], 25);
      nuka.receiveDamage('test', 30, map);
      expect(ally.destroyed).toBeTruthy();
      expect(allyCrate.destroyed).toBeTruthy();
      expect(enemy.destroyed).toBeTruthy();
      expect(allyCrate2.destroyed).toBeFalsy();
      expect(enemyColossus.destroyed).toBeFalsy();
      expect(enemyColossus.currentHealth).toEqual(45);
    });
  });

  describe('Cannoneer', () => {
    it('is unable to move', () => {
      const cannoneer = createTeamWithRobotAndPlaceOnMap('cannoneer', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 10, 10);
      cannoneer.takeTurn(map);
      expect(robotAt(1, 1)).toEqual(cannoneer);
      expect(enemy.currentHealth).toEqual(enemy.type.maxHealth);
    });

    it('hits cluster of bots', () => {
      const cannoneer = createTeamWithRobotAndPlaceOnMap('cannoneer', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 7);
      const enemy2 = createRobotIntoTeamAndPlaceOnMap('colossus', enemy.team, 1, 6);
      const enemy3 = createRobotIntoTeamAndPlaceOnMap('titan', enemy.team, 2, 6);
      cannoneer.takeTurn(map);
      for (const ene of [enemy, enemy2, enemy3]) {
        expect(ene.currentHealth).toBeLessThan(ene.type.maxHealth);
      }
    });
  });

  describe('Sniper', () => {
    it('attacks enemy from afar', () => {
      const sniper = createTeamWithRobotAndPlaceOnMap('sniper', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 7);
      sniper.takeTurn(map);
      expect(enemy.currentHealth).toBeLessThan(enemy.type.maxHealth);
    });

    it('retreats if the enemy is in melee range', () => {
      const sniper = createTeamWithRobotAndPlaceOnMap('sniper', false, 1, 2);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 3);
      sniper.takeTurn(map);
      expect(enemy.currentHealth).toEqual(enemy.type.maxHealth);
      expect(robotAt(1, 1)).toEqual(sniper);
    });
  });

  describe('MegaHunter', () => {
    it('moves towards enemy', () => {
      const mega = createTeamWithRobotAndPlaceOnMap('megahunter', false, 1, 1);
      createTeamWithRobotAndPlaceOnMap('totter', true, 1, 5);
      mega.takeTurn(map);
      expect(robotAt(1, 2)).toEqual(mega);
    });

    it('when defeated will divide into hunters', () => {
      const mega = createTeamWithRobotAndPlaceOnMap('megahunter', false, 2, 2);
      const team = mega.team;
      createGameState([team], 25);
      mega.receiveDamage('test', 99, map);

      for (const [x, y] of [[1, 2], [2, 1], [2, 2], [2, 3], [3, 2]]) {
        expect(robotAt(x, y)?.type.typeName).toEqual('hunter');
      }
      expect(team.robots.length).toEqual(5);
    });

    it('only places hunters to tiles next to MegaHunter that are free', () => {
      const mega = createTeamWithRobotAndPlaceOnMap('megahunter', false, 2, 2);
      createTeamWithRobotAndPlaceOnMap('crate', true, 2, 3);
      const wall = map.getAreaByCoord(createCoord(1, 2));
      if (wall) wall.isWall = true;
      const team = mega.team;
      createGameState([team], 25);
      mega.receiveDamage('test', 99, map);
      expect(robotAt(1, 2)).toEqual(null);
      expect(robotAt(2, 1)?.type.typeName).toEqual('hunter');
      expect(robotAt(2, 3)?.type.typeName).toEqual('crate');
      expect(robotAt(2, 2)?.type.typeName).toEqual('hunter');
      expect(robotAt(3, 2)?.type.typeName).toEqual('hunter');
      expect(team.robots.length).toEqual(3);
    });
  });

  describe('Hackram', () => {
    it('converts the rammed enemy and removes it from its old team', () => {
      const hackram = createTeamWithRobotAndPlaceOnMap('hackram', false, 1, 1);
      const enemy = createTeamWithRobotAndPlaceOnMap('crate', true, 1, 5);
      const enemyTeam = enemy.team;
      hackram.takeTurn(map);
      expect(enemy.team).toBe(hackram.team);
      expect(enemyTeam.robots).not.toContain(enemy);
      expect(hackram.team.robots).toContain(enemy);
    });
  });
});

describe('Robot serialization', () => {
  it('JSON output includes $state-backed health', () => {
    const registry = createRobotRegistry({ graphics: { drawLazer: vi.fn() }, scheduler: () => undefined });
    const bot = registry.createRobotUsingTypeName('box');
    bot.receiveDamage('test', 1);
    expect(JSON.parse(JSON.stringify(bot))).toEqual({ typeName: 'box', currentHealth: bot.type.maxHealth - 1 });
  });
});
