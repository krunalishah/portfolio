// The project page engine: builds a page from projects-data.js and moves the camera around its 3D model as it scrolls.
import * as T from './a/three.js';
import {mesh as load3} from './mesh.js';
import {PROJECTS} from './projects-data.js';
import {H,MORE,snapper,clamp,mix} from './shared.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const sm=t=>t*t*t*(t*(t*6-15)+10),S2=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const I=n=>'a/'+(n.includes('.')?n:n+'.jpg'),vid=n=>n.endsWith('.mp4'),place={earth:'Earth',moon:'the Moon',transit:'Transit'};
const tabs=(s,attr,on,label)=>`<div class="${attr==='d'?'dt':'lv up'}" role="group" aria-label="${label}">${s.items.map((x,i)=>`<button data-${attr}="${i}" aria-pressed="${i===on}">${x[attr==='q'&&s.t==='spots'?2:0]}</button>`).join('')}</div>`;
const OB='<p class="ob up"><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M21 4.2c3 .8 5 2.2 5 3.8 0 2.8-5.4 5-12 5S2 10.8 2 8s5.4-5 12-5m-3-3 3.200 3L11 6"/></svg>Drag to turn it 360°</p>';
const CL={cover:'s0 cv',hero:'s0',facts:'s1',big:'s2',floors:'s3',draw:'wide s4',shots:'wide s5',parts:'s1 sp',spots:'wide sx',end:'end s6'};
const body={
 cover:(s,D)=>`<img class="cvi" src="${I(s.img)}" alt="${s.alt}">${H('h2',D.title)}<div class="row"><p class="up">${s.p}</p></div>`,
 hero:(s,D)=>`${H('h2',D.title)}<div class="row"><p class="up">${s.p}</p></div>${OB}`,
 facts:s=>`<div class="fx">${s.items.map(x=>`<div>${H('h3',x[0])}<p class="up">${x[1]}</p></div>`).join('')}</div>`,
 big:s=>`${H('h2',s.title)}<div class="row">${s.ps.map(p=>`<p class="up">${p}</p>`).join('')}</div>${s.orbit?OB:''}`,
 floors:s=>`<div class="fh">${H('h2',s.title)}${tabs(s,'f',s.items.length-1,'Level')}<p class="fcap" aria-live="polite">${s.hint}</p></div>${s.bare?'':`<button class="zz pl" aria-label="Open plan">${s.items.map(f=>f[1]?`<img src="${I(f[1])}" alt="${f[2]}" loading="lazy">`:'').join('')}</button>`}`,
 parts:s=>`<div class="fx">${H('h2',s.title)}${tabs(s,'q',-1,'Part')}<p class="pcap" aria-live="polite">${s.hint}</p></div>`,
 spots:s=>`<div class="hd"><div>${H('h2',s.title)}<p class="up" style="margin-top:10px">${s.hint}</p></div></div><div class="sf"><img src="${I(s.img)}" alt="${s.alt}">${s.items.map((x,i)=>`<button data-h="${i}" aria-pressed="${!i}" style="left:${x[0]}%;top:${x[1]}%"><span>${x[2]}</span></button>`).join('')}</div>`,
 draw:s=>`<div class="hd">${H('h2',s.title)}${tabs(s,'d',0,'Drawing')}</div><button class="zz st" aria-label="Open full screen"></button><p class="dcap" aria-live="polite">${s.items[0][2]}</p>`,
 shots:s=>`<div class="hd">${H('h2',s.title)}<div class="gn"><button class="glass" data-g="-1" aria-label="Previous image">←</button><button class="glass" data-g="1" aria-label="Next image">→</button></div></div><div class="gal"><div class="gs" tabindex="0" aria-label="${s.title}">${s.items.map((d,i)=>`<figure><button class="zz" data-r="${i}" aria-label="Open: ${d[1]}"><img src="${I(d[0])}" alt="${d[1]}" loading="lazy"></button><figcaption>${d[1]}</figcaption></figure>`).join('')}</div></div>`,
 end:(s,D)=>`<dl class="up">${s.dl.map(x=>`<div${x[1].length>110?' style="grid-column:1/-1"':''}><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><p style="margin-bottom:8px">Next project</p><a class="nx" href="#${D.next}">${PROJECTS[D.next].title.replace(/\S+-\S+/g,'<span style="white-space:nowrap">$&</span>')}</a><a class="glass pill" href="#${D.home}">Back to ${place[D.home]}</a>`};
const page=(D,key)=>`<div class="pt"><a href="#home">Krunali Shah</a><nav aria-label="Sections">${D.sections.map((s,i)=>`<a href="#${key}" data-s="${i}">${s.nav}</a>`).join('')}</nav><a class="glass pill" href="#${D.home}">Back to ${place[D.home]}</a></div>
<nav class="ps" aria-label="Progress">${D.sections.map((s,i)=>`<a href="#${key}" data-s="${i}" aria-label="${s.nav}"></a>`).join('')}</nav>${D.sections.map((s,i)=>`<section class="s ${CL[s.t]}${s.side?' side':''}${s.bare?' bare':''}${s.dark?' dark':''}" data-i="${i}">${body[s.t](s,D)}</section>`).join('')}`;

export function engine(R,still){
 const el=document.createElement('div');el.id='pj';el.hidden=true;document.body.append(el);
 const lb=document.createElement('dialog');lb.id='lb';lb.className='lb';lb.setAttribute('aria-label','Image viewer');lb.innerHTML='<div><p></p><button class="glass pill" data-l="-1" aria-label="Previous">←</button><button class="glass pill" data-l="1" aria-label="Next">→</button><button class="glass pill" data-l="0">Close</button></div><figure></figure>';document.body.append(lb);
 const media=(n,alt)=>{let m;if(vid(n)){m=document.createElement('video');Object.assign(m,{muted:true,loop:true,playsInline:true,autoplay:!still,controls:still});m.setAttribute('aria-label',alt)}else{m=new Image();m.alt=alt}m.src=I(n);return m};
 let key='',D=null,secs=[],links=[],M=null,floor=0,dr=[],part=-1,L=[],li=0,yaw=0,yt=0,pit=0,pt=0,ys=0,vx=0,vp=0,tm=0,down=null,cur=-1,io=null;const cache={};
 const show=i=>{li=(i+L.length)%L.length;const f=$('figure',lb);f.classList.remove('z');f.replaceChildren(media(L[li][0],L[li][1]));lb.classList.toggle('paper',L[li][2]===1);$('p',lb).textContent=L[li][1]},open=(l,i)=>{L=l;show(i);lb.showModal()};
 const load=(i,n)=>{dr[i]=n;const st=$('.st',secs[i]),it=D.sections[i].items[n];let m=st.querySelector(`[data-n="${n}"]`);if(!m){m=media(it[1],it[2]);m.dataset.n=n;st.append(m);m.offsetWidth}[...st.children].forEach(x=>{const on=x===m;x.classList.toggle('on',on);if(x.play)on&&!still?x.play().catch(()=>{}):x.pause()});$('.dcap',secs[i]).textContent=it[2]};
 const pickF=(i,n,say)=>{floor=n;const s=D.sections[i];$$('[data-f]',secs[i]).forEach((b,k)=>b.setAttribute('aria-pressed',k===n));if(say)$('.fcap',secs[i]).textContent=s.items[n][2];let k=0;s.items.forEach((f,j)=>{if(f[1]&&!s.bare)$$('.pl img',secs[i])[k++]?.classList.toggle('on',j===n)})};
 const sn=snapper(el,()=>secs,()=>key&&!lb.open,still);
 const ends=()=>$$('.gs',el).forEach(g=>{const[a,b]=$$('.gn button',g.closest('.s'));a.disabled=g.scrollLeft<8;b.disabled=g.scrollLeft>g.scrollWidth-g.clientWidth-8});
 el.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset,sec=b.closest('.s'),i=sec?+sec.dataset.i:0,s=D.sections[i];
  if(b.className==='more')sn.next();else if(d.s){e.preventDefault();sn.go(+d.s)}else if(d.f)pickF(i,+d.f,1);else if(d.d){$$('[data-d]',sec).forEach(x=>x.setAttribute('aria-pressed',x===b));load(i,+d.d)}
  else if(d.q){const n=+d.q;part=part===n?-1:n;$$('[data-q]',sec).forEach((x,k)=>x.setAttribute('aria-pressed',k===part));$('.pcap',sec).textContent=part<0?s.hint:s.items[part][1]}
  else if(d.h)$$('[data-h]',sec).forEach(x=>x.setAttribute('aria-pressed',x===b));
  else if(d.g){const g=$('.gs',sec);g.scrollBy({left:d.g*g.clientWidth*.7,behavior:still?'auto':'smooth'})}else if(d.r)open(s.items,+d.r);
  else if(b.classList.contains('st'))open(s.items.map(x=>[x[1],x[2],s.dark?0:1]),dr[i]);else if(b.classList.contains('pl')){const it=s.items.filter(f=>f[4]),n=it.indexOf(s.items[floor]);if(n>=0)open(it.map(f=>[f[4],f[2],s.dark?0:1]),n)}});
 lb.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.dataset.l==='0'?lb.close():show(li+ +b.dataset.l);else if(e.target.tagName==='IMG')$('figure',lb).classList.toggle('z')});lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(li+1);if(e.key==='ArrowLeft')show(li-1);e.stopPropagation()});lb.addEventListener('close',()=>$('figure',lb).replaceChildren());
 // turning the model: one drag across the screen is a full turn, a flick carries on and settles, and it stays put until the page scrolls on
 const sens=()=>6.6/clamp(innerWidth,460,1400),used=()=>el.classList.add('turned');
 el.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary||e.target.closest('button,a,.gs,.sf,.wide,.cv'))return;down=[e.clientX,e.clientY];vx=vp=0;tm=e.timeStamp;yt=yaw;pt=pit;ys=at();if(e.pointerType==='mouse'){el.classList.add('drag');el.setPointerCapture(e.pointerId)}});
 el.addEventListener('pointermove',e=>{if(!down||!e.isPrimary)return;const k=sens(),x=(e.clientX-down[0])*k,y=e.pointerType==='mouse'?(e.clientY-down[1])*k*.6:0,q=Math.max(e.timeStamp-tm,4)/1000;tm=e.timeStamp;yt+=x;pt+=y;vx=mix(vx,x/q,.45);vp=mix(vp,y/q,.45);down=[e.clientX,e.clientY];if(Math.abs(yt)>.25)used()});
 const up=e=>{if(!down)return;down=null;el.classList.remove('drag');if(e.type==='pointerup'&&e.timeStamp-tm<90){yt+=clamp(vx,-9,9)*.3;pt+=clamp(vp,-4,4)*.15}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 addEventListener('keydown',e=>{const n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!n||!key||lb.open||e.target.closest?.('.gs'))return;ys=at();yt+=n*.52;used()});
 // ----- stage shared by every project
 const S=new T.Scene();S.background=new T.Color().setRGB(.0022,.0026,.0036);S.fog=new T.Fog(0,9,30);const cam=new T.PerspectiveCamera(30,1,.05,80);R.localClippingEnabled=true;
 const cut={value:9},cutG={value:0},plane=new T.Plane(new T.Vector3(0,-1,0),9);
 const mat=new T.MeshStandardMaterial({color:0xb4b9c1,roughness:.5,metalness:.3,flatShading:true,side:T.DoubleSide,clippingPlanes:[plane]});
 mat.onBeforeCompile=s=>{s.uniforms.cut=cut;s.uniforms.cutG=cutG;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float wy;').replace('#include <begin_vertex>','#include <begin_vertex>\nwy=position.y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float wy;uniform float cut,cutG;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.45,.72,1.)*cutG*1.6*smoothstep(.022,.0,cut-wy);')};
 const G=new T.Group();S.add(G);
 const key1=new T.DirectionalLight(0xf1f5ff,5.2);key1.position.set(-7,8,-5);key1.castShadow=true;key1.shadow.mapSize.set(2048,2048);Object.assign(key1.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:28});key1.shadow.bias=-.0006;key1.shadow.normalBias=.012;S.add(key1);
 const front=new T.DirectionalLight(0xe6ebf5,1.5);front.position.set(9,5,5.5);S.add(front);S.add(new T.HemisphereLight(0x8f9db3,0x0a0a0c,.42));
 const warm=Array.from({length:5},()=>{const l=new T.PointLight(0xffb066,0,2.9,1.6);G.add(l);return l});
 const ground=new T.Mesh(new T.PlaneGeometry(80,80,160,160),new T.MeshLambertMaterial({color:0x101216}));ground.rotation.x=-Math.PI/2;ground.position.y=-.004;ground.receiveShadow=true;S.add(ground);const flat=ground.geometry,moon=(()=>{const g=flat.clone(),p=g.attributes.position,c=[];let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<150;i++)c.push([(r()-.5)*56,(r()-.5)*56,.35+r()*r()*3.4]);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let h=Math.sin(x*.7)*Math.cos(y*.6)*.05;for(const[a,b,q]of c){const d=Math.hypot(x-a,y-b)/q;if(d<1.5)h+=q*.13*(d<1?d*d*1.5-1:.5*Math.exp(-(d-1)*7))}p.setZ(i,h*S2(4.2,8,Math.hypot(x,y)))}g.computeVertexNormals();return g})();
 const c=document.createElement('canvas');c.width=c.height=1024;{const k=c.getContext('2d'),g=k.createRadialGradient(512,512,250,512,512,512);[[0,0],[.33,.03],[.47,.16],[.515,.5],[.53,1],[.565,1],[.58,.5],[.63,.17],[.78,.04],[1,0]].forEach(p=>g.addColorStop(p[0],`rgba(${p[0]>.52&&p[0]<.57?'255,255,255':'186,214,255'},${p[1]})`));k.fillStyle=g;k.fillRect(0,0,1024,1024)}
 const rt=new T.CanvasTexture(c);rt.colorSpace=T.SRGBColorSpace;const ring=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:rt,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));ring.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float gy;').replace('#include <project_vertex>','#include <project_vertex>\ngy=(modelMatrix*vec4(position,1.)).y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float gy;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=smoothstep(.05,2.2,gy);')};S.add(ring);
 const gU={k:{value:1},cut,sky:{value:new T.Color(.62,.78,.95)}},glassM=new T.ShaderMaterial({uniforms:gU,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec3 p,n,w;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`uniform float k,cut;uniform vec3 sky;varying vec3 p,n,w;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
void main(){if(p.y>cut)discard;float along=abs(n.z)>.5?p.x:p.z;vec2 g=vec2(along*2.3,p.y*2.9),c=floor(g),f=fract(g);float tri=step(f.x,f.y);if(h(c+3.)>.5)tri=step(1.-f.x,f.y);float id=h(c+tri*17.);vec3 v=normalize(cameraPosition-w),N=normalize(n+vec3(id-.5,h(c+tri*5.+9.)-.5,0.)*.34);if(dot(N,v)<0.)N=-N;
vec3 r=reflect(-v,N);float fr=.05+.95*pow(1.-max(dot(N,v),0.),4.);float soft=smoothstep(.12,.75,r.y)*.55+pow(max(dot(r,normalize(vec3(-.55,.6,-.2))),0.),14.)*2.4+pow(max(dot(r,normalize(vec3(.8,.35,.6))),0.),22.)*1.6+.06;
vec3 col=mix(vec3(.06,.14,.19),vec3(.13,.27,.33),id)*.8+sky*soft*(.35+fr);gl_FragColor=vec4(col,clamp(.2+.16*id+fr*.6+soft*.32,0.,.82)*k);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const addGlass=G=>{const sheet=(pts,z)=>{const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))));g.translate(0,0,z);const m=new T.Mesh(g,glassM);m.renderOrder=2;G.add(m)},roof=[[-4.35,.02],[4.35,.02],[4.35,.44],[0,2.66],[-4.35,.44]];sheet(roof,.785);sheet(roof,-.84);
 // wings: the panes lean in with the columns, closed by an end wall
 const quad=(...v)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>v[i]),3));g.computeVertexNormals();const m=new T.Mesh(g,glassM);m.renderOrder=2;G.add(m)},zf=y=>.5-.3*(y-1.1),zb=y=>-.54+.305*(y-1.1);
 for(const q of[-1,1]){const a=q*3.12,b=q*4.93;for(const z of[zf,zb])quad([a,1.06,z(1.06)],[b,1.06,z(1.06)],[b,2.6,z(2.6)],[a,1.68,z(1.68)]);quad([b,1.06,zf(1.06)],[b,1.06,zb(1.06)],[b,2.6,zb(2.6)],[b,2.6,zf(2.6)])}};
 const build=async(k)=>{const D=PROJECTS[k],g=new T.Group(),c=D.sections[0].img;if(c){const m=new Image();m.src=I(c);await m.decode().catch(()=>{})}if(D.model){const m=D.model({});g.add(m.group);return{g,update:m.update}}const geo=await load3(D.file,D.size),m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m);if(D.glass)addGlass(g);return{g}};
 let w=1,h=1,u=0,t=0,ent=0,cutT=9,pw=0,wh=0,wo=-1;const dim=[document.getElementById('film'),document.getElementById('grid')],ov={a:0,e:.4,d:12,t:[0,1,0]},P=new T.Vector3(),A=new T.Vector3(),mob=()=>w<=800;let iF=-1,iP=-1,K=[],white=[],cvi=null;
 const at=()=>sn.at();
 const lk=(k,u)=>{const i=clamp(Math.floor(u),0,K.length-2),f=sm(clamp(u-i,0,1)),a=K[i],b=K[i+1];return Array.isArray(a[k])?a[k].map((v,j)=>mix(v,b[k][j],f)):mix(a[k],b[k],f)};
 return{el,has:k=>k in PROJECTS,home:k=>PROJECTS[k].home,get key(){return key},ready:k=>!!cache[k]?.g,
  load:k=>cache[k]??=build(k).then(m=>cache[k]=m).catch(e=>{console.error(e);delete cache[k]}),
  size(W,HH){w=W;h=HH;cam.aspect=w/h;ends();sn.fit(cur)},
  open(k){key=k;D=PROJECTS[k];if(M)G.remove(M.g);M=cache[k];G.add(M.g);M.g.position.y=D.lift||0;el.innerHTML=page(D,k)+MORE;secs=$$('.s',el);links=$$('[data-s]',el);cvi=$('.cvi',el);K=D.sections.map(s=>s.k);iF=D.sections.findIndex(s=>s.t==='floors');iP=D.sections.findIndex(s=>s.t==='parts');white=D.sections.map((s,i)=>s.t==='draw'&&!s.dark?i:-1).filter(i=>i>=0);dr=[];part=-1;D.sections.forEach((s,i)=>{if(s.t==='draw')load(i,0);if(s.t==='floors')pickF(i,s.items.length-1)});
   warm.forEach((l,i)=>{const p=D.lamps?.[i];l.visible=!!p;if(p)l.position.set(...p)});ground.material.color.set(D.ground||0x101216);ground.geometry=D.rough?moon:flat;
   io?.disconnect();io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{root:el,threshold:.25});$$('.rv,.up',el).forEach(x=>io.observe(x));$$('.gs',el).forEach(g=>{g.addEventListener('scroll',ends,{passive:true});g.addEventListener('load',ends,true)});
   el.hidden=false;sn.reset();u=0;cur=-1;cutT=9;ent=still?1:0;yaw=yt=pit=pt=0;down=null;el.classList.remove('turned');pw=0;wh=0;wo=-1;requestAnimationFrame(()=>el.classList.add('on'));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;ends()},
  close(){el.classList.remove('on');el.hidden=true;el.replaceChildren();if(lb.open)lb.close();dim.forEach(x=>x.style.opacity='');key=''},
  step(dt){t+=dt;sn.step(dt);const E=k=>1-Math.exp(-dt*k),g=at();u+=(g-u)*E(4.4);ent=Math.min(1,ent+dt/2.6);const en=1-(1-ent)**3;
   // the room brightens to white for original drawings, then falls dark again
   let wt=0;for(const i of white)wt=Math.max(wt,g<i?S2(.34,.86,g-i+1):1-S2(.14,.62,g-i));wh+=(wt-wh)*E(6);if(Math.abs(wt-wh)<.004)wh=wt;
   if(wh!==wo){wo=wh;el.classList.toggle('lt',wh>.5);secs.forEach((s,i)=>{if(white.includes(i))s.style.opacity=S2(.45,.95,wh);else if(white.includes(i-1)||white.includes(i+1))s.style.opacity=1-S2(.05,.5,wh)});dim.forEach(x=>x.style.opacity=1-wh)}
   const sc=Math.round(g);if(sc!==cur){cur=sc;el.classList.toggle('last',sc>=secs.length-1);links.forEach(a=>a.setAttribute('aria-current',+a.dataset.s===sc))}
   if(!down&&Math.abs(g-ys)>.14&&(yt||pt)){const n=Math.round(yaw/6.28319)*6.28319;yaw-=n;yt=pt=0}
   yaw+=(yt-yaw)*E(down?20:yt||pt?4.5:2.4);pit+=(pt-pit)*E(down?20:4);if(!yt&&!down&&Math.abs(yaw)<.002)yaw=0;
   const inF=iF>=0&&Math.abs(u-iF)<.5,sF=D.sections[iF],ct=inF?sF.items[floor][3]:9,top=(D.size||10)*.6;cutT=Math.min(cutT,ct>8?9:top);if(cutT>top&&ct>8)cutT=9;else{cutT+=((ct>8?top+.05:ct)-cutT)*E(3.2);if(ct>8&&cutT>top)cutT=9}cut.value=cutT;plane.constant=cutT+G.position.y;cutG.value+=((inF&&ct<8?1:0)-cutG.value)*E(4);
   const inP=iP>=0&&Math.abs(u-iP)<.45&&part>=0,q=inP?D.sections[iP].items[part][2]:null;if(q){const f=pw<.02?1:E(2.6);for(const n of['a','e','d'])ov[n]=mix(ov[n],q[n],f);ov.t=ov.t.map((v,j)=>mix(v,q.t[j],f))}pw+=((inP?1:0)-pw)*E(2.6);
   G.rotation.y=yaw*(1-pw)+(still?0:Math.sin(t*.16)*.02);ground.rotation.z=G.rotation.y;if(D.ground===false)G.position.y=still?0:Math.sin(t*.4)*.05;else G.position.y=0;G.updateMatrixWorld();
   const m=mob(),fit=m?Math.max(1,1.62/cam.aspect*.62):Math.max(1,1.62/cam.aspect),az=mix(lk('a',u),ov.a,pw)-yaw*pw+(1-en)*1.5,e0=mix(lk('e',u),ov.e,pw),e=clamp(e0+pit,Math.min(e0,.03),1.35)+(1-en)*.35,d=mix(lk('d',u),ov.d,pw)*fit*(1+(1-en)*1.3),s=lk('s',u);
   A.fromArray(lk('t',u).map((v,j)=>mix(v,ov.t[j],pw)));P.set(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e)).multiplyScalar(d).add(A);P.y=Math.max(P.y,.16);cam.position.copy(P);cam.lookAt(A);cam.setViewOffset(w,h,-(m?0:s[0])*w,(m?.13:-s[1])*h,w,h);
   const r=lk('r',u);ring.position.set(r[0],r[1],r[2]);const rf=1+.4*Math.abs(Math.sin(yaw));ring.position.sub(P).multiplyScalar(rf).add(P);ring.quaternion.copy(cam.quaternion);ring.scale.setScalar(rf*r[3]*(.75+.25*en));ring.material.opacity=r[4]*en*en*(1-pw);ring.visible=ring.material.opacity>.01;
   const l=lk('l',u);key1.intensity=5.2*l*en;front.intensity=1.5*l*(.3+.7*en);const wm=lk('w',u)*en;for(const p of warm)p.intensity=wm;
   const b=wh*wh;S.background.setRGB(mix(.0022,1,b),mix(.0026,1,b),mix(.0036,1,b));S.fog.color.copy(S.background);S.fog.near=mix(d*.8,-2,S2(0,.9,wh));S.fog.far=mix(d*.8+17,.02,S2(0,1,wh));gU.k.value=1-S2(0,.6,wh);G.visible=wh<.995;ground.visible=G.visible&&D.ground!==false;
   if(pt||pit)pt=clamp(pt,.03-e0,1.35-e0);if(cvi)cvi.style.opacity=clamp(1-S2(.12,.8,u),0,1)*en,cvi.style.transform=`scale(${1.06-.06*en+u*.07})`;
   M.update?.({t,dt,part:inP?part:-1,wh});R.render(S,cam)}};
}
