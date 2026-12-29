// Confere, nas 50 fases, se dá para pegar todos os brotos e depois sair (a porta só abre com todos).
//   node conferir.js            só confere        node conferir.js mudar      troca de lugar os brotos das fases que não passam
// A batata para em cima da porta fechada. De qualquer lugar onde a batata pode parar tem que dar para pegar cada broto e chegar à porta, sem depender de passar por um bicho.
// As fases do óleo não têm brotos: a porta já está aberta, e quem pensa PENSA segundos por jogada precisa conseguir sair antes de o óleo cobrir.
const fs=require('fs'),path=require('path'),arq=path.join(__dirname,'../mapas.js'),MUDAR=process.argv[2]==='mudar',PENSA=.7;
global.window={};eval(fs.readFileSync(arq,'utf8'));const L=window.MAPAS_DO_JOGO,D=[[0,-1],[1,0],[0,1],[-1,0]];
function analisar(m,n){
  const W=m.mapa[0].length,H=m.mapa.length,K=(x,y)=>y*W+x,chao=(x,y)=>y>=0&&y<H&&m.mapa[y][x]==='.',cent=new Set(m.inchados.map(p=>K(...p))),bic=m.bichos.map(([x,y,d,n])=>({d,c:new Set([...Array(n+1)].map((_,i)=>K(x+D[d][0]*i,y+D[d][1]*i)))})),F=K(...m.fim),I=K(...m.ini);
  const viz=new Map(),jog=k=>{if(viz.has(k))return viz.get(k);const o=[];for(let d=0;d<4;d++){let x=k%W,y=Math.floor(k/W);const p=[];while(chao(x+D[d][0],y+D[d][1])){x+=D[d][0];y+=D[d][1];p.push(K(x,y));if(K(x,y)===F)break}
    if(!p.length||p.some(q=>cent.has(q))||bic.some(b=>b.c.has(K(x,y))||(d%2===b.d%2&&p.some(q=>b.c.has(q)))))continue;o.push({k:K(x,y),p,d})}viz.set(k,o);return o};
  const alcance=k=>{const v=new Set([k]),cel=new Set([k]),q=[k];for(const a of q)for(const j of jog(a)){j.p.forEach(c=>cel.add(c));if(!v.has(j.k)){v.add(j.k);q.push(j.k)}}return{v,cel}};
  const ini=alcance(I);let todos=null,soma=0;for(const k of ini.v){const c=alcance(k).cel;soma+=c.size/ini.v.size;todos=todos?new Set([...todos].filter(x=>c.has(x))):new Set(c)}
  if(m.oleo)todos=ini.cel; // no óleo ninguém fica preso: quem erra o caminho é coberto e recomeça
  const vel=1.25+.5*(n-1)/49;
  // menor número de jogadas (e, no óleo, com quanta folga) para pegar tudo e sair
  const resolver=itens=>{const it=itens.map(p=>K(...p)),cheio=(1<<it.length)-1,melhor=new Map(),q=[{k:I,m:0,o:m.ini[1]+8,n:0,c:''}];let r=null;
    for(let i=0;i<q.length&&i<4e5;i++){const a=q[i];if(r&&a.n>=r.n)break;for(const j of jog(a.k)){let mk=a.m,o=a.o-(m.oleo&&a.n?vel*PENSA:0),fim=false,morreu=false;
      for(const c of j.p){const y=Math.floor(c/W);if(m.oleo){o=Math.min(o-vel/25,y+12);if(y+.3>o){morreu=true;break}}const x=it.indexOf(c);if(x>=0)mk|=1<<x;if(mk===cheio&&c===F){fim=true;break}}
      if(morreu)continue;if(fim){if(!r||a.n+1<r.n)r={n:a.n+1,c:a.c+j.d};continue}
      const s=j.k+'|'+mk,l=melhor.get(s)??-1e9;if(o<=l+1e-9&&l>-1e9)continue;melhor.set(s,m.oleo?o:0);q.push({k:j.k,m:mk,o:m.oleo?o:0,n:a.n+1,c:a.c+j.d})}}
    return r};
  const direto=()=>{const v=new Map([[I,0]]),q=[I];for(const a of q)for(const j of jog(a)){if(j.p.includes(F))return v.get(a)+1;if(!v.has(j.k)){v.set(j.k,v.get(a)+1);q.push(j.k)}}return 0};
  return{W,K,F,I,cent,todos,soma,resolver,direto:direto()}}
module.exports={analisar,L};
function sorteio(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// brotos fora do caminho direto, espalhados, mas sem virar uma maratona: a fase inteira fica perto de META vezes o caminho direto
const META=1.4,TETO=1.7;
// as cinco primeiras ensinam: [brotos, dentes, olhos que patrulham] e um caminho direto de até 12 jogadas
const TUTORIAL=[[2,0,0],[2,2,0],[2,1,1],[3,2,1],[3,1,2]];
function mudar(m,n,a){
  const r=sorteio(n*7919+3),alvo=TUTORIAL[n-1]?a.direto+3:Math.max(a.direto+4,Math.round(a.direto*META)),N=m.itens.length,livre=p=>!m.dentes.some(d=>d[0]===p[0]&&d[1]===p[1]);
  const cand=[...a.todos].map(k=>[k%a.W,Math.floor(k/a.W)]).filter(p=>{const k=a.K(...p);return p[0]%2&&p[1]%2&&k!==a.I&&k!==a.F&&!a.cent.has(k)&&livre(p)&&Math.hypot(p[0]-m.ini[0],p[1]-m.ini[1])>3&&Math.hypot(p[0]-m.fim[0],p[1]-m.fim[1])>3&&(m.forma!=='panela'||p[1]<21)});
  let top=null,v=1e9;for(let t=0;t<2500&&cand.length>=N;t++){const it=[];for(let q=0;it.length<N&&q<60;q++){const p=cand[Math.floor(r()*cand.length)];if(!it.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<5))it.push(p)}if(it.length<N)continue;
    const s=a.resolver(it);if(!s)continue;let d=1e9;for(let i=0;i<N;i++)for(let j=0;j<i;j++)d=Math.min(d,Math.hypot(it[i][0]-it[j][0],it[i][1]-it[j][1]));const nota=Math.abs(s.n-alvo)-Math.min(d,14)*.12;if(nota<v){v=nota;top={it,n:s.n}}}
  return top}
if(require.main===module){let ruins=0;L.forEach((m,i)=>{let a=analisar(m,i+1);const ve=()=>a.todos.has(a.F)&&m.itens.every(p=>a.todos.has(a.K(...p)))?a.resolver(m.itens):null;let r=ve(),nota='';
  if(MUDAR){delete m.tranca;const tu=TUTORIAL[i];let novo=false;if(tu&&(m.itens.length!==tu[0]||m.dentes.length!==tu[1]||m.bichos.length!==tu[2])){novo=true;m.itens=m.itens.slice(0,tu[0]);m.dentes=m.dentes.slice(0,tu[1]);m.bichos=m.bichos.slice(0,tu[2]);a=analisar(m,i+1);r=ve()}
    if(m.oleo){m.itens=[];r=ve()} // no óleo é só fugir: sem brotos, a porta já começa aberta

    if(m.forma==='ancora'&&m.mapa[11].slice(17,20)==='...'&&m.fim[1]===7){m.mapa[11]=m.mapa[11].slice(0,17)+m.mapa[11][16].repeat(2)+m.mapa[11].slice(19);a=analisar(m,i+1);r=ve();nota+=' tampou 17,11 e 18,11'} // sem isto a batata passa reto pela descida e não volta
    // lugar de onde não se volta: abre até quatro paredes
    for(let vez=0;vez<4&&!(a.todos.has(a.F)&&(r||mudar(m,i+1,a)));vez++){const W=m.mapa[0].length,vai=[];for(let y=1;y<m.mapa.length-1;y++)for(let x=1;x<W-1;x++)if((x+y)%2&&m.mapa[y][x]!=='.'&&m.mapa[y][x]!==' '&&(x%2?m.mapa[y-1][x]==='.'&&m.mapa[y+1][x]==='.':m.mapa[y][x-1]==='.'&&m.mapa[y][x+1]==='.')){
        const c={...m,mapa:m.mapa.map((l,j)=>j===y?l.slice(0,x)+'.'+l.slice(x+1):l)},b=analisar(c,i+1);if(b.direto>=a.direto-3)vai.push([(b.todos.has(b.F)?1e3:0)+Math.min(b.todos.size,150)+b.soma+b.direto*2,c,b,x,y])}
      vai.sort((p,q)=>q[0]-p[0]);if(!vai[0])break;m.mapa=vai[0][1].mapa;a=vai[0][2];nota+=` abriu ${vai[0][3]},${vai[0][4]}`;r=ve()}
    if(novo&&a.direto>12){let top=null;const W=m.mapa[0].length;for(let y=1;y<m.mapa.length-1;y++)for(let x=1;x<W-1;x++)if((x+y)%2&&m.mapa[y][x]!=='.'&&m.mapa[y][x]!==' '&&(x%2?m.mapa[y-1][x]==='.'&&m.mapa[y+1][x]==='.':m.mapa[y][x-1]==='.'&&m.mapa[y][x+1]==='.')){
        const c={...m,mapa:m.mapa.map((l,j)=>j===y?l.slice(0,x)+'.'+l.slice(x+1):l)},b=analisar(c,i+1);if(b.todos.has(b.F)&&b.direto>=8&&b.direto<=a.direto&&b.todos.size>60&&(!top||Math.abs(b.direto-11)<Math.abs(top[1].direto-11)))top=[c,b,x,y]}
      if(top){m.mapa=top[0].mapa;a=top[1];nota+=` atalho ${top[2]},${top[3]}`;r=ve()}}
    if(!r||novo||(!m.linguica&&r.n>a.direto*TETO)){const t=mudar(m,i+1,a);if(t){nota+=` mudou (${r?r.n:'sem saída'} -> ${t.n})`;m.itens=t.it;r=ve()}}}
  if(!r)ruins++;console.log(String(i+1).padStart(2),m.forma.padEnd(12),r?'ok   ':'RUIM ',`direto ${a.direto}`,r?`com brotos ${r.n}`:`lugares possíveis ${a.todos.size}`,m.oleo?'óleo':'',nota)});
  console.log(ruins,'fases com problema');if(MUDAR)fs.writeFileSync(arq,'// Feito por ferramentas/gerador.js e depois por ferramentas/conferir.js mudar. "." é caminho, letra é parede (a cor está em CORES, no index.html).\nwindow.MAPAS_DO_JOGO = [\n'+L.map(m=>JSON.stringify(m)).join(',\n')+'\n];\n');process.exit(ruins?1:0)}
