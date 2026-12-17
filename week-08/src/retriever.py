from pathlib import Path
from typing import List, Dict
import re

DATA_FILES = [
    Path("week-08/data/real-estate-primer.txt"),
    Path("week-08/data/california-sold-schema.txt"),
    Path("week-08/data/week5-market-summary.txt"),
]

STOP_WORDS = {
    "what", "does", "mean", "is", "are", "the", "a", "an",
    "why", "how", "when", "where", "in", "of", "to", "for",
    "and", "with", "me"
}


def clean_words(text: str):
    words = re.findall(r"[a-z0-9_\-]+", text.lower())
    return {word for word in words if word not in STOP_WORDS}


def split_sections(text: str) -> List[str]:
    return [section.strip() for section in text.split("\n\n") if section.strip()]


def load_chunks() -> List[Dict[str, str]]:
    chunks = []

    for data_file in DATA_FILES:
        text = data_file.read_text(encoding="utf-8")
        sections = split_sections(text)

        source = "Unknown Source"
        current_topic = None
        current_text = []

        for section in sections:
            if section.startswith("SOURCE:"):
                source = section.replace("SOURCE:", "").strip()
                continue

            is_heading = (
                len(section.splitlines()) == 1
                and len(section) < 80
            )

            if is_heading:
                if current_topic and current_text:
                    chunks.append({
                        "source": source,
                        "topic": current_topic,
                        "text": "\n\n".join(current_text),
                    })

                current_topic = section
                current_text = []
            else:
                current_text.append(section)

        if current_topic and current_text:
            chunks.append({
                "source": source,
                "topic": current_topic,
                "text": "\n\n".join(current_text),
            })

    return chunks


def retrieve(query: str, top_k: int = 1) -> List[Dict[str, str]]:
    query_words = clean_words(query)

    chunks = load_chunks()
    scored = []

    for chunk in chunks:
        topic_words = clean_words(chunk["topic"])
        text_words = clean_words(chunk["text"])

        score = 0

        for word in query_words:
            if word in topic_words:
                score += 5
            elif word in text_words:
                score += 1

        scored.append((score, chunk))

    scored.sort(key=lambda item: item[0], reverse=True)

    return [
        chunk
        for score, chunk in scored[:top_k]
        if score > 0
    ]