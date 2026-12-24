/**
 * EDIT ME: general details used across the whole website.
 * Change the text between the quotes and save.
 */
export const site = {
  name: "Kris Krafts",
  tagline: "Handmade goods · Brighter days",
  location: "Kingston, Jamaica",
  krafts: {
    handle: "@kriskrafts.ja",
    instagram: "https://instagram.com/kriskrafts.ja",
    dm: "https://ig.me/m/kriskrafts.ja",
  },
  thrift: {
    handle: "@thriftwithkris.ja",
    instagram: "https://instagram.com/thriftwithkris.ja",
    dm: "https://ig.me/m/thriftwithkris.ja",
  },
};

/** EDIT ME: the hero at the top of the homepage. */
export const hero = {
  eyebrow: "Handmade in Kingston, Jamaica",
  /** Leave empty to hide the big headline. */
  headline: [] as string[],
  text: "3D printed keychains, planters and hand-painted totes, made with a little island flair.",
};

/** EDIT ME: the words on the gallery page. */
export const gallery = {
  headline: ["The whole", "bunch."],
  text: "Every piece we've made so far. Tap one to see it up close.",
  /** Shown instead of a price on pieces that aren't priced yet. */
  askText: "Ask us about this one",
};

/** EDIT ME: the three "How to order" steps. */
export const orderSteps = [
  { title: "Browse", text: "Have a look around and pick your favourites." },
  {
    title: `DM ${site.krafts.handle}`,
    text: "Message us on Instagram with what you'd like and we'll confirm the details.",
  },
  {
    title: "Pick up or delivery",
    text: "Pick up in Kingston, or we'll arrange delivery with you.",
  },
];

/** EDIT ME: set to true to show prices on the shop, gallery and thrift pages again. */
export const showPrices = false;

/** EDIT ME: the craft market banner. Set `show` to false to hide it. */
export const market = {
  show: true,
  /** EDIT ME: set to true to show the freebies line in the banner and pop-up. */
  showFreebies: false,
  title: "Find us at Market at the Lawn, Dec 20th at Devon House",
  /** Spend more than these amounts (in J$) to get a free gift (shown on the homepage banner). */
  giftLevels: [1500, 3000, 5000],
  /** The single spend amount (in J$) shown in the pop-up. */
  popupGiftLevel: 1500,
};

/** EDIT ME: the "Meet Kris" section. Add a photo path to replace the placeholder. */
export const about: { title: string; text: string; photo?: string } = {
  title: "Meet Kris",
  text: "Coming soon",
};

/** EDIT ME: small extra bits of text used by the decorations around the site. */
export const flair = {
  /** Title on the card that lists keychains that aren't ready yet. */
  workbenchTitle: "On the print bed",
  workbenchText: "These designs are coming soon. Follow along on Instagram to catch the drop.",
};

/** EDIT ME: the bank details on the /pay page. */
export const payment = {
  title: "Pay by bank transfer",
  text: "Tap to copy each detail, then paste it into your banking app.",
  details: [
    { label: "Account name", value: "Kristena Bingham" },
    { label: "Bank", value: "NCB" },
    { label: "Branch", value: "University" },
    { label: "Account type", value: "Savings" },
    { label: "Payee type", value: "Personal" },
    { label: "Account number", value: "404421492" },
  ],
  note: "This is a personal savings account, not a business account. If your app asks, choose Personal as the payee type. NCB to NCB transfers usually arrive instantly. From other banks, they can take until the next business day.",
  steps: [
    "Copy the details above into your banking app.",
    "Send the amount we tell you at the booth.",
    "Show us your confirmation screen and we'll hand over your goodies.",
  ],
};

/** Filament colours in stock. Edit this list as spools come and go. */
export const colours = {
  eyebrow: "In stock now",
  title: "Our colours",
  text: "Custom keychains and planters can mix up to three. Don't see yours? Ask and we'll get it in.",
  note: "Real filament can look a shade lighter or darker than your screen.",
  list: [
    { name: "White", hex: "#f4f2ec" },
    { name: "Matte beige", hex: "#cdc6b8" },
    { name: "Grey", hex: "#8a8d93" },
    { name: "Black", hex: "#1c1c1e" },
    { name: "Gold", hex: "#c9a14a", finish: "metal" },
    { name: "Yellow", hex: "#f3cf2f" },
    { name: "Red", hex: "#c81e2c" },
    { name: "Light teal", hex: "#86d4de" },
    { name: "Light pink", hex: "#f3b4c7" },
    { name: "Purple", hex: "#a888cf" },
    { name: "Dark blue", hex: "#1d3fa6" },
  ] as { name: string; hex: string; finish?: "stone" | "metal" }[],
};
