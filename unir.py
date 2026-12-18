"""Une todo el proyecto en un solo archivo HTML, para pasarlo a un teléfono.

Cómo se usa: abre una terminal en esta carpeta y escribe   python3 unir.py
El resultado es  Runa-y-los-seis-faros.html
"""
import re
from pathlib import Path

carpeta = Path(__file__).parent
pagina = (carpeta / "index.html").read_text(encoding="utf-8")


def leer(nombre):
    return (carpeta / nombre).read_text(encoding="utf-8")


pagina = pagina.replace(
    '<link rel="stylesheet" href="estilos.css">',
    "<style>\n" + leer("estilos.css") + "</style>",
)
pagina = re.sub(
    r'<script src="([^"]+)"></script>',
    lambda m: "<script>\n" + leer(m.group(1)) + "</script>",
    pagina,
)
destino = carpeta / "Runa-y-los-seis-faros.html"
destino.write_text(pagina, encoding="utf-8")
print("Listo:", destino.name)
