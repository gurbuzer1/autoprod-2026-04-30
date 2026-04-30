import json
import logging

from openai import OpenAI

logger = logging.getLogger(__name__)


def generate_test_cases(
    system_prompt: str,
    examples: list,
    count: int,
    openai_api_key: str,
) -> list[dict]:
    client = OpenAI(api_key=openai_api_key)

    examples_block = ""
    if examples:
        examples_block = "\n\nExamples provided by user:\n" + json.dumps(examples, indent=2)

    user_message = (
        f"Given this AI system prompt:\n\n{system_prompt}{examples_block}\n\n"
        f"Generate exactly {count} diverse test cases as a JSON array. "
        "Each object must have exactly three keys: "
        '"input_text" (the user message to send), '
        '"expected_output" (what a correct response should contain), '
        '"assertion_type" (one of: exact, contains, fuzzy). '
        "Return ONLY the JSON array, no other text."
    )

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {
                "role": "system",
                "content": "You are a QA engineer generating regression test cases for AI prompts.",
            },
            {"role": "user", "content": user_message},
        ],
        response_format={"type": "json_object"},
    )

    raw = response.choices[0].message.content or "{}"
    data = json.loads(raw)

    if isinstance(data, list):
        return data

    for key in ("test_cases", "cases", "results", "data"):
        if key in data and isinstance(data[key], list):
            return data[key]

    logger.warning("Unexpected LLM response shape: %s", list(data.keys()))
    return []


def call_model(
    system_prompt: str,
    user_input: str,
    model: str,
    openai_api_key: str,
) -> str:
    client = OpenAI(api_key=openai_api_key)
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_input},
        ],
    )
    return response.choices[0].message.content or ""
