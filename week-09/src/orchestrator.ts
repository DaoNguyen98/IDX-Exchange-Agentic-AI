import {
  classifyIntent,
} from "./intent-classifier";

import {
  propertySearchAgent,
  marketStatsAgent,
  recommendationAgent,
  ragAgent,
  emailDraftAgent,
} from "./agent-registry";

import {
  getOrchestratorSession,
  updateOrchestratorSession,
} from "./orchestrator-session";

import {
  getSession,
} from "../../week-04/src/session";


function extractCity(
  query: string
): string | null {
  const inMatch =
    query.match(
      /\bin\s+([A-Za-z\s]+?)(?:\s+under|\s+and|\?|$)/i
    );

  if (inMatch?.[1]) {
    return inMatch[1].trim();
  }

  const isMatch =
    query.match(
      /^is\s+([A-Za-z\s]+?)\s+(?:becoming|getting)/i
    );

  if (isMatch?.[1]) {
    return isMatch[1].trim();
  }

  return null;
}


export async function orchestrate(
  query: string,
  userId = "week9-demo-user"
): Promise<string> {
  const intent =
    classifyIntent(query);

  switch (intent) {
    case "search": {
      return propertySearchAgent(
        query,
        userId
      );
    }


    case "market": {
      const result =
        await marketStatsAgent(
          query,
          userId
        );

      updateOrchestratorSession(
        userId,
        {
          lastMarketSummary:
            result,
        }
      );

      return result;
    }


    case "mixed": {
      const city =
        extractCity(query);

      const propertySession =
        getSession(userId);

      let searchQuery =
        query;

      let marketQuery =
        query;

      if (city) {
        if (
          propertySession.maxPrice
        ) {
          searchQuery =
            `Find me homes in ${city} under $${propertySession.maxPrice.toLocaleString()}.`;
        } else {
          searchQuery =
            `Find me homes in ${city}.`;
        }

        marketQuery =
          `Are prices rising or falling in ${city}?`;
      }

      const [
        propertyResult,
        marketResult,
      ] = await Promise.all([
        propertySearchAgent(
          searchQuery,
          userId
        ),

        marketStatsAgent(
          marketQuery,
          userId
        ),
      ]);

      updateOrchestratorSession(
        userId,
        {
          lastMarketSummary:
            marketResult,
        }
      );

      return [
        "PROPERTY SEARCH",
        propertyResult,
        "",
        "MARKET UPDATE",
        marketResult,
      ].join("\n");
    }


    case "recommend": {
      const result =
        await recommendationAgent(
          query,
          userId
        );

      updateOrchestratorSession(
        userId,
        {
          lastRecommendation:
            result,
        }
      );

      return result;
    }


    case "knowledge": {
      return ragAgent(
        query
      );
    }


    case "email": {
      const session =
        getOrchestratorSession(
          userId
        );

      return emailDraftAgent(
        userId,
        session.lastMarketSummary
      );
    }


    default: {
      return (
        "I'm not sure which real estate task you want. " +
        "Try asking me to search properties, analyze a market, " +
        "recommend similar homes, explain a real estate term, " +
        "or draft an email."
      );
    }
  }
}