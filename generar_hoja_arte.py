"""Hoja única con todo el arte del proyecto.

Reúne personajes, herramientas, productos, props, cultivos y criaturas en una
sola imagen en rejilla, para revisar el conjunto de un vistazo.

Salida: _hoja_arte.png
"""

from PIL import Image, ImageDraw, ImageFont
import os, glob

BASE = os.path.dirname(os.path.abspath(__file__))
ESCALA = 4
CELDA = 32 * ESCALA + 8
SEPARACION = 6
POR_FILA = 10
MARGEN = 16
FONDO = (40, 40, 48, 255)
TITULO = (240, 240, 228, 255)
LINEA = (70, 70, 84, 255)


def fuente(tamano):
    for ruta in (
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(ruta):
            return ImageFont.truetype(ruta, tamano)
    return ImageFont.load_default()


F_TITULO = fuente(22)
F_CUENTA = fuente(15)


def pngs(carpeta, sufijo=""):
    archivos = sorted(glob.glob(os.path.join(BASE, carpeta, "*.png")))
    salida = []
    for ruta in archivos:
        nombre = os.path.splitext(os.path.basename(ruta))[0]
        if nombre.startswith("_"):
            continue
        if sufijo and not nombre.endswith(sufijo):
            continue
        salida.append((nombre, ruta))
    return salida


def frente(im):
    """De la hoja de 4 direcciones, recorta la vista frontal."""
    return im.crop((0, 0, 16, 16))


SECCIONES = [
    ("Personajes", pngs("personajes"), frente),
    ("Herramientas y UI", pngs("herramientas"), None),
    ("Productos y minerales", pngs("iconos/producto"), None),
    ("Props y oficios", pngs("props"), None),
    ("Cultivos, etapa final", pngs("cultivos/etapas", "_3"), None),
    ("Criaturas", pngs("criaturas_originales/creatures_items"), None),
]

ancho = MARGEN * 2 + POR_FILA * (CELDA + SEPARACION)
alto = MARGEN
for _, items, _ in SECCIONES:
    filas = (len(items) + POR_FILA - 1) // POR_FILA
    alto += 34 + filas * (CELDA + SEPARACION) + 14

hoja = Image.new("RGBA", (ancho, alto), FONDO)
dibujo = ImageDraw.Draw(hoja)

y = MARGEN
for titulo, items, recorte in SECCIONES:
    dibujo.text((MARGEN, y), titulo, font=F_TITULO, fill=TITULO)
    etiqueta = f"{len(items)} piezas"
    ancho_etiqueta = dibujo.textlength(etiqueta, font=F_CUENTA)
    dibujo.text((ancho - MARGEN - ancho_etiqueta, y + 5), etiqueta, font=F_CUENTA, fill=(150, 150, 165, 255))
    y += 30
    dibujo.line([(MARGEN, y), (ancho - MARGEN, y)], fill=LINEA)
    y += 8

    for indice, (_, ruta) in enumerate(items):
        columna = indice % POR_FILA
        fila = indice // POR_FILA
        im = Image.open(ruta).convert("RGBA")
        if recorte:
            im = recorte(im)
        im = im.resize((im.width * ESCALA, im.height * ESCALA), Image.NEAREST)
        x = MARGEN + columna * (CELDA + SEPARACION) + (CELDA - im.width) // 2
        y_item = y + fila * (CELDA + SEPARACION) + (CELDA - im.height) // 2
        hoja.alpha_composite(im, (x, y_item))

    filas = (len(items) + POR_FILA - 1) // POR_FILA
    y += filas * (CELDA + SEPARACION) + 14

hoja.save(os.path.join(BASE, "_hoja_arte.png"))
print("hoja", hoja.size)
