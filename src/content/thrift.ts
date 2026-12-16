/**
 * EDIT ME: everything on the Thrift with Kris page.
 *
 * To add real items, put them in the `thriftItems` list below. As soon as the
 * list has at least one item, the "Coming soon" preview cards are replaced by
 * your items automatically. Example:
 *
 *   {
 *     name: "Vintage denim jacket",
 *     size: "M",
 *     condition: "Great",
 *     price: 2500,
 *     photo: jacketPhoto.url,   // optional
 *     sold: false,              // true shows the "Sold" tag
 *   },
 */
export type ThriftItem = {
  name: string;
  size: string;
  condition: string;
  /** Jamaican dollars, numbers only. */
  price: number;
  photo?: string;
  sold?: boolean;
};

export const thriftItems: ThriftItem[] = [];

/** How many empty "Coming soon" cards to show while there are no items. */
export const comingSoonCards = 6;

export const thriftHero = {
  title: "Thrift with Kris",
  subtitle: "Pre-loved pieces coming soon",
  text: "Hand-picked, one-of-a-kind finds, landing soon.",
};

/** How long a claimed item is held. Edit this text to change it everywhere. */
export const holdTime = "24 hours";

export const claimSteps = [
  { title: "First to DM gets it", text: "Items aren't reserved until you message me." },
  {
    title: `I'll hold it for ${holdTime}`,
    text: `If I don't hear back within ${holdTime}, it goes back up.`,
  },
  { title: "Pick up or delivery", text: "Pick up in Kingston, or we'll arrange delivery." },
];
