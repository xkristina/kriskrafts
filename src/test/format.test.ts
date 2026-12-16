import { describe, expect, it } from "vitest";

import { market } from "@/content/site";
import { formatPrice, joinList } from "@/lib/format";

describe("prices", () => {
  it("shows prices in J$ with thousands separators", () => {
    expect(formatPrice(800)).toBe("J$800");
    expect(formatPrice(1000)).toBe("J$1,000");
  });

  it("shows a single spend amount in the market pop-up", () => {
    expect(formatPrice(market.popupGiftLevel)).toBe("J$1,500");
  });

  it("lists the craft market free-gift levels", () => {
    expect(joinList(market.giftLevels.map(formatPrice))).toBe("J$1,500, J$3,000 and J$5,000");
  });
});
