// The AR ER sensor unit, modelled from the breadboard diagram and the prototype photos.
import * as T from './a/three.js';
export function device(ctx){
 const G=new T.Group(),D=new T.Group();G.add(D);D.scale.setScalar(1.75);D.position.y=.72;
 const M=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),add=(g,mat,x=0,y=0,z=0,p=D)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,h,n=20,b=a)=>new T.CylinderGeometry(a,b,h,n);
 const px=(x,z)=>[(x-844)/100,(z-425)/100]; // diagram pixels to model units
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 // breadboards
 const half=top=>tex(1572,496,(k,W,H)=>{k.fillStyle='#e9eaec';k.fillRect(0,0,W,H);const r=(y,c)=>{k.fillStyle=c;k.fillRect(70,y,W-140,5)};r(top?26:H-30,top?'#3a6fd0':'#d03a34');r(top?132:H-138,top?'#d03a34':'#3a6fd0');k.fillStyle='#24272c';const row=(y,g)=>{for(let i=0;i<30;i++)if(!g||i%6!==5)k.fillRect(94+i*47.6,y,15,15)};for(const y of top?[62,96]:[H-112,H-78])row(y,1);for(let j=0;j<5;j++)row(top?232+j*48:40+j*48,0)});
 for(const[t,z]of[[1,-.85],[0,.85]]){const s=M(0xe4e5e7,.7);add(box(3.93,.2,1.24),[s,s,M(0xffffff,.65,0,{map:half(t)}),s,s,s],0,.1,z)}
 // NodeMCU ESP8266
 const esp=new T.Group();esp.position.set((801-844)/100,.36,0);D.add(esp);const E=(g,m,x,y,z)=>add(g,m,x,y,z,esp),blk=M(0x111318,.45,.1),gold=M(0xd9b25a,.35,.8),sil=M(0xc6cad0,.32,.85);
 E(box(2.22,.05,1.15),blk,0,0,0);for(const z of[-.5,.5]){E(box(1.72,.1,.09),blk,.04,-.08,z);for(let i=0;i<15;i++){E(box(.035,.07,.035),gold,-.8+i*.12,.045,z)}}for(const x of[-1.02,1.02])for(const z of[-.47,.47])E(cyl(.05,.056),sil,x,0,z);
 E(box(.72,.11,.72),sil,.42,.08,.05);E(box(.98,.03,.86),M(0x16181d,.5),.5,.035,.05);{const p=[];for(let i=0;i<5;i++)p.push([.92+(i%2?.12:0),-.3+i*.14],[.92+(i%2?0:.12),-.3+i*.14]);for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1];E(box(Math.abs(c-a)+.022,.012,Math.abs(d-b)+.022),gold,(a+c)/2,.055,(b+d)/2)}}
 E(box(.24,.09,.26),M(0x20242b,.4),-.66,.07,.1);E(box(.22,.1,.14),M(0xe0a92c,.4),-.2,.07,-.34);E(box(.16,.1,.24),blk,-.17,.07,.02);for(let i=0;i<16;i++)E(box(.05,.035,.03),i%3?M(0xb08d62,.5):blk,-.46+(i%4)*.085,.04,-.12+Math.floor(i/4)*.15);for(const z of[-.33,.33]){E(box(.14,.07,.12),sil,-.92,.05,z);E(cyl(.035,.05),blk,-.92,.1,z)}E(box(.24,.12,.32),sil,-1.06,.07,0);
 // small status light that breathes while the unit is reading
 const led=E(box(.06,.04,.05),new T.MeshBasicMaterial({color:0x46a5ff,toneMapped:false}),.02,.05,-.4);
 // power lead
 const tube=(p,r,m,n=60)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'catmullrom',.35),n,r,10),m);
 const rub=M(0x15171b,.75);add(box(.66,.2,.36),rub,-1.98,.44,0);add(cyl(.09,.3,16,.13),rub,-2.42,.44,0).rotation.z=Math.PI/2;tube([[-2.5,.44,0],[-3,.42,.02],[-3.6,.2,.3],[-4.2,-.24,.9],[-4.9,-.32,1.9],[-5.3,-.32,3]],.075,rub);
 // display on the back wall, wired across
 const o=new T.Group();o.position.set(-.55,.78,-1.86);o.rotation.x=-.42;D.add(o);const oa=(g,m,x,y,z)=>add(g,m,x,y,z,o);oa(box(1.55,.48,.05),blk,0,0,0);const scr=tex(768,220,k=>{k.fillStyle='#050912';k.fillRect(0,0,768,220);k.fillStyle='#9fd2ff';k.font='600 58px Montserrat,Arial';k.fillText('Room 225',34,86);k.fillText('23.2°C',480,86);k.fillText('unoccupied',34,172)});const sm=new T.MeshBasicMaterial({map:scr,toneMapped:false});oa(new T.PlaneGeometry(1.24,.36),sm,.06,0,.028);for(let i=0;i<4;i++)oa(cyl(.025,.06,10),gold,-.7,.17-i*.11,.02).rotation.x=Math.PI/2;
 const w=c=>M(c,.5),lift=(a,b,h=.34,m,r=.026)=>{const[x,z]=px(...a),[X,Z]=px(...b);tube([[x,.18,z],[x+(X-x)*.06,.24+h*.55,z+(Z-z)*.06],[(x+X)/2,.24+h,(z+Z)/2],[X-(X-x)*.06,.24+h*.55,Z-(Z-z)*.06],[X,.18,Z]],r,m,40)};
 [[0x9a45c8,0,721,-2.02,.5],[0x1b1d22,1,732,-2.1,.56],[0xf0d9b8,2,848,-2.18,.62],[0x7f858e,3,859,-2.26,.68]].forEach(([c,i,x,far,h])=>{const[X,Z]=px(x,513);tube([[-1.25,.94-i*.1,-1.84+i*.05],[-1.62,.9-i*.05,-1.72],[far,.72,-1.1+i*.05],[far-.02,.62,.1],[far+.12,.5,1.15+i*.06],[-1.55+i*.1,h,1.62+i*.05],[X-.12,h+.1,1.3],[X,.2,Z]],.027,w(c),90)});
 lift([866,303],[872,338],.05,w(0xe0c22e));lift([1005,303],[1011,500],.62,w(0xe0c22e));lift([872,350],[965,350],.12,w(0x2f9e58));lift([859,489],[1000,489],.16,w(0x2f9e58));lift([882,362],[988,362],.16,w(0xe8792b));lift([824,501],[988,501],.22,w(0xe8792b));
 // 10k resistor
 {const[x]=px(988,0),r=new T.Group();r.position.set(x,.46,0);D.add(r);const c=(R,h,m,z)=>{const q=add(cyl(R,h),m,0,0,z,r);q.rotation.x=Math.PI/2};c(.012,1.3,sil,0);c(.058,.3,M(0xd9b98c,.6),0);[[0x6b3d1e,-.1],[0x111111,-.04],[0xe8792b,.03],[0xd9b25a,.1]].forEach(q=>c(.061,.026,M(q[0],.5),q[1]));for(const z of[-.65,.65])add(cyl(.012,.3),sil,0,-.14,z,r)}
 // thermistor
 {const[a,z]=px(965,340),[b]=px(988,350);tube([[a,.18,z],[a+.02,.6,z-.03],[a+.07,1.02,z-.08]],.011,sil,20);tube([[b,.18,z],[b-.02,.6,z-.03],[a+.12,1.02,z-.08]],.011,sil,20);const h=add(new T.SphereGeometry(.075,20,16),M(0x15171b,.35),a+.095,1.08,z-.085);h.scale.y=1.25}
 // PIR sensor, standing on its pins
 {const[x,z]=px(1000,512),p=new T.Group();p.position.set(x,.2,z);D.add(p);for(const q of[-.12,0,.12])add(box(.03,.3,.03),gold,q,.06,0,p);add(box(.4,.1,.1),blk,0,.1,0,p);add(box(.46,.78,.05),M(0x1f9a57,.5),0,.52,0,p);for(const y of[.62,.8])add(box(.22,.12,.06),M(0xe0a92c,.4),0,y,.045,p);add(box(.18,.18,.05),blk,0,.36,.045,p);add(cyl(.27,.1,32),M(0xeef0f2,.5),0,.95,0,p);const d=add(new T.SphereGeometry(.24,32,20,0,6.284,0,Math.PI/2),M(0xf4f6f8,.35,0,{transparent:true,opacity:.86}),0,1,0,p);d.scale.y=1.15}
 // laser-cut acrylic case in blue
 const ac=new T.MeshPhysicalMaterial({color:0x2a78ff,transparent:true,opacity:.13,roughness:.08,metalness:0,depthWrite:false,side:T.DoubleSide,specularIntensity:1}),ed=new T.LineBasicMaterial({color:0x8cc4ff,transparent:true,opacity:.85}),cs=new T.Group(),lid=new T.Group();D.add(cs);cs.add(lid);
 const X=2.52,Zb=-2.24,Zf=1.86,Y=-.28,H=1.62,th=.09;
 const plate=(pts,holes,p,place)=>{const s=new T.Shape(pts.map(q=>new T.Vector2(...q)));for(const h of holes)s.holes.push(new T.Path(h.map(q=>new T.Vector2(...q))));const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}),m=new T.Mesh(g,ac);m.renderOrder=4;place(m);const e=new T.LineSegments(new T.EdgesGeometry(g,20),ed);e.renderOrder=5;m.add(e);p.add(m)};
 const teeth=(L,h,n)=>{const p=[[0,0]],s=L/n;for(let i=0;i<n;i++){const o=i%2?th:0;p.push([i*s,-o],[(i+1)*s,-o])}p.push([L,0],[L,h]);for(let i=n-1;i>=0;i--){const o=i%2?th:0;p.push([(i+1)*s,h+o],[i*s,h+o])}p.push([0,h]);return p},R=(x,y,a,b)=>[[x,y],[x+a,y],[x+a,y+b],[x,y+b]],round=(x,y,r)=>Array.from({length:28},(_,i)=>[x+Math.cos(i/28*6.2832)*r,y+Math.sin(i/28*6.2832)*r]);
 plate(teeth(X*2,H,9),[],cs,m=>m.position.set(-X,Y,Zf-th));plate(teeth(X*2,H,9),[],cs,m=>m.position.set(-X,Y,Zb));
 plate(teeth(Zf-Zb,H,7),[R(1.95,.48,.62,.46)],cs,m=>{m.rotation.y=-Math.PI/2;m.position.set(-X+th,Y,Zb)});plate(teeth(Zf-Zb,H,7),[],cs,m=>{m.rotation.y=-Math.PI/2;m.position.set(X,Y,Zb)});
 const slab=[[-X,-Zf],[X,-Zf],[X,-Zb],[-X,-Zb]],[pxx,pz]=px(1000,512);plate(slab,[],cs,m=>{m.rotation.x=-Math.PI/2;m.position.y=Y-th});plate(slab,[round(pxx,-pz,.32),round(1.3,.95,.1),R(-1.3,1.52,1.5,.42)],lid,m=>{m.rotation.x=-Math.PI/2;m.position.y=Y+H});
 const eng=new T.Mesh(new T.PlaneGeometry(1.5,.5),new T.MeshBasicMaterial({map:tex(600,200,k=>{k.fillStyle='#d6eaff';k.font='400 150px Prata,Georgia';k.fillText('AR ER',40,150)}),transparent:true,opacity:.75,depthWrite:false}));eng.rotation.x=-Math.PI/2;eng.position.set(-.5,Y+H+th+.004,1.35);eng.renderOrder=6;lid.add(eng);
 for(const x of[-X+.2,X-.2])for(const z of[Zb+.2,Zf-.2]){add(cyl(.06,H,16),M(0xaab4c2,.35,.7),x,Y+H/2,z,cs);add(cyl(.1,.05,16),sil,x,Y+H+th+.03,z,lid)}
 let op=0;
 return{group:G,update(s){op+=((s.part>=0?1:0)-op)*(1-Math.exp(-s.dt*2.6));const e=op*op*(3-2*op);lid.position.y=e*1.5;lid.rotation.z=e*.1;const k=1-Math.min(1,s.wh*1.6);ac.opacity=(.13-.05*e)*k;ed.opacity=(.85-.35*e)*k;eng.material.opacity=.75*k;led.material.color.setRGB(.25,.62,1).multiplyScalar(.55+.45*Math.sin(s.t*3))}}
}
