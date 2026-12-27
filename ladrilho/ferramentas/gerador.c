// Gerador do Ladrilho: 8x8, solução única, sempre dá para resolver com lógica. gcc -O3 -o g gerador.c && ./g 2200 1 > bruto.txt
// Cada linha: nota e as peças. Peça = 5 letras (base 64, ver A): canto de cima, canto de baixo, casa da pista, cor (0 a 6) e pista.
// Pista = formato (0 qualquer, 1 quadrado, 2 em pé, 3 deitado) + 4 se o número fica escondido.
// A nota soma o raciocínio: 1 por volta de eliminação, 12 por cada "se esta peça fosse assim, faltaria lugar para outra".
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef uint64_t U;
#define B(i) (1ULL<<(i))
#ifndef N
#define N 8
#endif
#define T (N*N)
#define FULL (T==64?~0ULL:B(T%64)-1)
static const char A[]="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";
typedef struct{int y,x,h,w,c,f,s;}P; static P p[40];static int n;
static U op[40][700];static int no[40];static U certo[40];
static U mas(int y,int x,int h,int w){U m=0;for(int j=0;j<h;j++)m|=(U)((1u<<w)-1)<<((y+j)*N+x);return m;}
static int forma(int h,int w){return h==w?1:h>w?2:3;}
static void opcoes(int i){no[i]=0;int cy=p[i].c/N,cx=p[i].c%N,area=p[i].h*p[i].w;U outros=0;for(int k=0;k<n;k++)if(k!=i)outros|=B(p[k].c);
  for(int h=1;h<=N;h++)for(int w=1;w<=N;w++){if(h*w<2)continue;if(!p[i].s&&h*w!=area)continue;if(p[i].f&&forma(h,w)!=p[i].f)continue;
    for(int y=cy-h+1;y<=cy;y++)for(int x=cx-w+1;x<=cx;x++){if(y<0||x<0||y+h>N||x+w>N)continue;U m=mas(y,x,h,w);if(!(m&outros)&&no[i]<700)op[i][no[i]++]=m;}}}
static int achadas;static U esc[40],alt[40];static long ns;
static void rec(U v,unsigned long feitas){if(achadas>1||++ns>300000)return;
  if(v==FULL){achadas++;for(int i=0;i<n;i++)if(esc[i]!=certo[i]){memcpy(alt,esc,sizeof alt);break;}return;}
  // a casa vazia com menos jeitos de cobrir
  int mb=99999;U mc=0;static int dummy;(void)dummy;int bi=-1;
  for(int i=0;i<n;i++)if(!(feitas>>i&1)){int k=0;for(int j=0;j<no[i];j++)if(!(op[i][j]&v))k++;if(!k)return;if(k<mb){mb=k;bi=i;}}
  if(bi<0)return;(void)mc;
  for(int j=0;j<no[bi];j++)if(!(op[bi][j]&v)){esc[bi]=op[bi][j];rec(v|op[bi][j],feitas|1ul<<bi);}}
static int unica(void){for(int i=0;i<n;i++)opcoes(i);achadas=0;ns=0;alt[0]=0;rec(0,0);return ns>300000?-1:achadas;}
typedef struct{U o[40][700];int k[40];}E;static E est,tmp;
static int volta(E*e){int mudou=0;
  for(int i=0;i<n;i++){if(!e->k[i])return -1;U sempre=~0ULL;for(int j=0;j<e->k[i];j++)sempre&=e->o[i][j];
    for(int q=0;q<n;q++)if(q!=i){int z=0;for(int j=0;j<e->k[q];j++)if(!(e->o[q][j]&sempre))e->o[q][z++]=e->o[q][j];if(z!=e->k[q])mudou=1;e->k[q]=z;if(!z)return -1;}}
  for(int c=0;c<T;c++){int dono=-1,q=0;for(int i=0;i<n;i++){for(int j=0;j<e->k[i];j++)if(e->o[i][j]&B(c)){dono=i;q++;break;}}if(!q)return -1;
    if(q==1){int z=0;for(int j=0;j<e->k[dono];j++)if(e->o[dono][j]&B(c))e->o[dono][z++]=e->o[dono][j];if(z!=e->k[dono])mudou=1;e->k[dono]=z;}}
  return mudou;}
static void copia(E*d,E*s){for(int i=0;i<n;i++){d->k[i]=s->k[i];memcpy(d->o[i],s->o[i],s->k[i]*sizeof(U));}}
static int dificuldade(void){for(int i=0;i<n;i++){est.k[i]=no[i];memcpy(est.o[i],op[i],no[i]*sizeof(U));}int nota=0;
  for(;;){int s;while((s=volta(&est))>0)nota++;if(s<0)return -1;int fim=1;for(int i=0;i<n;i++)if(est.k[i]>1)fim=0;if(fim)return nota;
    int mudou=0;for(int i=0;i<n&&!mudou;i++)if(est.k[i]>1)for(int j=0;j<est.k[i]&&!mudou;j++){copia(&tmp,&est);tmp.o[i][0]=est.o[i][j];tmp.k[i]=1;int s2,v=0;while(v++<3&&(s2=volta(&tmp))>0);if(s2<0){est.o[i][j]=est.o[i][--est.k[i]];mudou=1;nota+=12;}}
    if(!mudou||nota>900)return -1;}}
static int encosta(P a,P b){return (a.y<b.y+b.h&&b.y<a.y+a.h&&(a.x+a.w==b.x||b.x+b.w==a.x))||(a.x<b.x+b.w&&b.x<a.x+a.w&&(a.y+a.h==b.y||b.y+b.h==a.y));}
int main(int c,char**a){
  if(c>1&&!strcmp(a[1],"-m")){char l[300];while(scanf("%299s",l)==1){n=strlen(l)/4;for(int i=0;i<n;i++){int u=strchr(A,l[4*i])-A,v=strchr(A,l[4*i+1])-A;p[i]=(P){u/N,u%N,v/N-u/N+1,v%N-u%N+1,strchr(A,l[4*i+2])-A,0,0};}for(int i=0;i<n;i++)opcoes(i);printf("%d\n",dificuldade());}return 0;}
  int alvo=atoi(a[1]);srand48(atoi(a[2]));
  for(int g=0;g<alvo;){
    U v=0;n=0;int ruim=0;
    while(v!=FULL&&!ruim){int k=__builtin_ctzll(~v),y=k/N,x=k%N,ok=0;for(int t=0;t<40&&!ok;t++){int h=1+(int)(drand48()*5),w=1+(int)(drand48()*5),ar=h*w;if(ar<2||ar>16||y+h>N||x+w>N||(ar<3&&drand48()<.7)||((h==1||w==1)&&drand48()<.35))continue;U m=mas(y,x,h,w);if(m&v)continue;v|=m;p[n++]=(P){y,x,h,w,0,0,0};ok=1;}if(!ok||n>16)ruim=1;}
    if(ruim||n<9||n>14)continue;
    for(int i=0;i<n;i++){p[i].c=(p[i].y+(int)(drand48()*p[i].h))*N+p[i].x+(int)(drand48()*p[i].w);certo[i]=mas(p[i].y,p[i].x,p[i].h,p[i].w);p[i].s=drand48()<.38;p[i].f=(p[i].s||drand48()<.55)?forma(p[i].h,p[i].w):0;}
    int u=0;for(int t=0;t<20;t++){u=unica();if(u!=2)break; // outra solução: dá mais informação em uma peça que muda
      int ks[40],q=0;for(int i=0;i<n;i++)if(alt[i]!=certo[i]&&(p[i].s||!p[i].f))ks[q++]=i;if(!q)break;int i=ks[(int)(drand48()*q)];if(p[i].s&&(p[i].f==0||drand48()<.8))p[i].s=0;else if(!p[i].f)p[i].f=forma(p[i].h,p[i].w);else p[i].s=0;}
    if(u!=1)continue;int esco=0;for(int i=0;i<n;i++)esco+=p[i].s;if(esco<1||esco>5)continue;
    int nota=dificuldade();if(nota<0)continue;
    // cores: vizinhas diferentes; rosa (2) longe de laranja (4), azul-claro (5) longe de lilás (6)
    int cor[40],ok=0;for(int t=0;t<400&&!ok;t++){ok=1;for(int i=0;i<n&&ok;i++){int no_[7]={0};for(int j=0;j<i;j++)if(encosta(p[i],p[j])){int k=cor[j];no_[k]=1;if(k==2)no_[4]=1;if(k==4)no_[2]=1;if(k==5)no_[6]=1;if(k==6)no_[5]=1;}int o[7],q=0;for(int k=0;k<7;k++)if(!no_[k])o[q++]=k;if(!q)ok=0;else cor[i]=o[(int)(drand48()*q)];}}
    if(!ok)continue;
    printf("%d ",nota);for(int i=0;i<n;i++)printf("%c%c%c%d%d",A[p[i].y*N+p[i].x],A[(p[i].y+p[i].h-1)*N+p[i].x+p[i].w-1],A[p[i].c],cor[i],p[i].f+4*p[i].s);putchar('\n');g++;
  }}
