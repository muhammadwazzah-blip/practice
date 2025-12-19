import { Criteria } from "../types";


export const sampleTestCriteria: Criteria = {
  criteriaId: "CRITERIA-1",
  currency: "USD",
  rules: [
    {
      id: "ZONE_RULE",
      label: "Zone Z1 + 10",
      comparableScope: {
        type: "zone",
        zoneIds: ["Z1"]
      },
      increment: 10,
      minSample: 2,
      maxAgeDays: 1
    },
    {
      id: "SECTION_RULE",
      label: "Section 201 + 5",
      comparableScope: {
        type: "section",
        sectionIds: ["201"]
      },
      increment: 5,
      minSample: 1,
      maxAgeDays: 1
    },
    {
      id: "PROXIMITY_RULE",
      label: "Near section 301 + 0",
      comparableScope: {
        type: "proximity",
        ofSectionId: "301",
        radius: 1
      },
      increment: 0,
      minSample: 2,
      maxAgeDays: 2
    }
  ]
};


export const sampleTestFailCriteriaCurrency: Criteria = {
  criteriaId: "CRITERIA-1",
  currency: "US",
  rules: [
    {
      id: "ZONE_RULE",
      label: "Zone Z1 + 10",
      comparableScope: {
        type: "zone",
        zoneIds: ["Z1"]
      },
      increment: 10,
      minSample: 2,
      maxAgeDays: 1
    },
    {
      id: "SECTION_RULE",
      label: "Section 201 + 5",
      comparableScope: {
        type: "section",
        sectionIds: ["201"]
      },
      increment: 5,
      minSample: 1,
      maxAgeDays: 1
    },
    {
      id: "PROXIMITY_RULE",
      label: "Near section 301 + 0",
      comparableScope: {
        type: "proximity",
        ofSectionId: "301",
        radius: 1
      },
      increment: 0,
      minSample: 2,
      maxAgeDays: 2
    }
  ]
};


export const sampleTestFailCriteriaMinSample: Criteria = {
  criteriaId: "CRITERIA-1",
  currency: "USD",
  rules: [
    {
      id: "ZONE_RULE",
      label: "Zone Z1 + 10",
      comparableScope: {
        type: "zone",
        zoneIds: ["Z1"]
      },
      increment: 10,
      minSample: 20,
      maxAgeDays: 1
    },
    {
      id: "SECTION_RULE",
      label: "Section 201 + 5",
      comparableScope: {
        type: "section",
        sectionIds: ["201"]
      },
      increment: 5,
      minSample: 1,
      maxAgeDays: 1
    },
    {
      id: "PROXIMITY_RULE",
      label: "Near section 301 + 0",
      comparableScope: {
        type: "proximity",
        ofSectionId: "301",
        radius: 1
      },
      increment: 0,
      minSample: 2,
      maxAgeDays: 2
    }
  ]
};