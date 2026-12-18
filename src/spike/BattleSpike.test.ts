import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import BattleSpike from './BattleSpike.svelte';
import { getGameState } from '../lib/game.svelte';
import { getLog } from '../lib/battlelog.svelte';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

test('DOM follows robot.receiveDamage', async () => {
  render(BattleSpike);
  const before = screen.getAllByTestId('health').map((el) => el.textContent);
  const game = getGameState()!;
  const robot = game.teams[0].robots[0];
  robot.receiveDamage('test', 1);
  await Promise.resolve();
  const after = screen.getAllByTestId('health').map((el) => el.textContent);
  expect(Number(after[0])).toBe(Number(before[0]) - 1);
  expect(screen.getByTestId('log').textContent).toContain('receives 1 damage from test');
});

test('DOM follows game.nextRobot', async () => {
  render(BattleSpike);
  const game = getGameState()!;
  expect(screen.getByTestId('turn').textContent).toBe('0');
  game.nextRobot();
  await Promise.resolve();
  expect(screen.getByTestId('turn').textContent).toBe('1');
  expect(getLog().log[0]).toContain('Turn of');
});

test('Step button advances the game', async () => {
  render(BattleSpike);
  await fireEvent.click(screen.getByRole('button', { name: 'Step' }));
  expect(getGameState()!.robotTurn).toBe(1);
  expect(screen.getByTestId('turn').textContent).toBe('1');
});

test('auto-play ticks and stops on unmount', async () => {
  const { unmount } = render(BattleSpike);
  await fireEvent.click(screen.getByRole('button', { name: 'Auto-play' }));
  await vi.advanceTimersByTimeAsync(1000);
  expect(getGameState()!.robotTurn).toBe(2);
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  unmount();
  vi.clearAllTimers();
  const turn = getGameState()!.robotTurn;
  await vi.advanceTimersByTimeAsync(5000);
  expect(getGameState()!.robotTurn).toBe(turn);
});
