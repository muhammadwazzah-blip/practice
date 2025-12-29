// pricing/index.ts
import { Effect } from "effect";
import * as Ramda from "ramda";
import { MarketSnapshot, Criteria, PricingRule, Seat, ID, ComparableScope } from "../types";
import { Option } from "@carbonteq/fp";

/**
 * Boundary function — now returns Effect instead of Result
 */
export const getRecommendedPricingListOfSeats = (
  snapshot: MarketSnapshot,
  criteria: Criteria
): Effect.Effect<
  { ruleId: string; recommendedPrice: Option<number> }[],
  string
> =>
  isCurrencyMissmatched(snapshot, criteria)
    ? Effect.fail("Currency mismatch")
    : Effect.succeed(
        criteria.rules.map(rule => ({
          ruleId: rule.id,
          recommendedPrice:
            filterListAndGetAreaBasedRecommendedPriceOfSeat(
              rule,
              snapshot.listings
            )
        }))
      );

/* ----------------------- */
/* Pure domain logic below */
/* ----------------------- */

export const isCurrencyMissmatched = (
  snapshot: MarketSnapshot,
  criteria: Criteria
): boolean =>
  snapshot.event.currency !== criteria.currency;

export const filterListAndGetAreaBasedRecommendedPriceOfSeat = (
  pricingRule: PricingRule,
  seatsList: Seat[]
): Option<number> => {
  const filteredSeatsList = Ramda.pipe(
    Ramda.filter(filterSeatListingOnTargetAreaBasis(pricingRule.comparableScope)),
    Ramda.filter((seat: Seat) => hasValidListingPrice(seat.seatVitals.listingPrice)),
    Ramda.filter((seat: Seat) => isFreshList(pricingRule.maxAgeDays)(seat.seatVitals.ageDays))
  )(seatsList);

  return isListSizeValid(filteredSeatsList, pricingRule.minSample)
    ? Option.Some(
        calculateAndReturnFinalListingPrice(pricingRule, filteredSeatsList)
      )
    : Option.None;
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
        return isSeatInProximity(
          comparableScope.ofSectionId,
          seat.sectionId,
          comparableScope.radius
        );

      default:
        return false;
    }
  };

export const isSeatInSelectedArea =
  (areaIds: ID[]) =>
  (areaId: ID): boolean =>
    Ramda.includes(areaId, areaIds);

export const isSeatInProximity = (
  ofSectionId: ID,
  listSectionId: ID,
  radius: number
): boolean => {
  const baseSection = Number(ofSectionId);
  const listSection = Number(listSectionId);
  return Math.abs(listSection - baseSection) <= radius;
};

export const hasValidListingPrice = (listingPrice: number): boolean =>
  Number.isFinite(listingPrice);

export const isFreshList =
  (maxAge?: number) =>
  (ageDays: number): boolean =>
    maxAge == null || ageDays <= maxAge;

export const isListSizeValid = (
  seatsList: Seat[],
  minSample?: number
): boolean =>
  !Ramda.isEmpty(seatsList) &&
  Ramda.length(seatsList) >= (minSample ?? 0);

export const calculateAndReturnFinalListingPrice = (
  pricingRule: PricingRule,
  seatsList: Seat[]
): number => {
  const mean = calculateMeanListingPrice(seatsList);
  return clampPrice(
    mean + pricingRule.increment,
    pricingRule.floor,
    pricingRule.ceiling
  );
};

export const calculateMeanListingPrice = (seatsList: Seat[]): number =>
  Ramda.mean(
    Ramda.map(seat => seat.seatVitals.listingPrice, seatsList)
  );

export const clampPrice = (
  price: number,
  floor?: number,
  ceiling?: number
): number => {
  let result = price;
  if (floor != null) result = Math.max(result, floor);
  if (ceiling != null) result = Math.min(result, ceiling);
  return Math.max(result, 0);
};
