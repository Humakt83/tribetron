import { getAbilityByName, wouldAttackDestroyBot } from './abilities';
import type { AreaMap } from './area.svelte';
import type { Team } from './types';

const imgPrefix = 'img/';
const imgPostfix = '.png';

export interface OpponentType {
  taunts: string[];
  helloMessage: string;
  intelligence: 'none' | 'low' | 'medium';
  name: string;
  image: string;
}

export type OpponentTypeConstructor = new () => OpponentType;

class NPE implements OpponentType {
  taunts = [
    'Null pointer exception',
    'Index out of array bounds',
    '...',
    'Undefined is not defined',
    'There is no message for this error',
    'An error occurred while displaying previous error',
    'User error - replace user',
    'No error occurred',
    'BlueScreen has performed an illegal operation',
  ];
  helloMessage = 'Hello World';
  intelligence = 'none' as const;
  name = 'NPE';
  image = imgPrefix + 'NPEopponent' + imgPostfix;
}

class Base implements OpponentType {
  taunts = [
    'All your base are belong to us',
    'Ha ha ha',
    'What you say!',
    'Somebody set up us the bomb',
    'Main screen turn on',
    'You have no chance to survive make your time',
    'Move `ZIG`',
    'For great justice',
  ];
  helloMessage = 'Evening gentlemen';
  intelligence = 'low' as const;
  name = 'Base';
  image = imgPrefix + 'baseopponent' + imgPostfix;
}

class Mega implements OpponentType {
  taunts = [
    'I’ll crush you with my bare hands!',
    'Why throw away your life so recklessly?',
    'We´ll see who´s ready for the scrap heap!',
    'I´ll reduce you to titanium fragments',
    'I´ve got morons on my team!',
  ];
  helloMessage = 'Peace through tyranny.';
  intelligence = 'medium' as const;
  name = 'Mega';
  image = imgPrefix + 'megaopponent' + imgPostfix;
}

const opponents: OpponentTypeConstructor[] = [NPE, Base, Mega];

export class Opponent {
  constructor(public type: OpponentType) {}

  playLowIntelligenceTurn(team: Team, map: AreaMap): void {
    const allies = map.findInjuredAllies(team, undefined, true);
    if (allies.length > 0 && allies[0].robot) {
      getAbilityByName('Repair')?.activate(this.type.name, allies[0].robot, map);
    } else {
      const targets = map.findOpponents(team);
      if (targets.length > 0 && targets[0].robot) {
        getAbilityByName('Attack')?.activate(this.type.name, targets[0].robot, map);
      }
    }
  }

  playMediumIntelligenceTurn(team: Team, map: AreaMap): void {
    const tryToUseTeleport = (): boolean => {
      const placeDangerousNextToOpponent = (typeName: string): boolean => {
        const dangerous = map.findAreaWithBotByTypeName(typeName, undefined, true);
        if (dangerous.length > 0) {
          const closest = map.findClosestOpponent(dangerous[0], team);
          if (closest && dangerous[0].calculateDistance(closest) > 2) {
            const target = map.findAreasCloseToArea(closest).find((area) => map.botCanBePlacedOnArea(area));
            if (target) {
              map.moveBot(dangerous[0], target);
              return true;
            }
          }
        }
        return false;
      };
      return (
        placeDangerousNextToOpponent('hottot') ||
        placeDangerousNextToOpponent('psycho') ||
        placeDangerousNextToOpponent('totter')
      );
    };
    const tryToStunDangerousOpponent = (source: string): boolean => {
      for (const typeName of ['titan', 'colossus', 'cannon']) {
        const found = map.findAreaWithOpponentsBotByTypeName(typeName, team);
        if (found.length > 0 && found[0].robot) {
          return getAbilityByName('Stun')?.activate(source, found[0].robot, true) ?? false;
        }
      }
      return false;
    };
    const destroyable = map
      .findOpponents(team)
      .find((area) => area.robot && wouldAttackDestroyBot(area.robot));
    if (destroyable?.robot) {
      getAbilityByName('Attack')?.activate(this.type.name, destroyable.robot, map);
    } else if (!tryToUseTeleport() && !tryToStunDangerousOpponent(this.type.name)) {
      this.playLowIntelligenceTurn(team, map);
    }
  }

  playTurn(team: Team, map: AreaMap): string {
    switch (this.type.intelligence) {
      case 'low':
        this.playLowIntelligenceTurn(team, map);
        break;
      case 'medium':
        this.playMediumIntelligenceTurn(team, map);
        break;
      default:
        break;
    }
    return this.type.taunts[Math.floor(Math.random() * this.type.taunts.length)];
  }
}

export function getOpponents(): OpponentTypeConstructor[] {
  return opponents;
}

export function getOpponentByName(name: string): OpponentTypeConstructor | undefined {
  return opponents.find((Type) => new Type().name === name);
}

export function createOpponent(Type: OpponentTypeConstructor): Opponent {
  return new Opponent(new Type());
}
