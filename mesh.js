// Loads a compact model file: positions centred on x and z, standing on y = 0, longest side = size.
import * as T from './a/three.js';
export async function mesh(url,size){
 const buf=Uint8Array.from(atob((await (await fetch(url)).json()).model),c=>c.charCodeAt(0)).buffer,[nv,ni,big]=new Uint32Array(buf,0,3),dim=[...new Float32Array(buf,12,3)],q=new Uint16Array(buf,24,nv*3),off=24+Math.ceil(nv*6/4)*4,idx=big?new Uint32Array(buf,off,ni):new Uint16Array(buf,off,ni),pos=new Float32Array(nv*3);
 for(let i=0;i<nv;i++){pos[i*3]=(q[i*3]/65535-dim[0]/2)*size;pos[i*3+1]=q[i*3+1]/65535*size;pos[i*3+2]=(q[i*3+2]/65535-dim[2]/2)*size}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));g.dim=dim;return g}
