import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing, ID, ComparableScope } from "../types";

import * as Ramda from "ramda";



export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    if (isCurrencyMissmatched(snapshot, criteria)) {
        return {
          ruleId: "Currency mismatch between snapshot and criteria",
          recommendedPrice: 0
        }
    }

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        ruleId: rule.id,
        recommendedPrice: getTargetAreaBasedRecommendedPriceOfRule(rule, snapshot.listings)
    }),
    rules);

    return recommendedPricingList;

};


export const isCurrencyMissmatched = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {
  if (snapshot.event.currency !== criteria.currency) {
   return true;
  }
};


export const getTargetAreaBasedRecommendedPriceOfRule = (pricingRule: PricingRule, listings: Listing[]) => {

  const zoneListings = Ramda.pipe(
    Ramda.filter((l: Listing) => filterListingOnTargetAreaBasis(l, pricingRule.target)),
    Ramda.filter((l: Listing) => hasValidListingPrice(l.listing.listingPrice)),
    Ramda.filter((l: Listing) => isFreshList(pricingRule.maxAgeDays)(l.listing.ageDays))
  )(listings);


  if (isListSizeValid(zoneListings, pricingRule.minSample) === false) {
      return null;
  }

  return calculateAndReturnFinalListingPrice(pricingRule, zoneListings);

};


export const filterListingOnTargetAreaBasis = (listing: Listing, comparableScope: ComparableScope) => {

    const scopeType = comparableScope.type;

    switch (scopeType) {
        case "zone":
          return isInSelectedArea(comparableScope.zoneIds)(listing.zoneId);
        case "section":
          return isInSelectedArea(comparableScope.sectionIds)(listing.sectionId);
        case "proximity":
          return isInProximity(comparableScope.ofSectionId, listing.sectionId, comparableScope.radius);
        default:
            throw null;
    }

}


export const calculateAndReturnFinalListingPrice = (pricingRule: PricingRule,listings: Listing[]) => {

    const mean = calculateMeanListingPrice(listings);
    const finalPrice = clampPrice(mean + pricingRule.increment,pricingRule.floor,pricingRule.ceiling);

    return finalPrice;

}


export const calculateMeanListingPrice = (listings: Listing[]) => {

    const prices = Ramda.map( (item: Listing) => item.listing.listingPrice, listings);
    const total = Ramda.sum(prices);
    const mean = total / prices.length;

    return mean;

}


export const isListSizeValid = (listings: Listing[], minSample?: number) => {
  return !(Ramda.isEmpty(listings) || Ramda.length(listings) < (minSample ?? 0));
}


export const clampPrice = (price: number, floor?: number,ceiling?: number) => {

  let result = price;

  if (floor != null) result = Math.max(result, floor);
  if (ceiling != null) result = Math.min(result, ceiling);

  return Math.max(result, 0);

};


export const isInSelectedArea =(areaIds: ID[]) => (areaId: ID): boolean =>
    Ramda.includes(areaId, areaIds);


export const isInProximity = (ofSectionId: ID, listSectionId: ID, radius: number) => {

    const baseSection = Number(ofSectionId);
    const listSection = Number(listSectionId);

    return (
      Math.abs(listSection - baseSection) <= radius
    );

  }


export const hasValidListingPrice = (listingPrice: number) =>
  Number.isFinite(listingPrice);


export const isFreshList = (maxAge?: number) => (ageDays: number) =>
  maxAge == null || ageDays <= maxAge;
