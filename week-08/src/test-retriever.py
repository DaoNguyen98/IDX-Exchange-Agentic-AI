import importlib.util
from pathlib import Path

retriever_path = Path("week-08/src/retriever.py")

spec = importlib.util.spec_from_file_location(
    "retriever",
    retriever_path
)

retriever = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retriever)

results = retriever.retrieve("What columns are in california_sold?")

for result in results:
    print("Topic:", result["topic"])
    print("Source:", result["source"])
    print("Text:")
    print(result["text"])
    print("-" * 60)