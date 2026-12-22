"""Schegge di ossidiana: poliedri convessi con riflessione e rifrazione calcolate. Uso: python schegge.py <cartella>"""
import sys, numpy as np
np.seterr(all='ignore')
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
OUT = sys.argv[1]
def norm(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)
def ambiente(d):
    """studio fotografico: fondo caffè, pannelli ambra e crema"""
    x, y, z = d[..., 0], d[..., 1], d[..., 2]
    c = np.array([.012, .009, .008]) + np.clip(y * .5 + .5, 0, 1)[..., None] ** 2 * np.array([.05, .034, .022])
    def luce(v, s, col):
        v = norm(np.array(v, float)); k = np.clip((d @ v - s) / (1 - s), 0, 1)
        return (k * k * (3 - 2 * k))[..., None] * np.array(col)
    c = c + luce((-.6, .75, .5), .72, (1.25, .98, .70)) + luce((.9, .1, .35), .74, (.95, .50, .20)) + luce((.1, -.9, .3), .70, (.42, .22, .10)) + luce((-.9, -.2, -.3), .7, (.55, .30, .14)) + luce((.35, .5, -.8), .62, (.85, .50, .24))
    st = np.exp(-((x * .8 + y * .6 - .28) / .045) ** 2) * (z > -.2)
    return c + st[..., None] * np.array([1.0, .82, .60])
def fai(a):
    nome, seme, W, H, forma = a
    r = np.random.default_rng(seme); S = 2; W, H = int(W * 1.4), int(H * 1.4); w, h = W * S, H * S
    ax, ay, az = forma
    n = []
    for k in range(6):                       # contorno irregolare
        t = 2 * np.pi * (k + r.uniform(-.38, .38)) / 6; n.append((np.cos(t), np.sin(t), r.uniform(-.25, .25)))
    for s in (1, -1):                        # sfaccettature davanti e dietro
        for k in range(5):
            t = r.uniform(0, 2 * np.pi); e = r.uniform(.25, .95); n.append((np.cos(t) * e, np.sin(t) * e, s))
    n = norm(np.array(n)); dist = r.uniform(.6, 1.0, len(n))
    n2 = n / np.array([ax, ay, az]); L = np.linalg.norm(n2, axis=1); n2 /= L[:, None]; dist = dist / L
    m = max(ax * 1.6, ay * 1.6 * w / h)
    X, Y = np.meshgrid(np.linspace(-m, m, w), np.linspace(m * h / w, -m * h / w, h))
    O = np.stack([X, Y, np.full_like(X, 5)], -1); D = np.array([0, 0, -1.])
    def taglia(o, d):
        nd = (d @ n2.T); no = dist - o @ n2.T
        with np.errstate(divide='ignore', invalid='ignore'): t = no / nd
        tn = np.where(nd < 0, t, -np.inf); tf = np.where(nd > 0, t, np.inf)
        return tn.max(-1), tn.argmax(-1), tf.min(-1), tf.argmin(-1)
    dd = np.broadcast_to(D, O.shape); t0, i0, t1, _ = taglia(O, dd); dentro = t1 > t0
    P = O + np.where(dentro, t0, 0)[..., None] * dd; N = n2[i0]
    # frattura concoide: onde concentriche leggere sulle facce
    c = np.array([r.uniform(-1, 1) * ax * 1.3, -ay * 1.2]); q = P[..., :2] - c; R = np.linalg.norm(q, axis=-1)
    on = np.sin(R * 17 + i0 * 1.7) * .05 * np.exp(-((R - ay * 1.2) / ay) ** 2)
    N = norm(N + np.concatenate([(q / R[..., None]) * on[..., None], np.zeros_like(R)[..., None]], -1))
    cos = np.clip(-(dd * N).sum(-1), 0, 1); F = .05 + .95 * (1 - cos) ** 5
    rif = ambiente(dd + 2 * cos[..., None] * N)
    eta = 1 / 1.45; k = 1 - eta ** 2 * (1 - cos ** 2); T = norm(eta * dd + (eta * cos - np.sqrt(k))[..., None] * N)
    _, _, t2, i2 = taglia(P + T * 1e-4, T); t2 = np.where(np.isfinite(t2), t2, 0)
    tras = ambiente(norm(T + .55 * n2[i2])) * np.exp(-t2[..., None] * np.array([5.2, 7.4, 10.]))
    col = tras * (1 - F)[..., None] * .42 + rif * (F * 2.4 + .36)[..., None]
    # spigoli luminosi: davanti netti, dietro appena visibili
    def bordo(i): 
        e = np.zeros(i.shape); e[:, 1:] += i[:, 1:] != i[:, :-1]; e[1:] += i[1:] != i[:-1]; return np.clip(e, 0, 1)
    id0 = np.where(dentro, i0, -1); luce = np.clip(.35 + .65 * (-X * .5 / ax + Y / ay), .12, 1)
    b = bordo(id0); b = np.maximum(b, np.maximum(np.roll(b, 1, 0), np.roll(b, 1, 1)) * .7)
    col = col + (b * luce)[..., None] * np.array([1.0, .80, .56]) * .8 + (bordo(i2) * .10)[..., None] * np.array([1., .74, .45])
    col = 1 - np.exp(-col * 1.35); lum = col.max(-1)
    alfa = np.where(dentro, np.clip(.80 + lum * .4, 0, 1), 0)
    rgb = np.clip(col, 0, 1) ** (1 / 1.7)
    pm = np.concatenate([rgb * alfa[..., None], alfa[..., None]], -1).reshape(H, S, W, S, 4).mean((1, 3))
    al = pm[..., 3:]; pm[..., :3] = np.where(al > 0, pm[..., :3] / np.maximum(al, 1e-6), 0)
    im = Image.fromarray((pm * 255).round().astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').getbbox()); print(nome, im.size)
    im.save(f'{OUT}/{nome}.webp', quality=84, method=6)
if __name__ == '__main__':
    L = [('a', 11, 560, 800, (.62, 1, .36)), ('b', 23, 460, 640, (.6, 1, .42)), ('c', 5, 640, 520, (1.1, .8, .4)), ('d', 42, 300, 520, (.42, 1, .3)), ('e', 77, 360, 380, (.9, .95, .5)), ('f', 64, 420, 680, (.5, 1, .32))]
    with ProcessPoolExecutor(3) as p: list(p.map(fai, L))
