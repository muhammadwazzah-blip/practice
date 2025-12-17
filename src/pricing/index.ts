import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing } from "../types";

import * as Ramda from "ramda";

export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        ruleId: rule.id,
        result: getRecommendedPrice(rule, snapshot.listings)
    }),
    rules);
    return recommendedPricingList;
};


export const getRecommendedPrice = (pricingRule: PricingRule, listing: Listing[]) => {

    const scopeType = Ramda.prop("type", pricingRule.target);

    switch (scopeType) {
        case "zone":
            return getZoneBasedPrice(pricingRule, listing);
        case "section":
            return getSectionBasedPrice(pricingRule, listing);
        case "proximity":
            return getProximityBasedPrice(pricingRule, listing);
        default:
            throw new Error(`Unsupported scope type: ${scopeType}`);
    }

}


export const getZoneBasedPrice = (pricingRule: PricingRule, listings: Listing[]
) => {

  const target = pricingRule.target;

  if (target.type !== "zone") {
    return null;
  }

  const zoneListings = Ramda.filter(
    (item: Listing) =>
      Ramda.includes(item.zoneId, target.zoneIds),
    listings
  );

  return getAverageListingPrice(pricingRule, zoneListings);

};


export const getSectionBasedPrice = (pricingRule: PricingRule, listings: Listing[]) => {

    const target = pricingRule.target;

    if (target.type !== "section") {
        return null;
    }

    const sectionListings = Ramda.filter(
        (item: Listing) =>
            Ramda.includes(item.sectionId, target.sectionIds),
        listings
    );

    return getAverageListingPrice(pricingRule,sectionListings);

};


export const getProximityBasedPrice = (pricingRule: PricingRule, listings: Listing[]) => {
    const target = pricingRule.target;

    if (target.type !== "proximity") {
        return null;
    }

    const radius = target.radius;
    const baseSectionId = target.ofSectionId;

    const proximityListings = Ramda.filter((listing: Listing) => {
    const base = Number(baseSectionId);
    const section = Number(listing.sectionId);

    return (
        Number.isFinite(base) &&
        Number.isFinite(section) &&
        Math.abs(section - base) <= radius
        );},
        listings
    );

    return getAverageListingPrice(pricingRule, proximityListings);
}


export const getAverageListingPrice = (pricingRule: PricingRule,listings: Listing[]) => {

    const prices = Ramda.map( (item: Listing) => item.listing.listingPrice, listings);
    const total = Ramda.sum(prices);
    return total / prices.length;

}