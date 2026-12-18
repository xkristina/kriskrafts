import { describe, expect, it } from "vitest";

import { heatFor } from "@/lib/heat";

describe("warmer or colder", () => {
  it("heats up as people get closer", () => {
    expect([400, 120, 60, 30, 5, 0].map(heatFor)).toEqual([0, 1, 2, 3, 4, 4]);
  });
});
