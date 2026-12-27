// Gerador dos desafios do Jujuba (8x8, 5 cores).
// gcc -O3 -o gerador gerador.c && ./gerador 730 2026 > saida.txt
// Cada linha: 64 dígitos com a cor de cada casa (0 a 4). A jujuba começa na casa 0.
// Só entram tabuleiros que uma busca boa fecha entre 11 e 14 jogadas, para os dias terem dificuldade parecida.
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
typedef uint64_t M;
#define L 300
static uint64_t sem; static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static M cor[5];
static M em_volta(M m){return (m&~0x8080808080808080ULL)<<1|(m&~0x0101010101010101ULL)>>1|m<<8|m>>8;}
static M cresce(M m,M c){for(;;){M n=m|(em_volta(m)&c);if(n==m)return m;m=n;}}
typedef struct{M m;int nota;}E;
static int cmp(const void*a,const void*b){return ((E*)b)->nota-((E*)a)->nota;}
static int busca(M ini){ // busca em feixe
  static E f[L],g[L*5]; int n=1; f[0].m=ini;
  for(int j=1;j<=20;j++){
    int k=0;
    for(int i=0;i<n;i++)for(int c=0;c<5;c++){
      M v=em_volta(f[i].m)&cor[c]&~f[i].m; if(!v)continue;
      M m=cresce(f[i].m|v,cor[c]); if(m==~0ULL)return j;
      int x=0; for(int q=0;q<5;q++)x+=!(cor[q]&~m);
      g[k].m=m; g[k++].nota=__builtin_popcountll(m)*2+__builtin_popcountll(em_volta(m)&~m)+x*8;
    }
    qsort(g,k,sizeof(E),cmp); n=0;
    for(int i=0;i<k&&n<L;i++){int rep=0;for(int q=n-1;q>=0&&f[q].nota==g[i].nota;q--)rep|=f[q].m==g[i].m;if(!rep)f[n++]=g[i];}
  }
  return 99;
}
int main(int ac,char**av){
  int n=ac>1?atoi(av[1]):730; sem=(ac>2?strtoull(av[2],0,10):2026)*0x9E3779B97F4A7C15ULL|1; int h[30]={0};
  for(int d=0;d<n;){
    int g[64]; memset(cor,0,sizeof cor); for(int i=0;i<64;i++){g[i]=rnd()%5;cor[g[i]]|=1ULL<<i;}
    int ok=1; for(int c=0;c<5;c++){int p=__builtin_popcountll(cor[c]);if(p<9||p>17)ok=0;}
    M ini=cresce(1,cor[g[0]]); if(!ok||__builtin_popcountll(ini)>4)continue;
    int j=busca(ini); if(j<11||j>14)continue;
    h[j]++; for(int i=0;i<64;i++)putchar('0'+g[i]); putchar('\n'); d++;
  }
  for(int j=11;j<15;j++)fprintf(stderr,"%d jogadas: %d\n",j,h[j]);
}
