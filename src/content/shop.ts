/**
 * EDIT ME: every Kris Krafts product, price and photo lives in this file.
 *
 * - `price` is in Jamaican dollars, numbers only (800 shows as "J$800").
 * - `photo` is optional. Leave it out and the site shows a labelled
 *   "Photo coming soon" placeholder instead.
 * - To add a photo later: upload it in chat and ask for it to be added, or set
 *   `photo` to the picture's web address.
 */
export type Product = {
  name: string;
  price: number;
  description?: string;
  /** Optional small highlighted note, e.g. "More designs coming soon". */
  note?: string;
  photo?: string;
  /** Keychains only: which group it shows under on the site ("Patois", "Mood" or "More"). */
  group?: "Patois" | "Mood" | "More";
  /** Not available yet: the price is hidden and a "Coming soon" badge shows instead. */
  comingSoon?: boolean;
};

/** The keychain groups, in the order they show on the site. */
export const keychainGroups = ["Patois", "Mood", "More"] as const;

/** Photos for the three arches at the top of the homepage (all optional). */
export const heroPhotos: { planter?: string; keychain?: string; tote?: string } = {
  planter: "/products/hero-planter.jpg",
  keychain: "/products/hero-keychains.jpg",
};

export const keychains: Product[] = [
  { name: "Wah Gwaan", group: "Patois", price: 800, comingSoon: true },
  { name: "Yaad", group: "Patois", price: 800, comingSoon: true },
  { name: "Likkle But Tallawah", group: "Patois", price: 800, comingSoon: true },
  { name: "Nuh Watch Nuh Face", group: "Patois", price: 800, comingSoon: true },
  { name: "Goodie", group: "Patois", price: 800, photo: "/products/goodie.jpg" },
  { name: "Mi Dear", group: "Patois", price: 800, photo: "/products/mi-dear.jpg" },
  {
    name: "A Money Mi Want",
    group: "Patois",
    price: 800,
    photo: "/products/a-money-mi-want.jpg",
  },
  {
    name: "Mi Dear, lavender",
    group: "Patois",
    price: 800,
    photo: "/products/mi-dear-lavender.jpg",
  },
  { name: "Gweh", group: "Patois", price: 800, photo: "/products/gweh.jpg" },
  { name: "Maybe Later", group: "Mood", price: 800, comingSoon: true },
  { name: "Low Battery", group: "Mood", price: 800, photo: "/products/low-battery.jpg" },
  { name: "I'm Cooked", group: "Mood", price: 800, photo: "/products/im-cooked.jpg" },
  {
    name: "Head in the Clouds",
    group: "Mood",
    price: 800,
    photo: "/products/head-in-the-clouds.jpg",
  },
  { name: "Island map", group: "Patois", price: 800, photo: "/products/island-map.jpg" },
  { name: "Hibiscus, pink", group: "More", price: 800, photo: "/products/hibiscus-pink.jpg" },
  { name: "Palm Tree", group: "More", price: 800, photo: "/products/palm-sunset.jpg" },
  { name: "Hibiscus, lavender", group: "More", price: 800, photo: "/products/hibiscus-purple.jpg" },
  { name: "Domino", group: "More", price: 700, comingSoon: true },
  { name: "Spinner", group: "More", price: 1000, comingSoon: true },
  { name: "Bottle opener", group: "More", price: 1000, comingSoon: true },
];

export const planter: Product = {
  name: "Planters",
  price: 2500,
  description: "3D printed planters for your small and medium potted plants.",
  photo: "/products/planter.jpg",
  note: "More designs coming soon",
};

export const phoneStand: Product = {
  name: "Phone stands",
  price: 1800,
  description: "3D printed stands to keep your phone propped up.",
  comingSoon: true,
};

export const tote: Product = {
  name: "Hand-painted totes",
  price: 3000,
  description: "Canvas tote bags, each one painted by hand.",
  comingSoon: true,
};

export const zipperPouch: Product = {
  name: "Zipper pouches",
  price: 1300,
  description: "Hand-painted canvas pouches with a zip.",
  comingSoon: true,
};

/** NFC keychains: change `status` when they launch. */
export const nfc = {
  status: "Coming soon",
  title: "Tap to connect",
  text: "NFC keychains that share your socials with one tap of a phone.",
};

/** Available items first, then "Coming soon" ones (keeps the order within each). */
export function availableFirst<T extends { comingSoon?: boolean }>(items: T[]): T[] {
  return [...items.filter((item) => !item.comingSoon), ...items.filter((item) => item.comingSoon)];
}
