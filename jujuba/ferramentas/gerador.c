// Gerador do Jujuba. gcc -O3 -o g gerador.c && ./g 150 2027 > saida.txt
// Cada linha: nível, lado da grade, quantas cores, melhor resultado conhecido (busca boa) e a cor de cada casa.
// A jujuba começa na casa 0. O limite de jogadas de cada nível é esse melhor resultado mais a folga do CONFIG.
// Só entram tabuleiros em que o jeito "pegar sempre a cor que cresce mais" gasta pelo menos MINIMO jogadas a mais que o melhor.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef unsigned __int128 M;
#define UM ((M)1)
#define L 600
static uint64_t sem;static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static int N,K;static M cor[6],TUDO,ESQ,DIR;
static int pop(M m){return __builtin_popcountll((uint64_t)m)+__builtin_popcountll((uint64_t)(m>>64));}
static M volta(M m){return ((m&~DIR)<<1|(m&~ESQ)>>1|m<<N|m>>N)&TUDO;}
static M cresce(M m,M c){for(;;){M n=m|(volta(m)&c);if(n==m)return m;m=n;}}
typedef struct{M m;int nota;}E;static int cmp(const void*a,const void*b){return ((E*)b)->nota-((E*)a)->nota;}
static int busca(M ini){static E f[L],g[L*6];int n=1;f[0].m=ini;
  for(int j=1;j<50;j++){int k=0;for(int i=0;i<n;i++)for(int c=0;c<K;c++){M v=volta(f[i].m)&cor[c]&~f[i].m;if(!v)continue;M m=cresce(f[i].m|v,cor[c]);if(m==TUDO)return j;
      int x=0;for(int q=0;q<K;q++)x+=!(cor[q]&~m);g[k].m=m;g[k++].nota=pop(m)*2+pop(volta(m)&~m)*2+x*8;}
    qsort(g,k,sizeof(E),cmp);n=0;for(int i=0;i<k&&n<L;i++){int rep=0;for(int q=n-1;q>=0&&f[q].nota==g[i].nota;q--)rep|=f[q].m==g[i].m;if(!rep)f[n++]=g[i];}}
  return 99;}
static int guloso(M m){int j=0;while(m!=TUDO){M b=0;int bn=-1;for(int c=0;c<K;c++){M v=volta(m)&cor[c]&~m;if(!v)continue;M z=cresce(m|v,cor[c]);int p=pop(z)*8+rnd()%8;if(p>bn){bn=p;b=z;}}m=b;j++;}return j;}
int main(int ac,char**av){int quer=atoi(av[1]);sem=strtoull(av[2],0,10)*0x9E3779B97F4A7C15ULL|1;
  int NV[7]={8,8,9,9,10,10,10},KV[7]={5,5,5,5,5,6,6},MIN[7]={2,3,3,3,4,4,4};
  for(int nv=0;nv<7;nv++){N=NV[nv];K=KV[nv];TUDO=(UM<<(N*N))-1;ESQ=DIR=0;for(int y=0;y<N;y++){ESQ|=UM<<(y*N);DIR|=UM<<(y*N+N-1);}
    int d=0;long t=0;int h[60]={0},hf[20]={0};while(d<quer){t++;int g[100];memset(cor,0,sizeof cor);for(int i=0;i<N*N;i++){g[i]=rnd()%K;cor[g[i]]|=UM<<i;}
      M ini=cresce(1,cor[g[0]]);if(pop(ini)>4)continue;int b=busca(ini),s=0;for(int q=0;q<9;q++)s+=guloso(ini);s=(s+4)/9;hf[s-b>19?19:s-b<0?0:s-b]++;if(s-b<MIN[nv])continue;
      h[b]++;printf("%d %d %d %d ",nv+1,N,K,b);for(int i=0;i<N*N;i++)putchar('0'+g[i]);putchar('\n');d++;}
    fprintf(stderr,"nivel %d (%dx%d, %d cores) tentou %ld. melhor:",nv+1,N,N,K,t);for(int i=0;i<60;i++)if(h[i])fprintf(stderr," %d:%d",i,h[i]);fprintf(stderr,"  distraido gasta a mais:");for(int i=0;i<20;i++)if(hf[i])fprintf(stderr," +%d:%d",i,hf[i]);fprintf(stderr,"\n");}
}
