# Separa os desafios gerados por dificuldade: segunda é o dia mais leve (já médio) e domingo o mais difícil.
# python3 semana.py <queeeeen|ladrilho|linguica> bruto.txt [desafios.js antigo] > novo.js      (cada linha do bruto: nota e desafio)
import random, sys
FAIXAS = {  # nota mínima e máxima de segunda a domingo
    "queeeeen": [(29, 39), (40, 57), (58, 72), (73, 97), (98, 121), (122, 145), (146, 220)],
    "ladrilho": [(26, 40), (41, 52), (53, 62), (63, 67), (68, 78), (79, 101), (102, 200)],
    "linguica": [(3600, 4100), (4100, 4600), (4600, 5300), (5300, 6300), (6300, 8200), (8200, 13000), (13000, 70000)],
}
TOTAL = 730
JA_FORAM = 2  # com o arquivo antigo: estes primeiros dias já foram jogados e não mudam
def main(jogo, arq, antigo=None):
    velhos = open(antigo).read().split("`")[1].split()[:JA_FORAM] if antigo else []
    r = random.Random(2027); dias = [[] for _ in range(7)]; vistos = set(velhos)
    for l in open(arq):
        p = l.split()
        if len(p) != 2 or p[1] in vistos: continue
        vistos.add(p[1])
        for d, (a, b) in enumerate(FAIXAS[jogo]):
            if a <= int(p[0]) <= b: dias[d].append(p[1]); break
    print(jogo, [len(d) for d in dias], file=sys.stderr)
    for d in dias: r.shuffle(d)
    print("// Um desafio por linha, um por dia a partir de CONFIG.primeiroDia, que precisa ser um domingo (730 = 2 anos; depois recomeça).")
    print("// Todos têm solução única. Segunda é o dia mais leve (já médio) e domingo o mais difícil. Feitos com ferramentas/gerador.c e ../ferramentas-desafios/semana.py")
    print("const DESAFIOS = `"); print("\n".join(velhos[i] if i < len(velhos) else dias[(6 + i) % 7].pop() for i in range(TOTAL))); print("`.trim().split(/\\s+/);")
main(*sys.argv[1:])
