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

It replaces the .pptx beside the .md, including any changes made in PowerPoint.
Needs marp, LibreOffice, and the Arial font. No Python packages.
"""
import html
import os
import re
import struct
import subprocess
import sys
import zipfile
from pathlib import Path

FONT_FOLDERS = ["/System/Library/Fonts/Supplemental", "/Library/Fonts", "C:/Windows/Fonts",
                "/usr/share/fonts/truetype/msttcorefonts"]
FONT_FILES = {False: ["Arial.ttf", "arial.ttf"], True: ["Arial Bold.ttf", "arialbd.ttf", "Arial_Bold.ttf"]}
EMU_PER_POINT = 12700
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

    path = Path(path)
    temporary = path.with_name(path.name + ".tmp")
    try:
        with zipfile.ZipFile(path) as old, zipfile.ZipFile(temporary, "w", zipfile.ZIP_DEFLATED) as new:
            for item in old.infolist():
                data = old.read(item)
                if re.fullmatch(r"ppt/slides/slide\d+\.xml", item.filename):
                    data = re.sub(r"<p:sp>.*?</p:sp>", fix, data.decode(), flags=re.S).encode()
                new.writestr(item, data)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)
    return changed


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
        print(f"{pptx}: widened {widen(pptx, fonts)} text boxes")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
