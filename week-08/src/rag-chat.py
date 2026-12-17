import asyncio

from google.antigravity import Agent, LocalAgentConfig
from retriever import retrieve


SYSTEM_INSTRUCTIONS = """
You are an IDX Exchange real estate RAG assistant.

Answer the user's question using only the retrieved source context
provided in each message.

Rules:
- Keep answers short and conversational.
- Do not invent information not supported by the context.
- If the context does not contain the answer, say you do not have
  enough information in the indexed sources.
- At the end of every answer, mention the source.
"""


async def main():
    config = LocalAgentConfig(
	model="gemini-3.6-flash",
        system_instructions=SYSTEM_INSTRUCTIONS
    )

    print("=" * 60)
    print("                IDX RAG ASSISTANT")
    print("=" * 60)
    print("Ask a real estate question.")
    print("Type 'exit' to stop.\n")

    async with Agent(config) as agent:

        while True:
            question = input("You: ").strip()

            if question.lower() in {"exit", "quit"}:
                print("Bot: Goodbye!")
                break

            if not question:
                continue

            chunks = retrieve(question, top_k=1)

            if not chunks:
                print(
                    "Bot: I couldn't find enough information "
                    "in the indexed sources.\n"
                )
                continue

            context = "\n\n".join(
                f"Source: {chunk['source']}\n"
                f"Topic: {chunk['topic']}\n"
                f"Content:\n{chunk['text']}"
                for chunk in chunks
            )

            prompt = f"""
Retrieved context:

{context}

User question:
{question}

Answer using only the retrieved context.
"""

            try:
                response = await agent.chat(prompt)
                answer = await response.text()

                print(f"\nBot: {answer}\n")

            except Exception as error:
                print(f"\nBot error: {error}\n")


if __name__ == "__main__":
    asyncio.run(main())