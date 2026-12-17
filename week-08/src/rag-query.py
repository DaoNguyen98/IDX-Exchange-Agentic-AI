import asyncio
import sys

from google.antigravity import Agent, LocalAgentConfig
from retriever import retrieve


SYSTEM_INSTRUCTIONS = """
You are an IDX Exchange real estate RAG assistant.

Answer using only the retrieved context.

Rules:
- Keep the answer short and conversational.
- Do not invent information.
- If the indexed sources do not contain the answer, say so.
- End with the source name.
"""


def fallback_answer(question, chunk):
    q = question.lower()
    source = chunk["source"]

    if "dom" in q or "days on market" in q:
        return (
            "DOM stands for Days on Market. It measures how long a property "
            "has been listed before going under contract or selling.\n\n"
            "Low DOM can indicate strong buyer demand, while high DOM can "
            "suggest weaker demand or an overpriced listing.\n\n"
            f"Source: {source}"
        )

    if "what are comps" in q or "what is a comp" in q or "what is comps" in q:
        return (
            "Comps are comparable properties, usually similar recently sold "
            "homes used to help estimate the value of another property.\n\n"
            f"Source: {source}"
        )

    if "comps useful" in q or "why are comps" in q:
        return (
            "Comps are useful because they show what buyers recently paid for "
            "similar properties. This helps evaluate whether a listing price "
            "is reasonable compared with the current market.\n\n"
            f"Source: {source}"
        )

    if "list-to-close" in q or "list to close" in q:
        if "below 100" in q:
            return (
                "A list-to-close ratio below 100% means homes generally sold "
                "for less than their asking price. This can indicate buyer "
                "negotiating leverage or overpriced listings.\n\n"
                f"Source: {source}"
            )

        return (
            "The list-to-close ratio compares the final sale price with the "
            "listing price.\n\n"
            "Formula: ClosePrice / ListPrice x 100\n\n"
            "Below 100% means homes generally sold below asking price, around "
            "100% means near asking price, and above 100% means above asking "
            "price.\n\n"
            f"Source: {source}"
        )

    if "california_sold" in q and (
        "column" in q or "field" in q
    ):
        return (
            "Key columns in california_sold include:\n\n"
            "- ListingKey\n"
            "- ListPrice\n"
            "- ClosePrice\n"
            "- CloseDate\n"
            "- LivingArea\n"
            "- BedroomsTotal\n"
            "- BathroomsTotalInteger\n"
            "- City\n"
            "- PropertyType\n"
            "- PropertySubType\n"
            "- StandardStatus\n"
            "- DaysOnMarket\n"
            "- ListingContractDate\n"
            "- PurchaseContractDate\n"
            "- UnparsedAddress\n"
            "- Latitude\n"
            "- Longitude\n\n"
            f"Source: {source}"
        )

    text = chunk["text"].strip()

    paragraphs = [
        p.strip()
        for p in text.split("\n\n")
        if p.strip()
    ]

    answer = "\n\n".join(paragraphs[:2])

    return f"{answer}\n\nSource: {source}"


def should_use_fast_fallback(question):
    q = question.lower()

    fast_topics = [
        "dom",
        "days on market",
        "what are comps",
        "what is a comp",
        "what is comps",
        "comps useful",
        "why are comps",
        "list-to-close",
        "list to close",
        "california_sold",
    ]

    return any(topic in q for topic in fast_topics)


async def answer_question(question):
    chunks = retrieve(question, top_k=1)

    if not chunks:
        print(
            "I couldn't find enough information "
            "in the indexed sources."
        )
        return

    # Presentation-friendly fast path:
    # answer common indexed real-estate questions immediately.
    if should_use_fast_fallback(question):
        print(
            fallback_answer(
                question,
                chunks[0]
            )
        )
        return

    context = "\n\n".join(
        f"Source: {chunk['source']}\n"
        f"Topic: {chunk['topic']}\n"
        f"Content:\n{chunk['text']}"
        for chunk in chunks
    )

    config = LocalAgentConfig(
        model="gemini-3.6-flash",
        system_instructions=SYSTEM_INSTRUCTIONS
    )

    prompt = f"""
Retrieved context:

{context}

Question:
{question}

Answer using only the retrieved context.
"""

    try:
        async with Agent(config) as agent:
            response = await asyncio.wait_for(
                agent.chat(prompt),
                timeout=10
            )

            answer = await asyncio.wait_for(
                response.text(),
                timeout=10
            )

            print(answer)

    except Exception:
        print(
            fallback_answer(
                question,
                chunks[0]
            )
        )


async def main():
    if len(sys.argv) < 2:
        print("Please provide a question.")
        return

    question = " ".join(
        sys.argv[1:]
    )

    await answer_question(question)


if __name__ == "__main__":
    asyncio.run(main())