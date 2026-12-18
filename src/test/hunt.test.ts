import { describe, expect, it } from "vitest";

import { clues, hunt } from "@/content/hunt";
import {
  BOUNDS,
  directionTo,
  distanceMetres,
  places,
  project,
  tileRect,
  unproject,
} from "@/lib/devon-house";

describe("Devon House map", () => {
  it("converts GPS to map units and back", () => {
    const spot = { lat: 18.0141, lng: -76.7908 };
    const back = unproject(project(spot));
    expect(back.lat).toBeCloseTo(spot.lat, 7);
    expect(back.lng).toBeCloseTo(spot.lng, 7);
  });

  it("measures real distances", () => {
    // 0.001 degrees of latitude is about 111 m.
    const a = project({ lat: 18.014, lng: -76.79 });
    const b = project({ lat: 18.015, lng: -76.79 });
    expect(distanceMetres(a, b)).toBeGreaterThan(110);
    expect(distanceMetres(a, b)).toBeLessThan(112);
    expect(directionTo(a, b)).toBe("north");
    expect(directionTo(b, a)).toBe("south");
  });

  it("lines real map tiles up with the drawing", () => {
    // Tile 19/150310/235464 covers the mansion.
    const { size, originX, originY } = tileRect(19);
    expect(size).toBe(256);
    expect(originX + 150310 * size).toBeCloseTo(365.8, 0);
    expect(originY + 235464 * size).toBeCloseTo(376.7, 0);
  });

  it("keeps every place on the map", () => {
    for (const { point } of places) {
      expect(point.x).toBeGreaterThan(BOUNDS.x);
      expect(point.x).toBeLessThan(BOUNDS.x + BOUNDS.width);
      expect(point.y).toBeGreaterThan(BOUNDS.y);
      expect(point.y).toBeLessThan(BOUNDS.y + BOUNDS.height);
    }
  });
});

describe("Hunt schedule", () => {
  it("runs the clues in order, inside the hunt hours, with a spot for each", () => {
    const times = clues.map((clue) => Date.parse(clue.at));
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(times[0]).toBe(Date.parse(hunt.start));
    expect(times.at(-1)).toBeLessThan(Date.parse(hunt.end));
    for (const clue of clues) {
      expect(clue.place === "booth" || places.some((place) => place.id === clue.place)).toBe(true);
    }
  });
});
