

import { get } from "node:http";
import { MarketSnapshot, Criteria, PricingRule, Seat, ID, ComparableScope } from "../types";
import * as Ramda from "ramda";
import { Result, Option } from "@carbonteq/fp";


export const getRecommendedPricingListOfSeats = (
  snapshot: MarketSnapshot,
  criteria: Criteria
): Result< { ruleId: string; recommendedPrice: Option<number> }[],string> => {

   return isCurrencyMissmatched(snapshot, criteria)
      ? Result.Err("Currency mismatch")
      : Result.Ok(Ramda.map(
        (rule: PricingRule) => ({
          ruleId: rule.id,
          recommendedPrice: filterListAndGetAreaBasedRecommendedPriceOfSeat(rule, snapshot.listings)
    }),
      criteria.rules
    ));     

};


export const isCurrencyMissmatched = (
  snapshot: MarketSnapshot,
  criteria: Criteria
): boolean => {

    return snapshot.event.currency !== criteria.currency;

};


export const filterListAndGetAreaBasedRecommendedPriceOfSeat = (
  pricingRule: PricingRule,
  seatsList: Seat[]
): Option<number> => {

  const filteredSeatsList = Ramda.pipe(
    Ramda.filter(filterSeatListingOnTargetAreaBasis(pricingRule.comparableScope)),
    Ramda.filter((seat: Seat) => hasValidListingPrice(seat.seatVitals.listingPrice)),
    Ramda.filter((seat: Seat) => isFreshList(pricingRule.maxAgeDays)(seat.seatVitals.ageDays)),
  )(seatsList);

   return (

    isListSizeValid(filteredSeatsList, pricingRule.minSample)
      ? Option.Some(
          calculateAndReturnFinalListingPrice(
            pricingRule,
            filteredSeatsList
        ))
      : Option.None

  );

};


export const filterSeatListingOnTargetAreaBasis =
  (comparableScope: ComparableScope) =>
  (seat: Seat): boolean => {

    switch (comparableScope.type) {
      case "zone":
        return isSeatInSelectedArea(comparableScope.zoneIds)(seat.zoneId);

      case "section":
        return isSeatInSelectedArea(comparableScope.sectionIds)(seat.sectionId);

      case "proximity":
        return isSeatInProximity(comparableScope.ofSectionId,seat.sectionId,comparableScope.radius);

      default:
        return false;
    }

};


export const isSeatInSelectedArea = (areaIds: ID[]) => (areaId: ID): boolean =>
    Ramda.includes(areaId, areaIds);


export const isSeatInProximity = (ofSectionId: ID, listSectionId: ID, radius: number): boolean => {

    const baseSection = Number(ofSectionId);
    const listSection = Number(listSectionId);

    return (
      Math.abs(listSection - baseSection) <= radius
    );

}


export const hasValidListingPrice = (listingPrice: number): boolean =>
  Number.isFinite(listingPrice);


export const isFreshList = (maxAge?: number) => (ageDays: number): boolean =>
  maxAge == null || ageDays <= maxAge;


export const isListSizeValid = (seatsList: Seat[], minSample?: number): boolean => {
  return !(Ramda.isEmpty(seatsList) || Ramda.length(seatsList) < (minSample ?? 0));
}


export const calculateAndReturnFinalListingPrice = (pricingRule: PricingRule, seatsList: Seat[]) => {

    const mean = calculateMeanListingPrice(seatsList);
    const finalPrice = clampPrice(mean + pricingRule.increment,pricingRule.floor,pricingRule.ceiling);

    return finalPrice;

}


export const calculateMeanListingPrice = (seatsList: Seat[]): number => {

    const prices = Ramda.map( (seat: Seat) => seat.seatVitals.listingPrice,seatsList);
    const mean = Ramda.mean(prices);

    return mean;

}


export const clampPrice = (price: number, floor?: number,ceiling?: number) => {

  let result = price;

    if (floor != null) result = Math.max(result, floor);
    if (ceiling != null) result = Math.min(result, ceiling);

    return Math.max(result, 0);

};