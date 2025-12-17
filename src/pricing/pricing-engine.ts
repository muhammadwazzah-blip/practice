import { getRecommendedPricingList } from "./index";
import { MarketSnapshot, Criteria } from "../types";

/* -------- Sample market data -------- */

const snapshot: MarketSnapshot = {
  event: {
    eventId: "E1",
    name: "Rock Concert",
    venue: "National Stadium",
    dateISO: "2025-03-01T20:00:00Z",
    currency: "USD"
  },
  listings: [
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "S1",
      zoneLabel: "Lower",
      sectionLabel: "101",
      seatNumber: "1",
      listing: { listingPrice: 100, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "S2",
      zoneLabel: "Lower",
      sectionLabel: "101",
      seatNumber: "2",
      listing: { listingPrice: 120, ageDays: 2 }
    }
  ]
};

/* -------- Sample pricing criteria -------- */

const criteria: Criteria = {
  criteriaId: "C1",
  currency: "USD",
  rules: [
    {
      id: "R1",
      label: "Zone Z1 base + 10",
      target: { type: "zone", zoneIds: ["Z1"] },
      increment: 10
    }
  ]
};

/* -------- Initial function call -------- */

const result = getRecommendedPricingList(snapshot, criteria);

console.log("Pricing result:");
console.log(JSON.stringify(result, null, 2));
