import PF from 'pathfinding';
import { Chess, Piece, Position } from 'jschessrulz';
import { expect, test } from 'vitest';

test('pathfinding finds a path on a grid through ESM interop', () => {
  const grid = new PF.Grid(3, 3);
  grid.setWalkableAt(1, 0, false);
  grid.setWalkableAt(1, 1, false);
  const path = new PF.BestFirstFinder().findPath(0, 0, 2, 0, grid);
  expect(path[0]).toEqual([0, 0]);
  expect(path[path.length - 1]).toEqual([2, 0]);
  expect(path.length).toBeGreaterThan(3);
});

test('jschessrulz exposes Chess, Piece and Position', () => {
  const chess = new Chess();
  expect(chess.turnOfWhite).toBe(true);
  expect(Piece.createPawn(true)).toBeTypeOf('number');
  expect(new Position(1, 2).x).toBe(1);
});
