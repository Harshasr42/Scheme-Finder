import { SearchRequestSchema } from "../shared/schemas.js";
import { searchSchemes } from "../server/gemini.js";
import { handleJsonPost } from "../server/http.js";
import { cached } from "../server/store.js";

export default {
  fetch: (request: Request) =>
    handleJsonPost(request, {
      route: "search",
      perMinute: 10,
      schema: SearchRequestSchema,
      // Don't keep ungrounded fallback results for 24h: grounded results may be available again soon.
      run: (input) =>
        cached(
          "search",
          input,
          () => searchSchemes(input.query, input.profile),
          (r) => r.grounded,
        ),
    }),
};
