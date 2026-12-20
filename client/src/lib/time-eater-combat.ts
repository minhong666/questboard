export const TIME_EATER_DODGE_RATE_PERCENT = 0;
export const TIME_EATER_SKIP_TURN_CHANCE_PERCENT = 10;

export function shouldTimeEaterSkipOpponentTurn(randomValue = Math.random()) {
  return (
    randomValue >= 0 && randomValue < TIME_EATER_SKIP_TURN_CHANCE_PERCENT / 100
  );
}
