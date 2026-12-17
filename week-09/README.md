# Week 9 â€” Multi-Agent Orchestration



## Overview



Week 9 combines the specialized real-estate agents built in previous weeks into one coordinated assistant.



The orchestrator analyzes each user query, identifies the user's intent, and routes the request to the appropriate specialized agent.



The system supports:



- property search

- market analysis

- mixed-intent requests

- hybrid property recommendations

- sold-comp validation

- RAG knowledge questions

- email drafting

- conversational session memory



---



## Architecture



```text

User Query

&#x20;   |

&#x20;   v

Intent Classifier

&#x20;   |

&#x20;   v

Multi-Agent Orchestrator

&#x20;   |

&#x20;   +----------------------+

&#x20;   |                      |

&#x20;   v                      v

Property Search Agent   Market Stats Agent

&#x20;   |

&#x20;   v

Recommendation Agent

&#x20;   |

&#x20;   v

RAG Agent

&#x20;   |

&#x20;   v

Email Draft Agent

&#x20;   |

&#x20;   v

## Session Memory

&#x20;   |

&#x20;   v

Final Response



## Agent Registry

Week 9 coordinates five specialized agents.

1\. Property Search Agent

The propertySearchAgent searches active listings from the rets\_property table.



It uses structured filters extracted from natural-language queries.



Example:

Find me affordable homes in San Diego over $1 million.



The agent can use filters such as:

- city

- minimum price

- maximum price

- bedrooms

- bathrooms

- property type

- pool

- view

- HOA

Search results are stored in session memory so later agents can reference them.

2\. Market Stats Agent

The marketStatsAgent uses the Week 5 market-analysis system and the california\_sold dataset.



Example:

Is San Diego becoming more expensive or cheaper recently?



It can analyze:

- average sold price

- median price

- price trends

- price per square foot

- Days on Market

- inventory

- buyer/seller market conditions

- month-over-month changes

- year-over-year changes

The agent can also reuse a city stored in session memory.

3\. Recommendation Agent

The recommendationAgent builds on the Week 7 hybrid recommendation engine.



Example:

I like the first one. Show me similar properties.



The agent reads the previous property-search results from session memory and automatically selects the requested property.



The recommendation score combines:

Structured Similarity: 60%

Semantic Similarity:   40%



Structured similarity includes:

- price

- bedrooms

- city

- square footage

Semantic similarity uses Gemini embeddings.



If the selected property is not already present in the Week 6 embedding index, the system generates an embedding on demand.



This allows any property returned by the structured search system to be used as a recommendation target.



The recommended listings are also validated using recent sold comps from california\_sold.

4\. RAG Agent

The ragAgent connects the Week 8 RAG system to the Week 9 orchestrator.



Example:

What does DOM mean?



Another example:

Why does high DOM matter when evaluating a listing?



The RAG system retrieves relevant information from indexed real-estate knowledge sources.



A retrieval fallback is available for common real-estate questions so the assistant can still answer when the external model provider is temporarily unavailable.

5\. Email Draft Agent

The emailDraftAgent creates a formatted property and market summary.



Example:

Draft an email summarizing the first property and the San Diego market conditions.



The email agent uses:

- the first property stored in session memory

- market-analysis context

- property price

- bedrooms

- bathrooms

- living area

- Days on Market

If market context has not already been generated, the email agent automatically calls the market stats system before drafting the email.

## Intent Classification

The Week 9 intent classifier supports:

search

market

recommend

knowledge

email

mixed

unknown



Examples:

Query	Intent

Find me affordable homes in San Diego over $1 million.	search

Is San Diego becoming more expensive or cheaper recently?	market

Find me affordable homes in San Diego and tell me whether prices are rising.	mixed

I like the first one. Show me similar properties.	recommend

Is the price of that recommendation reasonable compared with recent sold homes?	recommend

What does DOM mean?	knowledge

Why does high DOM matter when evaluating a listing?	knowledge

Draft an email summarizing the first property and the San Diego market conditions.	email

## Mixed-Intent Orchestration

Week 9 can recognize when a single query requires more than one agent.



Example:

Find me affordable homes in San Diego and tell me whether prices are rising.



The orchestrator splits the request into two tasks:

propertySearchAgent

\+

marketStatsAgent



Both tasks are executed together and their results are merged into one response.



Example response structure:

PROPERTY SEARCH

...



MARKET UPDATE

...



This demonstrates true multi-agent orchestration rather than a single-agent chatbot.

## Session Memory

The orchestrator preserves context across conversation turns.



Example:

User:

Find me affordable homes in San Diego over $1 million.



Assistant:

Returns five properties.



User:

I like the first one. Show me similar properties.



Assistant:

Automatically uses the first property from the previous search.



The user does not need to repeat:

- MLS ID

- property address

- city

- property details

Session context is also reused for market analysis and email drafting.

# Demo

Demo 1 â€” Property Search and Market Analysis

The first part of the demo shows structured property search followed by a market trend question.



Example queries:

Find me affordable homes in San Diego over $1 million.



Is San Diego becoming more expensive or cheaper recently?





Demo 2 â€” Mixed-Intent Multi-Agent Routing

A single query asks the system to both search for properties and analyze the market.



Query:

Find me affordable homes in San Diego and tell me whether prices are rising.



The orchestrator routes the query to both:

propertySearchAgent

marketStatsAgent



and merges the results.



Demo 3 â€” Hybrid Recommendation Engine

The user refers to a property from the previous search without repeating the property information.



Query:

I like the first one. Show me similar properties.



The orchestrator uses session memory to identify the selected property.



The recommendation engine then combines structured similarity and semantic embedding similarity.



Each recommended property also includes recent sold-comp validation when data is available.



Demo 4 â€” Recommendation Comp Validation

The user asks whether the recommended property is reasonably priced.



Query:

Is the price of that recommendation reasonable compared with recent sold homes?



The system compares the top recommendation against recent sold properties from california\_sold.



The response includes:

- recommendation price

- recent comp estimate

- number of sold comps

- average sold price per square foot

- percentage difference

- price assessment



Demo 5 â€” RAG Knowledge and Email Drafting

The final portion demonstrates knowledge retrieval and email generation.



Example RAG queries:

What does DOM mean?



Why does high DOM matter when evaluating a listing?



Example email request:

Draft an email summarizing the first property and the San Diego market conditions.



The email agent combines property information stored in session memory with the San Diego market analysis.



## Full Presentation Flow

The complete Week 9 demo can be run using the following conversation:

Find me affordable homes in San Diego over $1 million.



Is San Diego becoming more expensive or cheaper recently?



Find me affordable homes in San Diego and tell me whether prices are rising.



I like the first one. Show me similar properties.



Is the price of that recommendation reasonable compared with recent sold homes?



What does DOM mean?



Why does high DOM matter when evaluating a listing?



Draft an email summarizing the first property and the San Diego market conditions.



This conversation demonstrates:

Property Search

&#x20;       â†“

Market Analysis

&#x20;       â†“

Mixed-Intent Routing

&#x20;       â†“

## Session Memory

&#x20;       â†“

Hybrid Recommendation

&#x20;       â†“

Sold-Comp Validation

&#x20;       â†“

RAG Knowledge Retrieval

&#x20;       â†“

Email Drafting



## CLI

Run the Week 9 assistant with:

npx tsx week-09\\src\\orchestrator-cli.ts



The CLI displays:

==============================================

&#x20;      IDX MULTI-AGENT REAL ESTATE ASSISTANT

==============================================



Ask about properties, markets, recommendations,

real estate concepts, or email summaries.



Type "exit" to quit.



To close the assistant:

exit



## Testing

Intent Classifier Test

Run:

npx tsx week-09\\tests\\intent-classifier.test.ts



The classifier successfully handles:

search

market

mixed

recommend

knowledge

email



The tested presentation queries passed:

8/8 PASS



Orchestrator Integration Test

Run:

npx tsx week-09\\tests\\orchestrator.test.ts



Result:

PASS: Property search routes to propertySearchAgent



PASS: Market question routes to marketStatsAgent



PASS: Mixed intent runs property search and market stats



PASS: Recommendation uses previous search session



PASS: RAG agent answers real estate knowledge question



PASS: Email agent uses property and market context



==============================================

RESULT: 6/6 tests passed

==============================================



## Project Structure

week-09/

|

â”œâ”€â”€ README.md

|

â”œâ”€â”€ images/

â”‚   â”œâ”€â”€ demo-1.png

â”‚   â”œâ”€â”€ demo-2.png

â”‚   â”œâ”€â”€ demo-3.png

â”‚   â”œâ”€â”€ demo-4.png

â”‚   â””â”€â”€ demo-5.png

|

â”œâ”€â”€ src/

â”‚   â”œâ”€â”€ agent-registry.ts

â”‚   â”œâ”€â”€ intent-classifier.ts

â”‚   â”œâ”€â”€ orchestrator.ts

â”‚   â”œâ”€â”€ orchestrator-cli.ts

â”‚   â””â”€â”€ orchestrator-session.ts

|

â””â”€â”€ tests/

&#x20;   â”œâ”€â”€ intent-classifier.test.ts

&#x20;   â””â”€â”€ orchestrator.test.ts



## Week 9 Result

Week 9 successfully implements a multi-agent orchestration layer for the IDX Exchange real-estate assistant.



The final system can:

- classify incoming user intent

- route requests across five specialized agents

- run multiple agents for mixed-intent queries

- preserve conversational context

- search live active-property data

- analyze sold-property market trends

- generate semantic and structured property recommendations

- create embeddings for previously unseen search results

- validate recommendations against recent sold comps

- answer real-estate knowledge questions using RAG

- generate property and market summary emails

The result is a single coordinated assistant that combines functionality developed across Weeks 3 through 8 into one conversational real-estate workflow.



## Demo Screenshots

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

