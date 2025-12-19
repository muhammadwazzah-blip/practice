import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Seat, ID, ComparableScope, Result } from "../types";

import * as Ramda from "ramda";



export const getRecommendedPricingListOfSeats = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {

    if (isCurrencyMissmatched(snapshot, criteria)) {
     const result: Result = { success: false, error: "Currency mismatch" };
     return result;
    }

    const rules = Ramda.prop("rules", criteria);
        const recommendedPricingList = Ramda.map((rule: PricingRule) => ({
        ruleId: rule.id,
        recommendedPrice: filterListAndGetAreaBasedRecommendedPriceOfSeat(rule, snapshot.listings)
    }),
    rules);

    const result: Result = { success: true, data: recommendedPricingList };
    return result;

};


export const isCurrencyMissmatched = (
  snapshot: MarketSnapshot,
  criteria: Criteria
) => {
    return snapshot.event.currency !== criteria.currency;
};


export const filterListAndGetAreaBasedRecommendedPriceOfSeat = (pricingRule: PricingRule, seatsList: Seat[]) => {

  const filteredSeatsList = Ramda.pipe(
    Ramda.filter((seat: Seat) => filterSeatListingOnTargetAreaBasis(seat, pricingRule.comparableScope)),
    Ramda.filter((seat: Seat) => hasValidListingPrice(seat.seatVitals.listingPrice)),
    Ramda.filter((seat: Seat) => isFreshList(pricingRule.maxAgeDays)(seat.seatVitals.ageDays))
  )(seatsList);


  if (isListSizeValid(filteredSeatsList, pricingRule.minSample) === false) {
      return null;
  }

  return calculateAndReturnFinalListingPrice(pricingRule, filteredSeatsList);

};


export const filterSeatListingOnTargetAreaBasis = (seat: Seat, comparableScope: ComparableScope) => {

    const scopeType = comparableScope.type;

    switch (scopeType) {
        case "zone":
          return isSeatInSelectedArea(comparableScope.zoneIds)(seat.zoneId);
        case "section":
          return isSeatInSelectedArea(comparableScope.sectionIds)(seat.sectionId);
        case "proximity":
          return isSeatInProximity(comparableScope.ofSectionId, seat.sectionId, comparableScope.radius);
        default:
            return false;
    }

}


export const isSeatInSelectedArea = (areaIds: ID[]) => (areaId: ID): boolean =>
    Ramda.includes(areaId, areaIds);


export const isSeatInProximity = (ofSectionId: ID, listSectionId: ID, radius: number) => {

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


export const isListSizeValid = (seatsList: Seat[], minSample?: number) => {
  return !(Ramda.isEmpty(seatsList) || Ramda.length(seatsList) < (minSample ?? 0));
}


export const calculateAndReturnFinalListingPrice = (pricingRule: PricingRule, seatsList: Seat[]) => {

    const mean = calculateMeanListingPrice(seatsList);
    const finalPrice = clampPrice(mean + pricingRule.increment,pricingRule.floor,pricingRule.ceiling);

    return finalPrice;

}


export const calculateMeanListingPrice = (seatsList: Seat[]) => {

    const prices = Ramda.map( (seat: Seat) => seat.seatVitals.listingPrice,
    seatsList);
    const mean = Ramda.mean(prices);

    return mean;

}


export const clampPrice = (price: number, floor?: number,ceiling?: number) => {

  let result = price;

  if (floor != null) result = Math.max(result, floor);
  if (ceiling != null) result = Math.min(result, ceiling);

  return Math.max(result, 0);

};


