import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Listing } from "../types";
import * as Ramda from "ramda";

export const getRecommendedPricingList = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    const rules = Ramda.prop("rules", criteria);
   
    Ramda.map( (rule: PricingRule) => {
        getRecommendedPrice(rule, snapshot.listings);
    }, rules);

};


export const getRecommendedPrice = (pricingRule: PricingRule, listing: Listing[]) => {

        

}