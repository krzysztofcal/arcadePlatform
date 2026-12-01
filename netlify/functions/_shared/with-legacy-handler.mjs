import { withLambda } from "@netlify/aws-lambda-compat";

// Preserve the event and no-body response contracts used by Arcade handlers.
export function withLegacyHandler(handler) {
  return withLambda(async (event, context) => {
    event.rawQueryString ??= event.rawQuery;
    const result = await handler(event, context);
    if (result.body === "" && [204, 205, 304].includes(result.statusCode)) {
      return { ...result, body: null };
    }
    return result;
  });
}
