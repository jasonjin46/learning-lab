#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "pymupdf>=1.24.0",
#   "beautifulsoup4>=4.12.0",
# ]
# ///
"""Lossless source ingestion for Learning Lab.

Extracts complete text from every PDF, EPUB, Markdown, HTML, or TXT file in
`sources/<course-slug>/`, splits each document into full-coverage chunks sized
to avoid truncation during agent reading, and creates/updates
`digests/<course-slug>/reading_ledger.json` while preserving prior progress
for unchanged chunks.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import pymupdf
from bs4 import BeautifulSoup

SUPPORTED_EXTS = {".pdf", ".epub", ".md", ".txt", ".html", ".htm"}
IGNORED_FILENAMES = {"readme.md", "missing_sources.md", ".ds_store", ".gitkeep"}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(65536), b""):
            h.update(block)
    return h.hexdigest()


def slugify_doc_id(rel_path: Path) -> str:
    stem = rel_path.with_suffix("").as_posix()
    slug = re.sub(r"[^a-zA-Z0-9\u4e00-\u9fff]+", "_", stem).strip("_").lower()
    short_hash = sha256_bytes(rel_path.as_posix().encode("utf-8"))[:6]
    return f"{slug[:60]}_{short_hash}" if slug else f"doc_{short_hash}"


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


def extract_paged_document(
    path: Path, max_chars: int, max_pages: int
) -> tuple[list[dict], list[dict], dict]:
    """Extract PDF or EPUB via PyMuPDF with exact page markers and TOC."""
    doc = pymupdf.open(path)
    try:
        toc = [
            {"level": int(lvl), "title": str(title).strip(), "page": int(pg)}
            for lvl, title, pg in doc.get_toc()
        ]
        page_count = doc.page_count
        chunks: list[dict] = []
        buf_parts: list[str] = []
        buf_chars = 0
        start_page = 1

        def flush(end_page: int) -> None:
            nonlocal buf_parts, buf_chars
            if not buf_parts:
                return
            text = "\n\n".join(buf_parts).strip() + "\n"
            chunks.append(
                {
                    "location_label": f"p.{start_page}-{end_page}"
                    if start_page != end_page
                    else f"p.{start_page}",
                    "start_page": start_page,
                    "end_page": end_page,
                    "text": text,
                }
            )
            buf_parts = []
            buf_chars = 0

        for idx in range(page_count):
            page_no = idx + 1
            raw_text = doc.load_page(idx).get_text("text") or ""
            page_block = f"<!-- PAGE {page_no} / {page_count} -->\n{raw_text.strip()}"
            if buf_parts and (
                buf_chars + len(page_block) > max_chars
                or (page_no - start_page) >= max_pages
            ):
                flush(page_no - 1)
                start_page = page_no
            if not buf_parts:
                start_page = page_no
            buf_parts.append(page_block)
            buf_chars += len(page_block)

        flush(page_count)
        meta = {
            "format": path.suffix.lower().lstrip("."),
            "page_count": page_count,
            "title": (doc.metadata or {}).get("title") or path.stem,
            "author": (doc.metadata or {}).get("author") or "",
        }
        return chunks, toc, meta
    finally:
        doc.close()


def extract_text_document(path: Path, max_chars: int) -> tuple[list[dict], list[dict], dict]:
    """Extract Markdown, TXT, or HTML into full-coverage chunks with line anchors."""
    raw = path.read_text(encoding="utf-8", errors="replace")
    ext = path.suffix.lower()
    if ext in {".html", ".htm"}:
        soup = BeautifulSoup(raw, "html.parser")
        for tag in soup(["script", "style", "noscript"]):
            tag.decompose()
        lines = [line.strip() for line in soup.get_text("\n").splitlines()]
        lines = [line for line in lines if line]
    else:
        lines = raw.splitlines()

    toc: list[dict] = []
    if ext == ".md":
        for i, line in enumerate(lines, start=1):
            m = re.match(r"^(#{1,4})\s+(.+)$", line.strip())
            if m:
                toc.append({"level": len(m.group(1)), "title": m.group(2).strip(), "line": i})

    chunks: list[dict] = []
    buf: list[str] = []
    buf_chars = 0
    start_line = 1

    def flush(end_line: int) -> None:
        nonlocal buf, buf_chars
        if not buf:
            return
        header = f"<!-- LINES L{start_line}-L{end_line} / {len(lines)} -->\n"
        text = header + "\n".join(buf).strip() + "\n"
        chunks.append(
            {
                "location_label": f"L{start_line}-L{end_line}",
                "start_line": start_line,
                "end_line": end_line,
                "text": text,
            }
        )
        buf = []
        buf_chars = 0

    for idx, line in enumerate(lines, start=1):
        # Prefer splitting at markdown headings when chunk is already substantial.
        is_heading = ext == ".md" and line.startswith("#")
        if buf and (
            buf_chars + len(line) + 1 > max_chars
            or (is_heading and buf_chars >= int(max_chars * 0.6))
        ):
            flush(idx - 1)
            start_line = idx
        if not buf:
            start_line = idx
        buf.append(line)
        buf_chars += len(line) + 1

    flush(len(lines))
    meta = {
        "format": ext.lstrip("."),
        "line_count": len(lines),
        "title": path.stem,
        "author": "",
    }
    return chunks, toc, meta


def load_existing_ledger(ledger_path: Path) -> dict[tuple[str, str], dict]:
    if not ledger_path.exists():
        return {}
    try:
        data = json.loads(ledger_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}
    index: dict[tuple[str, str], dict] = {}
    for item in data.get("chunks", []):
        key = (item.get("doc_id", ""), item.get("chunk_id", ""))
        index[key] = item
    return index


def main() -> int:
    parser = argparse.ArgumentParser(description="Ingest complete sources for a course.")
    parser.add_argument("course_slug", help="Course folder name under sources/, e.g. quant-intuition")
    parser.add_argument(
        "--max-chars",
        type=int,
        default=22000,
        help="Target maximum characters per chunk (default: 22000, safe for single read_file call)",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=12,
        help="Maximum pages per PDF/EPUB chunk (default: 12)",
    )
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    course_source_dir = repo_root / "sources" / args.course_slug
    course_digest_dir = repo_root / "digests" / args.course_slug
    extracted_root = course_source_dir / "_extracted"

    if not course_source_dir.exists():
        print(f"[ERROR] Source directory not found: {course_source_dir}", file=sys.stderr)
        return 1

    source_files = discover_sources(course_source_dir)
    if not source_files:
        print(
            f"[WARN] No supported source files found in {course_source_dir}.\n"
            f"       Place complete PDF/EPUB/MD/HTML/TXT books or reports there first.",
            file=sys.stderr,
        )
        return 2

    course_digest_dir.mkdir(parents=True, exist_ok=True)
    extracted_root.mkdir(parents=True, exist_ok=True)

    ledger_path = course_digest_dir / "reading_ledger.json"
    existing_map = load_existing_ledger(ledger_path)

    documents_meta: list[dict] = []
    ledger_chunks: list[dict] = []
    preserved_count = 0

    for src in source_files:
        rel_to_course = src.relative_to(course_source_dir)
        rel_to_repo = src.relative_to(repo_root).as_posix()
        doc_id = slugify_doc_id(rel_to_course)
        src_hash = sha256_file(src)

        if src.suffix.lower() in {".pdf", ".epub"}:
            chunks, toc, meta = extract_paged_document(src, args.max_chars, args.max_pages)
        else:
            chunks, toc, meta = extract_text_document(src, args.max_chars)

        doc_extract_dir = extracted_root / doc_id
        doc_extract_dir.mkdir(parents=True, exist_ok=True)
        # Clean stale chunk files from older runs if chunk count shrank
        for old in doc_extract_dir.glob("chunk_*.md"):
            old.unlink()

        (doc_extract_dir / "toc.json").write_text(
            json.dumps(toc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

        doc_digest_dir = course_digest_dir / "chunks" / doc_id
        doc_digest_dir.mkdir(parents=True, exist_ok=True)

        total_chars = 0
        total_chunks = len(chunks)
        for i, chunk in enumerate(chunks, start=1):
            chunk_id = f"chunk_{i:04d}"
            chunk_file = doc_extract_dir / f"{chunk_id}.md"
            chunk_text = (
                f"# Source: {rel_to_course.as_posix()} | {chunk_id} ({i}/{total_chunks}) | {chunk['location_label']}\n\n"
                + chunk["text"]
            )
            chunk_file.write_text(chunk_text, encoding="utf-8")
            c_hash = sha256_bytes(chunk_text.encode("utf-8"))
            c_len = len(chunk_text)
            total_chars += c_len

            digest_rel = (doc_digest_dir / f"{chunk_id}.md").relative_to(repo_root).as_posix()
            extracted_rel = chunk_file.relative_to(repo_root).as_posix()

            prev = existing_map.get((doc_id, chunk_id))
            status = "unread"
            if (
                prev
                and prev.get("chunk_sha256") == c_hash
                and prev.get("status") in {"digested", "verified"}
            ):
                status = prev["status"]
                preserved_count += 1

            ledger_chunks.append(
                {
                    "doc_id": doc_id,
                    "source_file": rel_to_repo,
                    "source_sha256": src_hash,
                    "chunk_id": chunk_id,
                    "chunk_index": i,
                    "total_chunks": total_chunks,
                    "location_label": chunk["location_label"],
                    "char_count": c_len,
                    "chunk_sha256": c_hash,
                    "extracted_path": extracted_rel,
                    "digest_path": digest_rel,
                    "status": status,
                }
            )

        manifest = {
            "doc_id": doc_id,
            "source_file": rel_to_repo,
            "source_sha256": src_hash,
            "meta": meta,
            "total_chunks": total_chunks,
            "total_chars": total_chars,
            "toc_entries": len(toc),
        }
        (doc_extract_dir / "manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        documents_meta.append(manifest)

    ledger = {
        "course_slug": args.course_slug,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_documents": len(documents_meta),
        "total_chunks": len(ledger_chunks),
        "documents": documents_meta,
        "chunks": ledger_chunks,
    }
    ledger_path.write_text(
        json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    unread = sum(1 for c in ledger_chunks if c["status"] == "unread")
    print(f"[OK] Ingested {len(documents_meta)} complete source(s) for '{args.course_slug}':")
    for d in documents_meta:
        print(
            f"  - {d['source_file']} -> doc_id={d['doc_id']} "
            f"({d['total_chunks']} chunks, {d['total_chars']:,} chars)"
        )
    print(
        f"[LEDGER] {ledger_path.relative_to(repo_root)} | "
        f"total_chunks={len(ledger_chunks)}, preserved={preserved_count}, unread={unread}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
