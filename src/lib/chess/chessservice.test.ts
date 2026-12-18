import { describe, expect, it } from 'vitest';
import { createPosition, getNewChess, getPiece } from './chessservice';

describe('chessservice', () => {
  it('creates a new game with white to move and 20 opening moves', () => {
    const chess = getNewChess();
    expect(chess.turnOfWhite).toBe(true);
    expect(chess.allowedMoves).toHaveLength(20);
  });

  it('exposes the Piece helpers', () => {
    const piece = getPiece();
    expect(piece.createQueen(true)).toBeGreaterThan(0);
    expect(piece.createQueen(false)).toBeLessThan(0);
  });

  it('creates positions', () => {
    const position = createPosition(3, 4);
    expect(position.x).toBe(3);
    expect(position.y).toBe(4);
  });
});
