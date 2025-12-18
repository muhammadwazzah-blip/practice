import { getRecommendedPricingList } from "./index";

import { sampleSnapshot as snapshot } from "../sampletdata/sampleSnapshot";
import { sampleCriteria as criteria } from "../sampletdata/sampleCriteria";

/* -------- Initial function call -------- */

const result = getRecommendedPricingList(snapshot, criteria);

console.log("Pricing result:");
console.log(JSON.stringify(result, null, 2));
