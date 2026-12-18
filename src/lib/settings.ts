const gameSpeedMultipliers = [0.5, 1.0, 1.5, 2.0, 2.5];

let selectedGameSpeed = gameSpeedMultipliers[2];

export function getGameSpeed(): number {
  return selectedGameSpeed;
}

export function getSpeedOptions(): number[] {
  return gameSpeedMultipliers;
}

export function canDecreaseSpeed(): boolean {
  return gameSpeedMultipliers.indexOf(selectedGameSpeed) < gameSpeedMultipliers.length - 1;
}

export function canIncreaseSpeed(): boolean {
  return gameSpeedMultipliers.indexOf(selectedGameSpeed) > 0;
}

/** Legacy semantics: decreasing moves to the next higher multiplier. */
export function decreaseSpeed(): void {
  if (canDecreaseSpeed()) {
    selectedGameSpeed = gameSpeedMultipliers[gameSpeedMultipliers.indexOf(selectedGameSpeed) + 1];
  }
}

export function increaseSpeed(): void {
  if (canIncreaseSpeed()) {
    selectedGameSpeed = gameSpeedMultipliers[gameSpeedMultipliers.indexOf(selectedGameSpeed) - 1];
  }
}

/** Restores the default speed (for tests and new games). */
export function resetSpeed(): void {
  selectedGameSpeed = gameSpeedMultipliers[2];
}
