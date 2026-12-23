// Fusca 3D das duas opções: gira com o dedo, troca de cor e de iluminação
import {vitrine} from './fusca2.js';
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,C=window.PAG.CORES;
for(const [id,est,cor] of [['mini','mini',1],['pix','pixel',0]]){
  const sec=document.getElementById(id),cx=sec.querySelector('.ga'),cv=cx.querySelector('canvas'),im=cx.querySelector('img');let v,noite=false,at=cor,mexeu=0,ve=false,suja=true;
  const liga=()=>{if(v)return;try{v=vitrine(cv,est)}catch(e){v=null;return}
    v.carro.userData.cor(C[at][1]);v.girar(.7,.2);const med=()=>{const w=cx.clientWidth,h=cx.clientHeight;if(est==='pixel')v.px=w<600?2.4:3.4;v.dist=w<600?Math.min(11,7.6*Math.max(1,1.42/(w/h))):7.6;v.tamanho(w,h);suja=true};
    med();new ResizeObserver(med).observe(cx);v.fundo('#d18f12');cv.hidden=false;im.hidden=true;im.style.display='none';let ant=0;
    (function l(t){requestAnimationFrame(l);if(!ve)return;const d=Math.min(50,t-ant||16);ant=t;if(!calmo&&!mexeu)v.girar(v.ang+d*.00035),suja=true;if(suja){v.desenha();suja=false}})(0)};
  new IntersectionObserver(e=>{ve=e[0].isIntersecting;if(ve)liga()},{rootMargin:'200px'}).observe(cx);
  let x0=null,y0,a0,b0;cv.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;a0=v.ang;b0=v.alt;mexeu=1;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(x0===null)return;v.girar(a0+(e.clientX-x0)*.011,Math.max(.05,Math.min(.6,b0+(e.pointerType==='mouse'?(e.clientY-y0)*.004:0))));suja=true};
  cv.onpointerup=cv.onpointercancel=()=>{x0=null;clearTimeout(cv._t);cv._t=setTimeout(()=>mexeu=0,5000)};
  cv.onkeydown=e=>{const k={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(k&&v){v.girar(v.ang+k);mexeu=1;suja=true;e.preventDefault()}};
  sec.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{at=+b.dataset.c;sec.querySelectorAll('[data-c]').forEach(q=>q.setAttribute('aria-pressed',q===b));sec.querySelector('.n').textContent=C[at][0];if(v){v.carro.userData.cor(C[at][1]);suja=true}});
  const d=sec.querySelector('.d');d.onclick=()=>{noite=!noite;d.setAttribute('aria-pressed',noite);d.textContent=noite?'Ver de dia':'Ver à noite';sec.querySelector('.ab').classList.toggle('nt',noite);if(v){v.noite(noite);v.fundo(noite?'#08061c':'#d18f12');suja=true}};
}
