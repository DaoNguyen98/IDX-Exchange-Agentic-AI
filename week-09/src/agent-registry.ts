import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  parsePropertyQuery,
} from "../../week-02/src/property-parser";

import {
  searchActiveListings,
  formatPropertyCard,
} from "../../week-03/src/property-search";

import {
  getSession,
  updateSession,
} from "../../week-04/src/session";

import {
  handleMarketQuestion,
} from "../../week-05/src/market-agent";

import {
  recommendSimilarListings,
} from "../../week-07/src/recommendation";


const execFileAsync =
  promisify(execFile);


const RAG_PYTHON =
  "C:\\Users\\thanh\\projects\\IDX-Exchange-Agentic-AI\\week-08\\.venv\\Scripts\\python.exe";

const RAG_SCRIPT =
  "C:\\Users\\thanh\\projects\\IDX-Exchange-Agentic-AI\\week-08\\src\\rag-query.py";


export async function propertySearchAgent(
  query: string,
  userId: string
): Promise<string> {
  const filters =
    await parsePropertyQuery(query);

  const listings =
    await searchActiveListings(
      filters,
      1,
      5
    );

  if (listings.length === 0) {
    return (
      "I couldn't find matching active properties. " +
      "Try changing the location, price, or other preferences."
    );
  }

  updateSession(userId, {
    city:
      filters.city ?? undefined,

    minPrice:
      filters.minPrice ?? undefined,

    maxPrice:
      filters.maxPrice ?? undefined,

    beds:
      filters.beds ?? undefined,

    baths:
      filters.baths ?? undefined,

    type:
      filters.type ?? undefined,

    pool:
      filters.pool ?? undefined,

    hasView:
      filters.hasView ?? undefined,

    maxHoa:
      filters.maxHoa ?? undefined,

    lastResults:
      listings,
  });

  return [
    `I found ${listings.length} active properties that match your search.`,
    "",
    listings
      .map(
        (listing, index) =>
          `${index + 1}. ${formatPropertyCard(listing)}`
      )
      .join("\n\n"),
  ].join("\n");
}


export async function marketStatsAgent(
  query: string,
  userId: string
): Promise<string> {
  const propertySession =
    getSession(userId);

  const city =
    propertySession.city;

  let normalizedQuery =
    query;

  const lower =
    query.toLowerCase();

  if (
    city &&
    (
      lower.includes(
        "more expensive"
      ) ||
      lower.includes(
        "cheaper"
      )
    )
  ) {
    normalizedQuery =
      `Are prices rising or falling in ${city}?`;
  } else if (
    city &&
    !lower.includes(" in ")
  ) {
    normalizedQuery =
      `${query} in ${city}?`;
  }

  return handleMarketQuestion(
    normalizedQuery,
    userId
  );
}


function extractOrdinalIndex(
  query: string
): number {
  const q =
    query.toLowerCase();

  if (
    q.includes("second") ||
    q.includes("2nd")
  ) {
    return 1;
  }

  if (
    q.includes("third") ||
    q.includes("3rd")
  ) {
    return 2;
  }

  if (
    q.includes("fourth") ||
    q.includes("4th")
  ) {
    return 3;
  }

  if (
    q.includes("fifth") ||
    q.includes("5th")
  ) {
    return 4;
  }

  return 0;
}


export async function recommendationAgent(
  query: string,
  userId: string
): Promise<string> {
  const session =
    getSession(userId);

  if (
    !session.lastResults ||
    session.lastResults.length === 0
  ) {
    return (
      "I don't have a previous property search to use yet. " +
      "Search for homes first, then ask me for similar listings."
    );
  }

  const selectedIndex =
    extractOrdinalIndex(query);

  const selected =
    session.lastResults[selectedIndex];

  if (!selected) {
    return (
      "I couldn't find that property in your previous search results."
    );
  }

  const result =
    await recommendSimilarListings(
      selected.L_ListingID,
      5,
      {
        id:
          selected.L_ListingID,

        city:
          selected.L_City,

        price:
          Number(selected.price),

        beds:
          selected.beds !== null &&
          selected.beds !== undefined
            ? Number(selected.beds)
            : null,

        baths:
          selected.baths !== null &&
          selected.baths !== undefined
            ? Number(selected.baths)
            : null,

        sqft:
          selected.sqft !== null &&
          selected.sqft !== undefined
            ? Number(selected.sqft)
            : null,

        propertyType:
          selected.type,
      }
    );

  const lower =
    query.toLowerCase();

  const isCompFollowUp =
    lower.includes(
      "reasonable compared"
    ) ||
    lower.includes(
      "recent sold homes"
    ) ||
    lower.includes(
      "recent comps"
    );

  if (isCompFollowUp) {
    const recommendation =
      result.recommendations[0];

    if (!recommendation) {
      return (
        "I couldn't find a recommendation to validate."
      );
    }

    const comp =
      recommendation.compValidation;

    const lines: string[] =
      [];

    lines.push(
      `The top recommendation is in ${recommendation.city} at $${recommendation.price.toLocaleString()}.`
    );

    if (
      !comp ||
      comp.compCount === 0 ||
      comp.compPrice === 0
    ) {
      lines.push("");
      lines.push(
        "There are not enough recent sold-home comps to make a reliable price comparison."
      );

      return lines.join("\n");
    }

    lines.push("");
    lines.push(
      `Recent sold-home comp estimate: $${comp.compPrice.toLocaleString()}`
    );

    lines.push(
      `Recent sold comps used: ${comp.compCount}`
    );

    lines.push(
      `Average sold price per square foot: $${comp.avgPricePerSqft.toLocaleString()}`
    );

    lines.push("");

    if (comp.deltaPct > 0) {
      lines.push(
        `The listing is approximately ${Math.abs(comp.deltaPct)}% above the recent comp estimate.`
      );

      lines.push(
        "Based on the available comps, the asking price appears somewhat high relative to similar recent sales."
      );
    } else if (
      comp.deltaPct < 0
    ) {
      lines.push(
        `The listing is approximately ${Math.abs(comp.deltaPct)}% below the recent comp estimate.`
      );

      lines.push(
        "Based on the available comps, the asking price appears competitive relative to similar recent sales."
      );
    } else {
      lines.push(
        "The listing price is approximately in line with the recent comp estimate."
      );
    }

    return lines.join("\n");
  }

  const lines: string[] =
    [];

  lines.push(
    `I used your selected property at ${selected.L_Address}, ${selected.L_City} as the reference listing.`
  );

  lines.push("");
  lines.push(
    "Top Similar Properties"
  );
  lines.push("");

  for (
    const [
      index,
      listing,
    ]
    of result.recommendations.entries()
  ) {
    lines.push(
      `${index + 1}. ${listing.city}`
    );

    lines.push(
      `   Price: $${listing.price.toLocaleString()}`
    );

    lines.push(
      `   Home: ${listing.beds ?? "?"} bd | ` +
      `${listing.baths ?? "?"} ba | ` +
      `${listing.sqft?.toLocaleString() ?? "?"} sq ft`
    );

    lines.push(
      `   Hybrid Similarity: ${listing.hybridScore}`
    );

    if (
      listing.compValidation
    ) {
      const comp =
        listing.compValidation;

      lines.push(
        `   Recent Comp Estimate: $${comp.compPrice.toLocaleString()}`
      );

      lines.push(
        `   Sold Comps Used: ${comp.compCount}`
      );

      if (
        comp.compCount === 0 ||
        comp.compPrice === 0
      ) {
        lines.push(
          "   Price Assessment: Not enough recent comp data"
        );
      } else if (
        comp.deltaPct > 0
      ) {
        lines.push(
          `   Price Assessment: ${Math.abs(comp.deltaPct)}% above recent comps`
        );
      } else if (
        comp.deltaPct < 0
      ) {
        lines.push(
          `   Price Assessment: ${Math.abs(comp.deltaPct)}% below recent comps`
        );
      } else {
        lines.push(
          "   Price Assessment: In line with recent comps"
        );
      }
    } else {
      lines.push(
        "   Price Assessment: Not enough recent comp data"
      );
    }

    lines.push("");
  }

  return lines
    .join("\n")
    .trim();
}

export async function ragAgent(
  query: string
): Promise<string> {
  try {
    const {
      stdout,
    } =
      await execFileAsync(
        RAG_PYTHON,
        [
          RAG_SCRIPT,
          query,
        ],
        {
          cwd:
            "C:\\Users\\thanh\\projects\\IDX-Exchange-Agentic-AI",

          env:
            process.env,

          timeout:
            60000,
        }
      );

    return stdout.trim();
  } catch {
    return (
      "I couldn't access the Week 8 knowledge assistant right now."
    );
  }
}


export async function emailDraftAgent(
  userId: string,
  marketSummary?: string
): Promise<string> {
  const session =
    getSession(userId);

  const first =
    session.lastResults?.[0];

  if (!first) {
    return (
      "I need a property search result before I can draft the email."
    );
  }

  let marketText =
    marketSummary;

  if (!marketText) {
    marketText =
      await marketStatsAgent(
        `Are prices rising or falling in ${first.L_City}?`,
        userId
      );
  }

  return [
    "Subject: Property and Market Summary",
    "",
    "Hi,",
    "",
    `I wanted to share a property that may be worth considering in ${first.L_City}.`,
    "",
    `Property: ${first.L_Address}`,
    `Price: $${Number(first.price).toLocaleString()}`,
    `Bedrooms: ${first.beds}`,
    `Bathrooms: ${first.baths ?? "N/A"}`,
    `Living Area: ${Number(first.sqft).toLocaleString()} sq ft`,
    `Days on Market: ${first.DaysOnMarket ?? "N/A"}`,
    "",
    "Market Summary:",
    marketText,
    "",
    "Let me know if you would like more details or similar properties.",
    "",
    "Best,",
  ].join("\n");
}