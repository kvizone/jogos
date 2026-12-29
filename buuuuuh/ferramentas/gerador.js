// Transforma as silhuetas (formas.json) nos 50 labirintos de ../mapas.js e confere cada um.
// Depois de gerar, rode node conferir.js mudar: a porta só abre com todos os brotos, e ele garante que dá para pegar todos.
//   python3 formas.py && node gerador.js        (todas)      node gerador.js 12,30   (só essas fases)
// Garantias: de qualquer lugar dá para chegar à porta, os brotos são alcançáveis, e nenhum bicho fecha o único caminho.
const fs=require('fs'),path=require('path'),aqui=f=>path.join(__dirname,f),SIL=JSON.parse(fs.readFileSync(aqui('formas.json')));
function rng(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const D=[[0,-1],[1,0],[0,1],[-1,0]],R=(x,y,a,b,c,d)=>x>=a&&x<=c&&y>=b&&y<=d;
const desenha=(W,H,cor)=>[...Array(H)].map((_,y)=>[...Array(W)].map((_,x)=>cor(x,y)||' ').join(''));
// as cinco do primeiro teste
const ESP={olho:{ini:[2,10],fim:[15,9]},mao:{ini:[13,37],fim:[17,1]},panela:{ini:[11,41],fim:[13,3]},boca:{ini:[15,13],fim:[31,13]},xicara:{ini:[33,21]},peixe:{ini:[39,21],fim:[3,11]},morcego:{ini:[3,17],fim:[53,17]},aranha:{fim:[23,5]},cobra:{fim:[29,5]}};
SIL.olho=desenha(33,21,(x,y)=>{const dx=Math.abs(x-16),dy=Math.abs(y-10);if(dy>10.4*(1-(dx/17)**1.7))return 0;const r=Math.hypot(x-16,y-10);return r<2.9?'r':r<7.4?'k':'c'});
SIL.mao=desenha(35,39,(x,y)=>{const dd=(a,t)=>R(x,y,a,t,a+4,18)&&!((x==a||x==a+4)&&y==t),un=(a,t)=>R(x,y,a+1,t,a+3,t+3);if(un(2,8)||un(8,2)||un(14,0)||un(20,4)||R(x,y,29,12,31,15))return 'p';if(dd(2,8)||dd(8,2)||dd(14,0)||dd(20,4))return 'v';if(R(x,y,2,18,24,32)&&!((x<4||x>22)&&y>31))return 'v';if(R(x,y,24,20,32,26)&&!(x>30&&y>24))return 'v';if(R(x,y,28,12,32,24)&&!((x==28||x==32)&&y==12))return 'v';return R(x,y,6,32,20,38)?'v':0});
SIL.faca=desenha(15,59,(x,y)=>{if(y<=38){const lim=y<14?Math.min(12,2+Math.round(Math.sqrt(y/14)*10)):12;if(y<38&&x>=2&&x<=lim)return 'c';return y==38?'k':0}if(y<=40)return 'k';return R(x,y,2,40,12,58)&&!((x==2||x==12)&&y==58)?'o':0});
SIL.panela=desenha(25,43,(x,y)=>{const d=Math.hypot(x-12,y-12);return d<=12.3?(d>10.6?'k':'l'):R(x,y,8,23,16,42)&&!((x==8||x==16)&&y==42)?'o':0});
SIL.boca=desenha(33,27,(x,y)=>{const dx=Math.abs(x-16),top=2+(dx<4?(4-dx)*.6:0)+Math.pow(dx/16.5,3)*10,bot=25.8-Math.pow(dx/16.5,2.4)*13;if(y<top-1||y>bot||y>25)return 0;if(Math.hypot((x-16)/12.6,(y-13.5)/7.6)>1)return 'r';return y<=9?'c':y>=20?'p':y>=18?'c':'o'});
/* forma, frase do fim, armadilhas: d dentes, b olhos que patrulham, i inchados, p palitos, s sombra, o óleo, e escuro, g linguiça, t porta trancada */
const T=`olho|Era um olho|d3
chave|Era uma chave|d4
xicara|Era uma xícara|b2 d2
vela|Era uma vela|d3 b2
mao|Era uma mão|e b4 d2
peixe|Era um peixe|d4 i2
garfo|Era um garfo|o d2
casa|Era uma casa|t d4 b3
faca|Era uma faca|o d4
panela|Era uma panela|g t
dente|Era um dente|d5 i3
lua|Era uma lua|p3 d2
cogumelo|Era um cogumelo|p3 d4
garrafa|Era uma garrafa|o p2 d2
coelho|Era um coelho|s d3
sino|Era um sino|e d4 b3
guardachuva|Era um guarda-chuva|b4 p2 d4
torre|Era uma torre|o i2 d4
coracao|Era um coração|s d4 p2
aranha|Era uma aranha|e d4 b2
lapide|Era uma lápide|s b3 d3
caixao|Era um caixão|o p2 d5
ancora|Era uma âncora|i3 d6
bota|Era uma bota|t p4 d4
nuvem|Era uma nuvem|g t d3
machado|Era um machado|e b3 d3
morcego|Era um morcego|s p3 d3
fantasma|Era um fantasma|s t d4
arvore|Era uma árvore|b5 i3 d5
caveira|Era uma caveira|e s d4
lampada|Era uma lâmpada|e i3 b3 d3
abobora|Era uma abóbora|i3 d8
osso|Era um osso|o b2 d4
caldeirao|Era um caldeirão|g t d4
relogio|Era um relógio|t p4 b3 d4
borboleta|Era uma borboleta|i4 p3 d4
cacto|Era um cacto|d10 b2
foguete|Era um foguete|o p3 i2 d3
cobra|Era uma cobra|e s d5
coruja|Era uma coruja|g e t
balde|Era um balde|t b4 i3 d4
ampulheta|Era uma ampulheta|o b2 p3 d4
estrela|Era uma estrela|s p4 d5
violao|Era um violão|o i3 d6
polvo|Era um polvo|t s d6 b2
televisao|Era uma televisão|e p4 b4 d5
cadeira|Era uma cadeira|o e d5 p2
mascara|Era uma máscara|s i3 p3 d6
boca|Era uma boca|g i1 d3 t
batata|Era você|e s t d7 b3 p3 i2`.split('\n').map(l=>{const[f,era,m]=l.split('|'),o={forma:f,era};m.split(' ').forEach(x=>o[x[0]]=+x.slice(1)||1);return o});
function desliza(m,x,y,d){const p=[];for(;;){const nx=x+D[d][0],ny=y+D[d][1];if(!m.chao(nx,ny))return{x,y,p};x=nx;y=ny;p.push([x,y]);if(x==m.fim[0]&&y==m.fim[1])return{x,y,p,fim:1}}}
function busca(m,s,ok){const k=(x,y)=>y*m.W+x,d=new Map([[k(...s),{n:0}]]),q=[s],rev=new Map();let fim=null,cel=new Set([k(...s)]);
 while(q.length){const[x,y]=q.shift(),a=d.get(k(x,y));for(let i=0;i<4;i++){const r=desliza(m,x,y,i);if(!r.p.length||!ok(x,y,r,i))continue;r.p.forEach(c=>cel.add(k(...c)));const kk=k(r.x,r.y);if(!rev.has(kk))rev.set(kk,[]);rev.get(kk).push(k(x,y));if(!d.has(kk)){d.set(kk,{n:a.n+1,de:k(x,y),dir:i,p:r.p});if(r.fim)fim=kk;else q.push([r.x,r.y])}}}
 let preso=0;if(fim!=null){const v=new Set([fim]),p=[fim];while(p.length)for(const z of rev.get(p.pop())||[])if(!v.has(z)){v.add(z);p.push(z)}preso=d.size-v.size}
 return{d,fim,cel,preso,n:fim!=null?d.get(fim).n:0}}
function preparar(f){const g=SIL[f.forma],H=g.length,W=g[0].length,dentro=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&g[y][x]!=' ',K=(x,y)=>y*W+x;
 const no=(x,y)=>{if(x%2==0||y%2==0)return false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!dentro(x+a,y+b))return false;return true};
 let todos=[];for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2)if(no(x,y))todos.push([x,y]);
 const viu=new Set();let maior=[];for(const s of todos){if(viu.has(K(...s)))continue;const c=[s];viu.add(K(...s));for(let i=0;i<c.length;i++)for(const[a,b]of D){const x=c[i][0]+2*a,y=c[i][1]+2*b;if(no(x,y)&&!viu.has(K(x,y))){viu.add(K(x,y));c.push([x,y])}}if(c.length>maior.length)maior=c}
 return{g,W,H,K,nos:maior,tem:new Set(maior.map(p=>K(...p))),uso:maior.length/todos.length}}
const pega=(r,l)=>l[Math.floor(r()*l.length)];
function faz(f,P,sem,idx){const r=rng(sem*7919+idx*104729),{g,W,H,K,nos,tem}=P,no=(x,y)=>x>=0&&x<W&&tem.has(K(x,y)),e=ESP[f.forma]||{},perto=([a,b])=>nos.slice().sort((p,q)=>Math.hypot(p[0]-a,p[1]-b)-Math.hypot(q[0]-a,q[1]-b))[0];
 const ys=nos.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),faixa=f.o?0:.12*(y1-y0);
 const ini=e.ini?perto(e.ini):pega(r,nos.filter(p=>p[1]>=y1-faixa)),fim=e.fim?perto(e.fim):pega(r,nos.filter(p=>p[1]<=y0+faixa));if(ini==fim)return null;
 const c=new Set([K(...ini)]),vis=new Set(c),pil=[[...ini,-1]];
 while(pil.length){const[x,y,ud]=pil[pil.length-1],o=[0,1,2,3].filter(i=>no(x+2*D[i][0],y+2*D[i][1])&&!vis.has(K(x+2*D[i][0],y+2*D[i][1])));if(!o.length){pil.pop();continue}
  let i=pega(r,o);if(o.includes(ud)&&r()<.35)i=ud;const nx=x+2*D[i][0],ny=y+2*D[i][1];c.add(K(x+D[i][0],y+D[i][1]));c.add(K(nx,ny));vis.add(K(nx,ny));pil.push([nx,ny,i])}
 const laco=f.g?.5:f.o?.3:f.s?.26:.17;
 for(const[x,y]of nos)for(const i of[1,2])if(no(x+2*D[i][0],y+2*D[i][1])&&r()<laco)c.add(K(x+D[i][0],y+D[i][1]));
 if(f.g)for(const[x,y]of nos){const ab=[0,1,2,3].filter(i=>c.has(K(x+D[i][0],y+D[i][1])));if(ab.length==1){const o=[0,1,2,3].filter(i=>!ab.includes(i)&&no(x+2*D[i][0],y+2*D[i][1]));if(o.length){const i=pega(r,o);c.add(K(x+D[i][0],y+D[i][1]))}}}
 const inch=[];if(f.i){let t=0;while(inch.length<f.i&&t++<200){const[x,y]=pega(r,nos);if(![[2,0],[0,2],[2,2]].every(([a,b])=>no(x+a,y+b)))continue;if(Math.hypot(x+1-ini[0],y+1-ini[1])<5||inch.some(([a,b])=>Math.hypot(a-x-1,b-y-1)<5))continue;if(R(fim[0],fim[1],x,y,x+2,y+2))continue;for(let a=0;a<3;a++)for(let b=0;b<3;b++)c.add(K(x+a,y+b));inch.push([x+1,y+1])}if(inch.length<f.i)return null}
 const m={W,H,ini,fim,chao:(x,y)=>x>=0&&y>=0&&x<W&&y<H&&c.has(K(x,y))},cent=new Set(inch.map(p=>K(...p)));
 let ok=(x,y,q)=>!q.p.some(p=>cent.has(K(...p))),b=busca(m,ini,ok);if(b.fim==null||b.preso||b.cel.size/c.size<.72||b.n<7)return null;
 const segs=[];for(const[x,y]of nos)for(const i of[1,2]){if(m.chao(x-D[i][0],y-D[i][1]))continue;let n=0;while(m.chao(x+D[i][0]*(n+1),y+D[i][1]*(n+1)))n++;if(n>=4)segs.push([x,y,i,n])}segs.sort(()=>r()-.5);
 const casas=s=>{const o=new Set();for(let j=0;j<=s[3];j++)o.add(K(s[0]+D[s[2]][0]*j,s[1]+D[s[2]][1]*j));return o},usados=[];
 const bichos=[];if(f.b){for(const s of segs){if(bichos.length>=f.b)break;const cel=casas(s);if(cel.has(K(...ini))||cel.has(K(...fim)))continue;const ant=ok,novo=(x,y,q,d)=>ant(x,y,q,d)&&!(d%2==s[2]%2&&q.p.some(p=>cel.has(K(...p))))&&!cel.has(K(q.x,q.y)),q=busca(m,ini,novo);if(q.fim==null||q.preso||q.cel.size/c.size<.5)continue;ok=novo;bichos.push(s);usados.push(s)}if(bichos.length<f.b)return null;b=busca(m,ini,ok)}
 const palitos=[];if(f.p){for(const s of segs){if(palitos.length>=f.p)break;if(usados.includes(s)||s[3]<5)continue;const cel=casas(s);if(cel.has(K(...ini)))continue;let q=s;if(r()<.5)q=[s[0]+D[s[2]][0]*s[3],s[1]+D[s[2]][1]*s[3],s[2]+2&3,s[3]];if(palitos.some(z=>Math.hypot(z[0]-q[0],z[1]-q[1])<4))continue;palitos.push(q)}if(palitos.length<f.p)return null}
 if(f.o){ // o óleo: quem pensa .7s por jogada precisa conseguir subir com folga
  const cm=[];let w=b.fim;while(b.d.get(w).de!=null){cm.unshift(b.d.get(w));w=b.d.get(w).de}const v=1.25+.5*(idx-1)/49;let o=ini[1]+8;for(const j of cm){const y=j.p[j.p.length-1][1];o-=v*(.7+j.p.length/25);if(o<y+2.2)return null;for(const p of j.p)o=Math.min(o,p[1]+12)}}
 const cam=new Set();let z=b.fim;while(b.d.get(z).de!=null){b.d.get(z).p.forEach(p=>cam.add(K(...p)));z=b.d.get(z).de}
 let cel=b.cel;if(f.t){const m2={...m,fim:[-9,-9]},b2=busca(m2,ini,ok);for(const k of[...b2.d.keys()].slice(-1)){const c2=busca(m2,[k%W,Math.floor(k/W)],ok).cel;cel=new Set([...cel].filter(q=>c2.has(q)))}}
 const cand=[...cel].filter(k=>(f.g||f.t||!cam.has(k))&&k!=K(...ini)&&k!=b.fim&&!cent.has(k)&&(f.forma!='panela'||k<W*21)).map(k=>[k%W,Math.floor(k/W)]).filter(([x,y])=>x%2&&y%2),N=f.forma=='panela'?5:f.t?4:3;if(cand.length<N)return null;
 const itens=[];for(let i=0;i<N;i++){let bom,mx=-1;for(const p of cand){const d=Math.min(...[ini,fim,...itens].map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])))+r()*2;if(d>mx){mx=d;bom=p}}itens.push(bom)}
 const den=[],par=[...b.d].filter(([k,v])=>v.n>1&&k!=b.fim).map(([k,v])=>[k%W,Math.floor(k/W),v.dir]).sort(()=>r()-.5);for(const p of par){if(den.length>=(f.d||0))break;if(den.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4))continue;den.push(p)}if(den.length<(f.d||0))return null;
 // porta trancada: com ela fechada a batata passa reto por ela. De qualquer lugar tem que dar para pegar cada broto e depois sair
 if(f.t){const m2={...m,fim:[-9,-9]},b2=busca(m2,ini,ok),est=[...b2.d.keys()],cels=est.map(k=>busca(m2,[k%W,Math.floor(k/W)],ok).cel);for(const c2 of cels)if(!c2.has(K(...fim))||itens.some(i=>!c2.has(K(...i))))return null}
 const alvo=9+idx*.3,mapa=g.map((l,y)=>[...l].map((ch,x)=>c.has(K(x,y))?'.':ch).join(''));
 return{o:{forma:f.forma,era:f.era,mapa,ini,fim,itens,dentes:den,bichos,inchados:inch,palitos,oleo:!!f.o,escuro:!!f.e,sombra:!!f.s,linguica:!!f.g},n:b.n,cob:b.cel.size/c.size,nota:b.cel.size/c.size*10+Math.min(b.n,alvo)/alvo*7-Math.max(0,b.n-alvo*1.8)*.5}}
const so=process.argv[2]?process.argv[2].split(',').map(Number):T.map((_,i)=>i+1),saida=process.argv[3]||aqui('../mapas.js');
let tudo={};if(process.argv[2])try{global.window={};eval(fs.readFileSync(aqui('../mapas.js'),'utf8'));window.MAPAS_DO_JOGO.forEach((m,i)=>tudo[i+1]=m)}catch(e){}
for(const n of so){const f=T[n-1],P=preparar(f);let top=null,q=0;const t0=Date.now(),s0=(+process.env.SEMENTE||0)*5000;for(let s=s0+1;s<s0+4000&&Date.now()-t0<3500;s++){const m=faz(f,P,s,n);if(m){q++;if(!top||m.nota>top.nota)top=m}}
 console.log(n,f.forma,'uso',P.uso.toFixed(2),'candidatos',q,top?`jogadas ${top.n} cobertura ${top.cob.toFixed(2)}`:'NENHUM');if(top)tudo[n]=top.o}
fs.writeFileSync(saida,'// Feito por ferramentas/gerador.js. "." é caminho, letra é parede (a cor está em CORES, no index.html).\nwindow.MAPAS_DO_JOGO = [\n'+T.map((_,i)=>JSON.stringify(tudo[i+1]||null)).join(',\n')+'\n];\n');
