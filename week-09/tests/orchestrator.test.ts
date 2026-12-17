import {
  orchestrate,
} from "../src/orchestrator";


const USER_ID =
  "week9-integration-test-user";


type TestCase = {
  name: string;
  query: string;
  validate: (
    output: string
  ) => boolean;
};


const tests: TestCase[] = [
  {
    name:
      "Property search routes to propertySearchAgent",

    query:
      "Find me affordable homes in San Diego under $1.2 million.",

    validate:
      (output) =>
        output.includes(
          "active properties"
        ) &&
        output.includes(
          "Address:"
        ),
  },

  {
    name:
      "Market question routes to marketStatsAgent",

    query:
      "Is San Diego becoming more expensive or cheaper recently?",

    validate:
      (output) =>
        output
          .toLowerCase()
          .includes(
            "prices for homes"
          ),
  },

  {
    name:
      "Mixed intent runs property search and market stats",

    query:
      "Find me affordable homes in San Diego and tell me whether prices are rising.",

    validate:
      (output) =>
        output.includes(
          "PROPERTY SEARCH"
        ) &&
        output.includes(
          "MARKET UPDATE"
        ),
  },

  {
    name:
      "Recommendation uses previous search session",

    query:
      "I like the first one. Show me similar properties.",

    validate:
      (output) =>
        output.includes(
          "Top Similar Properties"
        ) &&
        output.includes(
          "Hybrid Similarity"
        ),
  },

  {
    name:
      "RAG agent answers real estate knowledge question",

    query:
      "What does DOM mean?",

    validate:
      (output) =>
        output.includes(
          "Days on Market"
        ),
  },

  {
    name:
      "Email agent uses property and market context",

    query:
      "Draft an email summarizing the first property and the San Diego market conditions.",

    validate:
      (output) =>
        output.includes(
          "Subject: Property and Market Summary"
        ) &&
        output.includes(
          "Market Summary:"
        ) &&
        !output.includes(
          "Market conditions were not included"
        ),
  },
];


async function runTests() {
  console.log(
    "=============================================="
  );

  console.log(
    "       WEEK 9 ORCHESTRATOR INTEGRATION TEST"
  );

  console.log(
    "==============================================\n"
  );

  let passed =
    0;

  for (
    const test
    of tests
  ) {
    try {
      const output =
        await orchestrate(
          test.query,
          USER_ID
        );

      const success =
        test.validate(
          output
        );

      if (success) {
        console.log(
          `PASS: ${test.name}`
        );

        passed++;
      } else {
        console.log(
          `FAIL: ${test.name}`
        );

        console.log(
          "Output:"
        );

        console.log(
          output
        );
      }
    } catch (error) {
      console.log(
        `FAIL: ${test.name}`
      );

      console.error(
        error
      );
    }

    console.log("");
  }

  console.log(
    "=============================================="
  );

  console.log(
    `RESULT: ${passed}/${tests.length} tests passed`
  );

  console.log(
    "=============================================="
  );

  if (
    passed !==
    tests.length
  ) {
    process.exitCode =
      1;
  }
}


runTests();