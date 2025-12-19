import { describe, it, expect } from "vitest";
import { calculateMeanListingPrice, clampPrice, getRecommendedPricingList, hasValidListingPrice, isInProximity, isListSizeValid } from "../pricing/index";
  
import { sampleTestSnapshot } from "../tests/sampleTestData/sampleTestSnapshot";
import { sampleTestFailCriteria } from "../tests/sampleTestData/sampleTestCriteria";
import { sampleTestFailSnapshot } from "../tests/sampleTestData/sampleTestSnapshot";
import { sampleTestCriteria } from "../tests/sampleTestData/sampleTestCriteria";

import { isFreshList } from "../pricing/index";
import { getProximityBasedRecommendedPriceOfRule } from "../pricing/index"; 
import { getSectionBasedRecommendedPriceOfRule } from "../pricing/index";
import { getZoneBasedRecommendedPriceOfRule } from "../pricing/index";


describe("getRecommendedPricingList", () => {
  

  it("returns recommended prices for all rules", () => {
    const testSnapshot = sampleTestSnapshot;
    const testCriteria = sampleTestCriteria;

    const result = getRecommendedPricingList(testSnapshot, testCriteria);
    expect(result).toEqual([
      { ruleId: "ZONE_RULE", recommendedPrice: 120 },
      { ruleId: "SECTION_RULE", recommendedPrice: 90 },
      { ruleId: "PROXIMITY_RULE", recommendedPrice: 160 }
    ]);
  });


  it("returns nothing when currency mismatch", () => {
    const testSnapshot = sampleTestFailSnapshot;
    const testCriteria = sampleTestFailCriteria;
    const result = getRecommendedPricingList(testSnapshot, testCriteria);
    expect(result).toEqual(
      { ruleId: "Currency mismatch between snapshot and criteria", recommendedPrice: 0 },
    );
  });


  });   




describe("getZoneBasedRecommendedPriceOfRule", () => {


  it("returns recommended price based on zone rule", () => {
    const testList = sampleTestSnapshot.listings;
    const zoneRule = sampleTestCriteria.rules.find(r => r.id === "ZONE_RULE");
    const result = getZoneBasedRecommendedPriceOfRule(zoneRule, testList);
    expect(result).toBe(120);
  });


  }); 




describe("getSectionBasedRecommendedPriceOfRule", () => {


  it("returns recommended price based on section rule", () => {
    const testList = sampleTestSnapshot.listings;
    const sectionRule = sampleTestCriteria.rules.find(r => r.id === "SECTION_RULE");
    const result = getSectionBasedRecommendedPriceOfRule(sectionRule, testList);
    expect(result).toBe(90);
  });


  }); 




describe("getProximityBasedRecommendedPriceOfRule", () => {


  it("returns recommended price based on proximity rule", () => {
    const testList = sampleTestSnapshot.listings;
    const proximityRule = sampleTestCriteria.rules.find(r => r.id === "PROXIMITY_RULE");
    const result = getProximityBasedRecommendedPriceOfRule(proximityRule, testList);
    expect(result).toBe(160);
  });
  });


  it("returns null when not enough valid listings in proximity", () => {
    const testList = sampleTestSnapshot.listings.slice(0, 2); 
    const proximityRule = sampleTestCriteria.rules.find(r => r.id === "PROXIMITY_RULE");
    const result = getProximityBasedRecommendedPriceOfRule(proximityRule, testList);
    expect(result).toBeNull();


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
    const result = isInProximity("100", "105", 10);
    expect(result).toBe(true);
  });


  it("returns false when listing is outside the specified radius", () => {
    const result = isInProximity("100", "120", 10);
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
