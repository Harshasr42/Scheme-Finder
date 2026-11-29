import { EligibilityRequestSchema } from "../shared/schemas.js";
import { analyzeEligibility } from "../server/gemini.js";
import { handleJsonPost } from "../server/http.js";
import { cached } from "../server/store.js";

export default {
  fetch: (request: Request) =>
    handleJsonPost(request, {
      route: "eligibility",
      perMinute: 20,
      schema: EligibilityRequestSchema,
      run: (input) => cached("eligibility", input, () => analyzeEligibility(input.profile, input.scheme, input.language)),
    }),
};
