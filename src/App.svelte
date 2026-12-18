<script lang="ts">
  import BattleSpike from './spike/BattleSpike.svelte';

  const title = 'Tribetron';
</script>

<main>
  <div class="title" role="img" aria-label={title}></div>
  <h1 class="sr-only">{title}</h1>
  <BattleSpike />
</main>
