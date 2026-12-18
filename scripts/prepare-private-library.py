#!/usr/bin/env python3
"""Prepare a local TrueDraft import bundle. Never copies source files into a release.

DOCX uses the standard XML reader. XLSX and PDF use openpyxl and pypdf when
installed. Scans without a text layer are reported for OCR or manual notes.
"""
import argparse
import json
import os
from pathlib import Path
import re
from xml.etree import ElementTree as ET
from zipfile import ZipFile

FORMAT = "truedraft-private-library/v1"
CHUNK = 11000
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def docx_text(path):
    with ZipFile(path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
    return "\n\n".join("".join(node.text or "" for node in para.findall(".//w:t", NS)) for para in root.findall(".//w:p", NS))


def xlsx_text(path):
    from openpyxl import load_workbook
    workbook = load_workbook(path, read_only=True, data_only=True)
    sections = []
    try:
        for sheet in workbook.worksheets:
            rows = [" | ".join(str(cell) if cell is not None else "" for cell in row).strip(" |") for row in sheet.iter_rows(values_only=True)]
            sections.append("Sheet: " + sheet.title + "\n" + "\n".join(row for row in rows if row))
    finally:
        workbook.close()
    return "\n\n".join(sections)


def pdf_text(path):
    from pypdf import PdfReader
    pages = []
    for number, page in enumerate(PdfReader(path).pages, 1):
        text = (page.extract_text() or "").strip()
        if text:
            pages.append(f"Page {number}\n{text}")
    return "\n\n".join(pages)


def chunks(text):
    text = re.sub(r"\n{4,}", "\n\n", text).strip()
    while len(text) > CHUNK:
        stop = text.rfind("\n", CHUNK // 2, CHUNK)
        if stop < 0:
            stop = CHUNK
        yield text[:stop].strip()
        text = text[stop:].strip()
    if text:
        yield text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    readers = {".docx": docx_text, ".xlsx": xlsx_text, ".pdf": pdf_text, ".txt": lambda f: f.read_text(encoding="utf-8"), ".md": lambda f: f.read_text(encoding="utf-8")}
    items, unread = [], []
    files = sorted(f for f in args.folder.rglob("*") if f.is_file() and f.suffix.lower() in readers)
    for path in files:
        try:
            text = readers[path.suffix.lower()](path).strip()
        except (Exception, MemoryError) as error:
            unread.append({"path": str(path.relative_to(args.folder)), "reason": type(error).__name__})
            continue
        if not text:
            unread.append({"path": str(path.relative_to(args.folder)), "reason": "No extractable text (OCR required)"})
            continue
        parts = list(chunks(text))
        for i, part in enumerate(parts, 1):
            title = path.stem[:140] + (f" [{i}/{len(parts)}]" if len(parts) > 1 else "")
            tags = [path.suffix.lower()[1:]] + [p[:80] for p in path.relative_to(args.folder).parts[:-1]][:11]
            items.append({"kind": "reference", "title": title, "body": part, "tags": tags, "retrievalAllowed": False})
    args.output.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if args.output.exists():
        raise SystemExit("Choose a new output filename so an existing private bundle is preserved.")
    with os.fdopen(os.open(args.output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as output:
        json.dump({"format": FORMAT, "items": items, "sourceFiles": len(files), "unread": unread}, output, ensure_ascii=False)
    print(f"Prepared {len(items)} private entries from {len(files) - len(unread)}/{len(files)} files; {len(unread)} need review.")
    for result in unread:
        print(f"Skipped: {result['path']} ({result['reason']})")
    if len(items) > 600:
        print("The library limit is 600 entries. Select a subset or split summaries before importing.")


if __name__ == "__main__":
    main()
