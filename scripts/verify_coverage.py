#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Hard coverage verification gate for Learning Lab.

Fails (exit code != 0) if:
- Any supported source file in `sources/<course-slug>/` is missing from the ledger or modified.
- Any chunk is still `unread` or its extracted chunk SHA-256 was modified.
- Any chunk's digest file is missing, too thin (anti-skimming floor), or lacks source citations.
- With `--full`: required synthesis docs or triple-review reports are missing or too short.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

SUPPORTED_EXTS = {".pdf", ".epub", ".md", ".txt", ".html", ".htm"}
IGNORED_FILENAMES = {"readme.md", "missing_sources.md", ".ds_store", ".gitkeep"}

CITATION_PATTERN = re.compile(
    r"(p\.\s*\d+|pp\.\s*\d+|PAGE\s+\d+|L\d+(?:\s*[-–]\s*L?\d+)?|Ch\.?\s*\d+|§\s*\d+|第\s*\d+\s*[页章节行段])",
    re.IGNORECASE,
)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(65536), b""):
            h.update(block)
    return h.hexdigest()


def discover_sources(course_source_dir: Path) -> list[Path]:
    files: list[Path] = []
    for path in sorted(course_source_dir.rglob("*")):
        if not path.is_file():
            continue
        rel_parts = path.relative_to(course_source_dir).parts
        if any(part.startswith(".") or part == "_extracted" for part in rel_parts):
            continue
        if path.name.lower() in IGNORED_FILENAMES:
            continue
        if path.suffix.lower() in SUPPORTED_EXTS:
            files.append(path)
    return files


def non_ws_len(text: str) -> int:
    return len(re.sub(r"\s+", "", text))


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify 100% full-source reading coverage.")
    parser.add_argument("course_slug", help="Course folder name, e.g. quant-intuition")
    parser.add_argument(
        "--full",
        action="store_true",
        help="Also verify MASTER_KNOWLEDGE_BASE, CONTROVERSIES_AND_BOUNDARIES, and triple review reports.",
    )
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    course_source_dir = repo_root / "sources" / args.course_slug
    course_digest_dir = repo_root / "digests" / args.course_slug
    course_review_dir = repo_root / "reviews" / args.course_slug
    ledger_path = course_digest_dir / "reading_ledger.json"

    errors: list[str] = []

    if not ledger_path.exists():
        print(
            f"[FAIL] Missing ledger: {ledger_path}. Run `uv run scripts/ingest_source.py {args.course_slug}` first.",
            file=sys.stderr,
        )
        return 1

    ledger = json.loads(ledger_path.read_text(encoding="utf-8"))
    chunks = ledger.get("chunks", [])
    documents = ledger.get("documents", [])

    if not documents or not chunks:
        print("[FAIL] Ledger has 0 documents or 0 chunks.", file=sys.stderr)
        return 1

    # 1. Verify all files in sources/<course-slug>/ are ingested and unchanged
    actual_sources = discover_sources(course_source_dir)
    ledger_sources = {d["source_file"]: d["source_sha256"] for d in documents}

    for src in actual_sources:
        rel = src.relative_to(repo_root).as_posix()
        if rel not in ledger_sources:
            errors.append(f"Un-ingested source file found: {rel} (re-run ingest_source.py)")
        else:
            actual_hash = sha256_file(src)
            if actual_hash != ledger_sources[rel]:
                errors.append(f"Source file changed after ingestion: {rel} (re-run ingest_source.py)")

    for rel in ledger_sources:
        if not (repo_root / rel).exists():
            errors.append(f"Source file referenced in ledger is missing: {rel}")

    # 2. Verify 100% of chunks are digested, intact, substantive, and cited
    passed_chunks = 0
    doc_stats: dict[str, dict[str, int]] = {}

    for item in chunks:
        doc_id = item["doc_id"]
        chunk_id = item["chunk_id"]
        status = item.get("status")
        doc_stats.setdefault(doc_id, {"total": 0, "ok": 0})
        doc_stats[doc_id]["total"] += 1

        chunk_errors: list[str] = []

        if status not in {"digested", "verified"}:
            chunk_errors.append(f"status is '{status}' (expected 'digested' or 'verified')")

        extracted_path = repo_root / item["extracted_path"]
        if not extracted_path.exists():
            chunk_errors.append(f"missing extracted chunk: {item['extracted_path']}")
        elif sha256_file(extracted_path) != item["chunk_sha256"]:
            chunk_errors.append(f"extracted chunk SHA-256 mismatch: {item['extracted_path']}")

        digest_path = repo_root / item["digest_path"]
        if not digest_path.exists():
            chunk_errors.append(f"missing digest file: {item['digest_path']}")
        else:
            content = digest_path.read_text(encoding="utf-8", errors="replace")
            c_len = non_ws_len(content)
            # Adaptive minimum digest size: prevents stub summaries while allowing short TOC/appendix chunks
            min_required = min(800, max(200, int(item.get("char_count", 0) * 0.04)))
            if item.get("char_count", 0) < 500:
                min_required = 80
            if c_len < min_required:
                chunk_errors.append(
                    f"digest too thin ({c_len} non-ws chars < required {min_required}): {item['digest_path']}"
                )
            if not CITATION_PATTERN.search(content):
                chunk_errors.append(
                    f"digest lacks explicit source location citation (e.g. p.12 / L1-L80 / Ch.2): {item['digest_path']}"
                )

        if chunk_errors:
            errors.append(f"[{doc_id}/{chunk_id}] " + "; ".join(chunk_errors))
        else:
            passed_chunks += 1
            doc_stats[doc_id]["ok"] += 1

    # 3. Optional full-delivery checks
    if args.full:
        required_docs = [
            (course_digest_dir / "MASTER_KNOWLEDGE_BASE.md", 1500),
            (course_digest_dir / "CONTROVERSIES_AND_BOUNDARIES.md", 800),
            (course_review_dir / "01_fact_check.md", 500),
            (course_review_dir / "02_pedagogy_review.md", 500),
            (course_review_dir / "03_browser_qa.md", 400),
        ]
        for req_path, min_len in required_docs:
            if not req_path.exists():
                errors.append(f"Missing required deliverable: {req_path.relative_to(repo_root)}")
            else:
                length = non_ws_len(req_path.read_text(encoding="utf-8", errors="replace"))
                if length < min_len:
                    errors.append(
                        f"Deliverable too short ({length} < {min_len} non-ws chars): {req_path.relative_to(repo_root)}"
                    )

    total_chunks = len(chunks)
    pct = (passed_chunks / total_chunks) * 100.0 if total_chunks else 0.0
    print(f"=== Coverage Report: {args.course_slug} ===")
    for d in documents:
        st = doc_stats.get(d["doc_id"], {"total": 0, "ok": 0})
        print(f"  {d['source_file']}: {st['ok']}/{st['total']} chunks verified")
    print(f"Total: {passed_chunks}/{total_chunks} chunks ({pct:.1f}%)")

    if errors:
        print(f"\n[FAIL] {len(errors)} issue(s) found:")
        for err in errors[:30]:
            print(f"  - {err}")
        if len(errors) > 30:
            print(f"  ... and {len(errors) - 30} more")
        return 1

    print("\n[PASS] 100% source coverage and verification checks passed!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
