import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { heroKeychains, keychains } from "@/content/shop";
import { galleryPieces } from "@/lib/gallery";
import { blendPoints } from "@/lib/shape-path";
import { shapes } from "@/lib/shapes";

describe("gallery", () => {
  const pieces = galleryPieces();

  it("gives every piece its own id", () => {
    expect(new Set(pieces.map((p) => p.id)).size).toBe(pieces.length);
  });

  it("has a picture file for every piece", () => {
    for (const { look } of pieces) {
      if (look.cutout) expect(existsSync(`public/products/cut/${look.cutout}.webp`)).toBe(true);
      if (look.photo) expect(existsSync(`public${look.photo}`)).toBe(true);
    }
  });

  it("uses outlines that can all morph into each other", () => {
    for (const { look } of pieces) if (look.cutout) expect(shapes[look.cutout]).toHaveLength(192);
  });

  it("only names real keychains in the hero", () => {
    for (const name of heroKeychains) expect(keychains.some((k) => k.name === name)).toBe(true);
  });

  it("blends between two outlines", () => {
    expect(blendPoints([0, 0], [10, 20], 0.5)).toEqual([5, 10]);
  });
});
