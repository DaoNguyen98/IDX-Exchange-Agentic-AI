# Week 8 - Retrieval-Augmented Generation (RAG)

## Overview

Week 8 focuses on building a document-aware Retrieval-Augmented Generation (RAG) assistant for real estate questions.

The assistant retrieves relevant information from indexed knowledge sources and uses the retrieved context to answer questions about:

- Real estate terminology
- MLS field definitions
- `california_sold` schema fields
- Market analytics concepts

The Week 8 assistant is also integrated with OpenClaw and tested through WhatsApp.

## Knowledge Sources

The RAG assistant indexes three knowledge sources:

1. Real Estate Data Analyst Primer
2. Trestle / `california_sold` schema reference
3. Week 5 Market Analytics Summary

These sources provide information about:

- Days on Market (DOM)
- Comparable properties (comps)
- List-to-close ratio
- MLS fields
- `california_sold` columns
- Price per square foot
- Market trends
- Inventory analytics

## RAG Workflow

```text
User Question
    |
    v
Retriever
    |
    v
Relevant Source Chunk
    |
    v
RAG Assistant
    |
    v
Grounded Answer + Source
```

The retriever searches the indexed knowledge sources and returns the most relevant context for the user's question.

The RAG assistant then uses that retrieved context to generate a grounded response rather than relying only on model knowledge.

## Example Questions

The assistant was tested with questions including:

- What does DOM mean?
- What are comps?
- How are comps useful when evaluating a listing?
- What is a list-to-close ratio?
- What does a list-to-close ratio below 100% mean?
- What columns are in `california_sold`?

## WhatsApp Integration

The Week 8 RAG assistant is connected to WhatsApp through OpenClaw.

The conversation flow is:

```text
WhatsApp
    |
    v
OpenClaw
    |
    v
Week 8 RAG Query
    |
    v
Retriever
    |
    v
Indexed Knowledge Sources
    |
    v
Grounded Response + Source
    |
    v
WhatsApp
```

Each response includes the source used to support the answer.

## Demo Screenshots

### Real Estate Terminology

![Week 8 RAG terminology demo](images/rag-demo-1.png)

### Market Metrics and MLS Schema

![Week 8 RAG schema demo](images/rag-demo-2.png)

## Retrieval Fallback

The assistant includes a retrieval-based fallback for cases where the Gemini API is temporarily unavailable or its request quota has been exhausted.

When this occurs, the system can still return an answer directly from the retrieved indexed source instead of failing the request.

## Project Structure

```text
week-08/
├── data/
│   ├── california-sold-schema.txt
│   ├── real-estate-primer.txt
│   └── week5-market-summary.txt
├── images/
│   ├── rag-demo-1.png
│   └── rag-demo-2.png
├── src/
│   ├── rag-chat.py
│   ├── rag-query.py
│   ├── retriever.py
│   └── test-retriever.py
├── tests/
│   └── retriever-test.py
└── README.md
```

## Week 8 Result

Week 8 demonstrates a grounded real estate knowledge assistant that combines document retrieval, source-aware answers, OpenClaw integration, and WhatsApp communication.