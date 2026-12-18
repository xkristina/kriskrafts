/**
 * Devon House grounds, drawn to scale. North is up.
 * Outlines are traced from OpenStreetMap (© OpenStreetMap contributors, ODbL).
 * One map unit is about 0.284 m; `project` turns a GPS position into map units.
 */
export type Point = { x: number; y: number };
export type LatLng = { lat: number; lng: number };

export const METRES_PER_UNIT = 0.28394;

const ORIGIN = { lat: 18.0149, lng: -76.7899, x: 520, y: 535 };
const UNITS_PER_LNG = 372827;
const UNITS_PER_LAT = 392050;

export const project = ({ lat, lng }: LatLng): Point => ({
  x: ORIGIN.x + (lng - ORIGIN.lng) * UNITS_PER_LNG,
  y: ORIGIN.y - (lat - ORIGIN.lat) * UNITS_PER_LAT,
});

export const unproject = ({ x, y }: Point): LatLng => ({
  lat: ORIGIN.lat - (y - ORIGIN.y) / UNITS_PER_LAT,
  lng: ORIGIN.lng + (x - ORIGIN.x) / UNITS_PER_LNG,
});

/** Map units are zoom-19 web map pixels, so real map tiles drop straight into place. */
const WORLD = 256 * 2 ** 19;
const mercatorY = (lat: number) =>
  ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * WORLD;

/** The size of one web map tile in map units, and where tile 0,0 would sit. */
export const tileRect = (zoom: number) => ({
  size: 256 * 2 ** (19 - zoom),
  originX: ORIGIN.x - ((ORIGIN.lng + 180) / 360) * WORLD,
  originY: ORIGIN.y - mercatorY(ORIGIN.lat),
});

export const distanceMetres = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y) * METRES_PER_UNIT;

const COMPASS = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];

export const directionTo = (from: Point, to: Point) => {
  const degrees = (Math.atan2(to.x - from.x, from.y - to.y) * 180) / Math.PI;
  return COMPASS[Math.round((degrees + 360) / 45) % 8]!;
};

/** The part of the world the map shows. */
export const BOUNDS = { x: -190, y: 10, width: 1070, height: 1210 };

export const property =
  "694,92 848,605 805,650 560,893 478,960 438,983 148,1144 108,1149 88,1139 -97,703 -124,640 -118,624 188,556 150,322 269,295 290,250 284,140 300,112 555,47 592,60 607,98";

/** Public streets around the property. */
export const streets = [
  {
    name: "Waterloo Road",
    points: "-262,-620 -236,78 -213,370 -156,580 -107,740 80,1190 330,1800",
  },
  {
    name: "Hope Road",
    points:
      "-1200,1790 -387,1415 83,1195 458,988 553,910 812,680 870,605 1040,470 1200,345 1900,-200",
  },
  { name: "Kingsway", points: "500,-740 700,90 790,380 862,600" },
];

/** Driveways and car park lanes inside the grounds. */
export const drives = [
  "-124,640 14,608 174,585 224,573 254,555 266,535 266,510 256,492 236,476 219,465 199,400 194,345 201,330 219,313 262,306 292,285 309,268 359,233 407,203 459,193 539,187 591,161 602,143 600,116 694,100",
  "236,476 269,467 290,445 284,390 276,345 262,306",
  "290,445 309,436 334,436 348,442",
  "294,285 298,248 292,198 292,138 309,120 399,98 509,70 554,56 571,58 589,78 600,116",
  "294,196 329,181 379,167 479,142 554,124 600,116",
];

/** The front driveway loop, in the formal gardens. */
export const frontDrive =
  "443,985 432,935 383,790 374,757 378,733 400,700 430,678 455,671 475,673 500,688 520,713 527,740 520,780 512,808 492,852 440,912 432,935";

export const mansion = "439,553 474,557 476,543 501,547 500,561 533,566 523,648 429,636";

export const buildings = [
  "510,403 562,406 560,442 509,440",
  "586,406 640,413 635,447 582,440",
  "489,440 514,443 511,470 487,467",
  "533,478 567,483 557,560 522,554",
  "274,547 350,558 343,602 266,590",
  "280,500 311,501 309,538 278,537",
  "318,512 358,517 355,543 339,541 337,549 313,546",
  "325,479 372,481 371,498 354,498 354,503 339,503 338,496 324,495",
  "688,642 703,658 716,648 727,664 712,675 723,690 708,700 697,685 684,695 674,681 690,670 677,654",
];

export const courtyard = "384,440 485,445 485,470 530,476 520,552 438,545 376,540";

/** Large trees, from satellite view: x, y, radius. Approximate. */
export const trees: [number, number, number][] = [
  [78, 642, 30],
  [38, 722, 38],
  [92, 745, 34],
  [140, 742, 28],
  [30, 877, 34],
  [100, 885, 30],
  [40, 955, 34],
  [196, 957, 38],
  [86, 1050, 34],
  [250, 727, 28],
  [330, 752, 38],
  [328, 685, 28],
  [385, 668, 26],
  [380, 585, 30],
  [610, 552, 34],
  [560, 712, 42],
  [582, 795, 32],
  [752, 480, 28],
  [705, 397, 36],
  [768, 645, 26],
  [650, 748, 26],
  [448, 182, 30],
  [528, 215, 34],
  [568, 150, 26],
  [400, 190, 24],
  [700, 385, 32],
  [300, 330, 26],
  [322, 378, 34],
  [232, 340, 20],
  [300, 272, 20],
  [520, 395, 18],
  [140, 600, 24],
  [215, 620, 24],
];

export type Place = {
  id: string;
  name: string;
  note: string;
  point: Point;
  /** Which side of the pin the label sits on. */
  label: "left" | "right" | "below";
  /** Minor places only get a label once the map is zoomed in. */
  minor?: boolean;
};

export const places: Place[] = [
  {
    id: "south-lawn",
    name: "South Lawn",
    note: "Market at the Lawn is here, 10am to 6pm. It's the big lawn at the corner of Hope and Waterloo Roads.",
    point: { x: 205, y: 850 },
    label: "below",
  },
  {
    id: "i-scream",
    name: "I-Scream",
    note: "Devon House ice cream, on the north side by the car park.",
    point: project({ lat: 18.0153925, lng: -76.7898705 }),
    label: "right",
  },
  {
    id: "bakery",
    name: "Bakery",
    note: "Patties and pastries, on the east side of the courtyard.",
    point: project({ lat: 18.0150469, lng: -76.7898708 }),
    label: "right",
  },
  {
    id: "courtyard",
    name: "Courtyard",
    note: "The garden in the middle of the shops, behind the mansion.",
    point: { x: 437, y: 492 },
    label: "left",
  },
  {
    id: "mansion",
    name: "Mansion",
    note: "Devon House itself. You need a tour ticket to go inside.",
    point: { x: 481, y: 602 },
    label: "below",
  },
  {
    id: "east-lawn",
    name: "East Lawn",
    note: "The quieter lawn by Kingsway, often used for private events.",
    point: { x: 690, y: 560 },
    label: "below",
  },
  {
    id: "car-park",
    name: "Car park",
    note: "The large car park on the north side.",
    point: { x: 440, y: 112 },
    label: "below",
  },
  {
    id: "fountain",
    name: "Fountain",
    note: "In the front gardens, which may be closed to visitors. No tags are hidden here.",
    point: { x: 462, y: 788 },
    label: "below",
    minor: true,
  },
  {
    id: "grog-shoppe",
    name: "Grog Shoppe",
    note: "Restaurant on the west side of the mansion.",
    point: { x: 318, y: 577 },
    label: "left",
    minor: true,
  },
];
