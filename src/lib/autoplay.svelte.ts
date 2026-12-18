/**
 * Repeats `step` every `intervalMs` while running. Replaces the legacy $interval auto-play loops.
 * The interval stops by itself once `isOver` returns true. Call `dispose` (or `stop`) from
 * onDestroy or an $effect teardown so no timer outlives the component.
 */
export interface AutoPlay {
  readonly running: boolean;
  start(): void;
  stop(): void;
  dispose(): void;
}

export function createAutoPlay(step: () => void, intervalMs: number, isOver: () => boolean = () => false): AutoPlay {
  let running = $state(false);
  let handle: ReturnType<typeof setInterval> | undefined;

  function stop(): void {
    if (handle !== undefined) clearInterval(handle);
    handle = undefined;
    running = false;
  }

  function start(): void {
    if (handle !== undefined || isOver()) return;
    running = true;
    handle = setInterval(() => {
      if (isOver()) {
        stop();
        return;
      }
      step();
      if (isOver()) stop();
    }, intervalMs);
  }

  return {
    get running() {
      return running;
    },
    start,
    stop,
    dispose: stop,
  };
}
