import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing } from "../types";
import * as Ramda from "ramda";

export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    const rules = Ramda.prop("rules", criteria);
    const recommendedPricingList =  Ramda.map( (rule: PricingRule) => {
        getRecommendedPrice(rule, snapshot.listings);
    }, rules);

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


export const getZoneBasedPrice = (pricingRule: PricingRule, listing: Listing[]) => {
    const zoneListings = Ramda.filter( (item: Listing) => {
        return Ramda.includes(item.zoneId, pricingRule.target.zoneIds);
    }
}

export const getSectionBasedPrice = (pricingRule: PricingRule, listing: Listing[]) => {
  
    return 0; 
}

export const getProximityBasedPrice = (pricingRule: PricingRule, listing: Listing[]) => {
    
    return 0; 
}

