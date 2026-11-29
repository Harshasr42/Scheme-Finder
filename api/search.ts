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
      run: (input) => cached("search", input, () => searchSchemes(input.query, input.profile)),
    }),
};
