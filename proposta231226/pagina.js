{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const E=ic('<path d="M15 5l-7 7 7 7"/>'),D=ic('<path d="M9 5l7 7-7 7"/>'),A=ic('<path d="M12 19V6M6 11l6-6 6 6"/>'),F=ic('<path d="M6 7l6 5 6-5M6 13l6 5 6-5"/>'),
 T='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.2 2c.6 3.200-1 4.900-2.600 6.700C9 10.500 7 12.300 7 15.200a5.300 5.300 0 0 0 5.300 5.300 5 5 0 0 0 5.200-5.200c0-2.200-1-3.800-2-5-.2 1.300-.7 2-1.500 2.500.5-3.900.4-7.700-.8-10.800z"/></svg>';
const COR={rio:['#ffb11f','#d8262f','#f4f0e6','#3f8f5b'],sampa:['#d8262f','#f4f0e6','#ffb11f','#7fb7d6'],cwb:['#7fb7d6','#ee6a24','#e6d5ac','#d8262f']},VOLTA={rio:['1/3',38.2],sampa:['2/3',75.4],cwb:['3/3',122.8]};

/* corrida: video com os controles sincronizados por cima */
const vis=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;v._v=e.isIntersecting;if(e.isIntersecting&&!calmo){if(!v.src)v.src=v.dataset.s;v.play().catch(()=>{})}else v.pause()}),{rootMargin:'120px'});
function corrida(el){
  const k=el.dataset.v,[c]=k.split('-'),d=PISTAS[c],pts=d.mapa.map(p=>p.join()).join(' ');
  el.innerHTML=`<video muted playsinline loop preload="none" poster="video/${k}.jpg" data-s="video/${k}.mp4" aria-label="Corrida na pista"></video><div class="hud on"><div class="po"><b>4º</b><span>de 6<br>Volta ${VOLTA[c][0]}</span></div><div class="te"></div><svg class="mm" viewBox="-150 -95 300 175"><polygon points="${pts}" fill="none" stroke="#0009" stroke-width="22" stroke-linejoin="round"/><polygon points="${pts}" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round"/>${[3,2,1,0].map(i=>`<circle r="${i?7:11}" fill="${COR[c][i]}" stroke="#171614" stroke-width="3"/>`).join('')}</svg>
  <div class="bt es">${E}</div><div class="bt di">${D}</div><div class="bt tu">${T}</div><div class="bt fr">${F}</div><div class="bt ac" hidden>${A}</div><div class="au on"><span class="sw"></span>Aceleração automática</div><div class="ve"><b>84</b> km/h</div></div>`;
  const v=$('video',el),b=$('.po b',el),te=$('.te',el),ve=$('.ve b',el),tu=$('.tu',el),cs=$$('circle',el),n=d.mapa.length;let vel=84;
  const onde=(q,t)=>{const f=t*n,i=Math.floor(f)%n,j=(i+1)%n,r=f%1,a=d.mapa[i],z=d.mapa[j];q.setAttribute('cx',a[0]+(z[0]-a[0])*r);q.setAttribute('cy',a[1]+(z[1]-a[1])*r)};
  const q=()=>{const t=(v.currentTime||0)+.4,i=Math.min(69,Math.floor(t*10)),h=d.t[i],s=VOLTA[c][1]+t,tb=t>2.6&&t<5.2;b.textContent=h.pos+'º';te.textContent=Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');vel+=((tb?128:88)-vel)*.05;ve.textContent=Math.round(vel);tu.classList.toggle('on',tb);[...h.bots].reverse().forEach((x,k)=>onde(cs[k],x));onde(cs[3],h.t)};
  q();(function l(){if(v._v&&!v.paused)q();requestAnimationFrame(l)})();vis.observe(v);
}

/* capitulos: miniatura e pixel usam a mesma estrutura */
const CORES=[['Vermelho','#d8262f'],['Azul-claro','#7fb7d6'],['Amarelo','#ffb11f'],['Verde','#3f8f5b'],['Bege','#e6d5ac'],['Branco','#f4f0e6'],['Laranja','#ee6a24'],['Preto','#2a2a2d']];
const PS=[['rio','Rio de Janeiro','De dia. Orla com calçadão, coqueiros, quiosques e o bondinho ao fundo.'],['sampa','São Paulo','À noite. Avenida com prédios acesos, letreiros, faróis no asfalto e a ponte estaiada.'],['cwb','Curitiba','De dia. Parque com araucárias, estufa de vidro, museu e estação-tubo.']];
const CAP={mini:{t:'Opção A: miniatura',p:'Parece carrinho de coleção. A pintura polida e o cromado conversam direto com o trabalho de restauração.',cor:1,co:[['Visual','Vidro transparente com bancos, farol com lente, cromados e roda pintada. É a opção que mais valoriza o carro de perto.'],['No celular','Exige mais do aparelho. O jogo terá um modo leve, sem sombras, para celulares simples.'],['Combina com','Quem quer uma imagem cuidada e quer mostrar acabamento.']]},
 pix:{t:'Opção B: pixel art',p:'Lembra os videogames dos anos 90. É nostálgico, colorido e diferente do que se vê no Instagram de uma loja de carros.',cor:0,co:[['Visual','Sombra e luz em blocos de cor, contorno e brilho no vidro. O carro também é 3D e gira do mesmo jeito.'],['No celular','É a opção mais leve e abre rápido. Os carros distantes perdem detalhe, porque têm poucos pixels.'],['Combina com','Público que cresceu jogando videogame e uma comunicação mais divertida.']]}};
for(const k in CAP){const c=CAP[k],s=$('#'+k);s.innerHTML=`<div class="b ab"><div class="top"><h2>${c.t}</h2><p>${c.p} Arraste para girar.</p></div><div class="ga"><img src="img/cor-${k==='mini'?'mini-1':'pixel-0'}.webp" alt="Fusca em 3D visto de frente e de lado"><canvas tabindex="0" aria-label="Fusca em 3D. Arraste ou use as setas para girar" hidden></canvas></div><div class="pn"><div class="c">${CORES.map((q,i)=>`<button aria-label="${q[0]}" aria-pressed="${i===c.cor}" data-c="${i}"><i style="background:${q[1]}"></i></button>`).join('')}</div><span class="n">${CORES[c.cor][0]}</span><button class="d" aria-pressed="false">Ver à noite</button></div></div>
 <div class="b ft"><div class="pi">${PS.map(([n,a,b])=>`<div><div><div class="mp" data-m="${n}"><img src="img/topo-${n}-${k}.webp" alt="Pista de ${a} vista de cima" loading="lazy" width="1500" height="951"><i></i></div><h3>${a}</h3><p>${b}</p></div><div class="cel"><div class="t" data-v="${n}-${k}"></div></div></div>`).join('')}</div><div class="co">${c.co.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div>`}
$$('[data-v]').forEach(corrida);
/* marcador correndo no mapa */
const mvis=new IntersectionObserver(es=>es.forEach(e=>e.target._v=e.isIntersecting));
$$('.mp').forEach((m,q)=>{const tr=PISTAS[m.dataset.m].trilha,i=$('i',m),n=tr.length;mvis.observe(m);const pos=u=>{const f=u*n,a=tr[Math.floor(f)%n],b=tr[(Math.floor(f)+1)%n],r=f%1;i.style.left=a[0]+(b[0]-a[0])*r+'%';i.style.top=a[1]+(b[1]-a[1])*r+'%'};pos(.04);if(!calmo)(function l(t){if(m._v)pos(((t||0)/14000+q*.13)%1);requestAnimationFrame(l)})(0)});

/* telas do jogo */
const BAR=[['Velocidade',62],['Curva',74],['Arrancada',58]];
$('#bb').innerHTML=BAR.map(b=>`<div class="br">${b[0]}<i style="--n:${b[1]}%"></i></div>`).join('');$('#cs').innerHTML=CORES.map(c=>`<i style="background:${c[1]}"></i>`).join('');
$('#gp').innerHTML=PS.map(p=>`<div><img src="img/topo-${p[0]}-mini.webp" alt="">${p[1]}</div>`).join('');
$('#r5').innerHTML=[['Duda','1:58.3'],['Zeca','1:59.1',1],['Tonho','2:01.7'],['Nanda','2:02.4'],['Beto','2:04.0']].map((r,i)=>`<div class="li ${r[2]?'eu':''}"><span>${i+1}º</span><span>${r[0]}</span><span>${r[1]}</span></div>`).join('');
const ET=[['Nome','Só um apelido. Não tem login nem senha.'],['Carro','Gira em 3D, compara características e escolhe a cor.'],['Pista','Três cidades, uma delas à noite.'],['Corrida','Três voltas contra cinco adversários.'],['Ranking','Vê a posição, corre de novo ou troca de pista.']],DU=[3600,5200,4200,7000,4600];
$('#ps').innerHTML=ET.map((e,i)=>`<button aria-pressed="${!i}"><b>${e[0]}</b><span>${e[1]}</span></button>`).join('');
let et=0,ini=performance.now(),mao=0,pv=false;const tel=$$('#pt>.s'),bs=$$('#ps button');
const vai=i=>{et=i;ini=performance.now();tel.forEach((t,j)=>t.classList.toggle('on',i===j));bs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('#px1').textContent=ET[i][1]};
bs.forEach((b,i)=>b.onclick=()=>{mao=1;vai(i)});vai(0);new IntersectionObserver(e=>{pv=e[0].isIntersecting;ini=performance.now()}).observe($('#pt'));
CORES.forEach((c,i)=>{new Image().src=`img/cor-mini-${i}.webp`});
let ant='';setInterval(()=>{if(!pv||calmo)return;const t=performance.now()-ini;if(t>DU[et]*(mao?3:1)){mao=0;return vai((et+1)%5)}
  if(et===0){$('#nm').textContent='Zeca'.slice(0,Math.max(0,Math.floor((t-500)/280)))}
  if(et===1){const i=Math.floor(t/650)%8;if(i!==ant){ant=i;$('#cc').src=`img/cor-mini-${i}.webp`;$$('#cs i').forEach((x,j)=>x.classList.toggle('on',i===j))}}
  if(et===2)$$('#gp div').forEach((x,j)=>x.classList.toggle('on',j===[1,2,0,0,0][Math.min(4,Math.floor(t/900))]))},60);

/* carros */
$('#cl').innerHTML=[['Besouro','Fusca',62,74,58,'O equilibrado. Bom para a primeira corrida.'],['Chevas','Chevette',66,88,64,'Tração traseira: o melhor nas curvas.'],['Barca','Opala',94,48,70,'O mais rápido na reta, pesado para virar.'],['Brasa','Brasília',60,68,90,'Sai na frente na largada e depois das curvas.'],['Perua','Kombi',50,56,46,'Lenta, mas quase não perde velocidade nas batidas.']].map(c=>`<div><h3>${c[0]}<small style="font:400 15px 'DM Sans',Arial;letter-spacing:0">inspirado em: ${c[1]}</small></h3>${['Velocidade','Curva','Arrancada'].map((n,i)=>`<span>${n}<i style="--n:${c[2+i]}%"></i></span>`).join('')}<em>${c[5]}</em></div>`).join('');
/* adicionais: grupos [titulo, cor de fundo, cor do texto, itens] */
$('#gx').innerHTML=[['Mais conteúdo','#d6cec4','#171614',[['Carro novo','R$ 300','Mais um carro da loja em 3D, recriado a partir de fotos, com as 8 cores e características próprias.'],['Pista nova','R$ 350','Outra cidade, de dia ou de noite, com ranking próprio.']]],
['Datas e eventos','#0134a7','#fff',[['Tema comemorativo','R$ 400','Natal, Dia dos Pais ou aniversário da loja: uma pista decorada e uma pintura especial por tempo limitado.'],['Campeonato especial','R$ 500','Ranking próprio, com data para começar e acabar, pódio e aviso do prêmio.'],['Encontro de carros','R$ 500','Ranking só do dia, QR code para entrar e placar ao vivo para TV ou telão.']]],
['Mais disputa','#f8135b','#fff',[['Oficina de turbinar','R$ 1.200','Cada corrida dá pontos para melhorar motor, pneus e turbo. As peças aparecem no carro. Vale para até 8 carros.'],['Corrida ao vivo em sala','R$ 1.500','De 2 a 10 pessoas na mesma corrida, ao mesmo tempo. Alguém cria a sala, manda o link e os amigos entram.']]]].map(g=>`<div style="background:${g[1]};color:${g[2]};--p:${g[1]==='#f8135b'?600:400}"><h3>${g[0]}</h3><dl>${g[3].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd><dd>${x[2]}</dd></div>`).join('')}</dl></div>`).join('');
/* aceleracao automatica */
$('#at').onclick=e=>{const b=e.currentTarget,o=b.classList.toggle('on');b.setAttribute('aria-pressed',o);$('#tc .au').classList.toggle('on',o);$('#tc .hud').classList.toggle('on',o);$('#tc .ac').hidden=o};

/* ranking */
const RK={rio:[['Duda',118.3,'#d8262f'],['Tonho',121.7,'#3f8f5b'],['Nanda',122.4,'#7fb7d6'],['Beto',124,'#2a2a2d'],['Lívia',125.6,'#ee6a24'],['Cadu',126.2,'#f4f0e6'],['Sil',128.9,'#ffb11f'],['Zeca',131.5,'#7fb7d6',119.1]],sampa:[['Cadu',131.2,'#2a2a2d'],['Lívia',131.9,'#7fb7d6'],['Duda',133.4,'#d8262f'],['Rafa',135.8,'#3f8f5b'],['Tonho',137,'#e6d5ac'],['Jô',138.3,'#ee6a24'],['Beto',140.6,'#ffb11f'],['Zeca',143.2,'#7fb7d6',132.6]],cwb:[['Nanda',125.1,'#ee6a24'],['Rafa',126,'#7fb7d6'],['Jô',127.7,'#d8262f'],['Duda',128.2,'#ffb11f'],['Sil',130.4,'#3f8f5b'],['Beto',131.1,'#2a2a2d'],['Cadu',133.9,'#e6d5ac'],['Zeca',136.7,'#7fb7d6',124.8]]};
let rp='rio',me=false;const ls=$('#ls'),hm=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
$('#ab').innerHTML=PS.map(p=>`<button data-r="${p[0]}">${p[1]}</button>`).join('');
const monta=()=>{ls.innerHTML=RK[rp].map(r=>`<div class="${r[3]?'eu':''}"><span></span><span>${r[0]}</span><i style="background:${r[2]};box-shadow:0 0 0 1px #0003"></i><span></span></div>`).join('');$$('#ab button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===rp));poe()};
const poe=()=>{const v=RK[rp].map((r,i)=>[i,me&&r[3]||r[1]]).sort((a,b)=>a[1]-b[1]);v.forEach(([i,t],k)=>{const d=ls.children[i];d.style.transform=`translateY(${k*55}px)`;d.children[0].textContent=k+1+'º';d.children[3].textContent=hm(t)})};
me=calmo;monta();$$('#ab button').forEach(b=>b.onclick=()=>{rp=b.dataset.r;me=calmo;monta();if(!calmo)setTimeout(()=>{me=true;poe()},900)});
let rv=false;new IntersectionObserver(e=>rv=e[0].isIntersecting).observe(ls);if(!calmo)setInterval(()=>{if(rv){me=!me;poe()}},2800);
window.PAG={CORES};
}
