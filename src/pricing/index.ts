import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing } from "../types";

import * as Ramda from "ramda";

export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    assertSameCurrency(snapshot, criteria);

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        ruleId: rule.id,
        result: getRecommendedPrice(rule, snapshot.listings)
    }),
    rules);
    return recommendedPricingList;
};

const assertSameCurrency = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {
  if (snapshot.event.currency !== criteria.currency) {
    throw new Error(
      `Currency mismatch: event=${snapshot.event.currency}, criteria=${criteria.currency}`
    );
  }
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

    const zoneListings = Ramda.pipe(
    Ramda.filter((item: Listing) =>
        Ramda.includes(item.zoneId, target.zoneIds)
    ),
    Ramda.filter((item: Listing) =>
        Number.isFinite(item.listing.listingPrice)
    ),
    Ramda.filter((item: Listing) =>
      pricingRule.maxAgeDays == null ||
      item.listing.ageDays <= pricingRule.maxAgeDays
  ))(listings);

  if (ifValidListingSize(zoneListings, pricingRule.minSample) === false) {
    return null;
  }

  return getAverageListingPrice(pricingRule, zoneListings);

};


export const getSectionBasedPrice = (pricingRule: PricingRule, listings: Listing[]) => {

    const target = pricingRule.target;

    if (target.type !== "section") {
        return null;
    }

    const sectionListings = Ramda.pipe(
    Ramda.filter((item: Listing) =>
        Ramda.includes(item.sectionId, target.sectionIds)
    ),
    Ramda.filter((item: Listing) =>
        Number.isFinite(item.listing.listingPrice)
    ),
    Ramda.filter((item: Listing) =>
        pricingRule.maxAgeDays == null ||
        item.listing.ageDays <= pricingRule.maxAgeDays
    ) 
    )(listings);


    if (ifValidListingSize(sectionListings, pricingRule.minSample) === false) {
      return null;
    }

    return getAverageListingPrice(pricingRule,sectionListings);

};


export const getProximityBasedPrice = (pricingRule: PricingRule, listings: Listing[]) => {
    const target = pricingRule.target;

    if (target.type !== "proximity") {
        return null;
    }

    const radius = target.radius;
    const baseSectionId = target.ofSectionId;

    const proximityListings = Ramda.pipe(
    Ramda.filter((listing: Listing) => {
        const base = Number(baseSectionId);
        const section = Number(listing.sectionId);

        return (
            Number.isFinite(base) &&
            Number.isFinite(section) &&
            Math.abs(section - base) <= radius
        );
      }),
    Ramda.filter((listing: Listing) =>
        Number.isFinite(listing.listing.listingPrice),
    )
    ,Ramda.filter((item: Listing) =>
        pricingRule.maxAgeDays == null ||
        item.listing.ageDays <= pricingRule.maxAgeDays
    )
    
    )(listings);

    if (ifValidListingSize(proximityListings, pricingRule.minSample) === false) {
      return null;
    }

    return getAverageListingPrice(pricingRule, proximityListings);

}


export const getAverageListingPrice = (pricingRule: PricingRule,listings: Listing[]) => {

    const prices = Ramda.map( (item: Listing) => item.listing.listingPrice, listings);
    const total = Ramda.sum(prices);
    const mean = total / prices.length;

    const finalPrice = clampPrice(mean + pricingRule.increment,pricingRule.floor,pricingRule.ceiling);
    return finalPrice;
}

export const ifValidListingSize = (listings: Listing[], minSample?: number) => {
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
