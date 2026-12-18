import { describe, expect, it } from 'vitest';
import type { Chess } from 'jschessrulz';
import { createAI, evaluateBoard, type ScoredMove } from './ai';
import { createPosition, getNewChess, getPiece } from './chessservice';

const snapshot = (chess: Chess): string => JSON.stringify(chess.board);
const scores = (moves: ScoredMove[]): number[] => moves.map((m) => m.calculatedScore as number);

describe('evaluateBoard', () => {
  it('scores the initial board as 0', () => {
    expect(evaluateBoard(getNewChess().board)).toBe(0);
  });
});

describe('createAI', () => {
  it('creates an AI for white or black', () => {
    expect(createAI(true).black).toBe(true);
    expect(createAI(false).black).toBe(false);
  });

  it('uses depth 3 and 20 evaluated moves', () => {
    const ai = createAI(true);
    expect(ai.depth).toEqual(3);
    expect(ai.evalueNBestMoves).toEqual(20);
  });
});

describe('topMoves', () => {
  it('returns at most 20 moves, each with a calculated score', () => {
    const moves = createAI(false).topMoves(getNewChess());
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.length).toBeLessThan(21);
    for (const move of moves) expect(typeof move.calculatedScore).toEqual('number');
  });

  it('returns moves sorted ascending by score for white', () => {
    const s = scores(createAI(false).topMoves(getNewChess()));
    for (let i = 1; i < s.length; i++) expect(s[i]! >= s[i - 1]!).toBe(true);
  });

  it('returns moves sorted ascending by score for black', () => {
    const s = scores(createAI(true).topMoves(getNewChess()));
    for (let i = 1; i < s.length; i++) expect(s[i]! >= s[i - 1]!).toBe(true);
  });

  it('picks different ends of the score range for white and black', () => {
    const chess = getNewChess();
    const white = scores(createAI(false).topMoves(chess));
    const black = scores(createAI(true).topMoves(chess));
    expect(white[white.length - 1]! >= black[0]!).toBe(true);
  });

  it('limits the result to evalueNBestMoves', () => {
    const ai = createAI(false);
    ai.evalueNBestMoves = 5;
    expect(ai.topMoves(getNewChess())).toHaveLength(5);
  });
});

describe('pickBestMove', () => {
  it('returns a move with a calculated score at depth 1', () => {
    const ai = createAI(false);
    ai.depth = 1;
    const move = ai.pickBestMove(getNewChess());
    expect(move).toBeDefined();
    expect(typeof move?.calculatedScore).toEqual('number');
  });

  it('picks the highest scored top move for white', () => {
    const chess = getNewChess();
    const ai = createAI(false);
    ai.depth = 1;
    const move = ai.pickBestMove(chess);
    expect(move?.calculatedScore).toEqual(Math.max(...scores(ai.topMoves(chess))));
  });

  it('picks the lowest scored top move for black', () => {
    const chess = getNewChess();
    const ai = createAI(true);
    ai.depth = 1;
    const move = ai.pickBestMove(chess);
    expect(move?.calculatedScore).toEqual(Math.min(...scores(ai.topMoves(chess))));
  });

  it('does not change the board when searching deeper', () => {
    const chess = getNewChess();
    const before = snapshot(chess);
    const ai = createAI(false);
    ai.depth = 2;
    ai.evalueNBestMoves = 3;
    expect(ai.pickBestMove(chess)).toBeDefined();
    expect(snapshot(chess)).toEqual(before);
  });

  it('captures a free queen at depth 1', () => {
    const chess = getNewChess();
    const piece = getPiece();
    // Clear the board, then place a white rook, a black queen on its file, and both kings.
    chess.board = Array.from({ length: 8 }, () => new Array<number>(8).fill(0));
    chess.board[7]![0] = piece.createRook(true);
    chess.board[3]![0] = piece.createQueen(false);
    chess.board[7]![4] = piece.createKing(true);
    chess.board[0]![4] = piece.createKing(false);
    chess.turnOfWhite = true;
    chess.madeMoves = [];
    chess.setAllowedMoves();
    const ai = createAI(false);
    ai.depth = 1;
    const move = ai.pickBestMove(chess);
    expect(move?.position).toEqual(createPosition(0, 3));
    expect(move?.originalPosition).toEqual(createPosition(0, 7));
  });
});

describe('playTurn', () => {
  it('makes a move for white on a new board', () => {
    const chess = getNewChess();
    const before = snapshot(chess);
    const ai = createAI(false);
    ai.depth = 1;
    ai.playTurn(chess);
    expect(snapshot(chess)).not.toEqual(before);
    expect(chess.aiTurn).toBe(false);
  });

  it('makes a move for black after white has moved', () => {
    const chess = getNewChess();
    const white = createAI(false);
    const black = createAI(true);
    white.depth = 1;
    black.depth = 1;
    white.playTurn(chess);
    const afterWhite = snapshot(chess);
    black.playTurn(chess);
    expect(snapshot(chess)).not.toEqual(afterWhite);
  });

  it('does nothing when there are no moves', () => {
    const chess = getNewChess();
    chess.allowedMoves = [];
    const before = snapshot(chess);
    createAI(false).playTurn(chess);
    expect(snapshot(chess)).toEqual(before);
    expect(chess.turnOfWhite).toBe(true);
  });
});
