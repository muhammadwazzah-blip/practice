
import { describe, it, expect } from "vitest";
import { filterListAndGetAreaBasedRecommendedPriceOfSeat, filterSeatListingOnTargetAreaBasis,calculateMeanListingPrice, clampPrice, getRecommendedPricingListOfSeats, hasValidListingPrice, isSeatInProximity, isListSizeValid } from "../pricing/index";  
import { sampleTestSnapshot } from "../sampleTestData/sampleTestSnapshot";
import { sampleTestFailCriteriaCurrency, sampleTestFailCriteriaMinSample } from "../sampleTestData/sampleTestCriteria";
import { sampleTestFailSnapshotCurrency } from "../sampleTestData/sampleTestSnapshot";
import { sampleTestCriteria } from "../sampleTestData/sampleTestCriteria";
import { isFreshList } from "../pricing/index";
import { error } from "node:console";


 describe("getRecommendedPricingListOfSeats", () => {   

  it("returns recommended prices for all rules", () => {
  const result = getRecommendedPricingListOfSeats(
    sampleTestSnapshot,
    sampleTestCriteria
  );

  expect(result.isOk()).toBe(true);

  if (result.isOk()) {
    const data = result.unwrap();

    expect(data).toHaveLength(3);

    expect(data[0].ruleId).toBe("ZONE_RULE");
    expect(data[0].recommendedPrice.isSome()).toBe(true);
    expect(data[0].recommendedPrice.unwrap()).toBe(120);

    expect(data[1].ruleId).toBe("SECTION_RULE");
    expect(data[1].recommendedPrice.unwrap()).toBe(90);

    expect(data[2].ruleId).toBe("PROXIMITY_RULE");
    expect(data[2].recommendedPrice.unwrap()).toBe(160);
  }
});     


  it("returns error when currency mismatches", () => {
  const result = getRecommendedPricingListOfSeats(
    sampleTestFailSnapshotCurrency,
    sampleTestFailCriteriaCurrency
  );

    expect(result.isErr()).toBe(true);
    expect(result.unwrapErr()).toBe("Currency mismatch");
});



  it("returns None for zone rule when minSample is not met", () => {
  const result = getRecommendedPricingListOfSeats(
    sampleTestFailSnapshotCurrency,
    sampleTestFailCriteriaMinSample
  );

  // Result should be Ok
    expect(result.isOk()).toBe(true);

    const data = result.unwrap();
    expect(data).toHaveLength(3);

    // ZONE_RULE → None
    const zoneRule = data.find(r => r.ruleId === "ZONE_RULE")!;
    expect(zoneRule.recommendedPrice.isNone()).toBe(true);

    // SECTION_RULE → Some(90)
    const sectionRule = data.find(r => r.ruleId === "SECTION_RULE")!;
    expect(sectionRule.recommendedPrice.isSome()).toBe(true);
    expect(sectionRule.recommendedPrice.unwrap()).toBe(90);

    // PROXIMITY_RULE → Some(160)
    const proximityRule = data.find(r => r.ruleId === "PROXIMITY_RULE")!;
    expect(proximityRule.recommendedPrice.isSome()).toBe(true);
    expect(proximityRule.recommendedPrice.unwrap()).toBe(160);
});

});
  
  


describe("filterListAndGetAreaBasedRecommendedPriceOfSeat", () => {

  it("returns Some(price) for zone rule", () => {
    const testList = sampleTestSnapshot.listings;
    const zoneRule = sampleTestCriteria.rules.find(r => r.id === "ZONE_RULE")!;

    const result = filterListAndGetAreaBasedRecommendedPriceOfSeat(
      zoneRule,
      testList
    );

    expect(result.isSome()).toBe(true);
    expect(result.unwrap()).toBe(120);
  });

  it("returns Some(price) for section rule", () => {
    const testList = sampleTestSnapshot.listings;
    const sectionRule = sampleTestCriteria.rules.find(r => r.id === "SECTION_RULE")!;

    const result = filterListAndGetAreaBasedRecommendedPriceOfSeat(
      sectionRule,
      testList
    );

    expect(result.isSome()).toBe(true);
    expect(result.unwrap()).toBe(90);
  });

  it("returns Some(price) for proximity rule", () => {
    const testList = sampleTestSnapshot.listings;
    const proximityRule = sampleTestCriteria.rules.find(r => r.id === "PROXIMITY_RULE")!;

    const result = filterListAndGetAreaBasedRecommendedPriceOfSeat(
      proximityRule,
      testList
    );

    expect(result.isSome()).toBe(true);
    expect(result.unwrap()).toBe(160);
  });

});




describe("filterSeatListingOnTargetAreaBasis", () => {

  const testList = sampleTestSnapshot.listings;

    it("filters listings based on zone target area", () => {
      const seat = testList[0];
      const scope = { type: "zone" as const, zoneIds: ["Z1"] };

      expect(
        filterSeatListingOnTargetAreaBasis(scope)(seat)
      ).toBe(true);
    });

    it("filters listings based on section target area", () => {
      const seat = testList[3];
      const scope = { type: "section" as const, sectionIds: ["201"] };

      expect(
        filterSeatListingOnTargetAreaBasis(scope)(seat)
      ).toBe(true);
    });

    it("filters listings based on proximity target area", () => {
      const seat = testList[6];
      const scope = {
        type: "proximity" as const,
        ofSectionId: "301",
        radius: 1
      };

    expect(
      filterSeatListingOnTargetAreaBasis(scope)(seat)
    ).toBe(true);
  });

});

  
describe("calculateMeanListingPrice", () => {


  it("calculates the mean listing price correctly", () => {
    const testList = sampleTestSnapshot.listings;
    const result = calculateMeanListingPrice(testList);
    expect(result).toBe(123.33333333333333);
  });


});




describe("isListSizeValid", () => {


  it("returns true when listings length meets or exceeds minSample", () => {
    const testList = sampleTestSnapshot.listings.slice(0, 5); 
    const result = isListSizeValid(testList, 3);
    expect(result).toBe(true);
  });


  it("returns true when listings length meets or exceeds minSample", () => {
    const testList = sampleTestSnapshot.listings.slice(0, 3); 
    const result = isListSizeValid(testList, 3);
    expect(result).toBe(true);
  });


  it("returns false when listings length is below minSample", () => {
    const testList = sampleTestSnapshot.listings.slice(0, 2); 
    const result = isListSizeValid(testList, 3);
    expect(result).toBe(false);
  });


   it("returns false when listings is empty", () => {
    const testList = sampleTestSnapshot.listings.slice(0, 0); 
    const result = isListSizeValid(testList, 3);
    expect(result).toBe(false);
  });


});




describe("clampPrice", () => {


  it("clamps price within min and max bounds", () => { 
    const result = clampPrice(150, 100, 200)
    expect(result).toBe(150);
   });


   it("clamps price within below bounds", () => { 
    const result = clampPrice(50, 100, 200)
    expect(result).toBe(100);
   });


   it("clamps price within min and max bounds", () => { 
    const result = clampPrice(250, 100, 200)
    expect(result).toBe(200);
   });


});




describe("isInProximity", () => {


  it("returns true when listing is within the specified radius", () => {
    const result = isSeatInProximity("100", "105", 10);
    expect(result).toBe(true);
  });


  it("returns false when listing is outside the specified radius", () => {
    const result = isSeatInProximity("100", "120", 10);
    expect(result).toBe(false);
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
