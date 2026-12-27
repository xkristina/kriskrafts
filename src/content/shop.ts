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
  "Mango",
  "A Money Mi Want",
  "Hibiscus",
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
    photo: "/products/hibiscus-purple.jpg",
    cutout: "hibiscus-purple",
    tone: "sun",
    style: "Purple & pink",
    otherStyles: [
      {
        style: "Blue",
        photo: "/products/hibiscus-blue.jpg",
        cutout: "hibiscus-blue",
        tone: "coral",
      },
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
  {
    name: "GTA",
    group: "More",
    price: 800,
    photo: "/products/gta.jpg",
    cutout: "gta",
    tone: "sun",
  },
  {
    name: "Gnome",
    group: "More",
    price: 800,
    photo: "/products/gnome.jpg",
    cutout: "gnome",
    tone: "leaf",
  },
  {
    name: "Record",
    group: "More",
    price: 800,
    photo: "/products/record-red.jpg",
    cutout: "record-red",
    tone: "lagoon",
    style: "Red",
  },
  {
    name: "Domino",
    group: "More",
    price: 700,
    photo: "/products/domino-classic.jpg",
    cutout: "domino-classic",
    tone: "coral",
    style: "Classic",
    otherStyles: [
      {
        style: "With spinner",
        photo: "/products/domino-spinner.jpg",
        cutout: "domino-spinner",
        tone: "plum",
      },
    ],
  },
  { name: "Bottle opener", group: "More", price: 1000, comingSoon: true },
];

/** The planters section: shared name, price and blurb. */
export const planter: Product = {
  name: "Planters",
  price: 2500,
  description: "3D printed planters for your small and medium potted plants.",
  photo: "/products/planter.jpg",
  cutout: "planter",
  tone: "coral",
  note: "More designs coming soon",
};

/** EDIT ME: every planter design, in the order they show. Uses the planter price above unless one has its own. */
export const planters: Product[] = [
  {
    name: "Kitty",
    price: 2500,
    photo: "/products/planter-cat-red.jpg",
    cutout: "cat-red",
    tone: "lagoon",
    style: "Red",
    otherStyles: [
      { style: "Black", photo: "/products/planter-cat-black.jpg", cutout: "cat-black", tone: "sun" },
    ],
  },
  { name: "Spiral vase", price: 2500, photo: "/products/planter-swirl-purple.jpg", cutout: "vase-purple", tone: "sun" },
  { name: "Geometric", price: 2500, photo: "/products/planter.jpg", cutout: "planter", tone: "coral" },
  { name: "Lil Legs", price: 2500, photo: "/products/planter-legs-pink.jpg", cutout: "planter-legs-pink", tone: "leaf" },
];

/** Domino keychains come as any tile in a double-six set. */
export const dominoTiles = {
  title: "Pick your tile",
  text: "Any of the 28 tiles in a double-six set, plain or with the brass spinner. Tell us which one when you order.",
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
export const totePhotos: { photo: string; label: string; shape: ShapeName; tone: Tone }[] = [
  { photo: "/products/totes/no-bad-vibes.webp", label: "No Bad Vibes", shape: "paper-petals", tone: "lagoon" },
  { photo: "/products/totes/blueberries.webp", label: "Blueberries", shape: "blossom", tone: "sun" },
  { photo: "/products/totes/green-arches.webp", label: "Green Arches", shape: "paper-hibiscus", tone: "lilac" },
  { photo: "/products/totes/sunburst.webp", label: "Sunburst", shape: "hibiscus", tone: "coral" },
  { photo: "/products/totes/grumpy-cat.webp", label: "Grumpy Cat", shape: "paper-palm", tone: "leaf" },
]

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
  { name: "Splash", cutout: "splash", tone: "coral" },
  { name: "Record", style: "Black", cutout: "record-black", tone: "lilac" },
];

/** Available items first, then "Coming soon" ones (keeps the order within each). */
export function availableFirst<T extends { comingSoon?: boolean }>(items: T[]): T[] {
  return [...items.filter((item) => !item.comingSoon), ...items.filter((item) => item.comingSoon)];
}
