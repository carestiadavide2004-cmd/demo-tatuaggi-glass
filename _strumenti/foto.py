# Uso: python3 -I _strumenti/foto.py <cartella-originali> <cartella-sito>
# Gli originali si scaricano da https://images.pexels.com/photos/ID/pexels-photo-ID.jpeg?auto=compress&cs=tinysrgb&w=2400
# e si salvano come <ID>.jpg. Trattamento unico per tutte: neri profondi, poca saturazione, tono caldo.
# I ritratti (bw) diventano bianco e nero. Uscita: assets/img/<nome>-640/1280/1920.webp
import sys, os, subprocess
from PIL import Image, ImageEnhance, ImageOps

SRC, SITE = sys.argv[1], sys.argv[2]
OUT = os.path.join(SITE, 'assets', 'img')
os.makedirs(OUT, exist_ok=True)

FOTO = {
  # stili e lavori
  'realistico': (29251828, 'c'), 'black-grey': (955938, 'c'), 'black-grey-2': (8349189, 'c'),
  'fine-line': (40444258, 'c'), 'fine-line-2': (19596896, 'c'), 'micro': (18075209, 'c'),
  'giapponese': (2183131, 'c'), 'giapponese-2': (2134085, 'c'), 'giapponese-3': (2192237, 'c'),
  'old-school': (12802270, 'c'), 'old-school-2': (4125582, 'c'), 'old-school-3': (6593510, 'c'),
  'neo-traditional': (2226009, 'c'), 'lettering': (572986, 'c'), 'geometrico': (40444249, 'c'),
  'blackwork': (12802272, 'c'), 'cover-up': (7005799, 'c'), 'acquerello': (1461816, 'c'),
  'colore': (2192557, 'c'), 'fine-line-3': (5088486, 'c'),
  # scene
  'manifesto': (6593513, 'c'), 'studio': (28991529, 'c'), 'studio-2': (30248661, 'c'),
  'flash': (6593545, 'c'), 'flash-2': (6593564, 'c'), 'macchina': (20519289, 'c'),
  # ritratti dei tatuatori (bianco e nero)
  'nora': (20267343, 'bw'), 'elia': (5812312, 'bw'), 'irene': (11369381, 'bw'), 'bruno': (31282568, 'bw'),
}

def tratta(im, modo):
    im = ImageOps.exif_transpose(im).convert('RGB')
    if modo == 'bw':
        g = ImageOps.grayscale(im)
        g = ImageEnhance.Contrast(g).enhance(1.12)
        # bianco osso nelle luci, nero inchiostro nelle ombre
        return ImageOps.colorize(g, black=(10, 9, 8), white=(240, 233, 222), mid=(122, 116, 108))
    im = ImageEnhance.Color(im).enhance(0.8)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    im = ImageEnhance.Brightness(im).enhance(0.93)
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * 1.02)))
    b = b.point(lambda v: int(v * 0.95))
    return Image.merge('RGB', (r, g, b))

solo = set(sys.argv[3:])
for nome, (pid, modo) in FOTO.items():
    if solo and nome not in solo: continue
    src = os.path.join(SRC, f'{pid}.jpg')
    if not os.path.exists(src): print('manca', nome, pid); continue
    im = tratta(Image.open(src), modo)
    tmp = os.path.join(SRC, f'_{nome}.png'); im.save(tmp)
    for w in (640, 1280, 1920):
        out = os.path.join(OUT, f'{nome}-{w}.webp')
        ww = min(w, im.width)
        subprocess.run(['cwebp', '-quiet', '-m', '6', '-q', '76', '-sharp_yuv', '-resize', str(ww), '0', tmp, '-o', out], check=True)
    os.remove(tmp)
    print(nome, im.width, 'x', im.height, f'{im.width/im.height:.3f}')
