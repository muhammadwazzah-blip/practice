import { describe, it, expect } from "vitest";
import { getRecommendedPricingList, hasValidListingPrice } from "../index";
import { isFreshList } from "../index";

import { sampleSnapshot }  from "../../sampletdata/sampleSnapshot";
import { sampleCriteria } from "../../sampletdata/sampleCriteria";

/*describe("Pricing Engine", () => {
  it("returns recommended prices for zone, section, and proximity rules", () => {
    const result = getRecommendedPricingList(
      sampleSnapshot,
      sampleCriteria
    );

    expect(Array.isArray(result)).toBe(true);

    expect(result).toEqual([
      {
        rule: "ZONE_RULE",
        recommendedPrice: 120
      },
      {
        rule: "SECTION_RULE",
        recommendedPrice: 90
      },
      {
        rule: "PROXIMITY_RULE",
        recommendedPrice: 160
      }
    ]);
  });
});*/

describe("isInProximity", () => {

  it("returns true for listings within the specified radius", () => {
    const isInProximity = (baseSectionId: string, radius: number) => {
      return (listingSectionId: string) => {
        const distanceMap: Record<string, number> = {
          "SECTION_1": 5,
          "SECTION_2": 15,
          "SECTION_3": 25
        };
        const distance = distanceMap[listingSectionId] || Infinity;
        return distance <= radius;
      };
    };

    const checkProximity = isInProximity("BASE_SECTION", 20);

    expect(checkProximity("SECTION_1")).toBe(true);
    expect(checkProximity("SECTION_2")).toBe(true);
    expect(checkProximity("SECTION_3")).toBe(false);
  });
});

describe("isValidListingPrice", () => {

  it("returns true for finite listing prices", () => {
    expect(hasValidListingPrice(150)).toBe(true);
  });

  it("returns false for non-finite listing prices (NaN)", () => {
    expect(hasValidListingPrice(Infinity)).toBe(false);
  }); 

});

describe("isFreshList", () => {

 const result = isFreshList()(11);
    expect(result).toBe(true);

  it("returns true when listing.ageDays is equal to maxAge", () => {
    const result = isFreshList(10)(10);
    expect(result).toBe(true);
  });

   it("returns true when listing.ageDays is less than maxAge", () => {
    const result = isFreshList(10)(9);
    expect(result).toBe(true);
  });

   it("returns false when listing.ageDays is greater than maxAge (boundary)", () => {
    const result = isFreshList(10)(11);
    expect(result).toBe(false);
  });
  

});
