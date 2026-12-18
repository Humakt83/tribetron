import { beforeEach, describe, expect, it } from 'vitest';
import * as settings from './settings';

describe('settings', () => {
  beforeEach(() => settings.resetSpeed());

  it('defaults to speed 1.5', () => {
    expect(settings.getGameSpeed()).toBe(1.5);
    expect(settings.getSpeedOptions()).toEqual([0.5, 1, 1.5, 2, 2.5]);
  });

  it('decrease moves to higher multiplier until the end', () => {
    settings.decreaseSpeed();
    expect(settings.getGameSpeed()).toBe(2);
    settings.decreaseSpeed();
    expect(settings.getGameSpeed()).toBe(2.5);
    expect(settings.canDecreaseSpeed()).toBe(false);
    settings.decreaseSpeed();
    expect(settings.getGameSpeed()).toBe(2.5);
  });

  it('increase moves to lower multiplier until the start', () => {
    settings.increaseSpeed();
    settings.increaseSpeed();
    expect(settings.getGameSpeed()).toBe(0.5);
    expect(settings.canIncreaseSpeed()).toBe(false);
    settings.increaseSpeed();
    expect(settings.getGameSpeed()).toBe(0.5);
    expect(settings.canDecreaseSpeed()).toBe(true);
  });
});
