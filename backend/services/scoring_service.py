import difflib


def score_result(actual: str, expected: str, assertion_type: str) -> tuple[bool, float]:
    if assertion_type == "exact":
        passed = actual.strip() == expected.strip()
        return passed, 1.0 if passed else 0.0

    if assertion_type == "contains":
        passed = expected.lower() in actual.lower()
        return passed, 1.0 if passed else 0.0

    if assertion_type == "fuzzy":
        ratio = difflib.SequenceMatcher(None, actual, expected).ratio()
        passed = ratio >= 0.7
        return passed, round(ratio, 4)

    # Default fallback: treat unknown types as "contains"
    passed = expected.lower() in actual.lower()
    return passed, 1.0 if passed else 0.0
