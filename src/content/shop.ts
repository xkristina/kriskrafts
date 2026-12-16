/**
 * EDIT ME: every Kris Krafts product, price and photo lives in this file.
 *
 * - `price` is in Jamaican dollars, numbers only (800 shows as "J$800").
 * - `photo` is optional. Leave it out and the site shows a labelled
 *   "Photo coming soon" placeholder instead.
 * - `meaning` is the small line under a keychain name.
 */
import goodiePhoto from "@/assets/goodie.jpg.asset.json";
import gwehPhoto from "@/assets/gweh.jpg.asset.json";
import groupPhoto from "@/assets/keychains-group.jpg.asset.json";
import lowBatteryPhoto from "@/assets/low-battery.jpg.asset.json";
import maybeLaterPhoto from "@/assets/maybe-later-2.jpg.asset.json";
import miDearCardPhoto from "@/assets/mi-dear-card-b.jpg.asset.json";
import miDearPhoto from "@/assets/mi-dear.jpg.asset.json";
import nuhWatchPhoto from "@/assets/nuh-watch-b.jpg.asset.json";

export type Product = {
  name: string;
  price: number;
  meaning?: string;
  description?: string;
  photo?: string;
};

/** Photos used in the hero and the keychain section. */
export const photos = {
  heroKeychain: miDearPhoto.url,
  keychainGroup: groupPhoto.url,
};

const MEANING_PLACEHOLDER = "Meaning goes here";

export const patoisKeychains: Product[] = [
  { name: "Wah Gwaan", price: 800, meaning: MEANING_PLACEHOLDER },
  { name: "Yaad", price: 800, meaning: MEANING_PLACEHOLDER },
  { name: "Likkle But Tallawah", price: 800, meaning: MEANING_PLACEHOLDER },
  { name: "Nuh Watch Nuh Face", price: 800, meaning: MEANING_PLACEHOLDER, photo: nuhWatchPhoto.url },
  { name: "Goodie", price: 800, meaning: MEANING_PLACEHOLDER, photo: goodiePhoto.url },
  { name: "Mi Dear", price: 800, meaning: MEANING_PLACEHOLDER, photo: miDearCardPhoto.url },
  { name: "Gweh", price: 800, meaning: MEANING_PLACEHOLDER, photo: gwehPhoto.url },
];

export const moreKeychains: Product[] = [
  { name: "Maybe Later", price: 800, photo: maybeLaterPhoto.url },
  { name: "Low Battery", price: 800, photo: lowBatteryPhoto.url },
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
