import readline from "node:readline";

import {
  orchestrate,
} from "./orchestrator";


const rl =
  readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

const userId =
  "week9-presentation-user";


console.log(
  "=============================================="
);

console.log(
  "       IDX MULTI-AGENT REAL ESTATE ASSISTANT"
);

console.log(
  "=============================================="
);

console.log(
  "Ask about properties, markets, recommendations,"
);

console.log(
  "real estate concepts, or email summaries."
);

console.log(
  'Type "exit" to quit.\n'
);


function ask() {
  rl.question(
    "You: ",
    async (input) => {
      const message =
        input.trim();

      if (
        message.toLowerCase() ===
        "exit"
      ) {
        rl.close();
        return;
      }

      try {
        const response =
          await orchestrate(
            message,
            userId
          );

        console.log(
          `\nAssistant:\n${response}\n`
        );
      } catch (error) {
        console.error(
          "\nAssistant: I hit an error while processing that request."
        );

        console.error(error);
        console.log("");
      }

      ask();
    }
  );
}

ask();