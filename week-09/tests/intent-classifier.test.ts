import {
  classifyIntent,
} from "../src/intent-classifier";

const cases = [
  {
    query:
      "Find me affordable homes in Irvine under $1.2 million.",
    expected: "search",
  },
  {
    query:
      "Is Irvine becoming more expensive or cheaper recently?",
    expected: "market",
  },
  {
    query:
      "Find me affordable homes in Pasadena and tell me whether prices are rising.",
    expected: "mixed",
  },
  {
    query:
      "I like the first one. Show me similar properties.",
    expected: "recommend",
  },
  {
    query:
      "Is the price of that recommendation reasonable compared with recent sold homes?",
    expected: "recommend",
  },
  {
    query:
      "What does DOM mean?",
    expected: "knowledge",
  },
  {
    query:
      "Why does high DOM matter when evaluating a listing?",
    expected: "knowledge",
  },
  {
    query:
      "Draft an email summarizing the first property and the Irvine market conditions.",
    expected: "email",
  },
];

for (const testCase of cases) {
  const actual =
    classifyIntent(testCase.query);

  const passed =
    actual === testCase.expected;

  console.log(
    `${passed ? "PASS" : "FAIL"}: ` +
      `${testCase.query}`
  );

  console.log(
    `  Expected: ${testCase.expected}`
  );

  console.log(
    `  Actual:   ${actual}\n`
  );

  if (!passed) {
    process.exitCode = 1;
  }
}