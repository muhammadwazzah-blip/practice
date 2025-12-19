import { Criteria } from "../types";




export const sampleCriteria: Criteria = {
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
      maxAgeDays: 1,
      floor: 130,
      ceiling: 200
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
      maxAgeDays: 1,
      floor: 10,
      ceiling: 80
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
      maxAgeDays: 2,
      floor: 0,
      ceiling: 1250
    }
  ]
};



