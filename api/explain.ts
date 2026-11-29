import { ExplainRequestSchema } from "../shared/schemas.js";
import { explainScheme } from "../server/explain.js";
import { handleJsonPost } from "../server/http.js";
import { cached } from "../server/store.js";

export default {
  fetch: (request: Request) =>
    handleJsonPost(request, {
      route: "explain",
      perMinute: 20,
      schema: ExplainRequestSchema,
      // Rejected AI text isn't cached, so the next request tries again.
      run: (input) =>
        cached(
          "explain",
          input,
          () => explainScheme(input),
          (result) => result.ai !== null,
        ),
    }),
};
