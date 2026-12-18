import type { Player } from './types';

export interface Loot {
  name: string;
  cssName: string;
  baseValue: number;
  goal: boolean;
  pickupMessage: string;
  pickup(player: Player): void;
}

class Treasure implements Loot {
  baseValue = 50;
  goal = true;
  name = 'Treasure';
  cssName = 'treasure';
  pickupMessage = 'Treasure!';
  pickup(player: Player): void {
    player.money += this.baseValue;
  }
}

class Money implements Loot {
  baseValue = 5;
  goal = false;
  name = 'Money';
  cssName = 'money';
  pickupMessage = '+5 tribs';
  pickup(player: Player): void {
    player.money += this.baseValue;
  }
}

class Toolkit implements Loot {
  baseValue = 10;
  goal = false;
  name = 'Toolkit';
  cssName = 'toolkit';
  pickupMessage = '+ 10 hp';
  pickup(player: Player): void {
    player.avatar.receiveHealing(this.name, this.baseValue);
  }
}

const lootTypes: (new () => Loot)[] = [Treasure, Money, Toolkit];

export function getLootTypesAsObjects(): Loot[] {
  return lootTypes.map((Type) => new Type());
}
