// Gerador dos desafios do Queeeeen! (7x7, nível médio, solução única).
// gcc -O3 -o gerador gerador.c && ./gerador 730 2026 > saida.txt
// Cada linha: 49 dígitos (a cor de cada casa, 0 a 6) + 7 dígitos (a coluna da rainha em cada linha).
//
// "Médio" quer dizer: dá para resolver só com lógica, sem chute, mas olhar uma cor por vez não basta.
// É preciso, pelo menos uma vez, notar que duas cores (ou linhas) dividem as mesmas duas linhas (ou cores).
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#define N 7
#define T 49
typedef uint64_t M;
#define B(i) (1ULL<<(i))
static uint64_t sem; static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static int g[T], sol[N]; static M un[3][N], at[T];
static int achadas;
static void conta(int r,int cols,int regs,int ant){
  if(achadas>1)return; if(r==N){achadas++;return;}
  for(int c=0;c<N;c++){int k=g[r*N+c]; if(cols>>c&1||regs>>k&1||(r&&abs(c-ant)<2))continue; conta(r+1,cols|1<<c,regs|1<<k,c);}
}
static void preparar(void){
  memset(un,0,sizeof un);
  for(int i=0;i<T;i++){un[0][g[i]]|=B(i);un[1][i/N]|=B(i);un[2][i%N]|=B(i);}
  for(int i=0;i<T;i++){at[i]=un[0][g[i]]|un[1][i/N]|un[2][i%N];
    for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){int r=i/N+a,c=i%N+b;if(r>=0&&c>=0&&r<N&&c<N)at[i]|=B(r*N+c);} at[i]&=~B(i);}
}
// devolve 1 se resolve com lógica; nivel 1 = uma unidade por vez, 2 = também pares
static int logica(int nivel){
  M cand=B(T)-1,posta=0;
  for(;;){
    M antes=cand;
    for(int t=0;t<3;t++)for(int u=0;u<N;u++){
      M m=cand&un[t][u]; if(!m)return 0;
      M e=~0ULL; for(M q=m;q;q&=q-1)e&=at[__builtin_ctzll(q)];
      cand&=~e; if(!(m&(m-1)))posta|=m;
    }
    if(__builtin_popcountll(posta)==N)return 1;
    if(cand!=antes)continue;
    if(nivel>1)for(int t=0;t<3;t++)for(int s=0;s<3;s++)if(s!=t)
      for(int a=0;a<N;a++)for(int b=a+1;b<N;b++){
        M m=cand&(un[t][a]|un[t][b]),z=0;int k=0;
        for(int u=0;u<N;u++)if(m&un[s][u]){z|=un[s][u];k++;}
        if(k==2)cand&=~(z&~(un[t][a]|un[t][b]));
      }
    if(cand==antes)return 0;
  }
}
int main(int ac,char**av){
  int quer=ac>1?atoi(av[1]):730; sem=(ac>2?strtoull(av[2],0,10):2026)*0x9E3779B97F4A7C15ULL|1;
  int feitos=0;long tent=0,facil=0,dificil=0;
  while(feitos<quer){
    tent++;
    int ok=0;
    while(!ok){int us=0;ok=1;for(int r=0;r<N&&ok;r++){int c=rnd()%N;if(us>>c&1||(r&&abs(c-sol[r-1])<2))ok=0;else{us|=1<<c;sol[r]=c;}}}
    for(int i=0;i<T;i++)g[i]=-1;
    int peso[N],tam[N]; for(int r=0;r<N;r++){g[r*N+sol[r]]=r;peso[r]=1+rnd()%9;tam[r]=1;}
    for(int f=N;f<T;){
      int i=rnd()%T; if(g[i]>=0)continue; int d=rnd()%4,r=i/N+(d==0)-(d==1),c=i%N+(d==2)-(d==3);
      if(r<0||c<0||r>=N||c>=N)continue; int k=g[r*N+c]; if(k<0||(int)(rnd()%9)>=peso[k])continue;
      g[i]=k;tam[k]++;f++;
    }
    int ruim=0,pq=0; for(int k=0;k<N;k++){if(tam[k]<2||tam[k]>15)ruim=1;if(tam[k]==2)pq++;} if(ruim||pq>1)continue;
    achadas=0;conta(0,0,0,0); if(achadas!=1)continue;
    preparar(); if(logica(1)){facil++;continue;} if(!logica(2)){dificil++;continue;}
    // cores: rosa (1) e vermelho (5) são parecidos e nunca ficam encostados, nem na diagonal
    int viz[N][N]; memset(viz,0,sizeof viz);
    for(int i=0;i<T;i++)for(int a=0;a<2;a++)for(int b=-1;b<2;b++){int r=i/N+a,c=i%N+b;if(r<N&&c>=0&&c<N)viz[g[i]][g[r*N+c]]=viz[g[r*N+c]][g[i]]=1;}
    int cor[N],pares=0; for(int a=0;a<N;a++)for(int b=0;b<N;b++)if(a!=b&&!viz[a][b])pares++; if(!pares)continue;
    do{for(int k=0;k<N;k++)cor[k]=k;for(int k=N-1;k;k--){int j=rnd()%(k+1),x=cor[k];cor[k]=cor[j];cor[j]=x;}
      int a=0,b=0;for(int k=0;k<N;k++){if(cor[k]==1)a=k;if(cor[k]==5)b=k;} ok=!viz[a][b];}while(!ok);
    for(int i=0;i<T;i++)putchar('0'+cor[g[i]]); for(int r=0;r<N;r++)putchar('0'+sol[r]); putchar('\n'); feitos++;
  }
  fprintf(stderr,"tentativas %ld, faceis %ld, dificeis %ld, medios %d\n",tent,facil,dificil,feitos);
}
