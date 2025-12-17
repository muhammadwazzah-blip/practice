export type ID = string;

export interface EventMeta {
  eventId: ID;
  name: string;
  venue: string;
  dateISO: string;
  currency: string;
}

export interface ListingSnapshot {
  listingPrice: number;
  ageDays: number;
}

export interface Listing {
  eventId: ID;
  zoneId: ID;
  sectionId: ID;
  seatId: ID;
  zoneLabel: string;
  sectionLabel: string;
  seatNumber: string;
  listing: ListingSnapshot;
}

export interface MarketSnapshot {
  event: EventMeta;
  listings: Listing[];
}

/* -------- Pricing criteria -------- */

export type NumericBound = number | undefined;
export type SignedIncrement = number;

export type ComparableScope =
  | { type: 'zone'; zoneIds: ID[] }
  | { type: 'section'; sectionIds: ID[] }
  | { type: 'proximity'; ofSectionId: ID; radius: number };

export interface PricingRule {
  id: ID;
  label: string;
  target: ComparableScope;
  increment: SignedIncrement;
  floor?: NumericBound;
  ceiling?: NumericBound;
  minSample?: number;
  maxAgeDays?: number;
}

export interface Criteria {
  criteriaId: ID;
  currency: string;
  rules: PricingRule[];
}

export interface PriceResult {
  price: number;
}
