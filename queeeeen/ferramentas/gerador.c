// Gerador dos desafios do Queeeeen! (8x8, solução única, sempre dá para resolver com lógica, sem chute).
// gcc -O3 -o g gerador.c && ./g 2200 2026 > bruto.txt   (depois: ferramentas-desafios/semana.py)
// Cada linha: nota de dificuldade, 64 dígitos (a cor de cada casa, 0 a 7) + 8 dígitos (a coluna da rainha em cada linha).
//
// A nota soma o raciocínio que o desafio pede:
//   pares (8): duas cores dividem as mesmas duas linhas (ou o contrário)
//   e se   (25): "se a rainha ficasse aqui, tal cor ficaria sem lugar"
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#ifndef N
#define N 8
#endif
#define T (N*N)
typedef uint64_t M;
#define B(i) (1ULL<<(i))
#define TUDO (T==64?~0ULL:B(T%64)-1)
static uint64_t sem; static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static int g[T], sol[N], alt[N], pos[N]; static M un[3][N], at[T];
static int achadas;
static void conta(int r,int cols,int regs,int ant){
  if(achadas>1)return; if(r==N){achadas++; for(int i=0;i<N;i++)if(pos[i]!=sol[i]){memcpy(alt,pos,sizeof alt);break;} return;}
  for(int c=0;c<N;c++){int k=g[r*N+c]; if(cols>>c&1||regs>>k&1||(r&&abs(c-ant)<2))continue; pos[r]=c; conta(r+1,cols|1<<c,regs|1<<k,c);}
}
static void preparar(void){
  memset(un,0,sizeof un);
  for(int i=0;i<T;i++){un[0][g[i]]|=B(i);un[1][i/N]|=B(i);un[2][i%N]|=B(i);}
  for(int i=0;i<T;i++){at[i]=un[0][g[i]]|un[1][i/N]|un[2][i%N];
    for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){int r=i/N+a,c=i%N+b;if(r>=0&&c>=0&&r<N&&c<N)at[i]|=B(r*N+c);} at[i]&=~B(i);}
}
static int simples(M*p){ // -1 contradição, 1 mudou, 0 parado
  M cand=*p,antes=cand;
  for(int t=0;t<3;t++)for(int u=0;u<N;u++){M m=cand&un[t][u];if(!m)return -1;M e=~0ULL;for(M q=m;q;q&=q-1)e&=at[__builtin_ctzll(q)];cand&=~e;}
  *p=cand;return cand!=antes;}
static int dificuldade(void){
  M cand=TUDO;int nota=0;
  for(int volta=0;volta<200;volta++){
    int s; while((s=simples(&cand))>0)nota++; if(s<0)return -1;
    if(__builtin_popcountll(cand)==N)return nota;
    int mudou=0;
    for(int t=0;t<3&&!mudou;t++)for(int s2=0;s2<3&&!mudou;s2++)if(s2!=t)for(int a=0;a<N&&!mudou;a++)for(int b=a+1;b<N&&!mudou;b++){
      M m=cand&(un[t][a]|un[t][b]),z=0;int k=0; for(int u=0;u<N;u++)if(m&un[s2][u]){z|=un[s2][u];k++;}
      if(k==2){M n=cand&~(z&~(un[t][a]|un[t][b]));if(n!=cand){cand=n;mudou=1;nota+=8;}}}
    if(mudou)continue;
    for(int i=0;i<T&&!mudou;i++)if(cand&B(i)){M c=cand&~at[i];int s3,v=0;while(v++<3&&(s3=simples(&c))>0);if(s3<0){cand&=~B(i);mudou=1;nota+=25;}}
    if(!mudou)return -1;
  }
  return -1;}
static int inteira(int k){M m=0;for(int i=0;i<T;i++)if(g[i]==k)m|=B(i);if(!m)return 0;M v=m&-m,o;M L=0,R=0;for(int y=0;y<N;y++){L|=B(y*N);R|=B(y*N+N-1);}
  do{o=v;v|=((v&~R)<<1|(v&~L)>>1|v<<N|v>>N)&m;}while(v!=o);return v==m;}
int main(int ac,char**av){
  if(ac>1&&!strcmp(av[1],"-m")){char l[256];while(scanf("%255s",l)==1){for(int i=0;i<T;i++)g[i]=l[i]-'0';preparar();printf("%d\n",dificuldade());}return 0;}
  int quer=ac>1?atoi(av[1]):730; sem=(ac>2?strtoull(av[2],0,10):2026)*0x9E3779B97F4A7C15ULL|1;
  for(int feitos=0;feitos<quer;){
    int ok=0;
    while(!ok){int us=0;ok=1;for(int r=0;r<N&&ok;r++){int c=rnd()%N;if(us>>c&1||(r&&abs(c-sol[r-1])<2))ok=0;else{us|=1<<c;sol[r]=c;}}}
    for(int i=0;i<T;i++)g[i]=-1;
    int peso[N]; for(int r=0;r<N;r++){g[r*N+sol[r]]=r;peso[r]=1+rnd()%9;}
    for(int f=N;f<T;){int i=rnd()%T;if(g[i]>=0)continue;int d=rnd()%4,r=i/N+(d==0)-(d==1),c=i%N+(d==2)-(d==3);
      if(r<0||c<0||r>=N||c>=N)continue;int k=g[r*N+c];if(k<0||(int)(rnd()%9)>=peso[k])continue;g[i]=k;f++;}
    // enquanto houver outra solução, passa para a cor vizinha uma casa que só ela usa
    for(int t=0;t<120;t++){achadas=0;alt[0]=-1;conta(0,0,0,0);if(achadas==1)break;if(alt[0]<0)break;
      int feito=0;for(int q=0;q<30&&!feito;q++){int r=rnd()%N;if(alt[r]==sol[r])continue;int i=r*N+alt[r],d=rnd()%4,y=r+(d==0)-(d==1),x=alt[r]+(d==2)-(d==3);if(y<0||x<0||y>=N||x>=N)continue;
        int k=g[y*N+x],v=g[i];if(k==v)continue;g[i]=k;if(inteira(v))feito=1;else g[i]=v;} if(!feito)break;}
    achadas=0;conta(0,0,0,0);if(achadas!=1)continue;
    int tam[N],pq=0,ruim=0;memset(tam,0,sizeof tam);for(int i=0;i<T;i++)tam[g[i]]++;for(int k=0;k<N;k++){if(tam[k]<2||tam[k]>18)ruim=1;if(tam[k]<4)pq++;}if(ruim||pq>2)continue;
    preparar();int nota=dificuldade();if(nota<0)continue;
    // cores parecidas nunca ficam encostadas: rosa (1) com laranja (5), azul-claro (3) com lilás (7)
    int viz[N][N];memset(viz,0,sizeof viz);
    for(int i=0;i<T;i++)for(int a=0;a<2;a++)for(int b=-1;b<2;b++){int r=i/N+a,c=i%N+b;if(r<N&&c>=0&&c<N)viz[g[i]][g[r*N+c]]=viz[g[r*N+c]][g[i]]=1;}
    int cor[N];ok=0;for(int t=0;t<4000&&!ok;t++){for(int k=0;k<N;k++)cor[k]=k;for(int k=N-1;k;k--){int j=rnd()%(k+1),x=cor[k];cor[k]=cor[j];cor[j]=x;}
      int q[8];for(int k=0;k<N;k++)q[cor[k]]=k;ok=!viz[q[1]][q[5]]&&!viz[q[3]][q[7]];}
    if(!ok)continue;
    printf("%d ",nota);for(int i=0;i<T;i++)putchar('0'+cor[g[i]]);for(int r=0;r<N;r++)putchar('0'+sol[r]);putchar('\n');feitos++;
  }
}
