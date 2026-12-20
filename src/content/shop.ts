import type { ShapeName } from "@/lib/shapes";

/**
 * EDIT ME: every Kris Krafts product, price and photo lives in this file.
 *
 * - `price` is in Jamaican dollars, numbers only (800 shows as "J$800").
 * - `photo` is optional. Leave it out and the site shows a labelled
 *   "Photo coming soon" placeholder instead.
 * - To add a photo later: upload it in chat and ask for it to be added, or set
 *   `photo` to the picture's web address.
 * - `cutout` is the same photo with its background removed. Its outline becomes
 *   the coloured paper shape behind it. No cutout? The photo is trimmed to a
 *   hand-cut shape instead.
 * - `tone` is the colour of that paper shape.
 */
export type Tone = "coral" | "sun" | "lagoon" | "plum" | "lilac" | "leaf";

export type Look = {
  photo?: string;
  cutout?: ShapeName;
  tone?: Tone;
};

export type Product = Look & {
  name: string;
  price: number;
  description?: string;
  /** Optional small highlighted note, e.g. "More designs coming soon". */
  note?: string;
  /** What this version is called, when there is more than one, e.g. "Pink". */
  style?: string;
  /** Other colours or shapes of the same keychain. */
  otherStyles?: (Look & { style: string })[];
  /** Keychains only: which group it shows under on the site ("Patois", "Mood" or "More"). */
  group?: "Patois" | "Mood" | "More";
  /** Not available yet: the price is hidden and a "Coming soon" badge shows instead. */
  comingSoon?: boolean;
};

/** The keychain groups, in the order they show on the site. */
export const keychainGroups = ["Patois", "Mood", "More"] as const;

/** The top of the homepage: which keychains take turns in the big shape, in order. */
export const heroKeychains = [
  "I'm Cooked",
  "Dutty",
  "Mango",
  "A Money Mi Want",
  "Hibiscus",
  "Mad Inna Clouds",
  "Palm Tree",
];

export const keychains: Product[] = [
  {
    name: "A Money Mi Want",
    group: "Patois",
    price: 800,
    photo: "/products/a-money-mi-want.jpg",
    cutout: "a-money-mi-want",
    tone: "coral",
    style: "Black",
    otherStyles: [
      {
        style: "Blue",
        photo: "/products/a-money-mi-want-blue.jpg",
        cutout: "a-money-mi-want-blue",
        tone: "sun",
      },
    ],
  },
  {
    name: "Mi Dear",
    group: "Patois",
    price: 800,
    photo: "/products/mi-dear.jpg",
    cutout: "mi-dear",
    tone: "plum",
  },
  {
    name: "Gweh",
    group: "Patois",
    price: 800,
    photo: "/products/gweh.jpg",
    cutout: "gweh",
    tone: "sun",
  },
  {
    name: "Goodie",
    group: "Patois",
    price: 800,
    photo: "/products/goodie.jpg",
    cutout: "goodie",
    tone: "leaf",
  },
  {
    name: "Island map",
    group: "Patois",
    price: 800,
    photo: "/products/island-map.jpg",
    cutout: "island-map",
    tone: "lagoon",
  },
  {
    name: "Dutty",
    group: "Patois",
    price: 800,
    photo: "/products/dutty.jpg",
    cutout: "dutty",
    tone: "plum",
    style: "Pink",
    otherStyles: [
      {
        style: "Lavender",
        photo: "/products/dutty-lavender.jpg",
        cutout: "dutty-lavender",
        tone: "sun",
      },
    ],
  },
  {
    name: "Mad Inna Clouds",
    group: "Patois",
    price: 800,
    photo: "/products/mad-inna-clouds.jpg",
    cutout: "mad-inna-clouds",
    tone: "coral",
    style: "Wide",
    otherStyles: [
      {
        style: "Tall",
        photo: "/products/mad-inna-clouds-tall.jpg",
        cutout: "mad-inna-clouds-tall",
        tone: "lilac",
      },
    ],
  },
  {
    name: "Lotto Different",
    group: "Patois",
    price: 800,
    photo: "/products/lotto-different.jpg",
    cutout: "lotto-different",
    tone: "lilac",
  },
  { name: "Wah Gwaan", group: "Patois", price: 800, comingSoon: true },
  { name: "Yaad", group: "Patois", price: 800, comingSoon: true },
  { name: "Likkle But Tallawah", group: "Patois", price: 800, comingSoon: true },
  { name: "Nuh Watch Nuh Face", group: "Patois", price: 800, comingSoon: true },
  {
    name: "I'm Cooked",
    group: "Mood",
    price: 800,
    photo: "/products/im-cooked.jpg",
    cutout: "im-cooked",
    tone: "plum",
  },
  {
    name: "Low Battery",
    group: "Mood",
    price: 800,
    photo: "/products/low-battery.jpg",
    cutout: "low-battery",
    tone: "lagoon",
  },
  {
    name: "Head in the Clouds",
    group: "Mood",
    price: 800,
    photo: "/products/head-in-the-clouds.jpg",
    cutout: "head-in-the-clouds",
    tone: "sun",
  },
  {
    name: "Wasted",
    group: "Mood",
    price: 800,
    photo: "/products/wasted.jpg",
    cutout: "wasted",
    tone: "coral",
  },
  {
    name: "Respect",
    group: "Mood",
    price: 800,
    photo: "/products/respect.jpg",
    cutout: "respect",
    tone: "lilac",
  },
  { name: "Maybe Later", group: "Mood", price: 800, comingSoon: true },
  {
    name: "Mango",
    group: "More",
    price: 800,
    photo: "/products/mango.jpg",
    cutout: "mango",
    tone: "lagoon",
  },
  {
    name: "Hibiscus",
    group: "More",
    price: 800,
    photo: "/products/hibiscus.jpg",
    cutout: "hibiscus",
    tone: "leaf",
  },
  {
    name: "Blossom",
    group: "More",
    price: 800,
    photo: "/products/blossom.jpg",
    cutout: "blossom",
    tone: "sun",
    style: "Lavender",
    otherStyles: [
      { style: "Pink", photo: "/products/blossom-pink.jpg", cutout: "blossom-pink", tone: "plum" },
    ],
  },
  {
    name: "Palm Tree",
    group: "More",
    price: 800,
    photo: "/products/palm-tree.jpg",
    cutout: "palm-tree",
    tone: "lilac",
  },
  { name: "Domino", group: "More", price: 700, comingSoon: true },
  { name: "Spinner", group: "More", price: 1000, comingSoon: true },
  { name: "Bottle opener", group: "More", price: 1000, comingSoon: true },
];

export const planter: Product = {
  name: "Planters",
  price: 2500,
  description: "3D printed planters for your small and medium potted plants.",
  photo: "/products/planter.jpg",
  cutout: "planter",
  tone: "coral",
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
  description:
    "Canvas tote bags, each one painted by hand. One of a kind, so once it's gone, it's gone.",
};

/** EDIT ME: photos of the painted totes, in the order they show. */
export const totePhotos = [
  { photo: "/products/totes/no-bad-vibes.jpg", label: "No Bad Vibes" },
  { photo: "/products/totes/blueberries.jpg", label: "Blueberries" },
  { photo: "/products/totes/green-arches.jpg", label: "Green Arches" },
  { photo: "/products/totes/sunburst.jpg", label: "Sunburst" },
  { photo: "/products/totes/grumpy-cat.jpg", label: "Grumpy Cat" },
];

export const zipperPouch: Product = {
  name: "Zipper pouches",
  price: 1300,
  description: "Hand-painted canvas pouches with a zip.",
};

/** NFC keychains: change `status` when they launch. */
export const nfc = {
  status: "Coming soon",
  title: "Tap to connect",
  text: "NFC keychains that share your socials with one tap of a phone.",
};

/**
 * Pieces that are only in the gallery for now (no price on them yet).
 * Once one is for sale, move it up into `keychains` and give it a price.
 */
export const galleryOnly: (Look & { name: string; style?: string })[] = [
  { name: "Hibiscus", style: "Blue", cutout: "hibiscus-blue", tone: "sun" },
  { name: "Splash", cutout: "splash", tone: "coral" },
  { name: "Record", style: "Black", cutout: "record-black", tone: "lilac" },
  { name: "Record", style: "Red", cutout: "record-red", tone: "lagoon" },
];

/** Available items first, then "Coming soon" ones (keeps the order within each). */
export function availableFirst<T extends { comingSoon?: boolean }>(items: T[]): T[] {
  return [...items.filter((item) => !item.comingSoon), ...items.filter((item) => item.comingSoon)];
}
