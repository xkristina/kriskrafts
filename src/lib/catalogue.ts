import { keychains, planter, tote, totePhotos, zipperPouch } from "@/content/shop";

/** One orderable piece. The shop lists stay the only place products and prices are edited. */
export type CatalogueItem = {
  sku: string;
  name: string;
  category: "Keychains" | "Planters" | "Totes" | "Pouches";
  price: number;
  /** Can be made again after it sells out. Hand-painted pieces can't. */
  madeToOrder: boolean;
  active: boolean;
  photo?: string | undefined;
};

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildCatalogue(): CatalogueItem[] {
  const items: CatalogueItem[] = [];
  for (const product of keychains) {
    const looks = [
      { style: product.style, photo: product.photo },
      ...(product.otherStyles ?? []).map(({ style, photo }) => ({ style, photo })),
    ];
    for (const look of looks) {
      const name = look.style ? `${product.name} (${look.style})` : product.name;
      items.push({
        sku: `keychain-${slug(name)}`,
        name,
        category: "Keychains",
        price: product.price,
        madeToOrder: true,
        active: !product.comingSoon,
        photo: look.photo,
      });
    }
  }
  items.push({
    sku: "planter",
    name: "Planter",
    category: "Planters",
    price: planter.price,
    madeToOrder: true,
    active: !planter.comingSoon,
    photo: planter.photo,
  });
  for (const { label, photo } of totePhotos) {
    items.push({
      sku: `tote-${slug(label)}`,
      name: `${label} tote`,
      category: "Totes",
      price: tote.price,
      madeToOrder: false,
      active: !tote.comingSoon,
      photo,
    });
  }
  items.push({
    sku: "zipper-pouch",
    name: "Zipper pouch",
    category: "Pouches",
    price: zipperPouch.price,
    madeToOrder: false,
    active: !zipperPouch.comingSoon,
    photo: zipperPouch.photo,
  });
  return items;
}

export const photoBySku = new Map(buildCatalogue().map((item) => [item.sku, item.photo]));
