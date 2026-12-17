export type Intent =
  | "search"
  | "market"
  | "recommend"
  | "knowledge"
  | "email"
  | "mixed"
  | "unknown";

function containsAny(
  text: string,
  terms: string[]
): boolean {
  return terms.some((term) =>
    text.includes(term)
  );
}

export function classifyIntent(
  message: string
): Intent {
  const q = message.toLowerCase();

  const searchTerms = [
    "find me",
    "show me homes",
    "show me properties",
    "looking for",
    "homes in",
    "properties in",
    "under $",
    "bedroom",
    "condo",
    "townhome",
    "single family",
  ];

  const marketTerms = [
    "market",
    "prices rising",
    "prices falling",
    "prices are rising",
    "prices are falling",
    "more expensive",
    "cheaper",
    "median price",
    "average price",
    "price per square foot",
    "days on market",
    "buyer",
    "seller",
    "inventory",
  ];

  const recommendationTerms = [
    "similar properties",
    "similar listings",
    "recommend",
    "recommendation",
    "i like the first",
    "i like the second",
    "i like the third",
    "similar to this",
    "similar to that",
    "recent sold homes",
    "recent comps",
    "reasonable compared",
  ];

  const knowledgeTerms = [
    "what does",
    "what is",
    "what are",
    "what does dom mean",
    "why does high dom",
    "what is a comp",
    "what are comps",
    "list-to-close",
    "california_sold",
  ];

  const emailTerms = [
    "draft an email",
    "write an email",
    "email summarizing",
    "email summary",
    "compose an email",
  ];

  const isSearch =
    containsAny(q, searchTerms);

  const isMarket =
    containsAny(q, marketTerms);

  const isRecommend =
    containsAny(q, recommendationTerms);

  const isKnowledge =
    containsAny(q, knowledgeTerms);

  const isEmail =
    containsAny(q, emailTerms);

  // Email gets its own route.
  if (isEmail) {
    return "email";
  }

  // Recommendation follow-ups should not
  // accidentally route to normal search.
  if (isRecommend) {
    return "recommend";
  }

  // Search + market question in one message.
  if (isSearch && isMarket) {
    return "mixed";
  }

  if (isSearch) {
    return "search";
  }

  if (isMarket) {
    return "market";
  }

  if (isKnowledge) {
    return "knowledge";
  }

  return "unknown";
}