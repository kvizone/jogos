# Gera desafios 6x6 do ladrilho com solução única: python3 gerador.py 730 > linhas.txt
# Cada peça são 4 letras: canto de cima, canto de baixo, casa do número (base 36) e a cor (0 a 4).
import random, sys
N = 6; B = "0123456789abcdefghijklmnopqrstuvwxyz"
AZ, AM, RO, VE, LA = range(5)
def rects(a): return [(h, a // h) for h in range(1, N + 1) if a % h == 0 and a // h <= N]
def mascara(y, x, h, w): return sum(1 << ((y + j) * N + x + i) for j in range(h) for i in range(w))
def ladrilhar(r):
    v = 0; ps = []
    for c in range(N * N):
        if v >> c & 1: continue
        y, x = divmod(c, N)
        o = [(h, w) for a in (2, 3, 4, 4, 5, 6, 6, 8, 9) for h, w in rects(a) if y + h <= N and x + w <= N and not mascara(y, x, h, w) & v]
        if not o: return None
        h, w = r.choice(o); v |= mascara(y, x, h, w); ps.append((y, x, h, w))
    return ps
def contar(cl):
    casas = sum(1 << (y * N + x) for y, x, _ in cl); op = []
    for y, x, a in cl:
        o = []
        for h, w in rects(a):
            for t in range(max(0, y - h + 1), min(y, N - h) + 1):
                for l in range(max(0, x - w + 1), min(x, N - w) + 1):
                    m = mascara(t, l, h, w)
                    if m & casas == 1 << (y * N + x): o.append(m)
        op.append(o)
    def rec(falta, v):
        if not falta: return 1
        b = min(falta, key=lambda k: sum(not m & v for m in op[k])); t = 0
        for m in op[b]:
            if not m & v:
                t += rec(falta - {b}, v | m)
                if t > 1: return t
        return t
    return rec(frozenset(range(len(cl))), 0), sum(len(o) for o in op) / len(op)
def encosta(a, b):
    y, x, h, w = a; Y, X, H, W = b
    return (y < Y + H and Y < y + h and (x + w == X or X + W == x)) or (x < X + W and X < x + w and (y + h == Y or Y + H == y))
def colorir(ps, r):
    for _ in range(300):
        c = []
        for i, p in enumerate(ps):
            ruim = {c[j] for j in range(i) if encosta(p, ps[j])}
            if RO in ruim: ruim.add(LA)      # rosa e laranja são parecidos: não encostam
            elif LA in ruim: ruim.add(RO)
            o = [k for k in range(5) if k not in ruim]
            if not o: break
            c.append(r.choice(o))
        else:
            if len(set(c)) == 5: return c
def main(total):
    r = random.Random(271226); vistos = set()
    while len(vistos) < total:
        ps = ladrilhar(r)
        if not ps or not 8 <= len(ps) <= 10 or sum(h == 1 or w == 1 for _, _, h, w in ps) > 6: continue
        for _ in range(12):
            cl = [(y + r.randrange(h), x + r.randrange(w), h * w) for y, x, h, w in ps]
            n, media = contar(cl)
            if n != 1 or media < 3: continue  # media baixa = fácil demais
            c = colorir(ps, r)
            if not c: break
            s = "".join(B[y * N + x] + B[(y + h - 1) * N + x + w - 1] + B[a * N + b] + str(k) for (y, x, h, w), (a, b, _), k in zip(ps, cl, c))
            if s not in vistos: vistos.add(s); print(s)
            break
if __name__ == "__main__": main(int(sys.argv[1]))
