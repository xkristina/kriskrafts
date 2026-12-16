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
  photo?: string;
};

/** Photos for the three arches at the top of the homepage (all optional). */
export const heroPhotos: { planter?: string; keychain?: string; tote?: string } = {};

export const keychains: Product[] = [
  { name: "Wah Gwaan", price: 800 },
  { name: "Yaad", price: 800 },
  { name: "Likkle But Tallawah", price: 800 },
  { name: "Nuh Watch Nuh Face", price: 800 },
  { name: "Goodie", price: 800 },
  { name: "Mi Dear", price: 800 },
  { name: "Gweh", price: 800 },
  { name: "Maybe Later", price: 800 },
  { name: "Low Battery", price: 800 },
  { name: "Island map", price: 800 },
  { name: "Domino", price: 700 },
  { name: "Spinner", price: 1000 },
  { name: "Bottle opener", price: 1000 },
];

export const planter: Product = {
  name: "Planters",
  price: 2500,
  description: "3D printed planters for your small and medium potted plants.",
};

export const phoneStand: Product = {
  name: "Phone stands",
  price: 1800,
  description: "3D printed stands to keep your phone propped up.",
};

export const tote: Product = {
  name: "Hand-painted totes",
  price: 3000,
  description: "Canvas tote bags, each one painted by hand.",
};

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
