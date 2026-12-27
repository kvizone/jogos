// Gerador dos desafios do Soneca (5x5).
// gcc -O3 -o gerador gerador.c && ./gerador 728 2026 > saida.txt
// Cada linha: 7 dígitos hexadecimais. Cada bit ligado é uma casa que precisa ser tocada (bit 0 = canto de cima à esquerda).
// O tabuleiro nasce de trás para a frente: todos dormindo e esses toques dados. Por isso sempre tem solução.
// A linha 0 é domingo. A dificuldade (menor número de toques) sobe de segunda a domingo.
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
static uint64_t sem; static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static const int alvo[7]={7,3,4,4,5,5,6}; // dom, seg, ter, qua, qui, sex, sab
static uint32_t toque(int i){uint32_t m=1u<<i;if(i>4)m|=1u<<(i-5);if(i<20)m|=1u<<(i+5);if(i%5)m|=1u<<(i-1);if(i%5<4)m|=1u<<(i+1);return m;}
static uint32_t acordados(uint32_t s){uint32_t a=0;for(int i=0;i<25;i++)if(s>>i&1)a^=toque(i);return a;}
int main(int ac,char**av){
  int n=ac>1?atoi(av[1]):728; sem=(ac>2?strtoull(av[2],0,10):2026)*0x9E3779B97F4A7C15ULL|1;
  // toques que juntos não mudam nada: cada tabuleiro tem 4 soluções
  uint32_t q[4]={0},nq=1; for(uint32_t s=1;s<1u<<25&&nq<4;s++)if(!acordados(s))q[nq++]=s;
  uint32_t *ja=malloc(4*n);
  for(int d=0;d<n;){
    uint32_t s=0; while(__builtin_popcount(s)<alvo[d%7])s|=1u<<(rnd()%25);
    int menor=99; for(int k=0;k<4;k++){int c=__builtin_popcount(s^q[k]);if(c<menor)menor=c;}
    uint32_t a=acordados(s); int rep=0; for(int k=0;k<d;k++)rep|=ja[k]==a;
    if(menor!=alvo[d%7]||rep||__builtin_popcount(a)<8)continue;
    ja[d++]=a; printf("%07x\n",s);
  }
  fprintf(stderr,"não mudam nada: %x %x %x\n",q[1],q[2],q[3]);
}
