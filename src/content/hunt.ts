import { site } from "@/content/site";

/** A spot on the Devon House map. `lat`/`lng` can be copied from /hunt?setup=1 on your phone. */
export type HuntPlaceId = "south-lawn" | "courtyard" | "bakery" | "i-scream" | "booth";

/**
 * EDIT ME: the treasure hunt at /hunt.
 * Times are Jamaica time (the -05:00 at the end keeps them right on every phone).
 */
export const hunt = {
  /** Set to false to switch the hunt off. The map stays up without the clues. */
  show: true,
  title: "Treasure Hunt",
  date: "Sunday, Dec 20",
  start: "2026-12-20T11:00:00-05:00",
  end: "2026-12-20T17:00:00-05:00",
  finished: "Big up everybody who played. Come say hi at the booth until 6pm.",
  /** Minutes after a clue drops before its area lights up on the map. */
  hintAfterMinutes: 20,
  /**
   * Your exact booth spot. Until it is set, the map points people to the South Lawn.
   * Example: { lat: 18.01391, lng: -76.79102 }
   */
  booth: null as { lat: number; lng: number } | null,
};

export const clues: {
  time: string;
  at: string;
  text: string;
  locked: string;
  place: HuntPlaceId;
}[] = [
  {
    time: "11am",
    at: "2026-12-20T11:00:00-05:00",
    text: "Shopping bag heavy and foot a bun yuh? Come tek a seat. The treasure is right under you.",
    locked: "No peeking. Drops at 11am.",
    place: "south-lawn",
  },
  {
    time: "12pm",
    at: "2026-12-20T12:00:00-05:00",
    text: "Shops all around me, but I stay green in the middle. Walk around me and look low.",
    locked: "Still locked. Nice try though. 12pm.",
    place: "courtyard",
  },
  {
    time: "1pm",
    at: "2026-12-20T13:00:00-05:00",
    text: "Follow the smell of hot patty. Don't join the line, look beside it.",
    locked: "Patience. This one lands at 1pm.",
    place: "bakery",
  },
  {
    time: "2pm",
    at: "2026-12-20T14:00:00-05:00",
    text: "One scoop or two? Where everybody screams for something cold, gold is hiding close by.",
    locked: "Nosy! Come back at 2pm.",
    place: "i-scream",
  },
  {
    time: "3pm",
    at: "2026-12-20T15:00:00-05:00",
    text: "Last one! I'm with a neighbour of Kris Krafts. Find our booth, then look left and right.",
    locked: "The last one. 3pm, promise.",
    place: "booth",
  },
];

export const huntRules = [
  `Follow ${site.krafts.handle}. We post on our Story when a tag is found.`,
  "Bring your gold tag to the Kris Krafts booth by 5pm. Not 5:01.",
  "Pick any J$800 keychain from our prize selection. One prize per person, so no hogging.",
  "No climbing, digging or stepping into plant beds. If you need a ladder, it's not there.",
  "Children should bring an adult. Adults may act like children.",
];

export const huntConsolation = {
  title: "Didn't find one?",
  text: "No tears. Show us you follow the page and get J$100 off any purchase on Sunday.",
};

/** EDIT ME: what the map says to people who aren't at Devon House yet, by distance. */
export const farAway: { underKm: number; text: string }[] = [
  { underKm: 1, text: "So close! You can almost smell the patties." },
  { underKm: 6, text: "That's one quick drive. Come nuh!" },
  { underKm: 30, text: '"Soon come"? We\'ll believe it when we see you.' },
  { underKm: 250, text: "Bit of a drive, but the ice cream is worth it." },
  { underKm: Infinity, text: "You're going to need a flight and a very good excuse." },
];

/** EDIT ME: the keychains people can choose to hunt for. Take one out if it sells out. */
export const prizes = [
  { name: "I'm Cooked", photo: "/products/im-cooked.jpg" },
  { name: "Low Battery", photo: "/products/low-battery.jpg" },
  { name: "Gweh", photo: "/products/gweh.jpg" },
  { name: "Goodie", photo: "/products/goodie.jpg" },
  { name: "Mi Dear", photo: "/products/mi-dear.jpg" },
  { name: "Head in the Clouds", photo: "/products/head-in-the-clouds.jpg" },
  { name: "Island map", photo: "/products/island-map.jpg" },
];

/** EDIT ME: how wide the hiding area is around each spot, in metres. The South Lawn is big. */
export const areaMetres: Record<HuntPlaceId, number> = {
  "south-lawn": 45,
  courtyard: 10,
  bakery: 10,
  "i-scream": 10,
  booth: 10,
};

/** EDIT ME: the warmer/colder meter, from furthest to closest. */
export const heatCopy = [
  { label: "Freezing", text: "Bring a jacket. You're nowhere near it." },
  { label: "Cold", text: "Keep walking. Not that way. Maybe that way." },
  { label: "Warm", text: "Now we're talking." },
  { label: "Hot", text: "Slow down and look around!" },
  { label: "On fire", text: "Stop right there. Look low." },
];

/** EDIT ME: the rest of the text in the hunt. */
export const huntCopy = {
  introTitle: "Win a free keychain",
  introText:
    "5 gold tags are hiding around Devon House. Find one and it's yours. Which one do you want?",
  introLocation:
    "We'll ask for your location so we can say warmer or colder. It never leaves your phone.",
  countdown: "First clue drops in",
  waiting: "Have a nosy around the map while you wait.",
  remind: "Remind me",
  share: "Bring a friend",
  shareText:
    "There's a treasure hunt at Devon House on Sunday. Find a gold tag, win a free keychain!",
  shared: "Link copied. Go cause trouble.",
  warmer: "Turn on warmer / colder",
  locating: "Looking for you…",
  foundButton: "I found a tag!",
  confirmTitle: "Gold tag in your hand?",
  confirmText: "We'll be checking at the booth, so no funny business.",
  confirmYes: "Yes, I have it!",
  confirmNo: "Not yet",
  wonTitle: "You found it!",
  wonText: "Bring your gold tag to the Kris Krafts booth by 5pm",
  booth: "Take me to the booth",
  shareWin: "Brag about it",
  winText: "I found a gold tag in the Kris Krafts treasure hunt at Devon House!",
  undo: "Oops, I don't have a tag",
  hintSoon: "Map hint in",
  hintReady: "Stuck? Show me the area",
  taken: "Been looking a while? Check our Story to see if it's been found.",
  blocked:
    "We can't see you. If you opened this inside Instagram, open it in Safari or Chrome, then allow location.",
  notFound: "You're hiding better than our tags. Step into the open and try again.",
  privacy: "Your location stays on your phone. We're nosy, but not that nosy.",
};
