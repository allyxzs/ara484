#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) desenhando o gravador
cassete do Ditado com PIL, a partir dos valores reais da demo:
fita 2 corrigida (nota 75,0), sessão com média 89,3 e WER 12,0%.
Uso: python3 tools/gerar_assets.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
LARG, ALT = 820, 460
FONTES = "/usr/share/fonts/truetype/dejavu"


def fonte(nome, tam):
    return ImageFont.truetype(os.path.join(FONTES, nome), tam)


SERIF = lambda t: fonte("DejaVuSerif-Bold.ttf", t)
SANS = lambda t: fonte("DejaVuSans.ttf", t)
SANSB = lambda t: fonte("DejaVuSans-Bold.ttf", t)
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)
MONOB = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)
MAO = lambda t: fonte("DejaVuSerif-Italic.ttf", t)


def carretel(d, cx, cy, r, angulo):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(87, 64, 42), outline=(13, 11, 9), width=4)
    d.ellipse([cx - r * 0.62, cy - r * 0.62, cx + r * 0.62, cy + r * 0.62], fill=(58, 42, 24))
    for k in range(6):
        a = math.radians(angulo + k * 60)
        x, y = cx + math.cos(a) * r * 0.42, cy + math.sin(a) * r * 0.42
        d.rounded_rectangle([x - 6, y - 13, x + 6, y + 13], 4, fill=(232, 228, 218))
    d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=(232, 228, 218), outline=(58, 42, 24), width=2)


def cena(etapa):
    """etapa 0..5: parado, ouvindo, transcrevendo, corrigindo, resultado, estatísticas."""
    img = Image.new("RGB", (LARG, ALT), (74, 56, 38))
    d = ImageDraw.Draw(img)
    for y in range(0, ALT, 46):  # tábuas da mesa
        d.line([(0, y), (LARG, y)], fill=(63, 47, 30), width=2)
    d.text((410, 16), "ARA 484 · Ditado", font=SERIF(25), fill=(243, 233, 210), anchor="ma")
    # corpo do gravador
    d.rounded_rectangle([70, 52, 750, 440], 20, fill=(42, 42, 48), outline=(16, 16, 19), width=3)
    d.line([(86, 56), (734, 56)], fill=(120, 122, 130), width=2)
    for (x, y) in [(88, 70), (732, 70), (88, 422), (732, 422)]:
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(150, 153, 160), outline=(40, 40, 46), width=2)
        d.line([(x - 5, y + 4), (x + 5, y - 4)], fill=(60, 62, 68), width=2)
    d.text((104, 64), "DITADO DECK 484", font=MONO(13), fill=(201, 204, 212))
    d.text((716, 64), "CrO2 90", font=MONO(13), fill=(201, 204, 212), anchor="ra")
    # janela da fita
    d.rounded_rectangle([104, 88, 716, 238], 12, fill=(23, 19, 15), outline=(16, 16, 19), width=3)
    d.rounded_rectangle([120, 100, 700, 134], 7, fill=(243, 233, 210))
    rotulos = ["fita 2 — aperte PLAY", "ouvindo a frase ditada…", "transcrevendo de ouvido…",
               "corrigindo palavra a palavra…", "nota 75,0 · WER 25,0% nesta fita",
               "sessão: média 89,3 · WER 12,0%"]
    d.text((138, 106), rotulos[etapa], font=MAO(19), fill=(90, 58, 26))
    d.ellipse([652, 103, 682, 133], outline=(199, 81, 44), width=3)
    d.text((667, 107), "A", font=SERIF(18), fill=(199, 81, 44), anchor="ma")
    ang = [0, 40, 95, 130, 130, 160][etapa]
    d.line([(268, 180), (552, 180)], fill=(122, 74, 34), width=5)
    carretel(d, 268, 180, 38, ang)
    carretel(d, 552, 180, 38, ang * 1.4)
    d.text((410, 220), "— cidade · nível 2 · 8 palavras —", font=MONO(13),
           fill=(216, 201, 168), anchor="ma")
    # contador + VU
    d.rounded_rectangle([104, 252, 216, 306], 8, fill=(16, 16, 19))
    d.text((160, 256), "CONTADOR", font=MONO(10), fill=(143, 147, 158), anchor="ma")
    cont = "001" if etapa < 4 else "005"
    for i, dig in enumerate(cont):
        x = 118 + i * 32
        d.rounded_rectangle([x, 270, x + 27, 300], 3, fill=(38, 39, 45))
        d.text((x + 13, 272), dig, font=MONOB(23),
               fill=(255, 107, 74) if i == 2 else (245, 242, 232), anchor="ma")
    d.rounded_rectangle([232, 252, 470, 306], 8, fill=(243, 233, 210), outline=(179, 155, 109), width=2)
    d.text((244, 256), "NÍVEL DA VOZ", font=MONO(10), fill=(122, 92, 51))
    d.arc([262, 258, 440, 330], 180, 360, fill=(122, 92, 51), width=2)
    d.arc([262, 258, 440, 330], 300, 360, fill=(199, 81, 44), width=5)
    for txt, x, y in [("-20", 268, 292), ("-7", 312, 272), ("0", 348, 266), ("+3", 412, 280)]:
        d.text((x, y), txt, font=MONO(10), fill=(90, 74, 56))
    nivel = [0.05, 0.78, 0.45, 0.12, 0.05, 0.05][etapa]
    a = math.radians(180 + nivel * 160)
    d.line([(351, 302), (351 + math.cos(a) * 78, 302 + math.sin(a) * 44)],
           fill=(43, 33, 24), width=3)
    d.ellipse([346, 297, 356, 307], fill=(43, 33, 24))
    # etiqueta pautada com a transcrição real da fita 2
    d.rounded_rectangle([486, 252, 716, 306], 6, fill=(253, 246, 224))
    for y in (276, 292):
        d.line([(492, y), (710, y)], fill=(201, 214, 232), width=1)
    d.line([(516, 254), (516, 304)], fill=(229, 163, 163), width=2)
    textos = ["", "", "a biblioteca municipal", "a biblioteca municipal abre",
              "abre no sábado pela manhã", "45/50 palavras certas"]
    if textos[etapa]:
        d.text((524, 258), textos[etapa], font=MAO(15), fill=(36, 54, 94))
    if etapa >= 4:
        d.text((524, 278), "no→aos · sábado→sábados" if etapa == 4 else "19,7 pal/min · 1 perfeita",
               font=MAO(14), fill=(138, 52, 22) if etapa == 4 else (36, 81, 47))
    # teclas grandes
    teclas = [("◀◀", "REPETIR", (232, 228, 218)), ("▶", "OUVIR", (127, 201, 127)),
              ("■", "PARAR", (232, 228, 218)), ("●", "CORRIGIR", (226, 59, 34)),
              ("▶▶", "PRÓXIMA", (232, 228, 218))]
    pressionada = [None, 1, None, 3, None, 4][etapa]
    for i, (simbolo, nome, cor) in enumerate(teclas):
        x = 104 + i * 126
        dy = 5 if pressionada == i else 0
        d.rounded_rectangle([x, 322 + dy, x + 116, 392 + dy], 9,
                            fill=(38, 39, 45), outline=(16, 16, 19), width=2)
        if pressionada != i:
            d.line([(x + 4, 394), (x + 112, 394)], fill=(10, 10, 12), width=5)
        d.text((x + 58, 330 + dy), simbolo, font=SANSB(24), fill=cor, anchor="ma")
        d.text((x + 58, 362 + dy), nome, font=MONO(13), fill=(232, 228, 218), anchor="ma")
    d.text((410, 406), "local e privado · 127.0.0.1:4840 · sem rede",
           font=MONO(12), fill=(160, 163, 172), anchor="ma")
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(5).save(os.path.join(assets, "print.png"))
    quadros = [cena(e) for e in range(6)]
    quadros[0].save(
        os.path.join(assets, "demo.gif"),
        save_all=True,
        append_images=quadros[1:],
        duration=[900, 1100, 1100, 1000, 1400, 1600],
        loop=0,
    )
    for nome in ("print.png", "demo.gif"):
        caminho = os.path.join(assets, nome)
        print(nome, os.path.getsize(caminho), "bytes")


if __name__ == "__main__":
    main()
