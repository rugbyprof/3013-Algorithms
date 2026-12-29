#!/usr/bin/env python3
"""Export Marp decks as editable PowerPoint files, with text that doesn't wrap.

    python3 export_pptx.py W6/decks/1-while.md     one deck (or list several)
    python3 export_pptx.py W6                      every deck in a folder
    python3 export_pptx.py some.pptx               only fix a file you already have

Each deck runs this from its own folder:

    marp deck.md --theme-set ../themes/msu.css --allow-local-files \\
         --pptx --pptx-editable -o deck.pptx

Marp makes some text boxes a little too narrow, so footers, titles, and diagram
labels can wrap onto a second line. This makes those boxes wide enough.

Marp also leaves out the pictures' descriptions, which screen readers need. This
copies them from the PDF beside the deck, so rebuild the PDF first. They come from
the ![description](picture) lines in the .md. Backgrounds, boxes, and lines are
marked as decoration.

It replaces the .pptx beside the .md, including any changes made in PowerPoint.
Needs marp, LibreOffice, and the Arial font, and: pip install pikepdf pdfplumber
"""
import html
import logging
import os
import re
import struct
import subprocess
import sys
import zipfile
from pathlib import Path

import pdfplumber
import pikepdf

FONT_FOLDERS = ["/System/Library/Fonts/Supplemental", "/Library/Fonts", "C:/Windows/Fonts",
                "/usr/share/fonts/truetype/msttcorefonts"]
FONT_FILES = {False: ["Arial.ttf", "arial.ttf"], True: ["Arial Bold.ttf", "arialbd.ttf", "Arial_Bold.ttf"]}
EMU_PER_POINT = 12700
SLIDE = re.compile(r"ppt/slides/slide\d+\.xml")
DECORATION = ('<a:extLst><a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}"><adec:decorative '
              'xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>')
SKIP = {"node_modules", ".archive", ".profzone"}


class Font:
    """Reads the letter widths out of a TrueType font."""

    def __init__(self, path):
        d = self.data = Path(path).read_bytes()
        tables = {}
        for i in range(struct.unpack(">H", d[4:6])[0]):
            tag, _, start, _ = struct.unpack(">4sLLL", d[12 + 16 * i:28 + 16 * i])
            tables[tag.decode()] = start
        self.units = self.u16(tables["head"] + 18)
        self.count = self.u16(tables["hhea"] + 34)
        self.hmtx = tables["hmtx"]
        cmap = tables["cmap"]
        for i in range(self.u16(cmap + 2)):
            start = cmap + struct.unpack(">L", d[cmap + 8 + 8 * i:cmap + 12 + 8 * i])[0]
            if self.u16(start) == 4:
                self.map = start
                return
        raise ValueError(f"no usable character map in {path}")

    def u16(self, at):
        return struct.unpack(">H", self.data[at:at + 2])[0]

    def width(self, char):
        """The width of one character, where 1.0 is the font size."""
        code, size = ord(char), self.u16(self.map + 6)
        ends = self.map + 14
        for i in range(0, size, 2):
            if code <= self.u16(ends + i):
                first = self.u16(ends + size + 2 + i)
                delta = self.u16(ends + 2 * size + 2 + i)
                at = ends + 3 * size + 2 + i
                offset = self.u16(at)
                if code < first:
                    break
                glyph = self.u16(at + offset + 2 * (code - first)) if offset else code
                if offset and not glyph:
                    break
                glyph = (glyph + delta) & 0xFFFF
                if not glyph:
                    break
                return self.u16(self.hmtx + 4 * min(glyph, self.count - 1)) / self.units
        return 1.0  # not in Arial, so leave plenty of room


def load_fonts():
    fonts = {}
    for bold, names in FONT_FILES.items():
        found = [p for f in FONT_FOLDERS for n in names if (p := Path(f, n)).exists()]
        if not found:
            sys.exit("Can't find the Arial font, so the text can't be measured.")
        fonts[bold] = Font(found[0])
    return fonts


def widen(path, fonts):
    """Make each one-line Arial box at least as wide as its text. Returns how many changed."""
    changed = 0

    def fix(match):
        nonlocal changed
        shape = match[0]
        if 'wrap="none"' not in shape or shape.count("<a:p>") != 1 or "algn=" in shape:
            return shape
        runs = re.findall(r"<a:r><a:rPr([^>]*)>(.*?)</a:rPr><a:t>([^<]*)</a:t></a:r>", shape, re.S)
        if not runs or any('typeface="Arial"' not in look for _, look, _ in runs):
            return shape
        box = re.search(r'(<a:off x="-?\d+" y="-?\d+"/><a:ext cx=")(\d+)', shape)
        if not box:
            return shape
        points = 0
        for attributes, _, text in runs:
            size = int(re.search(r'sz="(\d+)"', attributes)[1]) / 100
            font = fonts['b="1"' in attributes]
            points += size * sum(font.width(c) for c in html.unescape(text))
        needed = int(points * EMU_PER_POINT * 1.03) + 20000
        if needed <= int(box[2]):
            return shape
        changed += 1
        return shape[:box.start(2)] + str(needed) + shape[box.end(2):]

    rewrite(path, lambda name, text: re.sub(r"<p:sp>.*?</p:sp>", fix, text, flags=re.S) if SLIDE.fullmatch(name) else text)
    return changed


def rewrite(path, edit):
    """Run edit(name, text) on each slide and the file's properties, and save the .pptx."""
    path = Path(path)
    temporary = path.with_name(path.name + ".tmp")
    try:
        with zipfile.ZipFile(path) as old, zipfile.ZipFile(temporary, "w", zipfile.ZIP_DEFLATED) as new:
            for item in old.infolist():
                data = old.read(item)
                if SLIDE.fullmatch(item.filename) or item.filename == "docProps/core.xml":
                    data = edit(item.filename, data.decode()).encode()
                new.writestr(item, data)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def figures(pdf_path):
    """The PDF's title, and each page's pictures: (description, box), with the page as 1 by 1."""
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    pdf, found = pikepdf.open(pdf_path), []
    pages = {page.obj.objgen: n for n, page in enumerate(pdf.pages)}

    def walk(element, page):
        page = element.get("/Pg", page)
        kids = element.get("/K", [])
        kids = list(kids) if isinstance(kids, pikepdf.Array) else [kids]
        if element.get("/S") == "/Figure":
            pieces = [(page, k) if isinstance(k, int) else (k.get("/Pg", page), int(k.MCID))
                      for k in kids if isinstance(k, int) or "/MCID" in k]
            if pieces:
                found.append((str(element.get("/Alt", "")).strip(), pages[pieces[0][0].objgen], {i for _, i in pieces}))
        for kid in kids:
            if isinstance(kid, pikepdf.Dictionary) and "/S" in kid:
                walk(kid, page)

    walk(pdf.Root.StructTreeRoot, None)
    out = [[] for _ in pdf.pages]
    with pdfplumber.open(pdf_path) as document:
        for description, n, pieces in found:
            page = document.pages[n]
            drawn = [d for d in page.chars + page.images + page.curves + page.rects + page.lines if d.get("mcid") in pieces]
            if drawn:
                w, h = float(page.width), float(page.height)
                out[n].append((description, (min(d["x0"] for d in drawn) / w, min(d["top"] for d in drawn) / h,
                                             max(d["x1"] for d in drawn) / w, max(d["bottom"] for d in drawn) / h)))
    return str(pdf.docinfo.get("/Title", "")), out


def describe(path):
    """Give each picture its description, and mark other drawing as decoration. Returns a report."""
    path, pdf = Path(path), Path(path).with_suffix(".pdf")
    if not pdf.exists():
        return "no PDF beside it, so no picture descriptions were added"
    title, pictures = figures(pdf)
    with zipfile.ZipFile(path) as z:
        slides = sum(bool(SLIDE.fullmatch(name)) for name in z.namelist())
        w, h = map(int, re.search(r'<p:sldSz cx="(\d+)" cy="(\d+)"', z.read("ppt/presentation.xml").decode()).groups())
    if slides != len(pictures):
        raise ValueError(f"the PDF has {len(pictures)} pages, but there are {slides} slides. Rebuild the PDF first")
    added, problems = 0, []

    def edit(name, text):
        nonlocal added
        if name == "docProps/core.xml":
            return re.sub(r"<dc:title>\s*</dc:title>|<dc:title/>", lambda _: f"<dc:title>{html.escape(title, quote=False)}</dc:title>", text)
        number = int(re.search(r"(\d+)\.xml", name)[1])
        shapes = list(re.finditer(r"<p:(sp|pic|cxnSp)>.*?</p:\1>", text, re.S))
        boxes = []
        for shape in shapes:
            m = re.search(r'<a:off x="(-?\d+)" y="(-?\d+)"/>\s*<a:ext cx="(\d+)" cy="(\d+)"/>', shape[0])
            x, y, wide, high = map(int, m.groups()) if m else (0, 0, w, h)
            boxes.append((x / w, y / h, (x + wide) / w, (y + high) / h))
        words = [bool(re.search(r"<a:t>[^<]*\S[^<]*</a:t>", s[0])) for s in shapes]
        given = {}
        for description, box in pictures[number - 1]:
            # The picture itself, or the biggest piece of a diagram that PowerPoint drew as shapes.
            within = [i for i, b in enumerate(boxes) if i not in given and not words[i]
                      and all(b[k] >= box[k] - .015 and b[k + 2] <= box[k + 2] + .015 for k in (0, 1))]
            best = max(within, default=None, key=lambda i: (shapes[i][1] == "pic", (boxes[i][2] - boxes[i][0]) * (boxes[i][3] - boxes[i][1])))
            if best is None or not description:
                problems.append(f"slide {number}: {'nothing to describe for' if description else 'a picture has no description'} {description[:40]}")
            else:
                given[best] = description
                added += 1
        out, end = [], 0
        for i, shape in enumerate(shapes):
            out.append(text[end:shape.start()])
            end = shape.end()
            out.append(shape[0] if words[i] else label(shape[0], given.get(i)))
        return "".join(out) + text[end:]

    rewrite(path, edit)
    return f"described {added} pictures" + "".join(f"\n  CHECK {p}" for p in problems)


def label(shape, description):
    """Put a description, or a decoration mark, on one shape."""
    def fix(match):
        look = re.sub(r'\s(descr|title)="[^"]*"', "", match[1])
        inside = re.sub(r"<a:extLst>.*?</a:extLst>", "", match[2] or "", flags=re.S)
        if description:
            return f'<p:cNvPr{look} descr="{html.escape(description)}">{inside}</p:cNvPr>'
        return f"<p:cNvPr{look}>{inside}{DECORATION}</p:cNvPr>"
    return re.sub(r"<p:cNvPr((?:\s[\w:]+=\"[^\"]*\")*)\s*(?:/>|>(.*?)</p:cNvPr>)", fix, shape, count=1, flags=re.S)


def is_deck(path):
    return re.search(r"^marp:\s*true", path.read_text(encoding="utf-8")[:1000], re.M) is not None


def find(argument):
    path = Path(argument)
    if path.is_dir():
        return sorted(p for p in path.rglob("*.md")
                      if p.parent.name == "decks" and not SKIP & set(p.parts) and is_deck(p))
    if not path.exists() or path.suffix not in (".md", ".pptx"):
        sys.exit(f"Not a deck, a .pptx file, or a folder: {argument}")
    return [path]


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    files = [f for argument in sys.argv[1:] for f in find(argument)]
    if not files:
        sys.exit("No decks found there.")
    fonts, failed = load_fonts(), 0
    for file in files:
        pptx = file.with_suffix(".pptx")
        if pptx.with_name("~$" + pptx.name).exists():
            print(f"SKIPPED {pptx}: it's open in PowerPoint. Close it and try again.")
            failed += 1
            continue
        if file.suffix == ".md":
            result = subprocess.run(
                ["marp", file.name, "--theme-set", "../themes/msu.css", "--allow-local-files",
                 "--pptx", "--pptx-editable", "-o", pptx.name],
                cwd=file.parent, stdin=subprocess.DEVNULL, capture_output=True, text=True)
            if result.returncode:
                print(f"FAILED {file}\n{result.stderr}")
                failed += 1
                continue
        print(f"{pptx}: widened {widen(pptx, fonts)} text boxes", end=", ")
        try:
            print(describe(pptx))
        except ValueError as problem:
            print(f"but FAILED to describe the pictures: {problem}")
            failed += 1
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
