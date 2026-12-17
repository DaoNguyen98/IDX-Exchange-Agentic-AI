import importlib.util
from pathlib import Path

retriever_path = Path("week-08/src/retriever.py")

spec = importlib.util.spec_from_file_location(
    "retriever",
    retriever_path
)

retriever = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retriever)


def check(question, expected_source, expected_topic_text):
    results = retriever.retrieve(question, top_k=1)

    assert results, f"No result for: {question}"

    result = results[0]

    assert expected_source in result["source"], (
        f"Wrong source for '{question}': {result['source']}"
    )

    combined = (
        result["topic"] + " " + result["text"]
    ).lower()

    assert expected_topic_text.lower() in combined, (
        f"Expected '{expected_topic_text}' for '{question}'"
    )

    print(f"PASS: {question}")
    print(f"  Source: {result['source']}")
    print(f"  Topic: {result['topic']}")
    print()


check(
    "What does DOM mean?",
    "Real Estate Data Analyst Primer",
    "days on market"
)

check(
    "What are comps?",
    "Real Estate Data Analyst Primer",
    "comparable"
)

check(
    "How are comps useful when evaluating a listing?",
    "Real Estate Data Analyst Primer",
    "recent sold"
)

check(
    "What is a list-to-close ratio?",
    "Week 5 Market Analytics Summary",
    "list-to-close ratio"
)

check(
    "What columns are in california_sold?",
    "Trestle / california_sold schema reference",
    "listingkey"
)

check(
    "What does a list-to-close ratio below 100% mean?",
    "Week 5 Market Analytics Summary",
    "below 100%"
)

print("Week 8 retriever tests passed.")