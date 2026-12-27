// 화면 전환, 공용 명단, 룰렛, 팀 나누기, 사다리, 경품 번호. 저장은 localStorage 'party' 하나에 모은다.
const App=(()=>{
const $=i=>document.getElementById(i),COL=['#fbc400','#4fc3f7','#ff6b7a','#a9d43c','#ff9b3d','#c9a2ff','#5fe0c0','#ff8fcf','#e8e8ef','#e6d36a'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const S={n:10,names:'',win:3,rank:[],out:[],wcus:false,witems:'커피 쿠폰\n간식 세트\n노래 한 곡\n다음 기회에\n상품권\n박수 받기',wout:false,whist:[],tn:2,teams:[],litems:'1등 상품\n2등 상품\n3등 상품',ladder:null,p1:1,p2:100,pk:1,ph:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('party'))||{})}catch{}
const save=()=>{try{localStorage.setItem('party',JSON.stringify(S))}catch{}};
const lines=t=>t.split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||a));
const people=()=>{const l=lines(S.names);return Array.from({length:S.n},(_,i)=>l[i]||`${i+1}번`)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const copy=async(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);try{await navigator.clipboard.writeText(t);b.textContent='복사했어요'}catch{b.textContent='복사가 막혀 있어요'}setTimeout(()=>b.textContent=o,1800)};
const fit=(c,h)=>{const w=c.clientWidth,H=h||c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(h)c.style.height=h+'px';if(c.width!==Math.round(w*d)||c.height!==Math.round(H*d)){c.width=Math.round(w*d);c.height=Math.round(H*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return[x,w,H]};
const ball=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='#0003';x.beginPath();x.arc(X,Y,r,.2,2.2);x.fill();x.fillStyle='#ffffffd9';x.beginPath();x.arc(X-r*.35,Y-r*.38,r*.24,0,7);x.fill()};

/* 화면 전환 */
const V=['home','lotto','balls','wheel','teams','ladder','prize','pet'],on={};let view='home';
function show(){
  const h=location.hash.slice(1);view=V.includes(h)?h:'home';
  V.forEach(v=>$('v-'+v).hidden=v!==view);$('nav').hidden=view==='home';
  document.querySelectorAll('#nav a').forEach(a=>{const c=a.hash==='#'+view;c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(c)a.parentNode.scrollLeft=a.offsetLeft-60});
  const r=$('roster');r.hidden=!['balls','wheel','teams','ladder'].includes(view);if(!r.hidden)$('v-'+view).querySelector('.tool').append(r);
  const sec=['partner','guides','talk'].includes(h)&&$(h);sec?sec.scrollIntoView():scrollTo(0,0);if(view!=='pet')on.petleave?.();on[view]?.()}
addEventListener('hashchange',show);addEventListener('resize',()=>on[view]?.(true));

/* 명단 */
function info(){const k=Math.min(lines(S.names).length,S.n),x=lines(S.names).length-S.n;
  $('rinfo').textContent=`총 ${S.n}명 중 ${k}명 이름 입력${k<S.n?`, 나머지는 '${k+1}번'처럼 번호로 표시`:''}${x>0?`. 인원보다 이름이 ${x}개 많아 뒤쪽은 빠집니다`:''}. 자동 저장됩니다.`}
function changed(){S.out=[];S.ladder=null;save();info();on[view]?.()}
const setN=v=>{S.n=clamp(v,2,200);$('cnt').value=S.n;changed()};
$('cnt').value=S.n;$('names').value=S.names;
$('cnt').addEventListener('change',e=>setN(e.target.value));$('dec').onclick=()=>setN(S.n-1);$('inc').onclick=()=>setN(S.n+1);
$('names').addEventListener('input',e=>{S.names=e.target.value;const l=lines(S.names).length;if(l>S.n){S.n=Math.min(200,l);$('cnt').value=S.n}changed()});
$('wipe').onclick=()=>{S.names=$('names').value='';changed()};
const num=(id,k,a,b,f)=>{$(id).value=S[k];$(id).addEventListener('change',e=>{S[k]=clamp(e.target.value,a,b);e.target.value=S[k];save();f?.()})};
const rankLi=(a,w=0)=>a.map((t,i)=>`<li class="${i<w?'win':''}"><b>${i+1}등</b>${esc(t)}</li>`).join('');

/* 룰렛 */
let ang=0,spin=false,wl=[];
const wsrc=()=>S.wcus?lines(S.witems):people();
function wlist(){const o=[...(S.wout?S.whist:[])];return wsrc().filter(t=>{const i=o.indexOf(t);if(i<0)return true;o.splice(i,1);return false})}
function wdraw(){
  const[x,w]=fit($('wheel'),$('wheel').clientWidth),R=w/2-14,c=w/2,n=wl.length,a=Math.PI*2/(n||1);x.clearRect(0,0,w,w);
  x.save();x.translate(c,c);x.fillStyle='#ffdc4a';x.beginPath();x.arc(0,0,R+10,0,7);x.fill();x.rotate(ang);
  wl.forEach((t,i)=>{x.fillStyle=COL[i===n-1&&i%COL.length===0&&n>1?4:i%COL.length];x.beginPath();x.moveTo(0,0);x.arc(0,0,R,i*a,(i+1)*a);x.fill();
    if(n<=60){x.save();x.rotate((i+.5)*a);x.fillStyle='#1d0a10';x.textAlign='right';x.textBaseline='middle';const s=Math.min(24,Math.max(9,R*a*.55));x.font=`${s}px Jua,sans-serif`;x.fillText(t.length>9?t.slice(0,8)+'…':t,R-12,0,R*.68);x.restore()}});
  x.restore();x.fillStyle='#4a0713';x.beginPath();x.arc(c,c,R*.13,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(c-17,0);x.lineTo(c+17,0);x.lineTo(c,38);x.fill();x.strokeStyle='#d80f58';x.lineWidth=4;x.stroke()}
function wup(){if(spin)return;wl=wlist();$('wbox').hidden=!S.wcus;$('wgo').disabled=!wl.length;$('whist').textContent=S.whist.length?'지금까지: '+S.whist.join(', '):'';if(!wl.length)$('wres').textContent=wsrc().length?'모두 뽑았어요':'항목을 적어 주세요';wdraw()}
on.wheel=()=>spin||wup();
$('wcus').checked=S.wcus;$('wout').checked=S.wout;$('witems').value=S.witems;
$('wcus').onchange=e=>{S.wcus=e.target.checked;S.whist=[];$('wres').textContent='돌려 주세요';save();wup()};$('wout').onchange=e=>{S.wout=e.target.checked;save();wup()};
$('witems').oninput=e=>{S.witems=e.target.value;save();wup()};$('wreset').onclick=()=>{if(spin)return;S.whist=[];$('wres').textContent='돌려 주세요';save();wup()};
$('wgo').onclick=()=>{if(spin)return;wup();const n=wl.length;if(!n)return;spin=true;$('wgo').disabled=true;$('wres').textContent='두구두구…';
  const k=rnd()*n|0,a=Math.PI*2/n,from=ang%(Math.PI*2),end=-Math.PI/2-(k+.1+rnd()*.8)*a,to=end+Math.PI*2*(Math.ceil((from-end)/(Math.PI*2))+6),T=calm()?1:5200;let t0;
  const f=t=>{t0??=t;const p=Math.min(1,(t-t0)/T);ang=from+(to-from)*(1-(1-p)**4);wdraw();if(p<1)return requestAnimationFrame(f);
    $('wres').textContent=wl[k];S.whist.push(wl[k]);save();spin=false;$('wgo').disabled=false;$('whist').textContent='지금까지: '+S.whist.join(', ');confetti()};requestAnimationFrame(f)};

/* 팀 나누기: 배정은 무작위로 균등하게 먼저 정하고, 공은 자기 팀 바구니 위에서 떨어진다 */
const TW=1000,TH=560;let te=null;
const tdraw=()=>{const c=$('tc'),[x,w]=fit(c,c.clientWidth*TH/TW),s=w/TW,k=te?te.k:S.tn,bw=TW/k;x.clearRect(0,0,w,w);x.save();x.scale(s,s);
  for(let i=0;i<k;i++){x.fillStyle=COL[i]+'33';x.fillRect(i*bw+6,190,bw-12,TH-190);x.fillStyle=COL[i];x.fillRect(i*bw+6,190,8,TH-190);x.fillRect((i+1)*bw-14,190,8,TH-190);x.fillRect(i*bw+6,TH-12,bw-12,12);x.font=`${Math.min(44,bw*.26)}px Jua,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(`${i+1}팀`,(i+.5)*bw,150)}
  te?.b.forEach(b=>{if(!b.in)return;const{x:X,y:Y}=b.position,r=b.circleRadius;ball(x,X,Y,r,COL[b.t]);if(r>15){x.font=`${Math.min(r*.62,300/s)}px Jua,sans-serif`;x.fillStyle='#1d0a10';x.fillText(b.nm,X,Y,r*1.8)}});x.restore()};
const tlist=()=>$('tl').innerHTML=S.teams.map((t,i)=>`<div style="--c:${COL[i]}"><b>${i+1}팀 (${t.length}명)</b><p>${t.map(esc).join(', ')}</p></div>`).join('');
on.teams=()=>{tdraw();tlist()};num('tn','tn',2,10,()=>{te=null;tdraw()});
$('tgo').onclick=()=>{const M=Matter,p=shuffle(people()),k=S.tn,bw=TW/k,T=Array.from({length:k},()=>[]);p.forEach((n,i)=>T[i%k].push(n));S.teams=shuffle(T);save();
  const per=Math.ceil(p.length/k),r=Math.min(46,bw/2-22,Math.sqrt((bw-28)*330*.6/per/Math.PI)),e=M.Engine.create();const W=[M.Bodies.rectangle(TW/2,TH+28,TW*2,80,{isStatic:true})];
  for(let i=0;i<=k;i++)W.push(M.Bodies.rectangle(i*bw,TH/2-1000,28,TH+2000,{isStatic:true}));
  const b=[];S.teams.forEach((t,i)=>t.forEach((nm,j)=>{const o=M.Bodies.circle((i+.5)*bw+(rnd()-.5)*(bw-2*r-32),-r-10,r,{restitution:.5,friction:.02,frictionAir:.004});Object.assign(o,{t:i,nm,at:j*k+i});b.push(o)}));
  M.Composite.add(e.world,W);$('tl').innerHTML='';const me=te={k,b},gap=Math.max(2,Math.min(14,240/p.length)),end=p.length*gap+150;let n=0,last;
  const step=()=>{b.forEach(o=>{if(!o.in&&n>=o.at*gap){o.in=1;M.Composite.add(e.world,o)}});M.Engine.update(e,1000/60);n++};
  const f=t=>{if(te!==me)return;last??=t-17;let c=Math.min(4,Math.round((t-last)/16.7));if(c)last=t;while(c--)step();if(view==='teams')tdraw();if(n<end)requestAnimationFrame(f);else{tlist();confetti()}};
  if(calm()){while(n<end)step();tdraw();tlist()}else requestAnimationFrame(f)};
$('tcopy').onclick=e=>copy(e.target,S.teams.map((t,i)=>`${i+1}팀: ${t.join(', ')}`).join('\n'));

/* 사다리 */
const LM=20,LY=60,LS=30;
function lnew(){const n=Math.min(LM,S.n),rows=Math.max(10,Math.min(18,n*2)),g=[];
  for(let r=0;r<rows;r++){let c=0;while(c<n-1)if(rnd()<.42){g.push([r,c]);c+=2}else c++}
  const it=lines(S.litems);S.ladder={n,rows,g,it:shuffle(Array.from({length:n},(_,i)=>it[i]||'꽝')),done:[]};save()}
function lpath(i){const L=S.ladder,p=[[i,-1]];let c=i;for(let r=0;r<L.rows;r++){const a=L.g.find(q=>q[0]===r&&(q[1]===c||q[1]===c-1));if(a){p.push([c,r]);c=a[1]===c?c+1:c-1;p.push([c,r])}}p.push([c,L.rows]);return[p,c]}
function ldraw(run=-1){
  if(!S.ladder)lnew();const L=S.ladder,P=people(),box=$('lad'),gw=Math.max(74,Math.min(150,(box.clientWidth-10)/L.n)),w=gw*L.n,h=LY*2+(L.rows+1)*LS,X=c=>(c+.5)*gw,Y=r=>LY+(r+1)*LS;
  const cut=t=>esc(t.length>6?t.slice(0,5)+'…':t);let s='';
  for(let i=0;i<L.n;i++)s+=`<path d="M${X(i)} ${LY}V${Y(L.rows)}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  s+=L.done.length?L.g.map(([r,c])=>`<path d="M${X(c)} ${Y(r)}H${X(c+1)}" stroke="#fff" stroke-width="5"/>`).join(''):`<rect x="4" y="${Y(-.6)}" width="${w-8}" height="${(L.rows-.4)*LS}" rx="22" fill="#d80f58"/><text x="${Math.min(w,box.clientWidth)/2}" y="${h/2}" text-anchor="middle">이름을 누르면 사다리가 열려요</text>`;
  L.done.forEach(i=>{const d=lpath(i)[0].map(([c,r],k)=>(k?'L':'M')+X(c)+' '+Y(r)).join('');s+=`<path ${i===run?'id="run" pathLength="1" stroke-dasharray="1"':'opacity=".55"'} d="${d}" fill="none" stroke="${COL[i%COL.length]}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`});
  for(let i=0;i<L.n;i++){const o=L.done.some(d=>lpath(d)[1]===i&&d!==run);
    s+=`<g class="pick" data-i="${i}" role="button" tabindex="0" aria-label="${esc(P[i])} 출발"><rect x="${X(i)-gw/2+4}" y="8" width="${gw-8}" height="44" rx="22" fill="${COL[i%COL.length]}"/><text x="${X(i)}" y="36" text-anchor="middle" style="fill:#1d0a10">${cut(P[i])}</text></g><rect x="${X(i)-gw/2+4}" y="${h-52}" width="${gw-8}" height="44" rx="14" fill="${o?'#ffdc4a':'#ffffff26'}"/><text x="${X(i)}" y="${h-24}" text-anchor="middle" ${o?'style="fill:#4a0713"':''}>${cut(L.it[i])}</text>`}
  box.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
  $('linfo').textContent=S.n>LM?`사다리는 ${LM}명까지 됩니다. 명단 앞의 ${LM}명만 탑니다.`:'이름을 누르면 한 명씩 내려갑니다.';
  $('lres').innerHTML=L.done.filter(i=>i!==run).map(i=>`<li><b>${esc(P[i])}</b>${esc(L.it[lpath(i)[1]])}</li>`).join('')}
function lgo(i){const L=S.ladder;if(L.done.includes(i))return;L.done.push(i);save();if(calm())return ldraw();ldraw(i);
  $('run').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:2200,easing:'linear'}).onfinish=()=>{if(S.ladder===L&&L.done.at(-1)===i)ldraw()}}
on.ladder=()=>ldraw();
$('lad').onclick=e=>{const g=e.target.closest('.pick');if(g)lgo(+g.dataset.i)};$('lad').onkeydown=e=>{const g=e.target.closest('.pick');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();lgo(+g.dataset.i)}};
$('lnew').onclick=()=>{lnew();ldraw()};$('lall').onclick=()=>{const L=S.ladder;for(let i=0;i<L.n;i++)L.done.includes(i)||L.done.push(i);save();ldraw();confetti()};
$('litems').value=S.litems;$('litems').onchange=e=>{S.litems=e.target.value;lnew();ldraw()};
$('lcopy').onclick=e=>copy(e.target,S.ladder.done.map(i=>`${people()[i]}: ${S.ladder.it[lpath(i)[1]]}`).join('\n'));

/* 경품 번호 */
let rolling=false;
const left=()=>{const o=new Set(S.ph),a=[];for(let i=Math.min(S.p1,S.p2);i<=Math.max(S.p1,S.p2);i++)o.has(i)||a.push(i);return a};
const nums=a=>$('pn').innerHTML=a.map((v,i)=>`<span style="--c:${COL[i%COL.length]}">${v}</span>`).join('');
function pup(){const l=left().length;$('pinfo').textContent=`남은 번호 ${l}개, 뽑힌 번호 ${S.ph.length}개. 뽑힌 번호는 다시 나오지 않습니다.`;$('ph').innerHTML=S.ph.map((v,i)=>`<li><b>${i+1}번째</b>${v}</li>`).join('');$('pgo').disabled=!l||rolling;if(!rolling)nums(S.ph.length?S.ph.slice(-S.pk):['?'])}
on.prize=pup;num('p1','p1',0,99999,pup);num('p2','p2',0,99999,pup);num('pk','pk',1,20,pup);
$('pgo').onclick=()=>{const l=left(),g=shuffle(l).slice(0,S.pk);if(!g.length||rolling)return;rolling=true;$('pgo').disabled=true;const T=calm()?1:1800;let t0,q=0;
  const f=t=>{t0??=t;if(t-t0<T){if(t-q>60){q=t;nums(g.map(()=>l[rnd()*l.length|0]))}return requestAnimationFrame(f)}rolling=false;S.ph.push(...g);save();pup();nums(g);confetti()};requestAnimationFrame(f)};
$('preset').onclick=()=>{if(rolling)return;S.ph=[];save();pup()};

info();
return{$,S,save,people,rnd,shuffle,COL,esc,fit,ball,copy,num,rankLi,on,show,calm,view:()=>view}})();
