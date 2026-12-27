// Gerador do Linguiça: 8x8, solução única, com paredes. gcc -O3 -o g gerador.c && ./g 2200 1 > bruto.txt
// Cada linha: nota, casa do 1, 63 passos (0 direita, 1 baixo, 2 esquerda, 3 cima), posição dos números do meio, ".", paredes.
// Parede = 2 letras: a casa e o lado (0 parede à direita dela, 1 parede embaixo dela). Letras na base 64 (ver A).
// A nota é quantos caminhos errados parecem possíveis até a pessoa achar o certo.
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
static const char A[]="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";
static U nb0[T],nb[T],full=(T==64?~0ULL:B(T%64)-1);static int num[T],last,cnt,cam[T],alt[T],tem,p[T];static long ns,LIM=400000;
static int conexo(U livre,int h,int fim){
  U m=nb[h]&livre;if(!m)return 0;m&=-m;U f=m;while(f){U n=0;while(f){int i=__builtin_ctzll(f);f&=f-1;n|=nb[i];}f=n&livre&~m;m|=f;}
  if(m!=livre)return 0;
  int aperto=0;for(U q=livre;q;q&=q-1){int i=__builtin_ctzll(q);if(i==fim)continue;int g=__builtin_popcountll(nb[i]&(livre|B(h)));if(g<2)return 0;if(g==2&&(nb[i]&B(h)))aperto++;}
  return aperto<2;}
static void rec(int h,int k,U v,int fim,int d){
  if(cnt>1||++ns>LIM)return;cam[d]=h;
  if(v==full){cnt++;for(int i=0;i<T;i++)if(cam[i]!=p[i]){memcpy(alt,cam,sizeof alt);tem=1;break;}return;}
  for(U q=nb[h]&~v;q;q&=q-1){int n=__builtin_ctzll(q),w=num[n];if(w&&w!=k+1)continue;if(w==last&&(v|B(n))!=full)continue;
    U z=v|B(n);if(z!=full&&!conexo(full&~z,n,fim))continue;rec(n,w?w:k,z,fim,d+1);}}
static void vizinhos(void){memset(nb0,0,sizeof nb0);for(int y=0;y<N;y++)for(int x=0;x<N;x++){int i=y*N+x;if(x)nb0[i]|=B(i-1);if(x<N-1)nb0[i]|=B(i+1);if(y)nb0[i]|=B(i-N);if(y<N-1)nb0[i]|=B(i+N);}memcpy(nb,nb0,sizeof nb);}
static int resolver(void){ns=cnt=tem=0;rec(p[0],1,B(p[0]),p[T-1],0);return ns<=LIM;}
int main(int c,char**a){vizinhos();
  if(c>1&&!strcmp(a[1],"-m")){char l[300];while(scanf("%299s",l)==1){int L=strlen(l);p[0]=strchr(A,l[0])-A;for(int i=1;i<T;i++)p[i]=p[i-1]+(int[]){1,N,-1,-N}[l[i]-'0'];memset(num,0,sizeof num);int k=2;num[p[0]]=1;for(int i=T;i<L;i++)num[p[strchr(A,l[i])-A]]=k++;num[p[T-1]]=k;last=k;resolver();printf("%ld\n",ns);}return 0;}
  int alvo=atoi(a[1]);srand48(atoi(a[2]));
  for(int g=0;g<alvo;){
    for(int i=0;i<T;i++){int y=i/N,x=i%N;p[i]=y*N+(y%2?N-1-x:x);}
    for(int t=0;t<9000;t++){if(drand48()<.5)for(int i=0;i<T/2;i++){int q=p[i];p[i]=p[T-1-i];p[T-1-i]=q;}
      int o[4],k=0;for(U q=nb0[p[T-1]];q;q&=q-1)o[k++]=__builtin_ctzll(q);int n=o[(int)(drand48()*k)],i=0;while(p[i]!=n)i++;for(int l=i+1,r=T-1;l<r;l++,r--){int z=p[l];p[l]=p[r];p[r]=z;}}
    int retas=0;for(int i=1;i<T-1;i++)retas+=p[i+1]-p[i]==p[i]-p[i-1];if(retas<16||retas>36)continue;
    int M=7+(int)(drand48()*5),pos[16];
    for(int t=0;;t++){pos[0]=0;pos[M-1]=T-1;for(int i=1;i<M-1;i++)pos[i]=3+(int)(drand48()*(T-6));for(int i=1;i<M-1;i++)for(int j=i+1;j<M-1;j++)if(pos[j]<pos[i]){int z=pos[i];pos[i]=pos[j];pos[j]=z;}
      int ok=1;for(int i=1;i<M;i++)if(pos[i]-pos[i-1]<3||pos[i]-pos[i-1]>15)ok=0;if(ok||t>4000)break;}
    memset(num,0,sizeof num);for(int i=0;i<M;i++)num[p[pos[i]]]=i+1;last=M;memcpy(nb,nb0,sizeof nb);
    // enquanto existir outro caminho, põe uma parede em um passo que só ele usa
    int par[20][2],np=0,bom=0;
    while(np<=11){if(!resolver()&&cnt<2)break;if(cnt==1){bom=1;break;}
      int ks[T],n=0;for(int i=1;i<T;i++){int u=alt[i-1],w=alt[i],usa=0;for(int j=1;j<T;j++)if((p[j-1]==u&&p[j]==w)||(p[j-1]==w&&p[j]==u))usa=1;if(!usa)ks[n++]=i;}
      if(!n||np==11)break;int i=ks[(int)(drand48()*n)],u=alt[i-1],w=alt[i];if(u>w){int z=u;u=w;w=z;}nb[u]&=~B(w);nb[w]&=~B(u);par[np][0]=u;par[np++][1]=w-u==1?0:1;}
    if(!bom||np<2)continue;
    printf("%ld %c",ns,A[p[0]]);for(int i=1;i<T;i++){int d=p[i]-p[i-1];putchar(d==1?'0':d==N?'1':d==-1?'2':'3');}for(int i=1;i<M-1;i++)putchar(A[pos[i]]);putchar('.');
    for(int i=0;i<np;i++){putchar(A[par[i][0]]);putchar('0'+par[i][1]);}putchar('\n');g++;
  }}
