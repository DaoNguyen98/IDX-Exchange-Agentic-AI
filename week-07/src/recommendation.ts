import fs from "fs";
import path from "path";

import {
  calculateHybridScore,
  RecommendationListing,
} from "./hybrid-score";

import {
  getEmbedding,
} from "../../week-06/src/embedding";

import {
  validateWithComps,
} from "./comp-validation";


type IndexedListing = {
  listing: {
    id: string;
    city: string;
    price: number;
    remarks: string;
    propertyType: string;
    beds: number | null;
    baths: number | null;
    sqft: number | null;
  };
  embedding: number[];
};


export type OnDemandTargetListing = {
  id: string;
  city: string;
  price: number;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  propertyType?: string;
  remarks?: string;
};


function buildListingText(
  listing: OnDemandTargetListing
): string {
  return [
    `City: ${listing.city}`,
    `Price: ${listing.price}`,
    `Property type: ${listing.propertyType ?? "Unknown"}`,
    `Bedrooms: ${listing.beds ?? "Unknown"}`,
    `Bathrooms: ${listing.baths ?? "Unknown"}`,
    `Square feet: ${listing.sqft ?? "Unknown"}`,
    listing.remarks
      ? `Remarks: ${listing.remarks}`
      : "",
  ]
    .filter(Boolean)
    .join(". ");
}


export async function recommendSimilarListings(
  targetListingId: string,
  topK = 5,
  onDemandTarget?: OnDemandTargetListing
) {
  const indexPath = path.join(
    "week-06",
    "data",
    "listing-embeddings.json"
  );

  if (!fs.existsSync(indexPath)) {
    throw new Error(
      "Week 6 embedding index not found. Build it before running recommendations."
    );
  }

  const index: IndexedListing[] =
    JSON.parse(
      fs.readFileSync(
        indexPath,
        "utf8"
      )
    );

  const indexedTarget =
    index.find(
      item =>
        String(item.listing.id) ===
        String(targetListingId)
    );

  let targetListing:
    IndexedListing["listing"];

  let targetEmbedding:
    number[];

  if (indexedTarget) {
    targetListing =
      indexedTarget.listing;

    targetEmbedding =
      indexedTarget.embedding;
  } else {
    if (!onDemandTarget) {
      throw new Error(
        `Listing ${targetListingId} was not found in the Week 6 embedding index, and no on-demand target data was provided.`
      );
    }

    const text =
      buildListingText(
        onDemandTarget
      );

    targetEmbedding =
      await getEmbedding(text);

    targetListing = {
      id: onDemandTarget.id,
      city: onDemandTarget.city,
      price: onDemandTarget.price,
      remarks:
        onDemandTarget.remarks ?? "",
      propertyType:
        onDemandTarget.propertyType ??
        "Unknown",
      beds:
        onDemandTarget.beds,
      baths:
        onDemandTarget.baths,
      sqft:
        onDemandTarget.sqft,
    };
  }

  const target:
    RecommendationListing = {
      id: targetListing.id,
      city: targetListing.city,
      price: targetListing.price,
      beds: targetListing.beds,
      sqft: targetListing.sqft,
      embedding: targetEmbedding,
    };

  const candidates =
    index
      .filter(
        item =>
          String(item.listing.id) !==
          String(targetListingId)
      )
      .map(
        item => {
          const candidate:
            RecommendationListing = {
              id: item.listing.id,
              city: item.listing.city,
              price: item.listing.price,
              beds: item.listing.beds,
              sqft: item.listing.sqft,
              embedding:
                item.embedding,
            };

          return {
            listing:
              item.listing,
            hybridScore:
              calculateHybridScore(
                target,
                candidate
              ),
          };
        }
      )
      .sort(
        (a, b) =>
          b.hybridScore -
          a.hybridScore
      )
      .slice(
        0,
        topK
      );

  const results = [];

  for (
    const candidate
    of candidates
  ) {
    const listing =
      candidate.listing;

    let compValidation =
      null;

    if (
      listing.city &&
      listing.sqft !== null &&
      listing.sqft > 0 &&
      listing.price > 0
    ) {
      compValidation =
        await validateWithComps(
          listing.city,
          listing.sqft,
          listing.price
        );
    }

    results.push({
      ...listing,
      hybridScore:
        candidate.hybridScore,
      compValidation,
    });
  }

  return {
    target:
      targetListing,
    recommendations:
      results,
  };
}