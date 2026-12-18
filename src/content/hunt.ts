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
  intro:
    "Find one of 5 gold tags hidden around Devon House, bring it to our booth and pick a free keychain.",
  finished: "The hunt is over. Thank you for playing! Come say hi at the booth until 6pm.",
  /** Minutes after a clue drops before its area lights up on the map. */
  hintAfterMinutes: 20,
  /**
   * Your exact booth spot. Until it is set, the map points people to the South Lawn.
   * Example: { lat: 18.01391, lng: -76.79102 }
   */
  booth: null as { lat: number; lng: number } | null,
};

export const clues: { time: string; at: string; text: string; place: HuntPlaceId }[] = [
  {
    time: "11am",
    at: "2026-12-20T11:00:00-05:00",
    text: "Shopping bag heavy and foot a bun yuh? Come tek a seat. The treasure is right under you.",
    place: "south-lawn",
  },
  {
    time: "12pm",
    at: "2026-12-20T12:00:00-05:00",
    text: "Shops all around me, but I stay green in the middle. Walk around me and look low.",
    place: "courtyard",
  },
  {
    time: "1pm",
    at: "2026-12-20T13:00:00-05:00",
    text: "Follow the smell of hot patty. Don't join the line, look beside it.",
    place: "bakery",
  },
  {
    time: "2pm",
    at: "2026-12-20T14:00:00-05:00",
    text: "One scoop or two? Where everybody screams for something cold, gold is hiding close by.",
    place: "i-scream",
  },
  {
    time: "3pm",
    at: "2026-12-20T15:00:00-05:00",
    text: "Last one! I'm with a neighbour of Kris Krafts. Find our booth, then look left and right.",
    place: "booth",
  },
];

export const huntRules = [
  `Follow ${site.krafts.handle}. We post on our Story when a tag is found.`,
  "Bring your gold tag to the Kris Krafts booth by 5pm.",
  "Pick any J$800 keychain from our prize selection. One prize per person.",
  "No climbing, digging or stepping into plant beds. Tags are always in easy reach.",
  "Children should hunt with an adult.",
];

export const huntConsolation = {
  title: "Didn't find one?",
  text: "Show us you follow the page and get J$100 off any purchase on Sunday.",
};
