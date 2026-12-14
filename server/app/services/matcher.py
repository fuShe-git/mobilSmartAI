from __future__ import annotations

from dataclasses import dataclass

from app.schemas import MatchHints, UiElement


@dataclass
class MatchResult:
    node_id: str | None
    score: float
    matched_by: str = ""


EXACT_TEXT = 100.0
CONTAINS_TEXT = 60.0
DESC_MATCH = 50.0
VIEW_ID_MATCH = 40.0
CLICKABLE_BONUS = 1.5


def score_node(node: UiElement, hints: MatchHints) -> tuple[float, str]:
    best = 0.0
    matched_by = ""

    text = node.t.strip()
    for candidate in hints.texts:
        candidate = candidate.strip()
        if not candidate:
            continue
        if text == candidate:
            if EXACT_TEXT > best:
                best, matched_by = EXACT_TEXT, "text"
        elif candidate in text:
            score = CONTAINS_TEXT + min(len(candidate), 10)
            if score > best:
                best, matched_by = score, "contains"

    desc = node.ds.strip()
    for candidate in hints.desc + hints.contains:
        candidate = candidate.strip()
        if candidate and candidate in desc:
            score = DESC_MATCH + min(len(candidate), 10)
            if score > best:
                best, matched_by = score, "desc"

    for candidate in hints.contains:
        candidate = candidate.strip()
        if candidate and candidate in text:
            score = CONTAINS_TEXT + min(len(candidate), 10)
            if score > best:
                best, matched_by = score, "contains"

    if node.vid:
        for candidate in hints.view_ids:
            if candidate and candidate in node.vid:
                score = VIEW_ID_MATCH + min(len(candidate), 10)
                if score > best:
                    best, matched_by = score, "viewId"

    if best > 0 and node.clk:
        best *= CLICKABLE_BONUS

    return best, matched_by


def find_best_node(nodes: list[UiElement], hints: MatchHints) -> MatchResult:
    best_score = 0.0
    best_id: str | None = None
    best_by = ""
    for node in nodes:
        score, by = score_node(node, hints)
        if score > best_score:
            best_score, best_id, best_by = score, node.i, by
    return MatchResult(node_id=best_id, score=best_score, matched_by=best_by)
