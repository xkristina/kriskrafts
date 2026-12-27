import type { ShapeName } from "@/lib/shapes";
import { galleryOnly, keychains, planters, type Look, type Tone } from "@/content/shop";

export type GalleryPiece = {
  id: string;
  name: string;
  style?: string;
  /** Missing when the piece isn't priced yet. */
  price?: number;
  group: string;
  tone: Tone;
  look: Look;
};

function piece(
  base: { name: string; price?: number; group: string },
  look: Look & { style?: string },
): GalleryPiece {
  const tone = look.tone ?? "lilac";
  const shape: ShapeName | undefined = look.cutout;
  return {
    id: shape ?? [base.name, look.style].filter(Boolean).join("-"),
    name: base.name,
    group: base.group,
    tone,
    look: { ...look, tone },
    ...(look.style ? { style: look.style } : {}),
    ...(base.price === undefined ? {} : { price: base.price }),
  };
}

/** Everything with a picture, one entry per colour, straight from the shop list. */
export function galleryPieces(): GalleryPiece[] {
  const groups = new Map<string, GalleryPiece[]>();
  const add = (item: GalleryPiece) =>
    groups.set(item.group, [...(groups.get(item.group) ?? []), item]);

  for (const product of keychains) {
    if (product.comingSoon) continue;
    const base = { name: product.name, price: product.price, group: product.group ?? "More" };
    for (const look of [product, ...(product.otherStyles ?? [])]) {
      if (look.photo || look.cutout) add(piece(base, look));
    }
  }
  for (const extra of galleryOnly) add(piece({ name: extra.name, group: "More" }, extra));
  for (const product of planters) {
    if (product.comingSoon) continue;
    const base = { name: /vase|planter/i.test(product.name) ? product.name : `${product.name} planter`, price: product.price, group: "Planters" };
    for (const look of [product, ...(product.otherStyles ?? [])]) {
      if (look.photo || look.cutout) add(piece(base, look));
    }
  }

  // Deal them out one group at a time, so neighbours on the wall look different.
  const piles = [...groups.values()];
  const longest = Math.max(0, ...piles.map((pile) => pile.length));
  return Array.from({ length: longest }, (_, i) =>
    piles.flatMap((pile) => pile.slice(i, i + 1)),
  ).flat();
}
