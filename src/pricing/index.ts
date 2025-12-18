import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing, ID } from "../types";

import * as Ramda from "ramda";



export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    if (isCurrencyMissmatched(snapshot, criteria)) {
        return {
          rule: "Currency mismatch between snapshot and criteria",
          recommendedPricingList: []
        }
    }

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        rule: rule.id,
        recommendedPri: getRecommendedPriceOfRule(rule, snapshot.listings)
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

  const zoneListings = Ramda.pipe(
  Ramda.filter((l: Listing) =>isInSelectedArea(target.zoneIds)(l.zoneId)),
  Ramda.filter((l: Listing) => hasValidListingPrice(l.listing.listingPrice)),
  Ramda.filter((l: Listing) => isFreshList(pricingRule.maxAgeDays)(l.listing.ageDays))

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
      Ramda.filter((l: Listing) =>isInSelectedArea(target.sectionIds)(l.sectionId)),
      Ramda.filter((l: Listing) => hasValidListingPrice(l.listing.listingPrice)),
      Ramda.filter((l: Listing) => isFreshList(pricingRule.maxAgeDays)(l.listing.ageDays))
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
    Ramda.filter((l: Listing) => isInProximity(baseSectionId, l.sectionId, radius)),
    Ramda.filter((l: Listing) => hasValidListingPrice(l.listing.listingPrice)),
    Ramda.filter((l: Listing) => isFreshList(pricingRule.maxAgeDays)(l.listing.ageDays))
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
  (ofSectionId: ID, listSectionId: ID, radius: number) => {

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
