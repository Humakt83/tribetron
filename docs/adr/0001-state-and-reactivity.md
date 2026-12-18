# ADR 0001: State and reactivity

Status: accepted (Phase 3, issue #7)

## Decision

Use Svelte 5 runes, with `$state` fields on the existing domain classes. Classes that hold reactive state live in `.svelte.ts` files (`game.svelte.ts`, `area.svelte.ts`, `battlelog.svelte.ts`, `robots/robot.svelte.ts`, `autoplay.svelte.ts`). Import them with the `.svelte` suffix, for example `'./game.svelte'`.

| Class | Reactive fields |
| --- | --- |
| `Robot` | `stunned`, `destroyed`, `currentHealth`, `damaged`, `shield`, `myTurn`, `beingHealed`, `hacked` |
| `GameState` | `robotTurn`, `round`, `robotQueue` |
| `Area` | `robot`, `trap`, `loot`, `explosion`, `bigExplosion`, `nuke` |
| `BattleLog` | `log` |

The spike in `src/spike/BattleSpike.svelte` ports a game with box and hunter robots and renders health, turn, round and log. `src/spike/BattleSpike.test.ts` checks that the DOM updates after `robot.receiveDamage` and `game.nextRobot`.

## Alternatives considered

- **Svelte stores** (`writable`). Every field would need wrapping and `$` subscriptions, and the game logic would call `.update()`/`.set()` everywhere. Rejected: invasive for logic that is plain mutation.
- **Explicit version signal** (a counter bumped after each mutation, read by templates). Keeps classes untouched, but every mutation site must remember to bump it, and it re-renders everything that reads it. Rejected: easy to forget, coarse updates.
- **Wrap whole instances in `$state(...)`**. Does not work for class instances, see below.

## Caveats

- **Deep proxy.** `$state` proxies plain objects and arrays, but not class instances. A `$state` field that holds a `Robot` keeps identity, but one that holds a plain object (such as the test doubles in `testdoubles.ts`) would be wrapped in a proxy, so `area.robot === robot` fails. Fields that hold entity references use `$state.raw` (`Area.robot`, `Area.trap`, `Area.loot`, `GameState.robotQueue`). A raw array is not tracked on mutation, so `addBotToQueue` and `removeBotFromQueue` replace the array instead of calling `unshift`/`splice`.
- **Serialization.** `$state` class fields are stored behind prototype accessors, so `JSON.stringify` no longer sees them. `Robot` has a `toJSON()` that returns `typeName` and `currentHealth`, which is what the save schema reads.
- **Runes outside components.** They only compile in `.svelte.ts` files. `src/lib/purity.test.ts` still applies to them (no `window` or `document`).
- Mutations made inside a `setTimeout` (animation flag resets) are tracked like any other, because the tracking is in the field setter.

## Timers

`$timeout` and `$interval` become `setTimeout` and `setInterval`.

- Animation flag resets in `Robot` and `Area` keep using the injected `Scheduler` (default `setTimeout`). The callbacks only reset flags and need no cleanup.
- Loops use `createAutoPlay(step, intervalMs, isOver)` from `src/lib/autoplay.svelte.ts`. It exposes `running` (`$state`), `start()`, `stop()` and `dispose()`. It uses `setInterval`, stops itself when `isOver()` is true, and refuses to start a second interval. Components call `dispose` from `onDestroy` (or return it from an `$effect`) so no interval outlives the component. This replaces the `$interval` auto-play with cancel in `battlecontroller.js` and `rumblecontroller.js`.
- Tests use `vi.useFakeTimers()` and cover cleanup on unmount.
