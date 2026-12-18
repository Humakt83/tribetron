// jschessrulz ships a d.ts that omits the runtime exports (Chess, Piece, Position).
// This ambient declaration describes the API as used by the legacy code.
declare module 'jschessrulz' {
  export interface Move {
    position: Position;
    originalPosition: Position;
    boardAfterMove: number[][];
    effect(): void;
    [key: string]: unknown;
  }

  export class Position {
    constructor(x: number, y: number);
    x: number;
    y: number;
    newPosition(xModifier: number, yModifier: number): Position;
  }

  export class Chess {
    constructor();
    board: number[][];
    aiTurn: boolean;
    madeMoves: Move[];
    setAllowedMoves(): void;
    turnOfWhite: boolean;
    pawnIsLeveled: boolean;
    allowedMoves: Move[];
    getSlot(position: Position): number;
    movePiece(from: Position, to: Position): void;
    makeMove(move: Move, doNotSetMoves?: boolean): void;
    undoMove(doNotSetMoves?: boolean): void;
    boardAfterMove(from: Position, to: Position): number[][];
    isPositionInsideBoard(position: Position): boolean;
    getPieces(whitePieces: boolean): number[];
    isMovable(x: number, y: number): boolean;
    canSetSelected(x: number, y: number): boolean;
    setSelected(x: number, y: number): void;
    isStaleMate: boolean;
    isCheckMate: boolean;
    isGameOver: boolean;
  }

  export const Piece: {
    createPawn(whitePiece: boolean): number;
    createBishop(whitePiece: boolean): number;
    createKnight(whitePiece: boolean): number;
    createRook(whitePiece: boolean): number;
    createQueen(whitePiece: boolean): number;
    createKing(whitePiece: boolean): number;
    getMoves(piece: number, position: Position, chess: Chess): Move[];
    getCssName(piece: number): string;
  };
}
