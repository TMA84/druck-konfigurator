"""Vorschaubild in den G-Code schreiben, wenn OrcaSlicer keins eingebettet hat.

Das Display des Druckers zeigt nach dem Hochladen das Bild aus dem G-Code („; thumbnail begin 230x110 …“, Kobra S1:
thumbnails = 230x110/PNG im Profil). OrcaSlicer zeichnet es mit OpenGL – auf der Kommandozeile im Container entsteht
keins (2026-10-02: Drucker zeigte nach dem Hochladen kein Modell). Das Tool zeichnet es deshalb selbst aus der
Schichtvorschau (tools/progress_image.py: schräg von oben, Farben der Filamente, durchsichtiger Hintergrund) und setzt
es wie Orca nach dem Kopfblock ein. Größen und Format aus „; thumbnails = …“ im G-Code; nur PNG.
"""
import base64
import os
import re
import shutil
import tempfile

import progress_image

MAX_SIDE = 600
_SIZE_RE = re.compile(r"(\d+)x(\d+)(?:/(\w+))?")


def wanted_sizes(text):
    """Aus „; thumbnails = 230x110/PNG, 96x96/PNG“ → [(230, 110), …] (nur PNG, plausible Größen)."""
    m = re.search(r"^; thumbnails = (.*)$", text, re.M)
    out = []
    for w, h, fmt in _SIZE_RE.findall(m.group(1) if m else ""):
        w, h = int(w), int(h)
        if (fmt or "PNG").upper() == "PNG" and 8 <= w <= MAX_SIDE and 8 <= h <= MAX_SIDE and (w, h) not in out:
            out.append((w, h))
    return out


def _tail(path, n=200000):
    with open(path, "rb") as f:
        f.seek(max(0, os.path.getsize(path) - n))
        return f.read().decode("utf-8", "replace")


def block(png, w, h):
    b64 = base64.b64encode(png).decode()
    lines = ["; " + b64[i:i + 78] for i in range(0, len(b64), 78)]
    return "\n".join([";", "; thumbnail begin %dx%d %d" % (w, h, len(b64))] + lines + ["; thumbnail end", ";"]) + "\n"


def add_thumbnails(gcode, preview):
    """Bild(er) einsetzen, falls Orca keins geschrieben hat. gcode, preview: Pfade. True, wenn eingesetzt."""
    with open(gcode, "rb") as f:
        raw = f.read(65536)
    head = raw.decode("utf-8", "replace")
    if "; thumbnail begin" in head or "; thumbnail_PNG begin" in head or "; THUMBNAIL_BLOCK_START" in head:
        return False
    tail = _tail(gcode)
    sizes = wanted_sizes(tail)
    if not sizes:
        return False
    cols = re.search(r"^; filament_colour = (.*)$", tail, re.M)
    colours = [c.strip() for c in cols.group(1).split(";")] if cols else None
    blocks = ["; THUMBNAIL_BLOCK_START\n"]
    for w, h in sizes:
        r = progress_image.Renderer(preview, colours, size=(w, h), alpha=True, frame=False, shade=(0.8, 0.4))
        r.draw_to(len(r.layers) - 1)
        blocks.append(block(r.png(), w, h))
    blocks.append("; THUMBNAIL_BLOCK_END\n")
    text = "".join(blocks)
    # wie Orca: direkt nach dem Kopfblock (Zeile „; HEADER_BLOCK_END“), sonst ganz vorne – Position in Bytes
    i = raw.find(b"; HEADER_BLOCK_END")
    nl = raw.find(b"\n", i) if i >= 0 else -1
    prefix = raw[:nl + 1] if nl >= 0 else b""
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(gcode), suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as out, open(gcode, "rb") as src:
            out.write(prefix)
            out.write(text.encode())
            src.seek(len(prefix))
            shutil.copyfileobj(src, out, 1024 * 1024)
        os.replace(tmp, gcode)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    return True


# ---------- Filamentangaben fürs Display („Erneut drucken“ am Drucker) ----------
# Anycubic Slicer Next schreibt in den Kopfblock eine Zeile
#   ; paint_info = [{"material_type":"PLA","paint_color":[255,255,255],"paint_index":0}]
# – je benutztem Filament Typ, Farbe und Nummer (T0 = 0). Daraus baut die Firmware die Filament-Zuordnung, wenn man
# eine Datei am Drucker startet. OrcaSlicer schreibt sie nicht; ohne sie nahm der Drucker die Auswahl nicht an
# (2026-11-29, Druck aus der Dateiliste wiederholen). Beim Start aus dem Tool zählt weiter die Zuordnung per MQTT.
def _hex_rgb(c):
    c = (c or "").strip().lstrip("#")
    try:
        return [int(c[i:i + 2], 16) for i in (0, 2, 4)] if len(c) >= 6 else [255, 255, 255]
    except ValueError:
        return [255, 255, 255]


def paint_info(tail, head=""):
    """[{material_type, paint_color, paint_index}] der benutzten Filamente aus der Orca-Zusammenfassung (oder None)."""
    def lst(key, sep):
        m = re.search(r"^; %s = (.*)$" % re.escape(key), tail, re.M)
        return [x.strip() for x in m.group(1).split(sep)] if m else []
    types, cols = lst("filament_type", ";"), lst("filament_colour", ";")
    grams = []
    for g in lst("filament used [g]", ","):
        try:
            grams.append(float(g))
        except ValueError:
            grams.append(0.0)
    used = [i for i, g in enumerate(grams) if g > 0]
    if not used:   # ohne Mengen: Kopfzeile „; filament: 1,3“ (ab 1)
        m = re.search(r"^; filament: ([\d,; ]+)$", head, re.M)
        used = sorted({int(x) - 1 for x in re.split(r"[,; ]+", m.group(1)) if x.isdigit() and int(x) > 0}) if m else []
    if not used or not types:
        return None
    return [{"material_type": types[i] if i < len(types) else types[0], "paint_color": _hex_rgb(cols[i] if i < len(cols) else ""),
             "paint_index": i} for i in used]


def add_paint_info(gcode):
    """„; paint_info = …“ vor „; HEADER_BLOCK_END“ einsetzen, falls sie fehlt. True, wenn eingesetzt."""
    import json
    with open(gcode, "rb") as f:
        raw = f.read(65536)
    head = raw.decode("utf-8", "replace")
    i = raw.find(b"; HEADER_BLOCK_END")
    if "; paint_info" in head or i < 0:
        return False
    info = paint_info(_tail(gcode), head)
    if not info:
        return False
    line = ("; paint_info = " + json.dumps(info, separators=(",", ":")) + "\n").encode()
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(gcode), suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as out, open(gcode, "rb") as src:
            out.write(raw[:i])
            out.write(line)
            src.seek(i)
            shutil.copyfileobj(src, out, 1024 * 1024)
        os.replace(tmp, gcode)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    return True
