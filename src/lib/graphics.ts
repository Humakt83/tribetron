import type { Area } from './area.svelte';
import { getGameSpeed } from './settings';
import type { GraphicsUtil } from './robots/graphics';

export type TimerFn = (callback: () => void, ms: number) => unknown;

const OFFSET = 25;
const BEAM_THICKNESS = 4;

function getTableCell(area: Area): HTMLElement | undefined {
  const row = document.querySelectorAll('table.game tr')[area.yCoord];
  return row?.querySelectorAll('td')[area.xCoord];
}

function createBeam(left: number, top: number, width: number, height: number): HTMLElement {
  const beam = document.createElement('div');
  beam.className = 'lazer-beam';
  beam.setAttribute(
    'style',
    `left: ${left}px; top: ${top}px; width: ${width}px; height: ${height}px;`,
  );
  return beam;
}

/** Draws a laser beam over the battle table. The timer is injectable for tests. */
export function createGraphics(timer: TimerFn = setTimeout): GraphicsUtil {
  return {
    drawLazer(fromArea: Area, toArea: Area): void {
      const fromCell = getTableCell(fromArea);
      const toCell = getTableCell(toArea);
      if (!fromCell || !toCell) return;
      const fromRect = fromCell.getBoundingClientRect();
      const toRect = toCell.getBoundingClientRect();
      let beam: HTMLElement;
      if (fromArea.xCoord === toArea.xCoord) {
        const left = fromRect.left + OFFSET;
        const top = Math.min(fromRect.top, toRect.top) + OFFSET + window.pageYOffset;
        const height = Math.abs(fromRect.top - toRect.top) + OFFSET;
        beam = createBeam(left, top, BEAM_THICKNESS, height);
      } else {
        const top = fromRect.top + OFFSET + window.pageYOffset;
        const left = Math.min(fromRect.left, toRect.left) + OFFSET;
        const width = Math.abs(fromRect.left - toRect.left) + OFFSET;
        beam = createBeam(left, top, width, BEAM_THICKNESS);
      }
      document.body.appendChild(beam);
      timer(() => beam.remove(), 100 * getGameSpeed());
    },
  };
}

export const graphics: GraphicsUtil = createGraphics();
