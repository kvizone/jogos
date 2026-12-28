// Gerador dos desafios do Borboleta (7x7, solução única).
// gcc -O3 -o gerador gerador.c && ./gerador 300 2026 > saida.txt
// Cada linha: 49 letras com a peça de cada casa (a, b, c...) e depois a cor de cada peça (0 a 4).
// Toda peça fica igual quando gira meia volta em torno da bolinha, que está no meio dela.
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#define N 7
#define T (N*N)
#define DUVIDA 22 // o mínimo de casas em dúvida (somando as rodadas). A mediana dos 6x6 antigos era 11
typedef uint64_t M;
#define B(i) (1ULL<<(i))
static uint64_t sem; static uint32_t rnd(void){sem^=sem<<13;sem^=sem>>7;sem^=sem<<17;return (uint32_t)(sem>>16);}
static M CHEIO=(1ULL<<(N*N))-1,ESQ,DIR;
static M volta(M m){return ((m&~DIR)<<1|(m&~ESQ)>>1|m<<N|m>>N)&CHEIO;}
static int np,cl[T],cc[T]; static M nuc[T]; // centro em meios passos e as casas que tocam nele
static int oposta(int i,int k){int l=cl[k]-i/N,c=cc[k]-i%N;return l<0||c<0||l>=N||c>=N?-1:l*N+c;}
static M gira(M m,int k){M r=0;for(M q=m;q;q&=q-1){int o=oposta(__builtin_ctzll(q),k);if(o>=0)r|=B(o);}return r;}
static M nucleo(int l,int c){M m=0;for(int a=l/2;a<=(l+1)/2;a++)for(int b=c/2;b<=(c+1)/2;b++)m|=B(a*N+b);return m;}
static int achadas; static long nos; static M primeira[T];
static void resolve(M*p){
  if(achadas>1||++nos>3000)return;
  M usado=0; for(int k=0;k<np;k++)usado|=p[k]; M livre=CHEIO&~usado,pode[T],um=0,dois=0;
  for(int k=0;k<np;k++){
    M ok=livre|p[k]; ok&=gira(ok,k); M v=nuc[k]; for(;;){M n=v|(volta(v)&ok);if(n==v)break;v=n;}
    if(p[k]&~v)return; pode[k]=v; dois|=um&v; um|=v;
  }
  if(CHEIO&~um)return;
  if(!livre){if(!achadas++)memcpy(primeira,p,sizeof(M)*np);return;}
  M so=livre&~dois; int m,melhor=99;
  if(so)m=__builtin_ctzll(so); else for(M q=livre;q;q&=q-1){int i=__builtin_ctzll(q),n=0;for(int k=0;k<np;k++)n+=pode[k]>>i&1;if(n<melhor){melhor=n;m=i;}}
  for(int k=0;k<np;k++)if(pode[k]>>m&1){M q[T];memcpy(q,p,sizeof(M)*np);q[k]|=B(m)|B(oposta(m,k));resolve(q);}
}
static int rodadas,duvida;
static void medir(void){M p[T];memcpy(p,nuc,sizeof(M)*np);rodadas=0;duvida=0;for(int volta_=0;volta_<60;volta_++){M usado=0;for(int k=0;k<np;k++)usado|=p[k];M livre=CHEIO&~usado,pode[T],um=0,dois=0;if(!livre)break;
  for(int k=0;k<np;k++){M ok=livre|p[k];ok&=gira(ok,k);M v=nuc[k];for(;;){M n=v|(volta(v)&ok);if(n==v)break;v=n;}pode[k]=v;dois|=um&v;um|=v;}
  M so=livre&~dois;duvida+=__builtin_popcountll(livre&dois);rodadas++;if(!so){break;}
  for(int k=0;k<np;k++){M a=so&pode[k];p[k]|=a|gira(a,k);}}}
static int cor[T]; static M viz[T];
static int pinta(int k){
  if(k==np)return 1; int s=rnd()%5;
  for(int a=0;a<5;a++){int c=(s+a)%5,ok=1;for(int j=0;j<k;j++)if(viz[k]>>j&1&&cor[j]==c)ok=0;if(ok){cor[k]=c;if(pinta(k+1))return 1;}}
  return 0;
}
int main(int ac,char**av){
    int quer=ac>1?atoi(av[1]):730,feitos=0; sem=(ac>2?strtoull(av[2],0,10):2026)*0x9E3779B97F4A7C15ULL|1;
  for(int l=0;l<N;l++){ESQ|=B(l*N);DIR|=B(l*N+N-1);}
  while(feitos<quer){
    M livre=CHEIO,p[T]; np=0;
    while(livre){
      int l,c;M n; do{l=rnd()%(2*N-1);c=rnd()%(2*N-1);n=nucleo(l,c);}while(n&~livre);
      int k=np++; cl[k]=l;cc[k]=c;nuc[k]=n; M m=n; int alvo=3+rnd()%7;
      while(__builtin_popcountll(m)<alvo){
        M f=volta(m)&livre&~m; f&=gira(livre,k); if(!f)break;
        for(int s=rnd()%__builtin_popcountll(f);s--;)f&=f-1; int i=__builtin_ctzll(f); m|=B(i)|B(oposta(i,k));
      }
      p[k]=m; livre&=~m;
    }
    int um=0,dois=0,torta=0,grande=0;
    for(int k=0;k<np;k++){
      int t=__builtin_popcountll(p[k]),l0=9,l1=0,c0=9,c1=0;
      for(M q=p[k];q;q&=q-1){int i=__builtin_ctzll(q);if(i/N<l0)l0=i/N;if(i/N>l1)l1=i/N;if(i%N<c0)c0=i%N;if(i%N>c1)c1=i%N;}
      um+=t==1;dois+=t==2;grande|=t>10;torta+=t!=(l1-l0+1)*(c1-c0+1);
    }
    if(np<9||np>12||um>1||dois>2||grande||torta<4)continue;
    achadas=0;nos=0;M q[T];memcpy(q,nuc,sizeof(M)*np);resolve(q);
    if(achadas!=1||nos>3000||memcmp(primeira,p,sizeof(M)*np))continue;
    for(int k=0;k<np;k++){viz[k]=0;for(int j=0;j<np;j++)if(j!=k&&volta(p[k])&p[j])viz[k]|=B(j);}
    medir();if(rodadas<2||duvida<DUVIDA)continue; // fácil demais
    if(!pinta(0))continue;
    for(int i=0;i<T;i++)for(int k=0;k<np;k++)if(p[k]>>i&1)putchar('a'+k);
    for(int k=0;k<np;k++)putchar('0'+cor[k]); putchar('\n'); fflush(stdout); feitos++;
  }
}
