import { Chess, Piece, Position } from 'jschessrulz';

export function getNewChess(): Chess {
  return new Chess();
}

export function getPiece(): typeof Piece {
  return Piece;
}

export function createPosition(x: number, y: number): Position {
  return new Position(x, y);
}
