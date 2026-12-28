// Used by the project pages and the About page: rising letters, and scrolling that settles on one section at a time.
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const letters=t=>{let i=0;return t.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span class="c" style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ')};
export const H=(tag,t,cls='')=>`<${tag} class="rv ${cls}" aria-label="${t}"><span aria-hidden="true">${letters(t)}</span></${tag}>`;
// small arrow at the foot of a scrolling page
export const MORE='<button class="more" aria-label="Next section"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>';
// el scrolls; secs() lists its sections; on() says whether it is the page in use
export function snapper(el,secs,on,still){
 let an=null,acc=0,hold=false,last=0,wT=0,eT=0;
 const top=i=>secs()[i].offsetTop,over=i=>Math.max(0,secs()[i].offsetHeight-el.clientHeight),here=()=>{const y=el.scrollTop+4,n=secs().length;let i=0;while(i<n-1&&y>=top(i+1))i++;return i};
 const go=(i,low)=>{i=clamp(i,0,secs().length-1);const to=top(i)+(low&&over(i)>8?over(i):0),from=el.scrollTop,n=Math.abs(to-from)/el.clientHeight;if(n<.003)return;if(still){el.scrollTop=to;return}el.style.scrollSnapType='none';an={from,to,t:0,d:clamp(.75+.13*n,.55,1.4)}};
 // a section taller than the screen scrolls through first
 const room=(i,dir)=>over(i)>8?(dir>0?top(i)+over(i)-el.scrollTop:el.scrollTop-top(i)):0,move=dir=>{const i=here();if(dir<0&&over(i)<=8&&el.scrollTop-top(i)>4)go(i);else if(secs()[i+dir])go(i+dir,dir<0)};
 el.addEventListener('wheel',e=>{if(e.ctrlKey||!on()||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1),m=Math.abs(dy),now=e.timeStamp,gap=now-wT;wT=now;
  if(an){e.preventDefault();last=m;eT=now;return}
  if(hold){if(gap>140||m>last*1.6+12||(now-eT>350&&m>=80&&m>=last*.98)){hold=false;acc=0}else{e.preventDefault();last=m;return}}
  const dir=Math.sign(dy),i=here(),q=room(i,dir);if(q>4){if(m>=q){e.preventDefault();el.scrollTop+=dir*q;hold=true;last=m;eT=now}return}
  e.preventDefault();if(gap>200||Math.sign(acc)!==dir)acc=0;acc+=dy;if(Math.abs(acc)>=28){acc=0;hold=true;last=m;eT=now;move(dir)}},{passive:false});
 addEventListener('keydown',e=>{if(!on()||e.altKey||e.ctrlKey||e.metaKey)return;const sp=e.key===' ',dir=e.key==='ArrowDown'||e.key==='PageDown'||sp&&!e.shiftKey?1:e.key==='ArrowUp'||e.key==='PageUp'||sp?-1:0;if(sp&&e.target.closest?.('button,a,video'))return;if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:secs().length-1);return}if(!dir)return;e.preventDefault();if(an)return;const q=room(here(),dir);if(q>4)el.scrollTop+=dir*Math.min(q,el.clientHeight*.6);else move(dir)});
 el.addEventListener('touchstart',()=>{if(an){an=null;el.style.scrollSnapType=''}},{passive:true});
 return{go,next(){if(an)return;const i=here(),q=room(i,1);if(q>4){const y=el.scrollTop;if(still)el.scrollTop=y+q;else{el.style.scrollSnapType='none';an={from:y,to:y+q,t:0,d:.6}}}else go(i+1)},
  at(){const y=el.scrollTop,S=secs(),n=S.length,h=el.clientHeight;let i=0;while(i<n-1&&y>=S[i+1].offsetTop-1)i++;if(i===n-1)return n-1;const a=S[i].offsetTop+Math.max(0,S[i].offsetHeight-h),b=S[i+1].offsetTop;return i+(b>a?clamp((y-a)/(b-a),0,1):0)},
  reset(){an=null;hold=false;el.style.scrollSnapType='';el.scrollTop=0},
  fit(i){if(on()&&i>=0&&secs()[i]&&!an&&matchMedia('(hover:hover)').matches&&over(i)<=8)el.scrollTop=top(i)},
  step(dt){if(!an)return;an.t=Math.min(1,an.t+dt/an.d);const q=an.t;el.scrollTop=mix(an.from,an.to,q<.5?4*q*q*q:1-(2-2*q)**3/2);if(q===1){el.scrollTop=an.to;an=null;eT=performance.now();el.style.scrollSnapType=''}}}}
