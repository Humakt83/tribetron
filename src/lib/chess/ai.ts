import type { Chess, Move } from 'jschessrulz';

export type ScoredMove = Move & { calculatedScore?: number };

const xMin = 0;
const yMin = 0;
const xMax = 7;
const yMax = 7;
const valuesForPiece = [50, 95, 95, 125, 240, 5000];

function getValueOfCoordX(coord: number): number {
  if (coord === 3 || coord === 4) return 6;
  if (coord === 2 || coord === 5) return 3;
  if (coord === 1 || coord === 6) return 1;
  return 0;
}

function getValueForPiece(piece: number, x: number, y: number): number {
  const valueOfCoordY = (coord: number): number => {
    if (piece === -1) return coord;
    if (piece === 1) return 7 - coord;
    return getValueOfCoordX(coord);
  };
  return (valuesForPiece[Math.abs(piece) - 1] ?? 0) + getValueOfCoordX(x) + valueOfCoordY(y);
}

export function evaluateBoard(board: number[][]): number {
  let score = 0;
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const slot = board[x]?.[y] ?? 0;
      if (slot > 0) score += getValueForPiece(slot, x, y);
      if (slot < 0) score -= getValueForPiece(slot, x, y);
    }
  }
  return score;
}

function calculateScoreOfTheMove(move: ScoredMove): number {
  const score = evaluateBoard(move.boardAfterMove);
  move.calculatedScore = score;
  return score;
}

const score = (move: ScoredMove): number => move.calculatedScore ?? 0;

export class ChessAI {
  black: boolean;
  depth: number;
  evalueNBestMoves: number;

  constructor(black: boolean, depth: number, evalueNBestMoves: number) {
    this.black = black;
    this.depth = depth;
    this.evalueNBestMoves = evalueNBestMoves;
  }

  topMoves(chess: Chess): ScoredMove[] {
    // Array.prototype.sort is stable, matching underscore's sortBy.
    const sorted = (chess.allowedMoves as ScoredMove[])
      .map((move) => ({ move, key: calculateScoreOfTheMove(move) }))
      .sort((a, b) => a.key - b.key)
      .map((entry) => entry.move);
    const n = this.evalueNBestMoves;
    if (n <= 0) return [];
    return this.black ? sorted.slice(0, n) : sorted.slice(-n);
  }

  pickBestMove(chess: Chess): ScoredMove | undefined {
    const topMoves = this.topMoves(chess);
    if (this.depth > 1) {
      const aiOpponent = new ChessAI(!this.black, this.depth - 1, this.evalueNBestMoves);
      for (const move of topMoves) {
        chess.makeMove(move);
        const reply = aiOpponent.pickBestMove(chess);
        // Underscore's min/max of an empty list gives +/-Infinity; the legacy code would then throw on undefined.
        move.calculatedScore = reply ? reply.calculatedScore : undefined;
        chess.undoMove();
      }
    }
    // First extreme wins on ties, like underscore's min/max.
    let best: ScoredMove | undefined;
    for (const move of topMoves) {
      if (best === undefined) best = move;
      else if (this.black ? score(move) < score(best) : score(move) > score(best)) best = move;
    }
    return best;
  }

  playTurn(chess: Chess): void {
    chess.aiTurn = true;
    const move = this.pickBestMove(chess);
    if (!move) return;
    chess.aiTurn = false;
    chess.makeMove(move);
  }
}

export function createAI(black: boolean): ChessAI {
  return new ChessAI(black, 3, 20);
}
