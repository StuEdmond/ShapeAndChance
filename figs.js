/* Shape & Chance: static question diagrams. Each returns an SVG string. Unknowns ('?', 'x', 'y') are drawn in red. */
(function(){
const R='#d6243a',B='#1f6fd1',G='#1f9a55',O='#e07a10',P='#7a4fc9',Y='rgba(255,212,0,.28)',S='currentColor';
const rad=d=>d*Math.PI/180;
const Pt=(cx,cy,r,d)=>[+(cx+r*Math.cos(rad(d))).toFixed(1),+(cy-r*Math.sin(rad(d))).toFixed(1)];
const unk=t=>/\?|^x$|^y$|^[a-z]$|x°|y°/.test(String(t));
const L=(x1,y1,x2,y2,w=3,c=S,ex='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${ex}/>`;
const Pa=(d,w=3,c=S,f='none',ex='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const T=(x,y,t,c,s=16,a='middle',w=800)=>t===''||t==null?'':`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" dominant-baseline="middle" fill="${c||(unk(t)?R:S)}" font-family="Inter,system-ui,sans-serif">${t}</text>`;
const arc=(cx,cy,r,a1,a2)=>{const [x1,y1]=Pt(cx,cy,r,a1),[x2,y2]=Pt(cx,cy,r,a2);return `M${x1} ${y1}A${r} ${r} 0 ${a2-a1>180?1:0} 0 ${x2} ${y2}`};
const Ang=(cx,cy,r,a1,a2,t,c,lr)=>{if(t===''||t==null)return '';const col=c||(unk(t)?R:B);
 const mark=Math.abs((a2-a1)-90)<.6?Pa(`M${Pt(cx,cy,r*.7,a1).join(' ')}L${Pt(cx,cy,r*.7*Math.SQRT2,a1+45).join(' ')}L${Pt(cx,cy,r*.7,a2).join(' ')}`,2.5,col)
  :`<path d="M${cx} ${cy}L${Pt(cx,cy,r,a1).join(' ')}${arc(cx,cy,r,a1,a2).replace(/^M[^A]*/,'')}Z" fill="${col}" opacity=".18"/>`+Pa(arc(cx,cy,r,a1,a2),2.5,col);
 const [lx,ly]=Pt(cx,cy,lr||r+18,(a1+a2)/2);return mark+T(lx,ly,t,col,15)};
const svg=(inner,vb='0 0 340 200')=>`<svg viewBox="${vb}" role="img" aria-label="Diagram" class="qsvg">${inner}</svg>`;
const deg=t=>/^-?\d/.test(String(t))?t+'°':t;
const tick=(p,q,n=1)=>{const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],a=Math.atan2(q[1]-p[1],q[0]-p[0]),nx=-Math.sin(a),ny=Math.cos(a);let s='';for(let i=0;i<n;i++){const o=(i-(n-1)/2)*6,cx=m[0]+Math.cos(a)*o,cy=m[1]+Math.sin(a)*o;s+=L(cx-nx*7,cy-ny*7,cx+nx*7,cy+ny*7,2.5,R)}return s};
const sideLab=(p,q,t,off=16,c)=>{const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],a=Math.atan2(q[1]-p[1],q[0]-p[0]);return T(+(m[0]+Math.sin(a)*off).toFixed(1),+(m[1]-Math.cos(a)*off).toFixed(1),t,c,15)};
const fit=(w,h,W=250,H=130)=>{const k=Math.min(W/w,H/h);return [w*k,h*k]};
const QF={
 line(a,la,lb){const cx=170,cy=150,[ex,ey]=Pt(cx,cy,135,a);return svg(L(20,cy,320,cy,4)+L(cx,cy,ex,ey,4)+Ang(cx,cy,34,0,a,deg(la),null,58)+Ang(cx,cy,26,a,180,deg(lb),null,52),'0 0 340 175')},
 point(vals,labs){const cx=170,cy=100;let s=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="${S}"/>`,acc=15;vals.forEach((v,i)=>{s+=L(cx,cy,...Pt(cx,cy,92,acc),3.5);s+=Ang(cx,cy,26+i*2,acc,acc+v,deg(labs[i]),unk(labs[i])?R:[B,G,O,P][i],52);acc+=v});return svg(s)},
 cross(a,labs){const cx=170,cy=100;const e1=Pt(cx,cy,140,a),e2=Pt(cx,cy,140,a+180);let s=L(25,cy,315,cy,4)+L(...e2,...e1,4);const seg=[[0,a],[a,180],[180,180+a],[180+a,360]];seg.forEach(([p,q],i)=>s+=Ang(cx,cy,28,p,q,deg(labs[i]),null,52));return svg(s)},
 par(th,pa,pb,la,lb){const yT=62,yB=142,dx=40/Math.tan(rad(th)),Tc=[175+dx,yT],Bc=[175-dx,yB],e=75/Math.tan(rad(th));
  let s=L(20,yT,320,yT,4)+L(20,yB,320,yB,4)+Pa(`M300 ${yT-7}L310 ${yT}L300 ${yT+7}M300 ${yB-7}L310 ${yB}L300 ${yB+7}`,3)+L(Bc[0]-e,yB+75,Tc[0]+e,yT-75,4,S,'');
  const pos={ur:[0,th],ul:[th,180],ll:[180,180+th],lr:[180+th,360]};
  s+=Ang(...Tc,24,...pos[pa],deg(la),null,44)+Ang(...Bc,24,...pos[pb],deg(lb),null,44);return svg(s,'0 -10 340 215')},
 tri(la,lb,lc,iso){const A=[60,170],Bp=[280,170],C=iso?[170,30]:[200,30];let s=Pa(`M${A}L${Bp}L${C}Z`,4,S,Y);
  const an=(p,q,r)=>[Math.atan2(-(q[1]-p[1]),q[0]-p[0])*180/Math.PI,Math.atan2(-(r[1]-p[1]),r[0]-p[0])*180/Math.PI];
  const [a1,a2]=an(A,Bp,C),[b1,b2]=an(Bp,C,A),[c1,c2]=an(C,A,Bp);
  s+=Ang(...A,30,a1,a2,deg(la),null,50)+Ang(...Bp,30,b1<0?b1+360:b1,b2<0?b2+360:b2,deg(lb),null,50)+Ang(...C,26,c1<0?c1+360:c1,c2<0?c2+360:c2,deg(lc),null,44);
  if(iso)s+=tick(A,C)+tick(Bp,C);return svg(s)},
 quad(l){const p=[[60,165],[290,175],[250,35],[95,50]];let s=Pa(`M${p.join('L')}Z`,4,S,Y);
  for(let i=0;i<4;i++){const c=p[i],n=p[(i+1)%4],v=p[(i+3)%4];let a1=Math.atan2(-(n[1]-c[1]),n[0]-c[0])*180/Math.PI,a2=Math.atan2(-(v[1]-c[1]),v[0]-c[0])*180/Math.PI;if(a1<0)a1+=360;if(a2<0)a2+=360;if(a2<a1)a2+=360;if(a2-a1>180)[a1,a2]=[a2,a1+360];s+=Ang(...c,26,a1,a2,deg(l[i]),null,46)}return svg(s)},
 poly(n,mode){const cx=170,cy=100,r=78,p=[...Array(n)].map((_,i)=>Pt(cx,cy,r,-90+180/n+i*360/n));let s=Pa(`M${p.join('L')}Z`,4,S,Y);
  if(mode==='ext'){const a=p[0],b=p[1],dx=b[0]-a[0],dy=b[1]-a[1],k=Math.hypot(dx,dy),e=[b[0]+dx/k*60,b[1]+dy/k*60];s+=L(...b,+e[0].toFixed(1),+e[1].toFixed(1),3,R,'stroke-dasharray="6 5"');const c=p[2];let a1=Math.atan2(-(e[1]-b[1]),e[0]-b[0])*180/Math.PI,a2=Math.atan2(-(c[1]-b[1]),c[0]-b[0])*180/Math.PI;if(a1<0)a1+=360;if(a2<0)a2+=360;if(a2<a1)[a1,a2]=[a2,a1];if(a2-a1>180)[a1,a2]=[a2,a1+360];s+=Ang(...b,22,a1,a2,'?',R,42)}
  else if(mode==='int'){const b=p[0],a=p[n-1],c=p[1];let a1=Math.atan2(-(c[1]-b[1]),c[0]-b[0])*180/Math.PI,a2=Math.atan2(-(a[1]-b[1]),a[0]-b[0])*180/Math.PI;if(a1<0)a1+=360;if(a2<0)a2+=360;if(a2<a1)[a1,a2]=[a2,a1];if(a2-a1>180)[a1,a2]=[a2,a1+360];s+=Ang(...b,22,a1,a2,'?',R,40)}
  return svg(s+T(cx,cy,n+' sides',S,14,'middle',700))},
 trig(la,lb,lc,ang,w0,h0){let [w,h]=fit(+w0||4,+h0||3,230,140);w=Math.max(w,110);h=Math.max(h,70);const A=[55,175],Bp=[55+w,175],C=[55+w,175-h],t=Math.atan2(h,w),r=34;
  const arc=`M${A[0]+r} ${A[1]}A${r} ${r} 0 0 0 ${A[0]+r*Math.cos(t)} ${A[1]-r*Math.sin(t)}`;
  return svg(Pa(`M${A}L${Bp}L${C}Z`,4,S,Y)+Pa(`M${Bp[0]-16} 175V${175-16}H${Bp[0]}`,2.5)+Pa(arc,2.5,R)+T(A[0]+r+16*Math.cos(t/2)+4,A[1]-(r+12)*Math.sin(t/2)+5,ang||'θ',R,15,'start')+sideLab(A,Bp,la,-18)+sideLab(Bp,C,lb,-(16+String(lb||'').length*4.6))+sideLab(A,C,lc,30),'0 0 380 200')},
 rtri(a,b,c,la,lb,lc){let [w,h]=fit(+a||3,+b||4,230,140);w=Math.max(w,90);h=Math.max(h,60);const A=[55,175],Bp=[55+w,175],C=[55+w,175-h];
  return svg(Pa(`M${A}L${Bp}L${C}Z`,4,S,Y)+Pa(`M${Bp[0]-16} 175V${175-16}H${Bp[0]}`,2.5)+sideLab(A,Bp,la,-18)+sideLab(Bp,C,lb,-22)+sideLab(A,C,lc,30),'0 0 340 200')},
 rect(l,w){const [W,H]=fit(+l,+w,220,120);const x=(340-W)/2,y=(190-H)/2+5;return svg(Pa(`M${x} ${y}h${W}v${H}h${-W}Z`,4,S,Y)+T(x+W/2,y+H+18,l+' cm')+T(x-12,y+H/2,w+' cm',null,15,'end'))},
 tarea(b,h){const W=230,H=Math.min(130,Math.max(70,W*h/b)),x=55,y=170;const apex=[x+W*.62,y-H];return svg(Pa(`M${x} ${y}H${x+W}L${apex.join(' ')}Z`,4,S,Y)+L(apex[0],apex[1],apex[0],y,2.5,R,'stroke-dasharray="6 5"')+Pa(`M${apex[0]} ${y-12}h12v12`,2,R)+T(x+W/2,y+18,b+' cm')+T(apex[0]+10,y-H/2,h+' cm',R,15,'start'))},
 para(b,h){const W=200,H=110,x=50,y=165,sk=55;return svg(Pa(`M${x} ${y}H${x+W}L${x+W+sk} ${y-H}H${x+sk}Z`,4,S,Y)+L(x+sk,y-H,x+sk,y,2.5,R,'stroke-dasharray="6 5"')+Pa(`M${x+sk} ${y-12}h12v12`,2,R)+T(x+W/2,y+18,b+' cm')+T(x+sk+8,y-H/2,h+' cm',R,15,'start'))},
 trap(a,c,h){const W=240,x=50,y=165,H=110,top=W*Math.min(.85,Math.max(.35,a/c));const tx=x+(W-top)/2;return svg(Pa(`M${x} ${y}H${x+W}L${tx+top} ${y-H}H${tx}Z`,4,S,Y)+L(tx+top*.5,y-H,tx+top*.5,y,2.5,R,'stroke-dasharray="6 5"')+T(tx+top/2,y-H-14,a+' cm')+T(x+W/2,y+18,c+' cm')+T(tx+top*.5+8,y-H/2,h+' cm',R,15,'start'))},
 circ(v,kind){const cx=170,cy=100,r=78;let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${Y}" stroke="${S}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="4" fill="${S}"/>`;
  s+=kind==='d'?L(cx-r,cy,cx+r,cy,3,B)+T(cx,cy-14,v+' cm',B):L(cx,cy,cx+r*.71,cy-r*.71,3,B)+T(cx+r*.36-10,cy-r*.36-14,v+' cm',B,15,'end');return svg(s)},
 cuboid(l,w,h){const x=70,y=170,W=150,H=90,dx=55,dy=-38;return svg(Pa(`M${x} ${y}h${W}v${-H}h${-W}Z`,4,S,Y)+Pa(`M${x} ${y-H}l${dx} ${dy}h${W}l${-dx} ${-dy}`,4,S,'rgba(255,212,0,.15)')+Pa(`M${x+W} ${y}l${dx} ${dy}v${-H}`,4)+L(x+dx,y+dy,x+dx,y+dy-H,2,S,'stroke-dasharray="5 5" opacity=".5"')+T(x+W/2,y+18,l+' cm')+T(x-10,y-H/2,h+' cm',null,15,'end')+T(x+W+dx/2+14,y+dy/2+4,w+' cm',null,15,'start'))},
 cube(s_){return QF.cuboid(s_,s_,s_)},
 triprism(b,h,l){const x=60,y=170,W=110,H=95,dx=130,dy=-30,ap=[x+W/2,y-H];return svg(Pa(`M${x} ${y}h${W}L${ap.join(' ')}Z`,4,S,Y)+Pa(`M${ap.join(' ')}l${dx} ${dy}l${W/2} ${H}l${-dx} ${-dy}`,4)+L(x,y,x+dx,y+dy,2,S,'stroke-dasharray="5 5" opacity=".5"')+L(x+dx,y+dy,ap[0]+dx,ap[1]+dy,2,S,'stroke-dasharray="5 5" opacity=".5"')+L(ap[0],ap[1],ap[0],y,2.5,R,'stroke-dasharray="6 5"')+T(x+W/2,y+18,b+' cm')+T(ap[0]+7,y-H/2+10,h+' cm',R,14,'start')+T(x+W/2+dx/2+30,y+dy/2+18,l+' cm',null,15,'start'))},
 prism(A,l){const x=60,y=165,dx=150,dy=-40,pts=[[0,0],[70,0],[95,-50],[40,-95],[-10,-50]];const f=pts.map(([a,b])=>[x+a,y+b]),k=f.map(([a,b])=>[a+dx,b+dy]);
  return svg(Pa(`M${k.join('L')}Z`,3,S,'none','opacity=".55"')+f.map((p,i)=>L(...p,...k[i],3)).join('')+Pa(`M${f.join('L')}Z`,4,S,'#fff3c4')+T(x+38,y-45,A+' cm²',null,14)+T(x+dx/2+75,y+dy/2+14,l+' cm',null,15,'start'))},
 cyl(r,h){const cx=120,rx=50,ry=18,top=50,bot=160;return svg(Pa(`M${cx-rx} ${top}V${bot}A${rx} ${ry} 0 0 0 ${cx+rx} ${bot}V${top}`,4,S,Y)+`<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="rgba(255,212,0,.4)" stroke="${S}" stroke-width="4"/>`+L(cx,top,cx+rx,top,3,B)+T(cx+rx/2,top-ry-12,r+' cm',B,14)+L(cx+rx+22,top,cx+rx+22,bot,2.5,R,'stroke-dasharray="6 5"')+T(cx+rx+32,(top+bot)/2,h+' cm',R,15,'start'),'0 0 300 200')},
 grid(pts,o){o=o||{};const n=o.n||6,u=Math.min(13,90/n),cx=170,cy=100;let s='';
  for(let i=-n;i<=n;i++){s+=L(cx+i*u,cy-n*u,cx+i*u,cy+n*u,1,S,'opacity=".15"');s+=L(cx-n*u,cy+i*u,cx+n*u,cy+i*u,1,S,'opacity=".15"')}
  s+=L(cx-n*u-6,cy,cx+n*u+6,cy,2)+L(cx,cy+n*u+6,cx,cy-n*u-6,2)+T(cx+n*u+12,cy,'x',S,13)+T(cx,cy-n*u-14,'y',S,13);
  for(let i=-n;i<=n;i+=Math.max(1,Math.round(n/3)))if(i){s+=T(cx+i*u,cy+11,i,S,9,'middle',600);s+=T(cx-10,cy-i*u,i,S,9,'end',600)}
  if(o.line)s+=L(cx+o.line[0]*u,cy-o.line[1]*u,cx+o.line[2]*u,cy-o.line[3]*u,2.5,G,'stroke-dasharray="6 4"');
  (pts||[]).forEach(([x,y,lab,col])=>{s+=`<circle cx="${cx+x*u}" cy="${cy-y*u}" r="5" fill="${col||B}" stroke="#fff" stroke-width="1.5"/>`+T(cx+x*u+8,cy-y*u-10,lab,col||B,13,'start')});
  return svg(s,'0 0 340 200')},
 similar(a,b,A,B2){const k=Math.min(1.8,Math.max(1.3,A/a||1.6));const w1=Math.min(70,50*b/a),h1=50,w2=w1*k,h2=h1*k;const x1=50,x2=180,y=175;
  return svg(Pa(`M${x1} ${y}h${w1}v${-h1}h${-w1}Z`,4,S,Y)+T(x1+w1/2,y+14,b+' cm',null,13)+T(x1-6,y-h1/2,a+' cm',null,13,'end')+Pa(`M${x2} ${y}h${w2}v${-h2}h${-w2}Z`,4,S,'rgba(31,111,209,.12)')+T(x2+w2/2,y+14,B2,null,13)+T(x2-6,y-h2/2,A+' cm',null,13,'end'),'0 0 340 200')},
 bag(cs){const cx=170;let s=Pa('M95 60Q80 190 170 190Q260 190 245 60Z',4,S,'rgba(140,100,60,.12)')+Pa('M95 60Q170 40 245 60',4)+Pa('M120 52Q170 20 220 52',3,S,'none','opacity=".5"');
  const all=[];cs.forEach(([n,col])=>{for(let i=0;i<n;i++)all.push(col)});const per=Math.ceil(Math.sqrt(all.length*1.6));
  all.forEach((col,i)=>{const r=Math.floor(i/per),c=i%per,rowN=Math.min(per,all.length-r*per);const x=cx+(c-(rowN-1)/2)*22,y=170-r*22;s+=`<circle cx="${x}" cy="${y}" r="9" fill="${col}" stroke="#111" stroke-width="1.5"/>`});return svg(s)},
 venn(la,lab,lb,out,na,nb){const s=`<rect x="20" y="15" width="300" height="170" rx="10" fill="none" stroke="${S}" stroke-width="2.5"/><circle cx="135" cy="100" r="68" fill="rgba(214,36,58,.12)" stroke="${R}" stroke-width="3"/><circle cx="205" cy="100" r="68" fill="rgba(31,111,209,.12)" stroke="${B}" stroke-width="3"/>`
  +T(110,100,la)+T(170,100,lab)+T(232,100,lb)+T(300,170,out,null,15,'end')+T(40,30,na,R,13,'start')+T(300,30,nb,B,13,'end');return svg(s)},
 dice2(t){let s='';if(t)for(let i=1;i<=6;i++)for(let j=1;j<=6;j++){const x=60+(j-1)*36,y=20+(i-1)*26.7,hit=i+j===t;s+=`<rect x="${x}" y="${y}" width="36" height="26.7" fill="${hit?'#ffd400':'none'}"/>`+T(x+18,y+13.4,i+j,hit?'#111':'#888',12,'middle',hit?800:500)}for(let i=0;i<=6;i++){s+=L(60+i*36,20,60+i*36,180,i===0?2.5:1.2,S,i?'opacity=".35"':'');s+=L(60,20+i*26.7,276,20+i*26.7,i===0?2.5:1.2,S,i?'opacity=".35"':'')}
  for(let i=1;i<=6;i++){s+=T(42+i*36,10,i,B,13);s+=T(48,7+i*26.7,i,R,13,'end')}return svg(s+T(170,194,'every pair of scores: 6 × 6 grid',S,12,'middle',600),'0 -5 340 210')},
 tree(p1,lab1,lab2){const s=L(40,100,140,50,3)+L(40,100,140,150,3)+L(160,50,260,25,3)+L(160,50,260,75,3)+L(160,150,260,125,3)+L(160,150,260,175,3)
  +T(80,62,p1[0],B,13)+T(80,140,p1[1],B,13)+T(140,34,lab1[0],S,13)+T(140,168,lab1[1],S,13)+T(200,26,p1[2],G,12)+T(200,76,p1[3],G,12)+T(200,124,p1[2],G,12)+T(200,176,p1[3],G,12)+T(268,25,lab2[0],S,12,'start')+T(268,75,lab2[1],S,12,'start')+T(268,125,lab2[0],S,12,'start')+T(268,175,lab2[1],S,12,'start');return svg(s)},
 pie(vals,labs){const cx=150,cy=100,r=80,cols=['#ff8a8a','#8ab8ff','#8ee0a8','#ffd27a','#c9a8ff'];let a=90,s='';
  vals.forEach((v,i)=>{const [x1,y1]=Pt(cx,cy,r,a),[x2,y2]=Pt(cx,cy,r,a-v);s+=`<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 ${v>180?1:0} 1 ${x2} ${y2}Z" fill="${cols[i]}" stroke="#111" stroke-width="2"/>`;const [lx,ly]=Pt(cx,cy,r*.6,a-v/2);s+=T(lx,ly,labs[i],unk(labs[i])?R:'#111',13);a-=v});return svg(s,'0 0 300 200')},
 scatter(pts,xl,yl){let s=L(50,170,310,170,2.5)+L(50,170,50,15,2.5)+T(180,190,xl,S,12,'middle',700)+`<text x="18" y="95" font-size="12" font-weight="700" text-anchor="middle" fill="${S}" transform="rotate(-90 18 95)" font-family="Inter,sans-serif">${yl}</text>`;
  pts.forEach(([x,y])=>s+=Pa(`M${55+x*2.5-5} ${168-y*1.5-5}l10 10M${55+x*2.5+5} ${168-y*1.5-5}l-10 10`,2.5,B));return svg(s,'0 0 330 200')},
 numline(vals){const mn=Math.min(...vals,-1),mx=Math.max(...vals,1),lo=Math.floor(mn)-1,hi=Math.ceil(mx)+1,u=280/(hi-lo),X=v=>30+(v-lo)*u;let s=L(22,70,318,70,3)+Pa('M310 63L320 70L310 77',3);
  for(let v=lo;v<=hi;v++){s+=L(X(v),62,X(v),78,v===0?3:1.5);if((hi-lo)<=14||v%2===0)s+=T(X(v),94,v<0?'−'+(-v):v,S,11,'middle',600)}return svg(s,'0 20 340 90')},
 bars(m,n,lm,ln){const W=260,u=W/(m+n),x=40;let s='';for(let i=0;i<m+n;i++)s+=`<rect x="${x+i*u}" y="70" width="${u}" height="44" fill="${i<m?'#f9c6d6':'#c9b49a'}" stroke="#111" stroke-width="2"/>`;
  return svg(s+T(x+m*u/2,55,lm,'#b0305c',14)+T(x+m*u+n*u/2,55,ln,'#6b4a2a',14),'0 20 340 120')},
 table(rows,head){return `<table class="qtab"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`},
 map(cm,scale){return svg(Pa('M30 150Q80 60 150 90T310 50',3,S,'none','stroke-dasharray="2 8" opacity=".4"')+`<circle cx="70" cy="140" r="8" fill="${B}"/><circle cx="270" cy="60" r="8" fill="${R}"/>`+L(70,140,270,60,3,S,'stroke-dasharray="7 5"')+T(70,164,'Shrine',B,13)+T(270,36,'Temple',R,13)+T(170,92,cm+' cm on the map',S,13)+`<rect x="20" y="175" width="300" height="22" rx="4" fill="${Y}"/>`+T(170,186,'Scale '+scale,S,12,'middle',700),'0 20 340 180')}
};

const N=t=>+String(t).replace('−','-');
QF.auto=function(t){if(!t)return '';let m;const c='(−?\\d+)';
 if(m=t.match(/sit on a straight line\. One is (\d+)°/))return QF.line(+m[1],m[1],'x');
 if(m=t.match(/Angles on a straight line are (\d+)x and x \+ (\d+)/))return QF.line(70,'x + '+m[2],m[1]+'x');
 if(m=t.match(/angles (?:meet )?at a point: (\d+)°, (\d+)° and x/i)){const a=+m[1],b=+m[2];return QF.point([a,b,360-a-b],[a,b,'x'])}
 if(m=t.match(/lines cross\. One angle is (\d+)°.*(opposite|next to)/)){const a=+m[1];return QF.cross(Math.min(Math.max(a,25),155),[a,m[2]==='next to'?'?':'',m[2]==='opposite'?'?':'',''])}
 if(m=t.match(/Two lines cross\. One angle is (\d+)°, so the angle vertically opposite/)){const a=+m[1];return QF.cross(Math.min(Math.max(a,25),155),[a,'','?',''])}
 const th=a=>Math.min(Math.max(a,32),148);
 if(m=t.match(/Z shape is (\d+)°/))return QF.par(th(+m[1]),'ll','ur',m[1],'?');
 if(m=t.match(/F shape is (\d+)°/))return QF.par(th(+m[1]),'ur','ur',m[1],'?');
 if(m=t.match(/C shape(?: between parallel lines)?\. One is (\d+)°/))return QF.par(th(+m[1]),'lr','ur','?',m[1]);
 if(m=t.match(/isosceles triangle has a top angle of (\d+)°/))return QF.tri('?','?',m[1],1);
 if(m=t.match(/isosceles triangle has two base angles of (\d+)°/))return QF.tri(m[1],m[1],'?',1);
 if(m=t.match(/Angles in a triangle are x, 2x and (\d+)°/))return QF.tri('x','2x',m[1]);
 if(m=t.match(/triangle has angles (?:of )?(\d+)° and (\d+)°/))return QF.tri(m[1],m[2],'x');
 if(m=t.match(/quadrilateral has angles of (\d+)°, (\d+)° and (\d+)°/))return QF.quad([m[1],m[2],m[3],'x']);
 if(m=t.match(/interior angles of a (\d+)-sided polygon/))return QF.poly(+m[1]);
 if(m=t.match(/exterior angle of a regular polygon with (\d+) sides/))return QF.poly(+m[1],'ext');
 if(m=t.match(/interior angle of a regular polygon with (\d+) sides/))return QF.poly(+m[1],'int');
 if(m=t.match(/hypotenuse is (\d+) cm and one short side is (\d+) cm/)){const c=+m[1],b=+m[2],a=Math.sqrt(c*c-b*b);return QF.rtri(a,b,c,'?',b+' cm',c+' cm')}
 if(m=t.match(/[Ss]hort sides of (\d+) cm and (\d+) cm/))return QF.rtri(+m[1],+m[2],0,m[1]+' cm',m[2]+' cm','?');
 if(m=t.match(new RegExp('distance between \\('+c+', '+c+'\\) and \\('+c+', '+c+'\\)')))return QF.grid([[N(m[1]),N(m[2]),'A'],[N(m[3]),N(m[4]),'B','#d6243a']],{n:Math.max(6,...[m[1],m[2],m[3],m[4]].map(v=>Math.abs(N(v))))});
 if(m=t.match(/triangle has base (\d+) cm and height (\d+) cm, and the prism is (\d+) cm long/))return QF.triprism(m[1],m[2],m[3]);
 if(m=t.match(/rectangle is (\d+) cm by (\d+) cm/))return QF.rect(+m[1],+m[2]);
 if(m=t.match(/parallelogram has base (\d+) cm and perpendicular height (\d+) cm/))return QF.para(m[1],m[2]);
 if(m=t.match(/triangle has base (\d+) cm and (?:perpendicular )?height (\d+) cm/))return QF.tarea(+m[1],+m[2]);
 if(m=t.match(/trapezium has parallel sides (\d+) cm and (\d+) cm,? and height (\d+) cm/))return QF.trap(+m[1],+m[2],m[3]);
 if(m=t.match(/cylinder has radius (\d+) cm and length (\d+) cm/))return QF.cyl(m[1],m[2]);
 if(m=t.match(/circle has radius (\d+) cm/))return QF.circ(m[1],'r');
 if(m=t.match(/circle has diameter (\d+) cm/))return QF.circ(m[1],'d');
 if(m=t.match(/cross-section area (\d+) cm² and length (\d+) cm/))return QF.prism(m[1],m[2]);
 if(m=t.match(/cuboid (\d+) cm × (\d+) cm × (\d+) cm/))return QF.cuboid(m[1],m[2],m[3]);
 if(m=t.match(/cube with edges of (\d+) cm/))return QF.cube(m[1]);
 if(m=t.match(/small one’s sides are (\d+) cm and (\d+) cm\. The big one’s short side is ([\d.]+) cm/))return QF.similar(+m[1],+m[2],+m[3],'?');
 if(m=t.match(new RegExp('Enlarge \\('+c+', '+c+'\\) by scale factor 2 with centre \\('+c+', '+c+'\\)')))return QF.grid([[N(m[1]),N(m[2]),'P'],[N(m[3]),N(m[4]),'C','#1f9a55']],{n:8});
 if(m=t.match(new RegExp('^(?:Translate|Reflect|Rotate) \\('+c+', '+c+'\\)'))||(m=t.match(new RegExp('^\\('+c+', '+c+'\\) is enlarged'))))return QF.grid([[N(m[1]),N(m[2]),'P']],{n:8});
 if(m=t.match(/Share £(\d+) in the ratio (\d+) : (\d+)/))return QF.bars(+m[2],+m[3],'','');
 if(m=t.match(/bag has (\d+) red, (\d+) blue and (\d+) green counters/))return QF.bag([[+m[1],'#e03b3b'],[+m[2],'#3a6ff0'],[+m[3],'#2eaa5a']]);
 return ''};

QF.angle=a=>{const cx=110,cy=150;const [ex,ey]=Pt(cx,cy,120,a);return svg(L(cx,cy,cx+150,cy,4)+L(cx,cy,ex,ey,4)+(a===90?Pa(`M${cx+18} ${cy}V${cy-18}H${cx}`,3,B):Pa(arc(cx,cy,a>180?22:30,0,a),3,B))+T(...Pt(cx,cy,a>180?44:54,a/2),a+'°',B,16),'0 0 340 200')};
QF.sides=(a,b,c)=>{const A=[60,165],Bp=[280,165],C=[230,45];return svg(Pa(`M${A}L${Bp}L${C}Z`,4,S,Y)+sideLab(A,Bp,a,-18)+sideLab(Bp,C,b,-18)+sideLab(A,C,c,18))};
QF.enl=(s1,s2,k)=>{const w1=60,h1=40,w2=w1*1.9,h2=h1*1.9,y=170;return svg(Pa(`M40 ${y}h${w1}v${-h1}h${-w1}Z`,4,S,Y)+T(40+w1/2,y+14,s1,null,13)+Pa(`M175 ${y}h${w2}v${-h2}h${-w2}Z`,4,S,'rgba(31,111,209,.12)')+T(175+w2/2,y+14,s2,null,13)+Pa('M112 120Q140 95 165 112',3,G)+Pa('M157 104L166 113L154 116',3,G)+T(140,82,'× '+k,unk(k)?R:G,15),'0 0 340 200')};
QF.solid=n=>{const C='rgba(255,212,0,.28)';
 if(n==='cube'||n==='cuboid'){const x=80,y=165,W=n==='cube'?110:160,H=110,dx=55,dy=-38;return svg(Pa(`M${x} ${y}h${W}v${-H}h${-W}Z`,4,S,C)+Pa(`M${x} ${y-H}l${dx} ${dy}h${W}l${-dx} ${-dy}`,4,S,'rgba(255,212,0,.15)')+Pa(`M${x+W} ${y}l${dx} ${dy}v${-H}`,4)+L(x+dx,y+dy,x+dx,y+dy-H,2,S,'stroke-dasharray="5 5" opacity=".5"')+L(x,y,x+dx,y+dy,2,S,'stroke-dasharray="5 5" opacity=".5"')+L(x+dx,y+dy,x+dx+W,y+dy,2,S,'stroke-dasharray="5 5" opacity=".5"'))}
 if(n==='triangular prism'){const x=60,y=170,W=110,H=95,dx=130,dy=-30,ap=[x+W/2,y-H];return svg(Pa(`M${x} ${y}h${W}L${ap.join(' ')}Z`,4,S,C)+Pa(`M${ap.join(' ')}l${dx} ${dy}l${W/2} ${H}l${-dx} ${-dy}`,4)+L(x,y,x+dx,y+dy,2,S,'stroke-dasharray="5 5" opacity=".5"')+L(x+dx,y+dy,ap[0]+dx,ap[1]+dy,2,S,'stroke-dasharray="5 5" opacity=".5"'))}
 if(n==='pentagonal prism'){const x=60,y=165,dx=150,dy=-40,pts=[[0,0],[70,0],[95,-50],[40,-95],[-10,-50]];const f=pts.map(([a,b])=>[x+a,y+b]),k=f.map(([a,b])=>[a+dx,b+dy]);return svg(Pa(`M${k.join('L')}Z`,3,S,'none','opacity=".55"')+f.map((p,i)=>L(...p,...k[i],3)).join('')+Pa(`M${f.join('L')}Z`,4,S,'#fff3c4'))}
 if(n==='tetrahedron'){const A=[70,165],Bp=[250,165],C=[190,120],D=[160,30];return svg(Pa(`M${A}L${Bp}L${D}Z`,4,S,C)+L(...Bp,...C,2,S,'stroke-dasharray="5 5" opacity=".55"')+L(...A,...C,2,S,'stroke-dasharray="5 5" opacity=".55"')+L(...D,...C,2,S,'stroke-dasharray="5 5" opacity=".55"'))}
 if(n==='square-based pyramid'){const A=[70,165],Bp=[220,165],C=[275,125],Dd=[125,125],P=[170,30];return svg(Pa(`M${A}L${Bp}L${C}L${P}Z`,4,S,'rgba(255,212,0,.2)')+Pa(`M${A}L${Bp}L${P}Z`,4,S,'rgba(255,212,0,.3)')+L(...A,...Dd,2,S,'stroke-dasharray="5 5" opacity=".55"')+L(...Dd,...C,2,S,'stroke-dasharray="5 5" opacity=".55"')+L(...Dd,...P,2,S,'stroke-dasharray="5 5" opacity=".55"'))}
 return ''};
const auto0=QF.auto;
QF.auto=function(t){const r=auto0(t);if(r)return r;let m;const c='(−?\\d+)';
 if(m=t.match(/What type of angle is (\d+)°/))return QF.angle(+m[1]);
 if(m=t.match(/triangle has sides (\d+), (\d+) and (\d+)/))return QF.sides(m[1],m[2],m[3]);
 if(m=t.match(/(?:A |An )(cube|cuboid|tetrahedron|triangular prism|pentagonal prism|square-based pyramid)\b/))return QF.solid(m[1]);
 if(m=t.match(new RegExp('(?:Translate|Reflect|Rotate) \\('+c+', '+c+'\\)')))return QF.grid([[N(m[1]),N(m[2]),'P']],{n:8});
 if(m=t.match(/enlarged by scale factor ([\d½]+)\. A side was (\d+) cm/)||(m=t.match(/A side of (\d+) cm is enlarged by scale factor (½)/))&&(m=[0,m[2],m[1]]))return QF.enl(m[2]+' cm','?',m[1]);
 if(m=t.match(/A side of (\d+) cm becomes (\d+) cm after an enlargement/))return QF.enl(m[1]+' cm',m[2]+' cm','?');
 if(m=t.match(/similar with scale factor (\d+)\. A side of the small shape is (\d+) cm/))return QF.enl(m[2]+' cm','?',m[1]);
 return ''};

QF.shape=n=>{const cx=170,cy=100,F='rgba(255,212,0,.28)',reg=(k,r,o)=>Pa(`M${[...Array(k)].map((_,i)=>Pt(cx,cy,r,o+i*360/k)).join('L')}Z`,4,S,F);
 if(n==='square')return svg(Pa('M110 40h120v120h-120Z',4,S,F));if(n==='rectangle')return svg(Pa('M80 55h180v95h-180Z',4,S,F));
 if(n==='parallelogram')return svg(Pa('M70 150h150l50 -100h-150Z',4,S,F));if(n==='kite')return svg(Pa('M170 25L230 80L170 180L110 80Z',4,S,F));
 if(n==='isosceles trapezium')return svg(Pa('M70 150h200l-50 -95h-100Z',4,S,F));
 if(n==='equilateral triangle')return svg(reg(3,90,90));if(n==='regular pentagon')return svg(reg(5,85,90));if(n==='regular hexagon')return svg(reg(6,85,0));if(n==='regular octagon')return svg(reg(8,85,22.5));return ''};
const auto1=QF.auto;
QF.auto=function(t){const r=auto1(t);if(r)return r;let m;
 if(m=t.match(/(?:symmetry (?:of|does) )(?:a |an )?(square|rectangle|parallelogram|kite|isosceles trapezium|equilateral triangle|regular pentagon|regular hexagon|regular octagon)/))return QF.shape(m[1]);
 if(m=t.match(/similar with scale factor ([\d.]+)\. A side of the small shape is ([\d.]+) cm/))return QF.enl(m[2]+' cm','?',m[1]);
 if(m=t.match(/locus of points exactly (\d+) cm from a point/))return svg(`<circle cx="120" cy="100" r="6" fill="${B}"/>`+T(120,80,'A',B,15)+L(120,100,240,100,3,R,'stroke-dasharray="7 5"')+T(180,86,m[1]+' cm',R,14)+`<circle cx="240" cy="100" r="5" fill="${R}"/>`);
 if(/same distance from A and from B/.test(t))return svg(`<circle cx="100" cy="110" r="6" fill="${B}"/><circle cx="240" cy="110" r="6" fill="${B}"/>`+T(100,90,'A',B,15)+T(240,90,'B',B,15)+L(100,110,240,110,2,S,'opacity=".35"'));
 if(m=t.match(/Angles in a ([ZFC]) shape between parallel lines are called/)){const z=m[1];return z==='Z'?QF.par(55,'ll','ur','a','b'):z==='F'?QF.par(55,'ur','ur','a','b'):QF.par(55,'lr','ur','a','b')}
 return ''};

QF.pv=(rows,hi)=>{const cols=['Th','H','T','O','.','t','h','th'],w=38,x0=170-cols.length*w/2;let s='';
 cols.forEach((c,i)=>{s+=`<rect x="${x0+i*w}" y="20" width="${w}" height="30" fill="${c==='.'?'none':i===hi?'#ffd400':'#eee8d8'}" stroke="${c==='.'?'none':S}" stroke-width="2"/>`+T(x0+i*w+w/2,35,c,S,14)});
 rows.forEach((r,j)=>{const [ip,dp='']=String(r).split('.'),y=80+j*42;const digs={};ip.split('').reverse().forEach((d,k)=>digs[3-k]=d);if(String(r).includes('.'))digs[4]='.';dp.split('').forEach((d,k)=>digs[5+k]=d);
  for(const k in digs){if(+k===hi)s+=`<rect x="${x0+k*w+3}" y="${y-17}" width="${w-6}" height="34" rx="5" fill="rgba(255,212,0,.45)"/>`;s+=T(x0+k*w+w/2,y,digs[k],j===0?B:R,24)}});
 return svg(s,'0 0 340 '+(80+rows.length*42))};
QF.ftree=n=>{const fac=[];let m=n,p=2;while(m>1){if(m%p===0){fac.push(p);m/=p}else p++}let s='',x=170,y=26,cur=n;s+=T(x,y,n,B,18);
 for(let i=0;i<fac.length-1;i++){const pr=fac[i],rest=cur/pr,ny=y+38;s+=L(x-6,y+10,x-36,ny-10,2.5)+L(x+6,y+10,x+30,ny-10,2.5)+`<circle cx="${x-42}" cy="${ny}" r="14" fill="#ffd400" stroke="${S}" stroke-width="2"/>`+T(x-42,ny,pr,S,15)+T(x+36,ny,rest,i===fac.length-2?S:B,17);
  if(i===fac.length-2)s+=`<circle cx="${x+36}" cy="${ny}" r="14" fill="#ffd400" stroke="${S}" stroke-width="2"/>`+T(x+36,ny,rest,S,15);x+=36;y=ny;cur=rest}
 return svg(s,'0 0 340 '+Math.max(120,y+30))};
QF.nl=(lo,hi,marks)=>{const u=290/(hi-lo),X=v=>25+(v-lo)*u;let s=L(18,70,322,70,3)+Pa('M314 63L324 70L314 77',3);
 for(let v=lo;v<=hi;v++){s+=L(X(v),62,X(v),78,v===0?3:1.5);if(hi-lo<=14||v%2===0)s+=T(X(v),94,v<0?'−'+(-v):v,S,11,'middle',600)}
 (marks||[]).forEach(([v,l,c])=>{s+=`<circle cx="${X(v)}" cy="70" r="7" fill="${c||R}" stroke="#fff" stroke-width="2"/>`+T(X(v),46,l,c||R,14)});return svg(s,'0 25 340 85')};
QF.jump=(a,d,lo,hi)=>{lo=lo??Math.min(a,a+d,0)-2;hi=hi??Math.max(a,a+d,0)+2;const u=290/(hi-lo),X=v=>25+(v-lo)*u,b=a+d;let s=L(18,110,322,110,3)+Pa('M314 103L324 110L314 117',3);
 for(let v=lo;v<=hi;v++){s+=L(X(v),102,X(v),118,v===0?3:1.5);s+=T(X(v),134,v<0?'−'+(-v):v,S,11,'middle',600)}
 const mx=(X(a)+X(b))/2,h=Math.min(70,Math.abs(X(b)-X(a))*.5+20);s+=Pa(`M${X(a)} 100Q${mx} ${100-h*1.6} ${X(b)} 100`,3,d>0?G:R)+Pa(`M${X(b)-(d>0?9:-9)} 92L${X(b)} 100L${X(b)-(d>0?10:-10)} 104`,3,d>0?G:R);
 s+=`<circle cx="${X(a)}" cy="110" r="6" fill="${B}"/><circle cx="${X(b)}" cy="110" r="6" fill="${d>0?G:R}"/>`+T(mx,100-h*.8-12,(d>0?'+':'−')+Math.abs(d),d>0?G:R,16);return svg(s,'0 10 340 140')};
QF.fbar=(fr,lab)=>{let s='';const W=260,x=40;fr.forEach(([n,d],j)=>{const y=22+j*56,u=W/d;for(let i=0;i<d;i++)s+=`<rect x="${x+i*u}" y="${y}" width="${u}" height="36" fill="${i<n?['#f7b7c6','#a8c8ff','#a8e6bf'][j%3]:'#fff'}" stroke="#111" stroke-width="2"/>`;s+=T(x-10,y+18,`${n}/${d}`,S,15,'end')});
 if(lab)s+=T(170,22+fr.length*56+4,lab,S,14,'middle',700);return svg(s,'0 0 340 '+(30+fr.length*56+(lab?14:0)))};
QF.big=(main,sub,col)=>svg(T(170,sub?62:80,main,col||B,30)+(sub?T(170,118,sub,S,17,'middle',700):''),'0 0 340 160');
QF.lines=ls=>svg(ls.map((l,i)=>T(170,34+i*38,l[0],l[1]||S,l[2]||22)).join(''),'0 0 340 '+(20+ls.length*38));
QF.pbar=(total,pct)=>{const x=30,W=280,u=W/10;let s='';for(let i=0;i<10;i++)s+=`<rect x="${x+i*u}" y="50" width="${u}" height="44" fill="${i<pct/10?'#ffd400':'#fff'}" stroke="#111" stroke-width="2"/>`;
 if(pct%10){const f=pct/10;s+=`<rect x="${x+Math.floor(f)*u}" y="50" width="${u*(f%1)}" height="44" fill="#ffd400" stroke="none" opacity=".9"/>`}
 s+=T(x,36,'0%',S,12,'middle',700)+T(x+W,36,'100%',S,12,'middle',700)+T(x+W/2,36,'50%',S,12,'middle',700)+T(x+u/2,72,'10%',S,10,'middle',700)+T(x,112,'£0',S,12,'middle',700)+T(x+W,112,'£'+total,B,13)+T(x+u*pct/10,130,pct+'%',R,14);return svg(s,'0 15 340 130')};
QF.ladder=()=>{const u=[['km',''],['m','× 1000'],['cm','× 100'],['mm','× 10']];let s='';u.forEach(([n,k],i)=>{const x=14+i*80,y=40+i*30;s+=`<rect x="${x}" y="${y}" width="66" height="40" rx="8" fill="${['#a8c8ff','#a8e6bf','#ffd27a','#f7b7c6'][i]}" stroke="#111" stroke-width="2.5"/>`+T(x+33,y+20,n,'#111',18);if(i<3){s+=Pa(`M${x+66} ${y+20}Q${x+86} ${y+22} ${x+88} ${y+48}`,2.5,R)+T(x+86,y+16,u[i+1][1],R,11,'start')}});return svg(s+T(170,190,'big unit → small unit: the number gets bigger',S,12,'middle',700),'0 20 340 180')};
QF.roundline=(lo,hi,v,step,dp)=>{const X=t=>40+(t-lo)/(hi-lo)*260,f=t=>t.toFixed(dp??2);let s=L(30,90,310,90,3);
 s+=L(X(lo),78,X(lo),102,3)+L(X(hi),78,X(hi),102,3)+L(X((lo+hi)/2),82,X((lo+hi)/2),98,2,S,'stroke-dasharray="3 3"')+T(X(lo),118,f(lo),S,14)+T(X(hi),118,f(hi),S,14)+T(X((lo+hi)/2),62,'halfway',S,11,'middle',600);
 if(v!=null)s+=`<circle cx="${X(v)}" cy="90" r="7" fill="${R}" stroke="#fff" stroke-width="2"/>`+T(X(v),140,String(v),R,15);return svg(s,'0 40 340 120')};
QF.interval=(lo,hi,lab)=>{const X=t=>50+(t-lo)/(hi-lo)*240;let s=L(30,90,310,90,3)+`<rect x="${X(lo)}" y="80" width="${X(hi)-X(lo)}" height="20" fill="rgba(31,111,209,.25)"/>`+`<circle cx="${X(lo)}" cy="90" r="7" fill="${B}"/><circle cx="${X(hi)}" cy="90" r="7" fill="#fff" stroke="${B}" stroke-width="3"/>`+T(X(lo),118,lo,B,14)+T(X(hi),118,hi,B,14)+T(170,60,lab,S,16);return svg(s,'0 40 340 100')};

QF.tiles=(rows)=>{let s='';const cols={x:'#f7b7c6',y:'#a8c8ff',x2:'#ffd27a',n:'#a8e6bf',a:'#d9c2ff'};rows.forEach((row,j)=>{const W=row.length*64,x0=170-W/2,y=24+j*62;row.forEach(([t,k],i)=>{s+=`<rect x="${x0+i*64+4}" y="${y}" width="56" height="40" rx="8" fill="${cols[k]||'#eee'}" stroke="#111" stroke-width="2.5"/>`+T(x0+i*64+32,y+20,t,'#111',16)})});return svg(s,'0 0 340 '+(30+rows.length*62))};
QF.egrid=(a,b,c,d)=>{const f=v=>String(v).replace('-','−');const x0=110,y0=40,w=95,h=50;let s='';const heads=[a,b],sides=[c,d];
 s+=T(x0-20,y0-18,'×',S,18);heads.forEach((t,i)=>s+=T(x0+i*w+w/2,y0-16,f(t),B,17));sides.forEach((t,j)=>s+=T(x0-22,y0+j*h+h/2,f(t),R,17));
 const prod=(p,q)=>{const pm=(t)=>{t=String(t);const neg=t.startsWith('-');t=t.replace('-','');const m=t.match(/^(\d*)(x?)$/);return [(neg?-1:1)*(m[1]===''?1:+m[1]),m[2]?1:0]};const [c1,e1]=pm(p),[c2,e2]=pm(q),co=c1*c2,e=e1+e2,v=e===2?'x²':e===1?'x':'';const a=Math.abs(co);return (co<0?'−':'')+(a===1&&v?'':a)+v};
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){s+=`<rect x="${x0+i*w}" y="${y0+j*h}" width="${w}" height="${h}" fill="${['#fff3c4','#e8f0ff','#e8f8ee','#fde8ee'][j*2+i]}" stroke="#111" stroke-width="2.5"/>`+T(x0+i*w+w/2,y0+j*h+h/2,prod(sides[j],heads[i]),'#111',17)}
 return svg(s,'0 10 340 150')};
QF.balance=(l,r,tilt)=>{const t=tilt||0,bx=(x,txt,col,f)=>{const w=Math.max(56,String(txt).length*10+18);return L(x,60,x,94,2.5)+Pa(`M${x-58} 94Q${x} 126 ${x+58} 94Z`,3,S,f)+`<rect x="${x-w/2}" y="68" width="${w}" height="26" rx="6" fill="#fff" stroke="${col}" stroke-width="2.5"/>`+T(x,81,txt,col,15)};let s=Pa('M170 60L150 175H190Z',3,S,'#c9a46a')+`<g transform="rotate(${t} 170 60)">`+L(40,60,300,60,6,'#6b4a2a')+bx(78,l,B,'#fff3c4')+bx(262,r,G,'#e8f0ff')+'</g>'+`<circle cx="170" cy="60" r="7" fill="#d6243a" stroke="#111" stroke-width="2"/>`;return svg(s,'0 30 340 160')};
QF.ineq=(v,op,lo,hi)=>{lo=lo??v-5;hi=hi??v+5;const u=290/(hi-lo),X=t=>25+(t-lo)*u;let s=L(18,80,322,80,3);for(let t=lo;t<=hi;t++){s+=L(X(t),72,X(t),88,1.5)+T(X(t),104,t<0?'−'+(-t):t,S,12,'middle',600)}
 const right=op==='>'||op==='≥',fill=op==='≥'||op==='≤';s+=L(X(v),56,right?320:20,56,5,B)+Pa(right?`M310 48L322 56L310 64`:`M30 48L18 56L30 64`,4,B)+`<circle cx="${X(v)}" cy="56" r="8" fill="${fill?B:'#fff'}" stroke="${B}" stroke-width="3"/>`;return svg(s,'0 30 340 90')};
QF.ineq2=(a,b,fa,fb,lo,hi)=>{lo=lo??a-3;hi=hi??b+3;const u=290/(hi-lo),X=t=>25+(t-lo)*u;let s=L(18,80,322,80,3);for(let t=lo;t<=hi;t++){s+=L(X(t),72,X(t),88,1.5)+T(X(t),104,t<0?'−'+(-t):t,S,12,'middle',600)}
 s+=L(X(a),56,X(b),56,5,B)+`<circle cx="${X(a)}" cy="56" r="8" fill="${fa?B:'#fff'}" stroke="${B}" stroke-width="3"/><circle cx="${X(b)}" cy="56" r="8" fill="${fb?B:'#fff'}" stroke="${B}" stroke-width="3"/>`;return svg(s,'0 30 340 90')};
QF.lineg=(lines,pts,n)=>{n=n||6;const u=Math.min(13,90/n),cx=(lines||[]).some(l=>l.lab)?130:170,cy=100;let s=`<defs><clipPath id="lgc${n}"><rect x="${cx-n*u}" y="${cy-n*u}" width="${2*n*u}" height="${2*n*u}"/></clipPath></defs>`;
 for(let i=-n;i<=n;i++){s+=L(cx+i*u,cy-n*u,cx+i*u,cy+n*u,1,S,'opacity=".15"');s+=L(cx-n*u,cy+i*u,cx+n*u,cy+i*u,1,S,'opacity=".15"')}
 s+=L(cx-n*u-6,cy,cx+n*u+6,cy,2)+L(cx,cy+n*u+6,cx,cy-n*u-6,2)+T(cx+n*u+12,cy,'x',S,13)+T(cx,cy-n*u-14,'y',S,13);
 for(let i=-n;i<=n;i+=2)if(i){s+=T(cx+i*u,cy+11,i,S,9,'middle',600);s+=T(cx-10,cy-i*u,i,S,9,'end',600)}
 const cl=[G,P,O,R];(lines||[]).forEach((ln,k)=>{const col=cl[k%4];let p;if(ln.v!=null)p=[ln.v,-n,ln.v,n];else if(ln.h!=null)p=[-n,ln.h,n,ln.h];else p=[-n,ln.m*-n+ln.c,n,ln.m*n+ln.c];s+=`<g clip-path="url(#lgc${n})">`+L(cx+p[0]*u,cy-p[1]*u,cx+p[2]*u,cy-p[3]*u,3,col)+'</g>';if(ln.lab){s+=L(cx+n*u+14,26+k*20,cx+n*u+30,26+k*20,3,col)+T(cx+n*u+34,26+k*20,ln.lab,col,12,'start')}});
 (pts||[]).forEach(([x,y,lab,col])=>{const lf=/✗/.test(lab||'');s+=`<circle cx="${cx+x*u}" cy="${cy-y*u}" r="5" fill="${col||B}" stroke="#fff" stroke-width="1.5"/>`+T(cx+x*u+(lf?-8:8),cy-y*u+(lf?8:-10),lab,col||B,12,lf?'end':'start')});return svg(s,'0 0 340 200')};
QF.parab=(a,b,c,roots,pts)=>{const n=6,u=13,cx=170,cy=100;let s=`<defs><clipPath id="pbc"><rect x="${cx-n*u}" y="${cy-n*u}" width="${2*n*u}" height="${2*n*u}"/></clipPath></defs>`;
 for(let i=-n;i<=n;i++){s+=L(cx+i*u,cy-n*u,cx+i*u,cy+n*u,1,S,'opacity=".15"');s+=L(cx-n*u,cy+i*u,cx+n*u,cy+i*u,1,S,'opacity=".15"')}
 s+=L(cx-n*u-6,cy,cx+n*u+6,cy,2)+L(cx,cy+n*u+6,cx,cy-n*u-6,2)+T(cx+n*u+12,cy,'x',S,13)+T(cx,cy-n*u-14,'y',S,13);
 for(let i=-n;i<=n;i+=2)if(i){s+=T(cx+i*u,cy+11,i,S,9,'middle',600);s+=T(cx-10,cy-i*u,i,S,9,'end',600)}
 let d='';for(let x=-n;x<=n+.001;x+=.1){const y=a*x*x+b*x+c;d+=(d?'L':'M')+(cx+x*u).toFixed(1)+' '+(cy-y*u).toFixed(1)}s+=`<g clip-path="url(#pbc)"><path d="${d}" stroke="${P}" stroke-width="3.5" fill="none"/></g>`;
 (roots||[]).forEach(r=>s+=`<circle cx="${cx+r*u}" cy="${cy}" r="6" fill="${R}" stroke="#fff" stroke-width="2"/>`);
 (pts||[]).forEach(([x,y])=>s+=`<circle cx="${cx+x*u}" cy="${cy-y*u}" r="4.5" fill="${B}"/>`);return svg(s,'0 0 340 200')};
QF.seq=(ts,d,unk)=>{const w=68,x0=170-ts.length*w/2;let s='';ts.forEach((t,i)=>{s+=`<rect x="${x0+i*w+8}" y="70" width="52" height="44" rx="10" fill="${t==='?'?'#fde8ee':'#c9b49a'}" stroke="#111" stroke-width="2.5"/>`+T(x0+i*w+34,92,t,t==='?'?R:'#111',18);if(i<ts.length-1&&d!=null)s+=Pa(`M${x0+i*w+40} 66Q${x0+i*w+68} 34 ${x0+i*w+96} 66`,2.5,G)+T(x0+i*w+68,34,(d>0?'+':'−')+Math.abs(d),G,14)});
 return svg(s+(unk?T(170,140,unk,S,14,'middle',700):''),'0 20 340 '+(unk?135:110))};

QF.cards=(vals,hi,bad)=>{const w=Math.min(56,300/vals.length),x0=170-vals.length*w/2;let s='';vals.forEach((v,i)=>{const h=(hi||[]).includes(i),b=(bad||[]).includes(i);s+=`<rect x="${x0+i*w+4}" y="60" width="${w-8}" height="48" rx="8" fill="${b?'#fde0e4':h?'#ffd400':'#e8f0ff'}" stroke="${b?R:'#111'}" stroke-width="${b?3:2.5}"/>`+T(x0+i*w+w/2,84,v,b?R:'#111',18)});return svg(s,'0 40 340 90')};
QF.barchart=(labs,vals,step,max,ylab)=>{const x0=60,y0=170,H=140,W=260,bw=W/labs.length;let s='';for(let v=0;v<=max;v+=step){const y=y0-v/max*H;s+=L(x0,y,x0+W,y,1,S,'opacity=".25"')+T(x0-8,y,v,S,11,'end',600)}
 s+=L(x0,y0,x0+W,y0,2.5)+L(x0,y0,x0,y0-H-6,2.5);vals.forEach((v,i)=>{const h=v/max*H;s+=`<rect x="${x0+i*bw+bw*.18}" y="${y0-h}" width="${bw*.64}" height="${h}" fill="${['#a8c8ff','#f7b7c6','#a8e6bf','#ffd27a','#d9c2ff'][i%5]}" stroke="#111" stroke-width="2"/>`+T(x0+i*bw+bw/2,y0+14,labs[i],S,12,'middle',700)});
 if(ylab)s+=`<text x="16" y="${y0-H/2}" font-size="11" font-weight="700" text-anchor="middle" fill="${S}" transform="rotate(-90 16 ${y0-H/2})" font-family="Inter,sans-serif">${ylab}</text>`;return svg(s,'0 15 340 180')};
QF.scat=(pts,o)=>{o=o||{};const x0=55,y0=165,W=250,H=135,xm=o.xm||10,ym=o.ym||100,X=v=>x0+v/xm*W,Y=v=>y0-v/ym*H;let s=L(x0,y0,x0+W,y0,2.5)+L(x0,y0,x0,y0-H-4,2.5);
 for(let v=0;v<=xm;v+=(o.xs||1))s+=L(X(v),y0,X(v),y0+5,1.5)+T(X(v),y0+15,v,S,10,'middle',600);for(let v=0;v<=ym;v+=(o.ys||20))s+=L(x0-5,Y(v),x0,Y(v),1.5)+T(x0-8,Y(v),v,S,10,'end',600);
 s+=T(x0+W/2,y0+30,o.xl||'',S,12,'middle',700)+`<text x="14" y="${y0-H/2}" font-size="12" font-weight="700" text-anchor="middle" fill="${S}" transform="rotate(-90 14 ${y0-H/2})" font-family="Inter,sans-serif">${o.yl||''}</text>`;
 if(o.line)s+=L(X(o.line[0]),Y(o.line[1]),X(o.line[2]),Y(o.line[3]),3,G);
 if(o.read)s+=L(X(o.read[0]),y0,X(o.read[0]),Y(o.read[1]),2,R,'stroke-dasharray="5 4"')+L(x0,Y(o.read[1]),X(o.read[0]),Y(o.read[1]),2,R,'stroke-dasharray="5 4"');
 pts.forEach(([x,y],i)=>{const out=(o.out||[]).includes(i);s+=Pa(`M${X(x)-5} ${Y(y)-5}l10 10M${X(x)+5} ${Y(y)-5}l-10 10`,out?3.5:2.5,out?R:B);if(out)s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="11" fill="none" stroke="${R}" stroke-width="2"/>`});return svg(s,'0 15 340 200')};

QF.dst=(top,l,r,hi)=>{let s=Pa('M170 20L290 180H50Z',4,S,Y)+L(80,120,260,120,3)+L(170,120,170,180,3);
 s+=T(170,82,top||'D',hi==='t'?R:'#111',26)+T(118,152,l||'S',hi==='l'?R:'#111',24)+T(222,152,r||'T',hi==='r'?R:'#111',24);return svg(s,'0 10 340 180')};
QF.linegraph=(pts,o)=>{o=o||{};const x0=55,y0=165,W=250,H=135,xm=o.xm||10,ym=o.ym||100,X=v=>x0+v/xm*W,Y=v=>y0-v/ym*H;let s='';
 for(let v=0;v<=ym;v+=(o.ys||20))s+=L(x0,Y(v),x0+W,Y(v),1,S,'opacity=".2"')+T(x0-8,Y(v),v,S,10,'end',600);for(let v=0;v<=xm;v+=(o.xs||1))s+=T(X(v),y0+15,v,S,10,'middle',600);
 s+=L(x0,y0,x0+W,y0,2.5)+L(x0,y0,x0,y0-H-4,2.5)+T(x0+W/2,y0+30,o.xl||'',S,12,'middle',700)+`<text x="14" y="${y0-H/2}" font-size="12" font-weight="700" text-anchor="middle" fill="${S}" transform="rotate(-90 14 ${y0-H/2})" font-family="Inter,sans-serif">${o.yl||''}</text>`;
 s+=Pa('M'+pts.map(([x,y])=>X(x)+' '+Y(y)).join('L'),3.5,P);pts.forEach(([x,y])=>s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${P}"/>`);(o.labs||[]).forEach(([x,y,t])=>s+=T(X(x),Y(y)-12,t,R,12));return svg(s,'0 15 340 200')};

QF.pscale=(marks)=>{const X=v=>30+v*280;let s=`<defs><linearGradient id="psg"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#8ee0a8"/></linearGradient></defs><rect x="30" y="70" width="280" height="14" rx="7" fill="url(#psg)" stroke="#111" stroke-width="2"/>`;
 [[0,'0','impossible'],[.25,'¼','unlikely'],[.5,'½','even chance'],[.75,'¾','likely'],[1,'1','certain']].forEach(([v,n,w])=>s+=L(X(v),62,X(v),92,2)+T(X(v),104,n,S,13)+T(X(v),120,w,S,10,'middle',600));
 (marks||[]).forEach(([v,l,c])=>s+=Pa(`M${X(v)} 62l-7 -12h14Z`,2,'#111',c||B)+T(X(v),36,l,c||B,13));return svg(s,'0 20 340 110')};
QF.spinner=(secs)=>{const cx=150,cy=100,r=80;let a=90,s='';const n=secs.length;secs.forEach(([c,l],i)=>{const v=360/n,[x1,y1]=Pt(cx,cy,r,a),[x2,y2]=Pt(cx,cy,r,a-v);s+=`<path d="M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z" fill="${c}" stroke="#111" stroke-width="2"/>`;const [lx,ly]=Pt(cx,cy,r*.62,a-v/2);s+=T(lx,ly,l||'','#111',13);a-=v});
 s+=Pa(`M${cx} ${cy}L${cx+12} ${cy-50}`,4,'#111')+`<circle cx="${cx}" cy="${cy}" r="7" fill="#111"/>`;return svg(s,'0 10 300 180')};
QF.tree2=(p1,p2,l1,l2,hi)=>{const f=t=>String(t);const ys=[[45,155],[[20,70],[130,180]]];let s=L(40,100,140,45,3)+L(40,100,140,155,3);
 [0,1].forEach(i=>{const y=ys[0][i];[0,1].forEach(j=>{const y2=ys[1][i][j],on=hi&&hi[0]===i&&hi[1]===j;s+=L(160,y,260,y2,on?4.5:3,on?R:S)+T(210,(y+y2)/2-9,f(p2[i][j]),on?R:G,12)+T(266,y2,l2[j],on?R:S,12,'start')});s+=T(150,y-14,l1[i],S,13)});
 s+=T(82,62,f(p1[0]),hi&&hi[0]===0?R:B,13)+T(82,140,f(p1[1]),hi&&hi[0]===1?R:B,13);if(hi)s+=L(40,100,140,ys[0][hi[0]],4.5,R);return svg(s,'0 0 340 200')};

/* ---- side-quest figures ---- */
QF.sector=(ang,r,lab,mode)=>{const cx=170,cy=110,R0=80,a0=90,a1=90-ang;const [x0,y0]=Pt(cx,cy,R0,a0),[x1,y1]=Pt(cx,cy,R0,a1),big=ang>180?1:0;
 let s=`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 5" opacity=".35"/>`;
 s+=Pa(`M${cx} ${cy}L${x0} ${y0}A${R0} ${R0} 0 ${big} 1 ${x1} ${y1}Z`,4,S,mode==='arc'?'none':Y);
 if(mode==='arc')s+=Pa(`M${x0} ${y0}A${R0} ${R0} 0 ${big} 1 ${x1} ${y1}`,6,R);
 const [ax,ay]=Pt(cx,cy,26,90-ang/2);s+=Pa(`M${Pt(cx,cy,18,a0).join(' ')}A18 18 0 ${big} 1 ${Pt(cx,cy,18,a1).join(' ')}`,2.5,B)+T(ax,ay,ang+'°',B,13);
 const [mx,my]=Pt(cx,cy,R0/2,a1);s+=T(mx+(ang<180?14:-14),my+(ang<180?-2:0),r?r+' cm':'',G,14,ang<180?'start':'end');
 if(lab){const [lx,ly]=Pt(cx,cy,R0+18,90-ang/2);s+=T(lx,ly,lab,R,13)}return svg(s,'0 10 340 200')};
QF.cone=(r,h)=>{const cx=120,top=30,bot=160,rx=55,ry=16;let s=Pa(`M${cx} ${top}L${cx-rx} ${bot}A${rx} ${ry} 0 0 0 ${cx+rx} ${bot}Z`,4,S,Y)+Pa(`M${cx-rx} ${bot}A${rx} ${ry} 0 0 1 ${cx+rx} ${bot}`,2,S,'none','stroke-dasharray="5 5" opacity=".5"');
 s+=`<circle cx="${cx}" cy="${top}" r="5" fill="${R}"/>`;if(r!=null){s+=L(cx,bot,cx+rx,bot,3,B)+T(cx+rx/2,bot+16,r+' cm',B,14)+L(cx,top,cx,bot,2.5,G,'stroke-dasharray="6 5"')+T(cx+8,(top+bot)/2,h+' cm',G,14,'start')}
 else s+=T(cx+16,top-6,'vertex',R,13,'start');return svg(s,'0 10 300 190')};
QF.sphere=r=>{const cx=150,cy=100,R0=70;let s=`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${Y}" stroke="${S}" stroke-width="4"/>`+`<ellipse cx="${cx}" cy="${cy}" rx="${R0}" ry="18" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 5" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="4" fill="${S}"/>`;
 if(r!=null)s+=L(cx,cy,cx+R0,cy,3,B)+T(cx+R0/2,cy-12,r+' cm',B,14);return svg(s,'0 20 300 165')};
QF.solids3=()=>{let s='';const F=Y;
 s+=Pa('M60 40L20 150A40 12 0 0 0 100 150Z',3.5,S,F)+`<circle cx="60" cy="40" r="5" fill="${R}"/>`+T(60,182,'cone',S,13);
 s+=`<circle cx="170" cy="105" r="48" fill="${F}" stroke="${S}" stroke-width="3.5"/><ellipse cx="170" cy="105" rx="48" ry="12" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 5" opacity=".5"/>`+T(170,182,'sphere',S,13);
 s+=Pa('M240 55V150A40 12 0 0 0 320 150V55',3.5,S,F)+`<ellipse cx="280" cy="55" rx="40" ry="12" fill="rgba(255,212,0,.45)" stroke="${S}" stroke-width="3.5"/>`+T(280,182,'cylinder',S,13);return svg(s,'0 20 340 175')};
QF.bearing=(ang,acw,lab)=>{const cx=170,cy=110,R0=75;let s=L(cx,cy+R0,cx,cy-R0-10,2.5,S)+Pa(`M${cx-7} ${cy-R0}L${cx} ${cy-R0-14}L${cx+7} ${cy-R0}`,2.5)+T(cx,cy-R0-26,'N',S,15);
 const d=acw?90+ang:90-ang,[x,y]=Pt(cx,cy,R0,d),big=ang>180?1:0;s+=L(cx,cy,x,y,4,R)+`<circle cx="${cx}" cy="${cy}" r="5" fill="${S}"/>`;
 const [a1x,a1y]=Pt(cx,cy,30,d);s+=Pa(`M${cx} ${cy-30}A30 30 0 ${big} ${acw?0:1} ${a1x} ${a1y}`,2.5,B);
 const [tx,ty]=Pt(cx,cy,48,90+(acw?ang/2:-ang/2));s+=T(tx,ty,lab!=null?lab:ang+'°',B,14);return svg(s,'0 0 340 200')};
QF.unitsq=(big,small,n,unit,sq)=>{let s='';const x=70,y=20,W=160,g=W/n;s+=`<rect x="${x}" y="${y}" width="${W}" height="${W}" fill="${Y}" stroke="${S}" stroke-width="4"/>`;
 for(let i=1;i<n;i++)s+=L(x+i*g,y,x+i*g,y+W,1,S,'opacity=".35"')+L(x,y+i*g,x+W,y+i*g,1,S,'opacity=".35"');
 s+=T(x+W/2,y+W+16,big,B,14)+T(x-8,y+W/2,big,B,14,'end')+T(x+W+12,y+W/2-12,sq||'',R,15,'start')+T(x+W+12,y+W/2+12,unit||'',S,12,'start');return svg(s,'0 10 340 200')};
QF.curve=(kind,lab)=>{const n=5,u=16,cx=170,cy=100;let s=`<defs><clipPath id="cvc"><rect x="${cx-n*u}" y="${cy-n*u}" width="${2*n*u}" height="${2*n*u}"/></clipPath></defs>`;
 for(let i=-n;i<=n;i++){s+=L(cx+i*u,cy-n*u,cx+i*u,cy+n*u,1,S,'opacity=".12"');s+=L(cx-n*u,cy+i*u,cx+n*u,cy+i*u,1,S,'opacity=".12"')}
 s+=L(cx-n*u-6,cy,cx+n*u+6,cy,2)+L(cx,cy+n*u+6,cx,cy-n*u-6,2)+T(cx+n*u+12,cy,'x',S,13)+T(cx,cy-n*u-12,'y',S,13);
 const F={lin:x=>2*x+1,quad:x=>x*x-3,recip:x=>1/x,exp:x=>Math.pow(2,x)}[kind];const seg=(a,b)=>{let d='';for(let i=0;i<=80;i++){const x=a+(b-a)*i/80,y=F(x);d+=(i?'L':'M')+(cx+x*u).toFixed(1)+' '+(cy-Math.max(-20,Math.min(20,y))*u).toFixed(1)}return d};
 const col={lin:G,quad:P,recip:O,exp:R}[kind];s+=`<g clip-path="url(#cvc)">`+(kind==='recip'?Pa(seg(-n,-0.12),3.5,col)+Pa(seg(0.12,n),3.5,col):Pa(seg(-n,n),3.5,col))+'</g>';
 if(kind==='exp')s+=`<circle cx="${cx}" cy="${cy-u}" r="5" fill="${B}"/>`+T(cx-8,cy-u,'1',B,12,'end');
 s+=T(cx+n*u+14,cy-n*u+10,lab||'',col,14,'start');return svg(s,'0 0 340 200')};
window.QF=QF;
window.W=(q,tech,fig)=>{if(tech)q.tech=tech;if(fig)q.fig=fig;return q};
})();
