/* ===== Shape & Chance: puppet characters =====
   A puppet is a champion's pose art cut into layers (body, head, headband tails, closed eyes)
   that are moved in code: breathing, blinking, a swaying headband, nods while talking.
   Add a champion by cutting their layers into art/puppet/ and adding an entry to RIGS. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* All numbers are pixels in the original pose image. */
const RIGS={
  akane:{src:'art/puppet/akano_',w:377,h:947,
    head:[200,192],      // neck: the head turns around this point
    tails:[139,72],      // headband knot: the tails swing from here
    blinkEvery:[2.4,5.2]}
};
const cache={};
function preload(id){const R=RIGS[id];if(!R||cache[id])return;cache[id]=['body','head','tails','blink'].map(n=>{const i=new Image();i.src=R.src+n+'.png';return i})}
Object.keys(RIGS).forEach(preload);

/* smooth pseudo-random wobble, roughly -1..1 */
const wob=(t,s)=>Math.sin(t*1.7+s)*.5+Math.sin(t*2.9+s*2.3)*.3+Math.sin(t*4.3+s*.7)*.2;
const ease=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3);

function mount(host,id,o){
  const R=RIGS[id];if(!R||!host)return null;o=o||{};
  const pc=(x,y)=>`${x/R.w*100}% ${y/R.h*100}%`;
  const el=document.createElement('div');el.className='pup';el.setAttribute('aria-hidden','true');
  el.style.setProperty('--ar',R.w/R.h);
  el.innerHTML=`<div class="pup-rig">
    <img src="${R.src}body.png" alt="">
    <div class="pup-head" style="transform-origin:${pc(...R.head)}">
      <img class="pup-tails" src="${R.src}tails.png" alt="" style="transform-origin:${pc(...R.tails)}">
      <img src="${R.src}head.png" alt="">
      <img class="pup-blink" src="${R.src}blink.png" alt="">
    </div></div>`;
  if(o.side==='left')el.classList.add('left');
  host.classList.add('has-pup');host.appendChild(el);
  const rig=el.firstElementChild,head=rig.querySelector('.pup-head'),tails=rig.querySelector('.pup-tails'),blink=rig.querySelector('.pup-blink');
  const t0=performance.now()/1000;
  let raf=0,talkUntil=0,acts=[],nextBlink=t0+1+Math.random()*2,blinkEnd=0,dbl=false;
  if(o.enter&&!RM)acts.push({k:'enter',at:t0,d:.9});
  function act(k){const t=performance.now()/1000;acts.push({k,at:t,d:k==='alert'?1.1:k==='nod'?.7:.6})}
  function frame(){
    const t=performance.now()/1000,k=el.clientHeight/R.h;      // k: screen pixels per image pixel
    let hr=Math.sin(t*1.19)*1.1+wob(t*.35,1)*.8,hy=0,hx=0,lean=0,br=Math.sin(t*1.75),tr=Math.sin(t*3.3)*5+Math.sin(t*7.4+1)*2.5,sx=0,op=1,dip=0;
    const talking=t<talkUntil;
    if(talking){const n=wob(t*3.1,4),syl=Math.abs(Math.sin(t*13.5))*Math.max(0,wob(t*1.3,9)+.35);
      hr+=n*3;hy-=syl*9+Math.max(0,n)*5;hx+=n*3;lean=wob(t*.6,2)*.9}
    acts=acts.filter(a=>t<a.at+a.d);
    for(const a of acts){const p=(t-a.at)/a.d;
      if(a.k==='enter'){const q=Math.min(p/.8,1),e=ease(q);sx=(1-e)*1.1;op=Math.min(1,p*4);dip=-Math.sin(q*Math.PI)*170+(p>.8?Math.sin((p-.8)/.2*Math.PI)*14:0);tr-=(1-q)*25}
      if(a.k==='alert'){const s=p<.12?p/.12:Math.max(0,1-(p-.12)/.88);hr+=-8*s*(1+.25*Math.sin(p*30)*(1-p));hx-=10*s;tr+=-22*s;dip+=6*s;
        if(p<.05)blinkEnd=t+.09}
      if(a.k==='nod'){hy+=Math.sin(Math.min(p/.6,1)*Math.PI)*16;hr+=Math.sin(Math.min(p/.6,1)*Math.PI)*-1.5}}
    rig.style.transform=`translate(${sx*100}%,${dip*k}px) rotate(${lean}deg) scale(${1-br*.003},${1+br*.006})`;
    rig.style.opacity=op;
    head.style.transform=`translate(${hx*k}px,${hy*k}px) rotate(${hr}deg)`;
    tails.style.transform=`rotate(${tr}deg) skewY(${Math.sin(t*5.1)*3}deg)`;
    if(t>nextBlink){blinkEnd=t+.11;dbl=Math.random()<.2;nextBlink=t+(dbl?.26:R.blinkEvery[0]+Math.random()*(R.blinkEvery[1]-R.blinkEvery[0]))}
    blink.style.opacity=t<blinkEnd?1:0;
    raf=requestAnimationFrame(frame)}
  if(!RM)raf=requestAnimationFrame(frame);
  return{
    talk(sec){talkUntil=sec>0?performance.now()/1000+sec:0},
    act,
    destroy(){cancelAnimationFrame(raf);el.remove();host.classList.remove('has-pup')}
  };
}
const css=document.createElement('style');
css.textContent=`.has-pup{position:relative;overflow:hidden}
.pup{position:absolute;bottom:3%;right:7%;height:90%;aspect-ratio:var(--ar);pointer-events:none;filter:drop-shadow(0 6px 10px rgba(5,4,25,.55))}
.pup.left{right:auto;left:7%}
.pup-rig{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}
.pup-rig img,.pup-head{position:absolute;inset:0;width:100%;height:100%}
.pup-head,.pup-tails{will-change:transform}
.pup-blink{opacity:0}`;
document.head.appendChild(css);
window.Puppet={mount,has:id=>!!RIGS[id]};
})();
