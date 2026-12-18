<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createMap } from '../lib/area.svelte';
  import { createAutoPlay } from '../lib/autoplay.svelte';
  import { getLog } from '../lib/battlelog.svelte';
  import { createGameState } from '../lib/game.svelte';
  import { noGraphics } from '../lib/robots/graphics';
  import { createRobotRegistry } from '../lib/robots/registry';
  import { createTeam } from '../lib/team';

  const registry = createRobotRegistry({ graphics: noGraphics });
  const typeNames = registry.getTypeNames();
  const map = createMap(8, 5);
  const log = getLog();
  log.reset();

  const mine = [registry.createRobotUsingTypeName('box'), registry.createRobotUsingTypeName('hunter')];
  const theirs = [registry.createRobotUsingTypeName('box'), registry.createRobotUsingTypeName('hunter')];
  const teams = [createTeam('Blue', mine, false, typeNames), createTeam('Red', theirs, true, typeNames)];
  map.tryToPlaceRobot(mine[0], { x: 1, y: 1 });
  map.tryToPlaceRobot(mine[1], { x: 1, y: 3 });
  map.tryToPlaceRobot(theirs[0], { x: 6, y: 1 });
  map.tryToPlaceRobot(theirs[1], { x: 6, y: 3 });
  const game = createGameState(teams, 30);

  let over = $state(false);

  function step(): void {
    if (game.isOver()) {
      over = true;
      return;
    }
    game.nextRobot().takeTurn(map);
    over = game.isOver();
  }

  const autoPlay = createAutoPlay(step, 500, () => game.isOver());
  onDestroy(autoPlay.dispose);

  const rows = Array.from({ length: map.height }, (_, y) => map.getAreasByRow(y));
</script>

<section class="spike">
  <h2>Battle spike</h2>
  <p>Round <span data-testid="round">{game.round}</span>, turn <span data-testid="turn">{game.robotTurn}</span></p>
  <table class="game">
    <tbody>
      {#each rows as row, y (y)}
        <tr>
          {#each row as area (area.xCoord)}
            <td>{area.isWall ? '#' : (area.robot?.type.typeName ?? '')}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <ul>
    {#each teams as team (team.name)}
      {#each team.robots as robot, i (i)}
        <li data-testid="robot">
          {team.name} {robot.type.typeName}: <span data-testid="health">{robot.currentHealth}</span>/{robot.type.maxHealth}
          {#if robot.destroyed}(destroyed){/if}
        </li>
      {/each}
    {/each}
  </ul>
  <button onclick={step} disabled={over}>Step</button>
  <button onclick={() => (autoPlay.running ? autoPlay.stop() : autoPlay.start())} disabled={over}>
    {autoPlay.running ? 'Stop auto-play' : 'Auto-play'}
  </button>
  {#if over}<p>Game over</p>{/if}
  <pre data-testid="log">{log.log.slice(0, 10).join('')}</pre>
</section>
