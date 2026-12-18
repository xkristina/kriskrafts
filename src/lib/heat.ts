/** How close someone is to a tag, from 0 (freezing) to 4 (on fire). */
export type Heat = 0 | 1 | 2 | 3 | 4;

/** Metres from the edge of the hiding area at which each warmer level starts. */
const STEPS = [150, 90, 45, 15];

export const heatFor = (metresFromArea: number): Heat =>
  STEPS.filter((step) => metresFromArea <= step).length as Heat;
