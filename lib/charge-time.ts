const LOSSES = 0.9; // environ 10 % de pertes entre la borne et la batterie

export const kwhFromGrid = (energy: number) => energy / LOSSES;

/** Durée arrondie à la demi-heure, pour ne pas laisser croire à une précision irréaliste. */
export function chargeTime(energy: number, power: number): string {
  const halfHours = Math.max(1, Math.round((energy / (power * LOSSES)) * 2));
  const hours = Math.floor(halfHours / 2);
  return `${hours > 0 ? `${hours} h` : ""}${halfHours % 2 ? (hours > 0 ? " 30" : "30 min") : ""}`;
}
