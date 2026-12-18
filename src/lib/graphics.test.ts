import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Area } from './area.svelte';
import { createGraphics } from './graphics';
import { getGameSpeed } from './settings';

function rect(left: number, top: number): DOMRect {
  return { left, top, right: left, bottom: top, width: 50, height: 50, x: left, y: top } as DOMRect;
}

describe('graphics', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML =
      '<table class="game"><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr></table>';
    document.querySelectorAll('table.game tr').forEach((tr, y) => {
      tr.querySelectorAll('td').forEach((td, x) => {
        td.getBoundingClientRect = () => rect(x * 50 + 10, y * 50 + 20);
      });
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('draws a vertical beam and removes it after the timeout', () => {
    createGraphics().drawLazer(new Area(1, 2), new Area(1, 0));
    const beam = document.querySelector('div.lazer-beam') as HTMLElement;
    expect(beam).not.toBeNull();
    expect(beam.style.left).toEqual('85px');
    expect(beam.style.top).toEqual('45px');
    expect(beam.style.width).toEqual('4px');
    expect(beam.style.height).toEqual('125px');
    vi.advanceTimersByTime(100 * getGameSpeed() - 1);
    expect(document.querySelector('div.lazer-beam')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.querySelector('div.lazer-beam')).toBeNull();
  });

  it('draws a horizontal beam', () => {
    createGraphics().drawLazer(new Area(2, 1), new Area(0, 1));
    const beam = document.querySelector('div.lazer-beam') as HTMLElement;
    expect(beam.style.left).toEqual('35px');
    expect(beam.style.top).toEqual('95px');
    expect(beam.style.width).toEqual('125px');
    expect(beam.style.height).toEqual('4px');
  });

  it('uses the injected timer with the game speed delay', () => {
    const timer = vi.fn();
    createGraphics(timer).drawLazer(new Area(0, 0), new Area(2, 0));
    expect(timer).toHaveBeenCalledWith(expect.any(Function), 100 * getGameSpeed());
  });

  it('does nothing when the table or cell is missing', () => {
    expect(() => createGraphics().drawLazer(new Area(0, 0), new Area(9, 9))).not.toThrow();
    document.body.innerHTML = '';
    expect(() => createGraphics().drawLazer(new Area(0, 0), new Area(1, 0))).not.toThrow();
    expect(document.querySelector('div.lazer-beam')).toBeNull();
  });
});
