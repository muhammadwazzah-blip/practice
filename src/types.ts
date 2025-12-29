export type ID = string;

export interface MarketSnapshot {
  event: EventMeta;
  listings: Seat[];
}


export interface EventMeta {
  eventId: ID;
  name: string;
  venue: string;
  dateISO: string;
  currency: string;
}


export interface Seat {
  eventId: ID;
  zoneId: ID;
  sectionId: ID;
  seatId: ID;
  zoneLabel: string;
  sectionLabel: string;
  seatNumber: string;
  seatVitals: SeatVitals;
}


export interface SeatVitals {
  listingPrice: number;
  ageDays: number;
}



/* -------- Pricing criteria -------- */

export type NumericBound = number | undefined;
export type SignedIncrement = number;

export type ComparableScope =
  | { type: 'zone'; zoneIds: ID[] }
  | { type: 'section'; sectionIds: ID[] }
  | { type: 'proximity'; ofSectionId: ID; radius: number };


export interface Criteria {
  criteriaId: ID;
  currency: string;
  rules: PricingRule[];
}


export interface PricingRule {
  id: ID;
  label: string;
  comparableScope: ComparableScope;
  increment: SignedIncrement;
  floor?: NumericBound;
  ceiling?: NumericBound;
  minSample?: number;
  maxAgeDays?: number;
}


// export type Result =
//   | { success: true; data: { ruleId: string; recommendedPrice: number|null }[] }
//   | { success: false; error: string };


