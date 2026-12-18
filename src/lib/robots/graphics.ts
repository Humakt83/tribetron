import type { Area } from '../area.svelte';

/** Draws effects on the battle field. Injected into robot types so specs can mock it. */
export interface GraphicsUtil {
  drawLazer(fromArea: Area, toArea: Area): void;
}

/** GraphicsUtil that draws nothing, for headless use. */
export const noGraphics: GraphicsUtil = {
  drawLazer: () => undefined,
};
