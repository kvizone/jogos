import * as THREE from 'three';
const {PI,sin,cos,abs,pow,min,max,sqrt,hypot}=Math;
// curva suave que passa por todos os pontos, sem ondular (Hermite monotona)
function curva(pts){
  const p=[...pts].sort((a,b)=>a[0]-b[0]),n=p.length,d=[],m=[];
  for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;
    const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p[i][1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*p[i+1][1]+(t3-t2)*h*m[i+1]};
}
// superficie a partir de f(u,v) -> [x,y,z], u e v de 0 a 1
function superficie(f,nu,nv,inv){
  const pos=[],uv=[],id=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){pos.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;inv?id.push(a,c,b,b,c,d):id.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();return g;
}
/* ---------- casco: x para a frente, y para cima, z para os lados (metros) ---------- */
const XA=-1.93,XB=1.93;
const topo=curva([[-1.93,.5],[-1.9,.6],[-1.8,.74],[-1.62,.91],[-1.4,1.05],[-1.2,1.18],[-1,1.3],[-.75,1.41],[-.45,1.475],[-.12,1.5],[.15,1.485],[.36,1.43],[.5,1.33],[.63,1.17],[.72,1.075],[.85,1.045],[1.1,1.01],[1.35,.95],[1.6,.85],[1.78,.73],[1.89,.6],[1.93,.5]]);
const larg=curva([[-1.93,.16],[-1.86,.3],[-1.7,.42],[-1.45,.53],[-1.15,.62],[-.8,.675],[0,.69],[.5,.675],[.8,.64],[1.15,.55],[1.45,.45],[1.7,.36],[1.86,.27],[1.93,.15]]);
const cinta=curva([[-1.93,.46],[-1.7,.6],[-1.3,.78],[-.9,.9],[-.4,.94],[.4,.94],[.75,.91],[1.1,.8],[1.5,.66],[1.93,.46]]);
const fundo=curva([[-1.93,.42],[-1.6,.32],[-1.1,.27],[1.1,.27],[1.6,.33],[1.93,.42]]);
const N=2.5,SB=.72;
function secao(x,s){ // s: 0 no topo, 1 embaixo
  const w=larg(x),t=topo(x),b=min(cinta(x),t-.02);
  if(s<=SB){const a=s/SB*PI/2;return [w*pow(sin(a),2/N),b+(t-b)*pow(max(0,cos(a)),2/N)]}
  const k=(s-SB)/(1-SB);return [w*(1-.05*k*k),b+(fundo(x)-b)*k];
}
const casco=(u,v)=>{const x=XA+(XB-XA)*u,s=abs(v-.5)*2,[z,y]=secao(x,s);return [x,y,v<.5?-z:z]};
const sDeY=(x,y)=>{const b=min(cinta(x),topo(x)-.02),t=topo(x);if(y>=b)return Math.acos(pow(min(1,(y-b)/(t-b)),N/2))/(PI/2)*SB;return SB+(b-y)/(b-fundo(x))*(1-SB)};
const sDeZ=(x,z)=>Math.asin(pow(min(1,abs(z)/larg(x)),N/2))/(PI/2)*SB;

/* ---------- pintura do casco ----------
   modos: 'cor' (tinta, com furo nos vidros), 'rug' (G rugosidade, B metal), 'rel' (relevo), 'vid' (so os vidros), 'pix' (tudo chapado) */
const TW=2048,TH=2048,X=x=>(x-XA)/(XB-XA)*TW,V=(s,l)=>TH-(l<0?.5-s/2:.5+s/2)*TH;
const lat=(x,y,l)=>[X(x),V(sDeY(x,y),l)],cim=(x,z)=>[X(x),V(sDeZ(x,z),z<0?-1:1)];
const JANELAS=[];
for(const l of[-1,1]){JANELAS.push([[.62,1.02],[.4,1.345],[-.09,1.395],[-.135,1.015]].map(p=>lat(...p,l)),[[-.245,1.015],[-.21,1.39],[-.62,1.345],[-.99,1.1],[-.94,1.025]].map(p=>lat(...p,l)))}
const quadro=(xa,za,xb,zb,arc,n=24)=>{const p=[];for(let i=0;i<=n;i++){const z=-za+2*za*i/n;p.push(cim(xa+arc*(1-(z/za)**2),z))}for(let i=0;i<=n;i++)p.push(cim(xb,zb-2*zb*i/n));return p};
const PARABRISA=quadro(.665,.55,.435,.485,.025),TRASEIRO=quadro(-1.3,.41,-.98,.42,-.03);
function pintar(modo,cor,o={}){
  const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d');
  const C={cor:{f:cor,l:'rgba(8,8,10,.8)',cr:'#e9ecec',bo:'#141414'},rug:{f:'rgb(0,64,0)',l:'rgb(0,200,0)',cr:'rgb(0,46,150)',bo:'rgb(0,190,0)'},rel:{f:'#808080',l:'#000',cr:'#e8e8e8',bo:'#404040'},vid:{},pix:{f:cor,l:'#000000',cr:'#d8dee4',bo:'#101014'}}[modo],pix=modo==='pix',esc=pix?3:1;
  g.lineJoin=g.lineCap='round';
  const arred=(q,r)=>{g.beginPath();const n=q.length;g.moveTo((q[n-1][0]+q[0][0])/2,(q[n-1][1]+q[0][1])/2);for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];g.arcTo(...a,...m,r);g.lineTo(...m)}g.closePath()};
  const solto=q=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  const janela=f=>{if(modo==='vid'){f();g.fillStyle='#fff';g.fill();return}
    f();g.lineWidth=pix?46:42;g.strokeStyle=C.cr;g.stroke();g.lineWidth=pix?0.1:17;g.strokeStyle=C.bo;g.stroke();
    if(pix){g.fillStyle='#7cc4e8';g.fill();g.save();g.clip();g.strokeStyle='#eafaff';for(const[d,w]of[[0,54],[96,22]])for(let k=-3;k<9;k++){g.lineWidth=w;g.beginPath();g.moveTo(k*470+d,0);g.lineTo(k*470+d+TH*.55,TH);g.stroke()}g.restore()}
    else if(modo==='cor'){g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill();g.globalCompositeOperation='source-over'}};
  if(modo!=='vid'){g.fillStyle=C.f;g.fillRect(0,0,TW,TH);
    const cam=(f,w,cl,a=0,b=1,n=60)=>{g.lineWidth=w;g.strokeStyle=cl;g.beginPath();for(let i=0;i<=n;i++){const p=f(a+(b-a)*i/n);i?g.lineTo(...p):g.moveTo(...p)}g.stroke()};
    for(const l of[-1,1]){const w=6*esc;
      cam(t=>lat(.7-.03*sin(t*PI),1-.64*t,l),w,C.l);cam(t=>lat(-.19,1-.64*t,l),w,C.l);cam(t=>lat(-.19+.89*t,.36,l),w,C.l);
      if(!pix)cam(t=>lat(.4+.0*t,1.34-.32*t,l),0.1,C.l);
      cam(t=>{return lat(t,cinta(t)-.05,l)},(pix?34:20),C.cr,-1.28,1.22)}
    g.lineWidth=6*esc;g.strokeStyle=C.l;solto(quadro(1.84,.2,.84,.5,.02));g.stroke();solto(quadro(-1.87,.25,-1.42,.37,-.02));g.stroke();
    // grade de ar da tampa do motor: tomadas em duas fileiras
    if(!pix)for(const l of[-1,1])for(let i=0;i<9;i++){g.lineWidth=11;g.strokeStyle=modo==='cor'?'#0b0b0c':modo==='rel'?'#101010':'rgb(0,220,0)';g.beginPath();g.moveTo(...cim(-1.345,l*(.03+i*.038)));g.lineTo(...cim(-1.395,l*(.03+i*.038)));g.stroke()}
    else for(const l of[-1,1]){g.lineWidth=26;g.strokeStyle='#000';g.beginPath();g.moveTo(...cim(-1.37,l*.06));g.lineTo(...cim(-1.37,l*.3));g.stroke()}
    g.strokeStyle=C.cr;g.lineWidth=pix?34:17;g.beginPath();g.moveTo(X(.88),TH/2);g.lineTo(X(1.66),TH/2);g.stroke();
  }
  JANELAS.forEach((q,i)=>janela(()=>arred(q,i%2?44:46)));janela(()=>solto(PARABRISA));janela(()=>solto(TRASEIRO));
  if(!pix&&modo!=='vid'){for(const l of[-1,1]){const a=lat(.3,1.345,l),b=lat(.3,1.02,l);g.lineWidth=16;g.strokeStyle=C.cr;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}}   // quebra-vento
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(modo==='cor'||pix)t.colorSpace=THREE.SRGBColorSpace;if(pix){t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace}return t;
}
/* ---------- paralamas ---------- */
const PF={y:curva([[.48,.33],[.58,.42],[.72,.6],[.88,.75],[1.08,.85],[1.3,.885],[1.5,.865],[1.68,.79],[1.8,.68],[1.88,.54],[1.92,.42]]),z:curva([[.48,.7],[.7,.76],[1,.785],[1.4,.785],[1.65,.76],[1.82,.7],[1.92,.6]]),a:.48,b:1.92,c:1.2};
const PT={y:curva([[-1.94,.42],[-1.88,.56],[-1.78,.69],[-1.6,.81],[-1.35,.87],[-1.1,.86],[-.88,.77],[-.72,.63],[-.6,.46],[-.52,.33]]),z:curva([[-1.94,.56],[-1.82,.69],[-1.6,.76],[-1.3,.785],[-1,.78],[-.7,.75],[-.52,.7]]),a:-1.94,b:-.52,c:-1.2};
const RA=.385;
function paralama(P,l){
  return superficie((u,v)=>{const x=P.a+(P.b-P.a)*u,t=P.y(x),w=P.z(x),dx=x-P.c,zi=min(.4,larg(x)-.06);let e=abs(dx)<RA?.33+sqrt(RA*RA-dx*dx)*.94:.3;if(dx*P.c>0&&abs(dx)>.42){const q=min(1,(abs(dx)-.42)/.2);e+=.12*q*q*(3-2*q)}e=min(e,t-.012);
    let y,z;if(v<.08)return [x,max(min(t,.4),t-.34*(1-v/.08)),l*zi];if(v<.62){const a=(v-.08)/.54*PI/2;z=zi+(w-zi)*pow(sin(a),.86);y=e+(t-e)*pow(max(0,cos(a)),.72);y=max(y,e+(t-e)*.0)}else{const k=(v-.62)/.38;z=w-.012*k-.035*k*k;y=e-.0*k;z=w-(w-zi)*0-.05*k*k}
    return [x,y,l*z]},90,36,l<0);
}

/* ---------- estudio: caixas de luz grandes, como em foto de carro ---------- */
export function estudio(r,ceu='#cfd6dc',chao='#6d6660',forca=1){
  const s=new THREE.Scene(),cx=(w,h,d,p,c,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);s.add(m)};
  const g=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(ceu)},b:{value:new THREE.Color(chao)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){float h=normalize(p).y;vec3 c=mix(b*.55,b,smoothstep(-1.,-.05,h));c=mix(c,a*.75,smoothstep(-.03,.03,h));c=mix(c,a*.45,smoothstep(.1,.9,h));gl_FragColor=vec4(c,1.);}'}));s.add(g);
  cx(9,.2,3.2,[0,9,0],'#fff',5.5*forca);cx(.2,3.4,11,[11,4.5,0],'#fff',2.6*forca);cx(11,2.6,.2,[0,4.6,11],'#fff',3.2*forca);cx(11,2.6,.2,[0,4.6,-11],'#fff',3.2*forca);
  const t=new THREE.PMREMGenerator(r).fromScene(s,.012).texture;return t;
}
const tubo=(pts,r,n=48,q=12)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,q);
const disco=(r,h,n=40)=>new THREE.CylinderGeometry(r,r,h,n).rotateZ(-PI/2);
/* ---------- material pixel: tons contados, com sombra puxando para o roxo e luz para o amarelo ---------- */
const VP='varying vec3 n;varying vec2 q;varying vec3 e;void main(){n=normalize(mat3(modelMatrix)*normal);q=uv;vec4 w=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
export const LUZP={dir:{value:new THREE.Vector3(.4,.8,.45)},noite:{value:0}};
function pixMat(cor,tipo=0,map=null){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color().setStyle(cor,THREE.LinearSRGBColorSpace)},t:{value:tipo},m:{value:map},u:{value:map?1:0},L:LUZP.dir,N:LUZP.noite},vertexShader:VP,fragmentShader:`
varying vec3 n;varying vec2 q;varying vec3 e;uniform vec3 c,L;uniform float t,u,N;uniform sampler2D m;
void main(){vec3 b=c,k=normalize(gl_FrontFacing?n:-n);if(u>.5)b=texture2D(m,q).rgb;float d=dot(k,normalize(L));float r=dot(reflect(-normalize(L),k),e);vec3 o=b;
 bool vd=b.b>b.r+.2&&b.b>.7&&u>.5&&b.g>.6&&abs(b.r-c.r)+abs(b.b-c.b)>.05;bool pr=max(b.r,max(b.g,b.b))<.09;
 if(t>1.5){o=b;if(t<1.9&&k.y<-.2)o*=.8;}                                             // luz acesa
 else if(t>.5||(u>.5&&abs(b.r-.847)<.02&&abs(b.b-.894)<.02)){float h=t<.5?k.y+.35:k.y;o=h>.55?vec3(.97,.99,1.):h>.12?vec3(.72,.8,.88):h>-.08?vec3(.3,.32,.42):h>-.5?vec3(.62,.6,.62):vec3(.36,.34,.42);}
 else if(vd){o=d<.1?b*vec3(.6,.68,.84):b;}
 else if(!pr){vec3 s1=b*vec3(.74,.62,.72)+vec3(.0,.0,.035),s2=b*vec3(.46,.34,.52)+vec3(.02,.0,.07),l1=max(b.r,max(b.g,b.b))<.32?b*1.45:mix(b,vec3(1.,.93,.7),.26);o=d<-.12?s2:d<.3?s1:d<.78?b:l1;if(r>.965&&t<.5&&max(b.r,b.g)>.2)o=mix(b,vec3(1.),.82);}
 if(N>.5&&t<1.9)o=o*vec3(.62,.6,.86);
 gl_FragColor=vec4(o,1.);}`})}
/* ---------- carro ---------- */
export function criarFusca(estilo,cor='#7fb7d6',det=1){
  const pix=estilo==='pixel',G=new THREE.Group(),K=new THREE.Group(),kx=pix?.93:1,ky=pix?1.05:1,kz=pix?1.03:1;K.scale.set(kx,ky,kz);G.add(K);
  const F=o=>new THREE.MeshPhysicalMaterial(o),m=pix?{casco:pixMat(cor,0,null),tinta:pixMat(cor),cromo:pixMat('#ffffff',1),preto:pixMat('#33303a'),borracha:pixMat('#2b2833'),branco:pixMat('#f7f0e2',1.8),farol:pixMat('#fff2b8',2),lanterna:pixMat('#ff3040',2),laranja:pixMat('#ff9a1f',2),escuro:pixMat('#0d0c12',2),aro:pixMat(cor)}:{
    casco:F({roughness:1,metalness:1,clearcoat:1,clearcoatRoughness:.03,alphaTest:.5,side:THREE.DoubleSide,bumpScale:2.2,envMapIntensity:1}),tinta:F({roughness:.25,metalness:.05,clearcoat:1,clearcoatRoughness:.03,side:THREE.DoubleSide}),aro:F({side:THREE.DoubleSide,roughness:.3,clearcoat:.8,clearcoatRoughness:.1}),
    cromo:F({color:'#ffffff',metalness:1,roughness:.07}),fosco:F({color:'#b9bdc0',metalness:1,roughness:.35}),preto:F({color:'#121213',roughness:.55}),borracha:F({color:'#161617',roughness:.82}),branco:F({color:'#f3eee2',roughness:.55}),
    vidro:F({color:'#8fa9a6',transparent:true,opacity:.26,roughness:.02,metalness:0,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.7,depthWrite:false}),lente:F({color:'#ffffff',transparent:true,opacity:.3,roughness:.03,clearcoat:1,envMapIntensity:1.4,depthWrite:false}),
    farol:F({color:'#fff6da',emissive:'#ffe3a0',emissiveIntensity:.12,roughness:.2}),lanterna:F({color:'#c40d18',emissive:'#ff1010',emissiveIntensity:.12,roughness:.12,clearcoat:1}),laranja:F({color:'#ff8a12',emissive:'#ff7a00',emissiveIntensity:.12,roughness:.15,clearcoat:1}),
    escuro:new THREE.MeshStandardMaterial({color:'#0b0b0c',roughness:1}),couro:F({color:'#7a4a2c',roughness:.6}),forro:F({color:'#cdbfa5',roughness:.9,side:THREE.BackSide}),painel:F({roughness:.3,clearcoat:.6})};
  const uE={value:.017},cont=pix&&new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{e:uE,k:{value:new THREE.Color()}},vertexShader:'uniform float e;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*e,1.);}',fragmentShader:'uniform vec3 k;void main(){gl_FragColor=vec4(k,1.);}'});
  const add=(g,mt,p=K,o=1,pos)=>{const q=new THREE.Mesh(g,mt);if(pos)q.position.set(...pos);p.add(q);q.castShadow=!mt.transparent;q.receiveShadow=!pix;if(pix&&o)q.add(new THREE.Mesh(g,cont));return q};
  const gc=superficie(casco,det?200:90,det?160:70,false);add(gc,m.casco);
  if(!pix){m.casco.roughnessMap=m.casco.metalnessMap=pintar('rug');m.casco.bumpMap=pintar('rel');const v=add(gc.clone(),m.vidro,K,0);m.vidro.alphaMap=null;m.vidro.map=pintar('vid');v.scale.set(.998,.998,.996);v.renderOrder=3;
    // interior
    const fo=add(superficie((u,v)=>{const p=casco(.2+.52*u,v);return [p[0],p[1]-.012,p[2]*.965]},60,50,false),m.casco,K,0);fo.visible=false;
    add(new THREE.BoxGeometry(1.75,.05,1.1),m.escuro,K,0,[-.2,.45,0]);add(new THREE.BoxGeometry(.1,.2,.96),m.painel,K,0,[.7,.97,0]);
    const vo=add(new THREE.TorusGeometry(.17,.014,10,36),m.branco,K,0,[.42,1.02,-.3]);vo.rotation.set(0,PI/2,0);vo.rotation.z=0;vo.rotation.y=PI/2-.35;add(new THREE.CylinderGeometry(.015,.015,.3,10).rotateZ(PI/2-.35),m.cromo,K,0,[.55,.97,-.3]);
    for(const l of[-1,1]){const b=add(new THREE.CapsuleGeometry(.17,.2,8,18).rotateX(PI/2),m.couro,K,0,[.02,.6,l*.29]);b.scale.set(1.35,.5,.8);const e=add(new THREE.CapsuleGeometry(.17,.34,8,18),m.couro,K,0,[-.22,.86,l*.29]);e.scale.set(.5,1,1.15);e.rotation.z=.16}
    const bt=add(new THREE.CapsuleGeometry(.17,.62,8,18).rotateX(PI/2),m.couro,K,0,[-.82,.86,0]);bt.scale.set(.6,1.35,1);
  }
  add(new THREE.BoxGeometry(3.2,.3,.62),m.escuro,K,0,[0,.42,0]);
  for(const l of[-1,1]){
    for(const P of[PF,PT]){add(paralama(P,l),m.tinta);const c=add(new THREE.CylinderGeometry(.372,.372,.36,36),m.escuro,K,0,[P.c,.42,l*.48]);c.rotation.x=PI/2}
    // estribo com frisos
    add(new THREE.BoxGeometry(1.16,.05,.18),m.preto,K,1,[0,.315,l*.7]);add(new THREE.CapsuleGeometry(.013,1.1,6,10).rotateZ(PI/2),m.cromo,K,0,[0,.325,l*.793]);
    if(!pix)for(let i=0;i<6;i++)add(new THREE.BoxGeometry(1.1,.008,.009),m.borracha,K,0,[0,.344,l*(.635+i*.024)]);
    // farol: caixa, aro cromado, refletor, lampada e lente riscada
    const f=new THREE.Group();f.position.set(1.805,.712,l*.582);f.rotation.z=.16;K.add(f);
    add(new THREE.SphereGeometry(.137,32,18,0,PI*2,0,PI/2).rotateZ(PI/2),m.tinta,f,1).scale.x=1.7;
    const ar=add(new THREE.TorusGeometry(.128,.018,16,48).rotateY(PI/2),m.cromo,f,pix?1:0,[.012,0,0]);
    if(pix){const le=add(new THREE.SphereGeometry(.122,28,16),m.farol,f,0,[.02,0,0]);le.scale.x=.4}
    else{add(new THREE.SphereGeometry(.12,32,18,0,PI*2,0,PI/2).rotateZ(PI/2),m.cromo,f,0,[.01,0,0]).material=(m.refl||=F({color:'#eef0f0',metalness:1,roughness:.16,side:THREE.DoubleSide}));const lp=add(new THREE.SphereGeometry(.036,16,12),m.farol,f,0,[-.03,0,0]);
      const le=add(new THREE.SphereGeometry(.122,36,20,0,PI*2,0,PI/2).rotateZ(-PI/2),m.lente,f,0,[.012,0,0]);le.scale.x=.42;le.renderOrder=4;for(let i=-4;i<=4;i++){const h=sqrt(.0144-(i*.025)**2);add(new THREE.BoxGeometry(.004,h*2*.96,.003),m.lente,f,0,[.012+.05*sqrt(1-(i*.025/.122)**2),0,i*.025])}}
    // pisca sobre o paralama
    const pi=add(new THREE.SphereGeometry(.045,20,14),m.laranja,K,1,[1.43,.893,l*.6]);pi.scale.set(1.7,.75,.85);if(!pix){const bp=add(new THREE.SphereGeometry(.05,20,14),m.cromo,K,0,[1.42,.878,l*.6]);bp.scale.set(1.8,.5,.95)}
    // buzina: grade redonda ao lado do farol
    if(!pix){const bz=new THREE.Group();bz.position.set(1.878,.555,l*.52);bz.rotation.set(0,-l*.3,.12);K.add(bz);const tz=add(new THREE.TorusGeometry(.05,.008,10,28).rotateY(PI/2),m.cromo,bz,0);tz.scale.y=.75;add(disco(.047,.006),m.escuro,bz,0).scale.y=.75;for(let i=-2;i<=2;i++)add(new THREE.BoxGeometry(.008,.006,.085),m.cromo,bz,0,[.004,i*.014,0])}
    // lanterna traseira
    const la=new THREE.Group();la.position.set(-1.79,.665,l*.6);la.rotation.z=.3;K.add(la);const l1=add(new THREE.SphereGeometry(.085,28,18),m.lanterna,la,1);l1.scale.set(.6,1.3,.8);if(!pix){const bs=add(new THREE.SphereGeometry(.092,28,18),m.cromo,la,0,[.022,0,0]);bs.scale.set(.5,1.3,.84);const am=add(new THREE.SphereGeometry(.086,28,10,0,PI*2,0,.85),m.laranja,la,0,[-.001,0,0]);am.scale.set(.605,1.305,.805)}
    // macaneta e retrovisor
    add(new THREE.CapsuleGeometry(.012,.12,6,12).rotateZ(PI/2),m.cromo,K,0,[-.06,.862,l*.716]);if(!pix){add(new THREE.SphereGeometry(.02,12,10),m.cromo,K,0,[-.12,.862,l*.7]);}
    add(tubo([[.58,.97,l*.655],[.6,1.0,l*.73],[.6,1.04,l*.785]],.01,12),m.cromo,K,0);const re=add(new THREE.SphereGeometry(.07,24,16),m.cromo,K,1,[.6,1.085,l*.805]);re.scale.set(.42,.86,1.05);
    if(!pix){add(disco(.06,.004),m.vidroEsp||=F({color:'#8fa0aa',metalness:1,roughness:.03}),K,0,[.569,1.085,l*.805]).scale.set(1,.84,1.02);
      // limpador
      add(tubo([[.7,1.092,l*.12+.12],[.635,1.18,l*.12-.06]],.006,6),m.fosco,K,0);add(tubo([[.7,1.09,l*.12-.16],[.63,1.19,l*.12-.03],[.585,1.235,l*.12+.06]],.006,10),m.preto,K,0)}
    // rodas
    for(const x of[1.2,-1.2]){const R=pix?.345:.325,r=new THREE.Group();r.position.set(x*kx,R,l*.655*kz);r.rotation.y=l<0?PI:0;r.name='roda';G.add(r);
      const pf=[[.6,-.075],[.74,-.088],[.88,-.088],[.965,-.07],[1,-.045],[1,.045],[.965,.07],[.88,.088],[.74,.088],[.6,.075]].map(([a,b])=>new THREE.Vector2(a*R,b));add(new THREE.LatheGeometry(pf,det?56:28).rotateX(PI/2),m.borracha,r);
      if(!pix&&det){const n=44,ig=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.01,.055),m.preto,n*2),q=new THREE.Object3D();for(let i=0;i<n*2;i++){const a=i/n*PI;const w=2*PI*(i%n)/n+(i<n?0:PI/n);q.position.set(cos(w)*R,sin(w)*R,i<n?.026:-.026);q.rotation.set(0,0,w+PI/2);q.updateMatrix();ig.setMatrixAt(i,q.matrix)}r.add(ig)}
      add(new THREE.RingGeometry(R*.665,R*.845,56),m.branco,r,0,[0,0,.0893]);
      const aro=[[.0,.05],[.36,.05],[.44,.036],[.55,.032],[.6,.06],[.66,.082],[.68,.088],[.68,.07]].map(([a,b])=>new THREE.Vector2(a*R,b));add(new THREE.LatheGeometry(aro,48).rotateX(PI/2),m.aro,r,0);
      if(!pix){const tr=add(new THREE.TorusGeometry(R*.67,.006,10,56),m.cromo,r,0,[0,0,.088]);for(let i=0;i<10;i++){const w=i*PI/5,o=add(new THREE.CapsuleGeometry(.011,.03,4,10),m.escuro,r,0,[cos(w)*R*.5,sin(w)*R*.5,.034]);o.rotation.z=w;o.scale.z=.35}}
      const ca=add(new THREE.SphereGeometry(R*.34,32,18),m.cromo,r,0,[0,0,.052]);ca.scale.z=.5;if(!pix)add(new THREE.TorusGeometry(R*.34,.006,8,40),m.cromo,r,0,[0,0,.056]);}
  }
  for(const s of[1,-1]){const x0=s>0?2.04:-2.06,ps=[[x0-s*.38,.43,-.8],[x0-s*.12,.43,-.715],[x0,.43,-.38],[x0+s*.018,.43,0],[x0,.43,.38],[x0-s*.12,.43,.715],[x0-s*.38,.43,.8]];
    const b=add(tubo(ps,.045,70,16),m.cromo);if(!pix){b.scale.y=1;add(tubo(ps.map(p=>[p[0]+s*.044,p[1],p[2]*1.01]),.008,70,6),m.preto,K,0);
      add(tubo([[x0+s*.01,.6,-.34],[x0+s*.03,.6,0],[x0+s*.01,.6,.34]],.016,30),m.cromo,K,0)}
    for(const l of[-1,1]){const g=add(tubo([[x0+s*.01,.34,l*.34],[x0+s*.05,.42,l*.34],[x0+s*.05,.52,l*.34],[x0+s*.012,.61,l*.34]],pix?.032:.026,16),m.cromo,K,1);add(new THREE.BoxGeometry(.3,.03,.05),m.escuro,K,0,[x0-s*.17,.42,l*.4])}
    if(s>0)add(new THREE.BoxGeometry(.016,.11,.34),m.branco,K,1,[x0+.066,.42,0]);else{add(new THREE.BoxGeometry(.016,.12,.34),m.branco,K,1,[-1.925,.655,0]);const lu=add(new THREE.CapsuleGeometry(.028,.12,8,14).rotateX(PI/2),m.cromo,K,0,[-1.885,.75,0])}
    const sa=add(new THREE.CapsuleGeometry(.1,.84,10,20).rotateX(PI/2),m.tinta,K,0,[s*1.8,.43,0]);sa.scale.set(.7,1,1);}
  for(const l of[-1,1]){add(tubo([[-1.7,.3,l*.2],[-2.08,.285,l*.2]],.026,6,18),m.cromo,K,0);add(disco(.02,.004),m.escuro,K,0,[-2.083,.285,l*.2])}
  if(!pix){ // emblema liso, macaneta do capo, antena
    add(disco(.045,.012),m.cromo,K,0,[1.7,.795,0]).rotation.z=.95;add(tubo([[1.8,.735,-.05],[1.835,.72,0],[1.8,.735,.05]],.01,14),m.cromo,K,0);add(tubo([[.72,1.0,-.62],[.56,1.62,-.68]],.0045,8),m.cromo,K,0);add(new THREE.CapsuleGeometry(.012,.07,6,10).rotateX(PI/2),m.cromo,K,0,[-1.9,.545,0])}
  // luz da noite
  const luz=new THREE.Group();luz.visible=false;G.add(luz);
  const rad=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)};
  if(!pix){const p=new THREE.Mesh(new THREE.PlaneGeometry(6.5,3.4).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:rad('rgba(255,232,170,.6)','rgba(255,232,170,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));p.position.set(4.6,.02,0);luz.add(p);
    for(const l of[-1,1])for(const[x,y,z,s,c]of[[1.84,.71,.58,.62,'rgba(255,240,200,.95)'],[-1.9,.67,.6,.5,'rgba(255,40,30,.8)']]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:rad(c,'rgba(0,0,0,0)'),blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.setScalar(s);sp.position.set(x,y,l*z);luz.add(sp)}}
  
  G.userData={m,luz,contorno:uE,cor(c){if(pix){m.casco.uniforms.m.value?.dispose();m.casco.uniforms.m.value=pintar('pix',c);m.casco.uniforms.u.value=1;for(const k of[m.casco,m.tinta,m.aro])k.uniforms.c.value.setStyle(c,THREE.LinearSRGBColorSpace);const e=new THREE.Color().setStyle(c,THREE.LinearSRGBColorSpace);cont.uniforms.k.value.setRGB(e.r*.16+.05,e.g*.12+.03,e.b*.18+.08)}
      else{m.casco.map?.dispose();m.casco.map=pintar('cor',c);m.casco.needsUpdate=true;m.tinta.color.set(c);m.aro.color.set(c);m.painel.color.set(c)}},
    noite(v){luz.visible=v;if(!pix){m.farol.emissiveIntensity=v?4:.12;m.lanterna.emissiveIntensity=v?1.6:.12;m.laranja.emissiveIntensity=v?.8:.12}}};
  G.userData.cor(cor);return G;
}
export function sombra(){const c=document.createElement('canvas');c.width=512;c.height=300;const g=c.getContext('2d');g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=46;g.shadowOffsetX=2000;g.fillStyle='#000';g.fillRect(-2000+92,92,330,116);g.shadowBlur=14;g.shadowColor='rgba(0,0,0,.8)';for(const x of[134,344])for(const y of[78,196])g.fillRect(-2000+x-6,y,50,24);const t=new THREE.CanvasTexture(c);return new THREE.Mesh(new THREE.PlaneGeometry(5.65,3.3).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
/* ---------- redutor: cada pixel fica com a cor que mais aparece no quadradinho dele ---------- */
export function redutor(r){
  const S=4,rt=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),cena=new THREE.Scene(),m=new THREE.ShaderMaterial({transparent:true,uniforms:{t:{value:rt.texture},p:{value:new THREE.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 p;vec4 M(vec2 b){vec4 a[16];for(int i=0;i<16;i++){vec2 o=vec2(float(i%4),float(i/4));a[i]=texture2D(t,(b*4.+o+.5)/(p*4.));}
      float bs=-1.;vec4 r=vec4(0.);for(int i=0;i<16;i++){float s=0.;for(int j=0;j<16;j++){vec4 d=abs(a[i]-a[j]);if(d.r+d.g+d.b+d.a<.03)s+=1.;}if(a[i].a>.5&&max(a[i].r,max(a[i].g,a[i].b))<.3)s*=1.35;if(s>bs){bs=s;r=a[i];}}return r;}
      void main(){vec2 b=floor(u*p);vec4 c=M(b);gl_FragColor=vec4(c.rgb,c.a);}`});cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));
  return (c,k,w,h)=>{rt.setSize(w*S,h*S);m.uniforms.p.value.set(w,h);const o=r.outputColorSpace;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.render(c,k);r.setRenderTarget(null);r.clear();r.render(cena,cam);r.outputColorSpace=o};
}
export function vitrine(cv,estilo){
  const pix=estilo==='pixel',r=new THREE.WebGLRenderer({canvas:cv,antialias:!pix,alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:!pix});
  const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1.5,.1,60),carro=criarFusca(estilo),giro=new THREE.Group();giro.add(carro);cena.add(giro);let red,sol,ed,en;
  if(pix){red=redutor(r);const s=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000000'}));s.scale.set(1.98,1,.93);giro.add(s);carro.userData.chao=s}
  else{r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;ed=estudio(r);en=estudio(r,'#27305c','#100f1c',.35);cena.environment=ed;sol=new THREE.DirectionalLight('#fff',1.1);cena.add(sol);const s=sombra();s.position.y=.006;giro.add(s)}
  let W=1,H=1;const v={carro,giro,cam,ang:.7,alt:.22,px:3,dist:7.6,girar(a,b=v.alt){v.ang=a;v.alt=b},fundo(c){if(pix)carro.userData.chao.material.color.setStyle(c,THREE.LinearSRGBColorSpace)},
    tamanho(w,h){if(pix){W=Math.round(w/v.px);H=Math.round(h/v.px);r.setPixelRatio(1);r.setSize(W,H,false)}else{r.setPixelRatio(min(devicePixelRatio||1,2));r.setSize(w,h,false)}cam.aspect=w/h;cam.updateProjectionMatrix()},
    desenha(){let a=v.ang;if(pix)a=Math.round(a/(PI/24))*(PI/24);const D=v.dist*1.09;cam.position.set(D*cos(v.alt)*cos(a),D*sin(v.alt)+.6,D*cos(v.alt)*sin(a));cam.lookAt(0,.66,0);
      if(pix){LUZP.dir.value.set(.55*cos(a+.75),.72,.55*sin(a+.75));carro.userData.contorno.value=.0125*v.px/3*(640/(W*v.px))*1.35;red(cena,cam,W,H)}else{sol.position.set(4*cos(a+.7),5,4*sin(a+.7));r.render(cena,cam)}},
    noite(n){carro.userData.noite(n);if(pix)LUZP.noite.value=n?1:0;else{cena.environment=n?en:ed;sol.intensity=n?.35:1.1;sol.color.set(n?'#aabbff':'#fff')}}};
  return v;
}
