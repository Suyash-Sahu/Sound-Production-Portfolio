"""Rebuild the concept press sheet from the website's portrait and fonts."""

from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as PDFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
PAPER = HexColor("#F2F0EB")
INK = HexColor("#080808")
SIGNAL = HexColor("#FF3824")


def font(name, source):
    # Unpack the local webfonts in memory for PDF subsetting.
    face = TTFont(ROOT / "node_modules" / source)
    if "fvar" in face:
        instantiateVariableFont(face, {"wght": 480}, inplace=True)
    face.flavor = None
    stream = BytesIO()
    face.save(stream)
    stream.seek(0)
    pdfmetrics.registerFont(PDFont(name, stream))


def draw_mark(pdf, x, y):
    pdf.saveState()
    pdf.translate(x, y)
    pdf.scale(0.6, -0.6)
    for polygon in (
        [(0, 35), (10, 1), (20, 1), (30, 19), (36, 1), (46, 1),
         (35, 35), (25, 35), (15, 17), (10, 35)],
        [(50, 1), (80, 1), (77, 10), (55, 10), (54, 14), (76, 14),
         (69, 35), (38, 35), (41, 26), (62, 26), (63, 22), (41, 22), (46, 5)],
    ):
        path = pdf.beginPath()
        path.moveTo(*polygon[0])
        for point in polygon[1:]:
            path.lineTo(*point)
        path.close()
        pdf.drawPath(path, stroke=0, fill=1)
    pdf.restoreState()


def render():
    font("Anton", "@fontsource/anton/files/anton-latin-400-normal.woff")
    font("Mono", "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff")
    font("Inter", "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")

    pdf = Canvas(str(ROOT / "public" / "press.pdf"), pagesize=(832, 668))
    pdf.setTitle("Nishant Sahu | Frequency | Concept press sheet")
    pdf.setAuthor("Nishant Sahu portfolio preview")
    pdf.setFillColor(PAPER)
    pdf.rect(0, 0, 832, 200, fill=1, stroke=0)
    pdf.drawImage(ImageReader(Image.open(ROOT / "public" / "frequency.webp")), 0, 200, 832, 468)
    draw_mark(pdf, 40, 636)
    pdf.setFont("Mono", 11)
    pdf.drawString(108, 621, "FREQUENCY   /   PRESS PREVIEW")
    pdf.setFillColor(SIGNAL)
    for i, h in enumerate([7, 12, 17, 8, 14, 9, 6]):
        pdf.rect(40 + i * 4, 558 - h / 2, 2, h, fill=1, stroke=0)
    pdf.setFillColor(PAPER)
    pdf.drawString(79, 554, "DJ & PRODUCER")
    pdf.setFont("Anton", 109)
    pdf.drawString(37, 428, "NISHANT")
    pdf.drawString(37, 320, "SAHU")
    pdf.setFillColor(SIGNAL)
    pdf.rect(37 + pdfmetrics.stringWidth("SAHU", "Anton", 109) + 8, 320, 18, 18, fill=1, stroke=0)
    pdf.setFillColor(PAPER)
    pdf.setFont("Mono", 11)
    pdf.drawString(40, 265, "FROM SILENCE")
    pdf.setStrokeColor(PAPER)
    pdf.line(136, 269, 188, 269)
    pdf.drawString(205, 265, "TO SOUND")

    pdf.setFillColor(INK)
    pdf.setFont("Mono", 11)
    pdf.drawString(40, 161, "THE CONCEPT")
    pdf.drawString(480, 161, "DEMO TRACKS")
    pdf.setFont("Inter", 14)
    pdf.drawString(40, 128, "A slow build from a single pulse to a full dance floor.")
    pdf.drawString(40, 107, "Three instrumental demos explore melodic techno,")
    pdf.drawString(40, 86, "deep house and peak-time rhythms.")
    for y, title, bpm in [(128, "After Hours", 126), (107, "Undertow", 118), (86, "Red Shift", 134)]:
        pdf.setFont("Inter", 14)
        pdf.drawString(480, y, title)
        pdf.setFont("Mono", 11)
        pdf.drawRightString(792, y, f"{bpm} BPM")
    pdf.setStrokeColor(INK)
    pdf.setLineWidth(.5)
    pdf.line(40, 58, 792, 58)
    pdf.setFont("Mono", 10)
    pdf.drawString(40, 29, "AI PORTRAIT   /   DEMO AUDIO   /   OFFICIAL BIO AND TECHNICAL RIDER PENDING")
    pdf.drawRightString(792, 29, "DO NOT PUBLISH")
    pdf.showPage()
    pdf.save()


if __name__ == "__main__":
    render()
