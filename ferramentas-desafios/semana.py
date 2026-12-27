# Separa os desafios gerados por dificuldade: segunda é o dia mais leve e domingo o mais difícil.
# python3 semana.py <queeeeen|ladrilho|linguica> bruto.txt > desafios.js      (cada linha do bruto: nota e desafio)
import random, sys
FAIXAS = {  # nota mínima e máxima de segunda a domingo
    "queeeeen": [(10, 18), (19, 28), (29, 40), (41, 55), (56, 75), (76, 100), (101, 150)],
    "ladrilho": [(4, 9), (10, 17), (18, 29), (30, 44), (45, 62), (63, 85), (86, 140)],
    "linguica": [(800, 1500), (1500, 2500), (2500, 4000), (4000, 6000), (6000, 9000), (9000, 14000), (14000, 40000)],
}
TOTAL = 730
def main(jogo, arq):
    r = random.Random(2027); dias = [[] for _ in range(7)]; vistos = set()
    for l in open(arq):
        p = l.split()
        if len(p) != 2 or p[1] in vistos: continue
        vistos.add(p[1])
        for d, (a, b) in enumerate(FAIXAS[jogo]):
            if a <= int(p[0]) <= b: dias[d].append(p[1]); break
    print(jogo, [len(d) for d in dias], file=sys.stderr)
    for d in dias: r.shuffle(d)
    print("// Um desafio por linha, um por dia a partir de CONFIG.primeiroDia, que precisa ser um domingo (730 = 2 anos; depois recomeça).")
    print("// Todos têm solução única. Segunda é o dia mais leve e domingo o mais difícil. Feitos com ferramentas/gerador.c e ../ferramentas-desafios/semana.py")
    print("const DESAFIOS = `"); print("\n".join(dias[(6 + i) % 7].pop() for i in range(TOTAL))); print("`.trim().split(/\\s+/);")
main(*sys.argv[1:])
