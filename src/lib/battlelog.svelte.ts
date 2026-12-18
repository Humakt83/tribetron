export class BattleLog {
  log = $state<string[]>([]);

  add(message: string): void {
    this.log.unshift(message + '\n');
  }

  reset(): void {
    this.log = [];
  }
}

const battleLog = new BattleLog();

export function getLog(): BattleLog {
  return battleLog;
}

export function add(message: string): void {
  battleLog.add(message);
}
