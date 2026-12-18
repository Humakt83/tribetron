import type { Scheduler } from '../area.svelte';
import { getGameState } from '../game.svelte';
import type { Robot as RobotInterface, RobotFactory, RobotType } from '../types';
import { Bomb } from './bomb';
import { Box } from './box';
import { Cannon } from './cannon';
import { Cannoneer } from './cannoneer';
import { Colossus } from './colossus';
import { CombinatorAtomitum } from './combinatoratomitum';
import { CombinatorPlutan } from './combinatorplutan';
import { Crate } from './crate';
import { Destructor } from './destructor';
import { Disablor } from './disablor';
import { Doctor } from './doctor';
import { Emanator } from './emanator';
import type { GraphicsUtil } from './graphics';
import { Hacker } from './hacker';
import { Hackram } from './hackram';
import { HotTot } from './hottot';
import { Hunter } from './hunter';
import { Kamikaze } from './kamikaze';
import { Lazor } from './lazor';
import { Medic } from './medic';
import { MegaHunter } from './megahunter';
import { Multiplicator } from './multiplicator';
import { Nuka } from './nuka';
import { Psycho } from './psycho';
import { PsychoMedic } from './psychomedic';
import { Quicko } from './quicko';
import { Radiator } from './radiator';
import { Robot } from './robot.svelte';
import type { GameStateQueue, RobotDeps, RobotTypeConstructor } from './robottype';
import { Sniper } from './sniper';
import { Spike } from './spike';
import { StrongBox } from './strongbox';
import { Tauron } from './tauron';
import { Titan } from './titan';
import { Totter } from './totter';
import { Trapper } from './trapper';
import { Trasher } from './trasher';
import { Zipper } from './zipper';

/** All robot types in the order the shop and team counters list them. */
const robotTypes: readonly RobotTypeConstructor[] = [
  Hunter, Box, Medic, Totter, Radiator, Psycho, Crate, Zipper, Multiplicator, Cannoneer,
  Sniper, Hacker, Destructor, Trasher, PsychoMedic, HotTot, MegaHunter, Titan, Tauron, Colossus,
  CombinatorAtomitum, CombinatorPlutan, Disablor, Doctor, Emanator, Trapper, Cannon, Bomb, Lazor, Nuka,
  StrongBox, Spike, Hackram, Kamikaze, Quicko,
];

export interface RobotRegistryOptions {
  graphics: GraphicsUtil;
  /** Defaults to the module-level game state of game.ts. */
  gameState?: () => GameStateQueue | undefined;
  /** Schedules the animation flag resets of created robots. Defaults to setTimeout. */
  scheduler?: Scheduler;
}

export class RobotRegistry implements RobotFactory {
  private readonly deps: RobotDeps;
  private readonly scheduler?: Scheduler;

  constructor(options: RobotRegistryOptions) {
    this.scheduler = options.scheduler;
    this.deps = {
      graphics: options.graphics,
      gameState: options.gameState ?? getGameState,
      createRobotUsingTypeName: (typeName) => this.createRobotUsingTypeName(typeName),
    };
  }

  createRobot(type: RobotType): Robot {
    return new Robot(type, this.scheduler);
  }

  createAvatar(type: RobotType): Robot {
    return this.createRobot(type);
  }

  getTypes(): readonly RobotTypeConstructor[] {
    return robotTypes;
  }

  getTypesAsObjects(): RobotType[] {
    return robotTypes.map((Type) => new Type(this.deps));
  }

  getTypeNames(): string[] {
    return this.getTypesAsObjects().map((type) => type.typeName);
  }

  getDetails(botType: RobotType): string[] {
    const details: string[] = [];
    for (const [key, value] of Object.entries(botType)) {
      if (typeof value !== 'function' && key !== 'typeName' && key !== 'description') {
        details.push(value === true ? key : key + ': ' + value);
      }
    }
    return details;
  }

  createRobotUsingTypeName(typeName: string): RobotInterface {
    const type = this.getTypesAsObjects().find((candidate) => candidate.typeName === typeName);
    if (!type) throw new Error('Could not find bot type with typename: ' + typeName);
    return this.createRobot(type);
  }
}

export function createRobotRegistry(options: RobotRegistryOptions): RobotRegistry {
  return new RobotRegistry(options);
}
