import { add } from '../battlelog.svelte';
import type { AreaMap, Scheduler } from '../area.svelte';
import { getGameSpeed } from '../settings';
import type { Robot as RobotInterface, RobotType, Team } from '../types';

const defaultScheduler: Scheduler = (callback, delayMs) => {
  setTimeout(callback, delayMs);
};

/**
 * A robot on the battle field. Mutable fields are $state so templates update on change.
 * Timed animation flags are cleared through the injected scheduler. */
export class Robot implements RobotInterface {
  stunned = $state(0);
  typeName: string;
  destroyed = $state(false);
  currentHealth = $state(0);
  damaged = $state(0);
  shield = $state(0);
  myTurn = $state(false);
  beingHealed = $state(false);
  hacked = $state<boolean | undefined>();
  team!: Team;

  constructor(
    public type: RobotType,
    private scheduler: Scheduler = defaultScheduler,
  ) {
    this.typeName = type.typeName;
    this.currentHealth = type.maxHealth;
  }

  private afterAnimationDelay(callback: () => void): void {
    this.scheduler(callback, 100 * getGameSpeed());
  }

  animate(): void {
    this.myTurn = true;
    this.afterAnimationDelay(() => {
      this.myTurn = false;
    });
  }

  takeTurn(map: AreaMap): void {
    this.animate();
    if (this.stunned < 1) {
      this.type.takeTurn(this, map, this.team);
    } else {
      add(this.type.typeName + ' is stunned and skips the turn');
      this.stunned -= 1;
      if (this.type.typeName == 'multiplicator') {
        this.type.reduceLifeSpan?.(this, map, this.team);
      }
    }
  }

  setTeam(team: Team): void {
    this.team = team;
  }

  getTypeClass(): string {
    const postfix = this.team.isEnemy ? '_enemy' : '';
    const turnClass = this.myTurn ? ' robot_animated' : '';
    return this.type.typeName + postfix + turnClass;
  }

  receiveDamage(source: string, damage: number, map?: unknown, sourceBot?: RobotInterface, melee?: boolean): void {
    if (this.destroyed) return;
    if (this.shield > 0) {
      this.shield--;
      return;
    }
    this.currentHealth = Math.max(0, this.currentHealth - damage);
    add(this.type.typeName + ' receives ' + damage + ' damage from ' + source);
    if (sourceBot && this.type.receiveDamageEffect) {
      this.type.receiveDamageEffect(sourceBot, damage, map as AreaMap | undefined, melee);
    }
    if (this.currentHealth <= 0) {
      add(this.type.typeName + ' is destroyed');
      this.destroyed = true;
      if (this.type.destroyEffect) this.type.destroyEffect(this, map as AreaMap, this.team);
    }
    this.damaged = damage;
    this.afterAnimationDelay(() => {
      this.damaged = 0;
    });
  }

  receiveHealing(source: string, heal: number): void {
    this.destroyed = false;
    this.currentHealth = Math.min(this.type.maxHealth, this.currentHealth + heal);
    add(source + ' heals ' + this.type.typeName + ' for ' + heal + ' health');
    this.beingHealed = true;
    this.afterAnimationDelay(() => {
      this.beingHealed = false;
    });
  }

  /**
   * $state fields live behind prototype accessors, so JSON.stringify would skip them.
   * Saves only need the type and health (see PlayerSave in player.ts).
   */
  toJSON(): { typeName: string; currentHealth: number } {
    return { typeName: this.typeName, currentHealth: this.currentHealth };
  }

  isInjured(): boolean {
    return this.currentHealth < this.type.maxHealth;
  }

  calculatePercentageOfHealth(): number {
    return Math.round((this.currentHealth / this.type.maxHealth) * 100);
  }

  stun(stunTime: number): void {
    this.stunned = stunTime;
  }

  cleanEffects(): void {
    this.stunned = 0;
    this.shield = 0;
  }

  resetHealth(): void {
    this.currentHealth = this.type.maxHealth;
  }

  reset(): void {
    this.cleanEffects();
    this.resetHealth();
  }
}
