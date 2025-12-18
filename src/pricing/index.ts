import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing, ID } from "../types";

import * as Ramda from "ramda";



export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    if (isCurrencyMissmatched(snapshot, criteria)) {
        return {
          message: "Currency mismatch between snapshot and criteria",
          recommendedPricingList: []
        }
    }

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        rule: rule.id,
        recommendedPricingList: getRecommendedPriceOfRule(rule, snapshot.listings)
    }),
    rules);

    return recommendedPricingList;

};


const isCurrencyMissmatched = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {
  if (snapshot.event.currency !== criteria.currency) {
   return true;
  }
};


export const getRecommendedPriceOfRule = (pricingRule: PricingRule, listing: Listing[]) => {

    const scopeType = Ramda.prop("type", pricingRule.target);

    switch (scopeType) {
        case "zone":
            return getZoneBasedRecommendedPriceOfRule(pricingRule, listing);
        case "section":
            return getSectionBasedRecommendedPriceOfRule(pricingRule, listing);
        case "proximity":
            return getProximityBasedRecommendedPriceOfRule(pricingRule, listing);
        default:
            throw new Error(`Unsupported scope type: ${scopeType}`);
    }

}


export const getZoneBasedRecommendedPriceOfRule = (pricingRule: PricingRule, listings: Listing[]
) => {

  const target = pricingRule.target;

  if (target.type !== "zone") {
    return null;
  }

  Ramda.filter(listings => {
    console.log("Listing Zone ID:", listings.zoneId);
    return true;
  }, listings);

  const zoneListings = Ramda.pipe(
  Ramda.filter((l: Listing) =>
    isInSelectedArea(target.zoneIds)(l.zoneId)
  ),
  Ramda.filter(hasValidListingPrice),
  Ramda.filter(isFreshList(pricingRule.maxAgeDays))

)(listings);



  if (isListSizeValid(zoneListings, pricingRule.minSample) === false) {
    return null;
  }

  return calculateAndReturnFinalListingPrice(pricingRule, zoneListings);

};


export const getSectionBasedRecommendedPriceOfRule = (pricingRule: PricingRule, listings: Listing[]) => {

    const target = pricingRule.target;

    if (target.type !== "section") {
        return null;
    }

    const sectionListings = Ramda.pipe(
      Ramda.filter((l: Listing) =>
      isInSelectedArea(target.sectionIds)(l.sectionId)
    ),
      Ramda.filter(hasValidListingPrice),
      Ramda.filter(isFreshList(pricingRule.maxAgeDays))
    )(listings);

    if (isListSizeValid(sectionListings, pricingRule.minSample) === false) {
      return null;
    }

    return calculateAndReturnFinalListingPrice(pricingRule,sectionListings);

};


export const getProximityBasedRecommendedPriceOfRule = (pricingRule: PricingRule, listings: Listing[]) => {

    const target = pricingRule.target;

    if (target.type !== "proximity") {
        return null;
    }

    const radius = target.radius;
    const baseSectionId = target.ofSectionId;

    const proximityListings = Ramda.pipe(
    Ramda.filter(isInProximity(baseSectionId, radius)),
    Ramda.filter(hasValidListingPrice),
    Ramda.filter(isFreshList(pricingRule.maxAgeDays))
    )(listings);

    if (isListSizeValid(proximityListings, pricingRule.minSample) === false) {
      return null;
    }

    return calculateAndReturnFinalListingPrice(pricingRule, proximityListings);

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


export const clampPrice = (
  price: number,
  floor?: number,
  ceiling?: number
) => {

  let result = price;

  if (floor != null) result = Math.max(result, floor);
  if (ceiling != null) result = Math.min(result, ceiling);

  return Math.max(result, 0);

};


export const isInSelectedArea =
  (areaIds: ID[]) =>
  (areaId: ID): boolean =>
    Ramda.includes(areaId, areaIds);


export const isInProximity =
  (ofSectionId: ID, radius: number) =>
  (listing: Listing): boolean => {
    const base = Number(ofSectionId);
    const section = Number(listing.sectionId);

    return (
      Number.isFinite(base) &&
      Number.isFinite(section) &&
      Math.abs(section - base) <= radius
    );
  }


export const hasValidListingPrice = (l: Listing) =>
  Number.isFinite(l.listing.listingPrice);


export const isFreshList = (maxAge?: number) => (l: Listing) =>
  maxAge == null || l.listing.ageDays <= maxAge;
