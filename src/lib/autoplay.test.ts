import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAutoPlay } from './autoplay.svelte';

describe('createAutoPlay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('steps on every interval while running', () => {
    const step = vi.fn();
    const auto = createAutoPlay(step, 100);
    expect(auto.running).toBe(false);
    auto.start();
    expect(auto.running).toBe(true);
    vi.advanceTimersByTime(350);
    expect(step).toHaveBeenCalledTimes(3);
  });

  it('does not start twice', () => {
    const step = vi.fn();
    const auto = createAutoPlay(step, 100);
    auto.start();
    auto.start();
    vi.advanceTimersByTime(100);
    expect(step).toHaveBeenCalledTimes(1);
  });

  it('stop and dispose clear the timer', () => {
    const step = vi.fn();
    const auto = createAutoPlay(step, 100);
    auto.start();
    auto.stop();
    expect(auto.running).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    auto.start();
    auto.dispose();
    vi.advanceTimersByTime(1000);
    expect(step).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops itself when the game is over', () => {
    let over = false;
    const step = vi.fn(() => {
      over = step.mock.calls.length >= 2;
    });
    const auto = createAutoPlay(step, 100, () => over);
    auto.start();
    vi.advanceTimersByTime(1000);
    expect(step).toHaveBeenCalledTimes(2);
    expect(auto.running).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not start when already over', () => {
    const auto = createAutoPlay(vi.fn(), 100, () => true);
    auto.start();
    expect(auto.running).toBe(false);
  });
});
