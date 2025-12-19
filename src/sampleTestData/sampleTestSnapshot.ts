import { MarketSnapshot } from "../types";

export const sampleTestSnapshot: MarketSnapshot = {
  event: {
    eventId: "E1",
    name: "Mega Concert",
    venue: "City Arena",
    dateISO: "2025-06-01T20:00:00Z",
    currency: "USD"
  },
  listings: [
    /* -------- ZONE Z1 (3 listings) -------- */
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "Z1-S1",
      zoneLabel: "Lower Bowl",
      sectionLabel: "101",
      seatNumber: "1",
      seatVitals: { listingPrice: 100, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "Z1-S2",
      zoneLabel: "Lower Bowl",
      sectionLabel: "101",
      seatNumber: "2",
      seatVitals: { listingPrice: 120, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "102",
      seatId: "Z1-S3",
      zoneLabel: "Lower Bowl",
      sectionLabel: "102",
      seatNumber: "3",
      seatVitals: { listingPrice: 140, ageDays: 2 }
    },

    /* -------- SECTION 201 (3 listings) -------- */
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-1",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "1",
      seatVitals: { listingPrice: 80, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-2",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "2",
      seatVitals: { listingPrice: 90, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-3",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "3",
      seatVitals: { listingPrice: 100, ageDays: 2 }
    },

    /* -------- PROXIMITY (section 301) -------- */
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "300",
      seatId: "P301-1",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "1",
      seatVitals: { listingPrice: 150, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "301",
      seatId: "P301-2",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "2",
      seatVitals: { listingPrice: 160, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "302",
      seatId: "P301-3",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "3",
      seatVitals: { listingPrice: 170, ageDays: 2 }
    }
  ]
};


export const sampleTestFailSnapshotCurrency: MarketSnapshot = {
  event: {
    eventId: "E1",
    name: "Mega Concert",
    venue: "City Arena",
    dateISO: "2025-06-01T20:00:00Z",
    currency: "USD"
  },
  listings: [
    /* -------- ZONE Z1 (3 listings) -------- */
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "Z1-S1",
      zoneLabel: "Lower Bowl",
      sectionLabel: "101",
      seatNumber: "1",
      seatVitals: { listingPrice: 100, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "101",
      seatId: "Z1-S2",
      zoneLabel: "Lower Bowl",
      sectionLabel: "101",
      seatNumber: "2",
      seatVitals: { listingPrice: 120, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z1",
      sectionId: "102",
      seatId: "Z1-S3",
      zoneLabel: "Lower Bowl",
      sectionLabel: "102",
      seatNumber: "3",
      seatVitals: { listingPrice: 140, ageDays: 2 }
    },

    /* -------- SECTION 201 (3 listings) -------- */
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-1",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "1",
      seatVitals: { listingPrice: 80, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-2",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "2",
      seatVitals: { listingPrice: 90, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z2",
      sectionId: "201",
      seatId: "S201-3",
      zoneLabel: "Middle Bowl",
      sectionLabel: "201",
      seatNumber: "3",
      seatVitals: { listingPrice: 100, ageDays: 2 }
    },

    /* -------- PROXIMITY (section 301) -------- */
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "300",
      seatId: "P301-1",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "1",
      seatVitals: { listingPrice: 150, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "301",
      seatId: "P301-2",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "2",
      seatVitals: { listingPrice: 160, ageDays: 1 }
    },
    {
      eventId: "E1",
      zoneId: "Z3",
      sectionId: "302",
      seatId: "P301-3",
      zoneLabel: "Upper Bowl",
      sectionLabel: "301",
      seatNumber: "3",
      seatVitals: { listingPrice: 170, ageDays: 2 }
    }
  ]
};
