// Gera tabuleiros 6x6 do linguiça com solução única. gcc -O3 g.c -o g && ./g 730
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef uint64_t U;
#define B(i) (1ULL<<(i))
#define T 36
static U nb[T],full=(1ULL<<T)-1;int num[T],last,ns,cnt;
static U L,R;
static U grow(U m){return m|((m&~R)<<1)|((m&~L)>>1)|(m<<6)|(m>>6);}
static int conexo(U livre,int h,int fim){
  U m=livre&nb[h]; if(!m)return 0; m&=-m; U a;
  do{a=m;m=grow(m)&livre;}while(m!=a);
  if(m!=livre)return 0;
  U q=livre;while(q){int i=__builtin_ctzll(q);q&=q-1;if(i!=fim&&__builtin_popcountll(nb[i]&(livre|B(h)))<2)return 0;}
  return 1;}
static void rec(int h,int k,U v,int fim){
  if(cnt>1||++ns>3000000)return;
  if(v==full){cnt++;return;}
  U q=nb[h]&~v;
  while(q){int n=__builtin_ctzll(q);q&=q-1;int w=num[n];
    if(w&&w!=k+1)continue; if(w==last&&(v|B(n))!=full)continue;
    U z=v|B(n); if(z!=full&&!conexo(full&~z,n,fim))continue;
    rec(n,w?w:k,z,fim);}
}
int main(int c,char**a){int alvo=atoi(a[1]);srand48(271226);
  for(int y=0;y<6;y++)for(int x=0;x<6;x++){int i=y*6+x;if(x)nb[i]|=B(i-1);else L|=B(i);if(x<5)nb[i]|=B(i+1);else R|=B(i);if(y)nb[i]|=B(i-6);if(y<5)nb[i]|=B(i+6);}
  int p[T];
  for(int g=0;g<alvo;){
    for(int i=0;i<T;i++){int y=i/6,x=i%6;p[i]=y*6+(y%2?5-x:x);}
    for(int t=0;t<3000;t++){
      if(drand48()<.5)for(int i=0;i<18;i++){int q=p[i];p[i]=p[35-i];p[35-i]=q;}
      int o[4],k=0;U q=nb[p[35]];while(q){o[k++]=__builtin_ctzll(q);q&=q-1;}
      int n=o[(int)(drand48()*k)],i=0;while(p[i]!=n)i++;
      for(int l=i+1,r=35;l<r;l++,r--){int z=p[l];p[l]=p[r];p[r]=z;}
    }
    int retas=0;for(int i=1;i<35;i++)retas+=p[i+1]-p[i]==p[i]-p[i-1];
    if(retas<9||retas>19)continue;
    int M=7+(int)(drand48()*3),pos[10];
    for(int t=0;t<25;t++){
      pos[0]=0;pos[M-1]=35;for(int i=1;i<M-1;i++)pos[i]=2+(int)(drand48()*32);
      for(int i=1;i<M-1;i++)for(int j=i+1;j<M-1;j++)if(pos[j]<pos[i]){int z=pos[i];pos[i]=pos[j];pos[j]=z;}
      int ok=1;for(int i=1;i<M;i++)if(pos[i]-pos[i-1]<2)ok=0;if(!ok)continue;
      memset(num,0,sizeof num);for(int i=0;i<M;i++)num[p[pos[i]]]=i+1;last=M;ns=cnt=0;
      rec(p[0],1,B(p[0]),p[35]);
      if(cnt==1&&ns<=3000000){
        const char*b="0123456789abcdefghijklmnopqrstuvwxyz";
        putchar(b[p[0]]);for(int i=1;i<T;i++){int d=p[i]-p[i-1];putchar(d==1?'0':d==6?'1':d==-1?'2':'3');}
        for(int i=1;i<M-1;i++)putchar(b[pos[i]]);putchar('\n');g++;break;}
    }}
}
