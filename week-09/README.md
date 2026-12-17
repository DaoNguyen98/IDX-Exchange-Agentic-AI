@'
# Week 9 - Multi-Agent Orchestration

## Overview

Week 9 combines the specialized real-estate agents built in previous weeks into one coordinated assistant.

The orchestrator analyzes each user query, identifies the user's intent, and routes the request to the appropriate specialized agent.

The system supports:

- Property search
- Market analysis
- Mixed-intent requests
- Hybrid property recommendations
- Sold-comp validation
- RAG knowledge questions
- Email drafting
- Conversational session memory

---

## Architecture

```text
User Query
    |
    v
Intent Classifier
    |
    v
Multi-Agent Orchestrator
    |
    +----------------------+----------------------+----------------------+
    |                      |                      |                      |
    v                      v                      v                      v
Property Search Agent   Market Stats Agent   Recommendation Agent   RAG Agent
                                                                     |
                                                                     v
                                                              Email Draft Agent
    |
    v
Session Memory
    |
    v
Final Response
```

---

## Agent Registry

Week 9 coordinates five specialized agents.

### 1. Property Search Agent

The `propertySearchAgent` searches active listings from the `rets_property` table.

It uses structured filters extracted from natural-language queries.

Example:

```text
Find me affordable homes in San Diego over $1 million.
```

The agent can use filters such as:

- City
- Minimum price
- Maximum price
- Bedrooms
- Bathrooms
- Property type
- Pool
- View
- HOA

Search results are stored in session memory so later agents can reference them.

---

### 2. Market Stats Agent

The `marketStatsAgent` uses the Week 5 market-analysis system and the `california_sold` dataset.

Example:

```text
Is San Diego becoming more expensive or cheaper recently?
```

It can analyze:

- Average sold price
- Median price
- Price trends
- Price per square foot
- Days on Market
- Inventory
- Buyer/seller market conditions
- Month-over-month changes
- Year-over-year changes

The agent can also reuse a city stored in session memory.

---

### 3. Recommendation Agent

The `recommendationAgent` builds on the Week 7 hybrid recommendation engine.

Example:

```text
I like the first one. Show me similar properties.
```

The recommendation score combines:

```text
Structured Similarity: 60%
Semantic Similarity:   40%
```

Structured similarity includes:

- Price
- Bedrooms
- City
- Square footage

Semantic similarity uses Gemini embeddings.

If the selected property is not already present in the Week 6 embedding index, the system generates an embedding on demand.

This allows any property returned by the structured search system to be used as a recommendation target.

Recommended listings are also validated using recent sold comps from `california_sold`.

---

### 4. RAG Agent

The `ragAgent` connects the Week 8 RAG system to the Week 9 orchestrator.

Examples:

```text
What does DOM mean?
```

```text
Why does high DOM matter when evaluating a listing?
```

The RAG system retrieves relevant information from indexed real-estate knowledge sources.

A fast fallback is available for common real-estate questions if the external model provider is temporarily unavailable.

---

### 5. Email Draft Agent

The `emailDraftAgent` creates a formatted property and market summary.

Example:

```text
Draft an email summarizing the first property and the San Diego market conditions.
```

The email agent uses:

- The first property stored in session memory
- Market-analysis context
- Property price
- Bedrooms
- Bathrooms
- Living area
- Days on Market

If market context has not already been generated, the email agent automatically calls the market stats system before drafting the email.

---

## Intent Classification

The Week 9 intent classifier supports:

```text
search
market
recommend
knowledge
email
mixed
unknown
```

| Query | Intent |
|---|---|
| Find me affordable homes in San Diego over $1 million. | search |
| Is San Diego becoming more expensive or cheaper recently? | market |
| Find me affordable homes in San Diego and tell me whether prices are rising. | mixed |
| I like the first one. Show me similar properties. | recommend |
| Is the price of that recommendation reasonable compared with recent sold homes? | recommend |
| What does DOM mean? | knowledge |
| Why does high DOM matter when evaluating a listing? | knowledge |
| Draft an email summarizing the first property and the San Diego market conditions. | email |

---

## Mixed-Intent Orchestration

Example:

```text
Find me affordable homes in San Diego and tell me whether prices are rising.
```

The orchestrator runs:

```text
propertySearchAgent
+
marketStatsAgent
```

and merges the results into one response.

---

## Session Memory

The orchestrator preserves context across conversation turns.

Example:

```text
User:
Find me affordable homes in San Diego over $1 million.

Assistant:
Returns five properties.

User:
I like the first one. Show me similar properties.

Assistant:
Automatically uses the first property from the previous search.
```

---

## Demo

### Demo 1 - Property Search and Market Analysis

![Week 9 Demo 1](images/demo-1.png)

### Demo 2 - Mixed-Intent Multi-Agent Routing

![Week 9 Demo 2](images/demo-2.png)

### Demo 3 - Hybrid Recommendation Engine

![Week 9 Demo 3](images/demo-3.png)

### Demo 4 - Recommendation Comp Validation

![Week 9 Demo 4](images/demo-4.png)

### Demo 5 - RAG Knowledge and Email Drafting

![Week 9 Demo 5](images/demo-5.png)

---

## Full Presentation Flow

```text
Find me affordable homes in San Diego over $1 million.

Is San Diego becoming more expensive or cheaper recently?

Find me affordable homes in San Diego and tell me whether prices are rising.

I like the first one. Show me similar properties.

Is the price of that recommendation reasonable compared with recent sold homes?

What does DOM mean?

Why does high DOM matter when evaluating a listing?

Draft an email summarizing the first property and the San Diego market conditions.
```

---

## CLI

Run:

```powershell
npx tsx week-09\src\orchestrator-cli.ts
```

Type:

```text
exit
```

to close the assistant.

---

## Testing

### Intent Classifier Test

```powershell
npx tsx week-09\tests\intent-classifier.test.ts
```

Result:

```text
8/8 PASS
```

### Orchestrator Integration Test

```powershell
npx tsx week-09\tests\orchestrator.test.ts
```

Result:

```text
PASS: Property search routes to propertySearchAgent
PASS: Market question routes to marketStatsAgent
PASS: Mixed intent runs property search and market stats
PASS: Recommendation uses previous search session
PASS: RAG agent answers real estate knowledge question
PASS: Email agent uses property and market context

RESULT: 6/6 tests passed
```

---

## Project Structure

```text
week-09/
|
+-- README.md
|
+-- images/
|   +-- demo-1.png
|   +-- demo-2.png
|   +-- demo-3.png
|   +-- demo-4.png
|   +-- demo-5.png
|
+-- src/
|   +-- agent-registry.ts
|   +-- intent-classifier.ts
|   +-- orchestrator.ts
|   +-- orchestrator-cli.ts
|   +-- orchestrator-session.ts
|
+-- tests/
    +-- intent-classifier.test.ts
    +-- orchestrator.test.ts
```

---

## Week 9 Result

Week 9 successfully implements a multi-agent orchestration layer for the IDX Exchange real-estate assistant.

The system can:

- Classify incoming user intent
- Route requests across five specialized agents
- Run multiple agents for mixed-intent queries
- Preserve conversational context
- Search active listings from `rets_property`
- Analyze sold-property market trends
- Generate structured and semantic property recommendations
- Create embeddings on demand for previously unseen search results
- Validate recommendations against recent sold comps
- Answer real-estate knowledge questions using RAG
- Generate property and market summary emails

The result is a single coordinated assistant that combines functionality developed across Weeks 3 through 8 into one conversational real-estate workflow.
'@ | Set-Content -Path "week-09\README.md" -Encoding utf8