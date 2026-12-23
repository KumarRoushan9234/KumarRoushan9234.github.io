"""Turns site/resume.pdf into site/resume.png, which the terminal's `resume` command prints.
Run after replacing the PDF: python scripts/resume-image.py  (needs: pip install pymupdf)"""
import pathlib, fitz

site = pathlib.Path(__file__).resolve().parent.parent / "site"
doc = fitz.open(site / "resume.pdf")
assert len(doc) == 1, "resume.pdf must be one page"
doc[0].get_pixmap(dpi=200, colorspace=fitz.csGRAY).save(site / "resume.png")
print("site/resume.png written")
