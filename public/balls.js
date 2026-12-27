// 이름 공 떨어뜨리기: Matter.js 물리로 공끼리 부딪히며 내려가고, 결승선을 지난 순서가 순위가 된다.
{
const{$,S,save,people,rnd,shuffle,COL,esc,fit,ball,copy,num,rankLi,on,show}=App,M=Matter,W=900,FIN=4340,H=4460;
let R=null,run=false,fast=1,last=0,acc=0,cam={x:W/2,y:200},hitT=0,snd=null;

function build(list){
  const e=M.Engine.create({positionIterations:8,velocityIterations:6}),flip=rnd()<.5,st=[],sp=[],X=x=>flip?W-x:x;
  const o=(c,k)=>({isStatic:true,friction:.01,restitution:.35,...k,c});
  const seg=(a,b,c,d,t=22)=>{a=X(a);c=X(c);st.push(M.Bodies.rectangle((a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)+t*.6,t,o('#ff5a9f',{angle:Math.atan2(d-b,c-a),chamfer:{radius:t/2-1}})))};
  const pin=(x,y,r=11,k={},c='#ffdc4a')=>st.push(M.Bodies.circle(X(x),y,r,o(c,k)));
  const bar=(x,y,l,w,a=0)=>{const b=M.Bodies.rectangle(X(x),y,l,18,o('#35dcf5',{angle:a,chamfer:{radius:8}}));b.w=flip?-w:w;st.push(b);sp.push(b)};
  for(const x of[-28,W+28])st.push(M.Bodies.rectangle(x,H/2-700,80,H+2400,o('#ff5a9f')));
  seg(0,250,320,460);seg(W,250,580,460);                                   // 출발 깔때기
  for(let j=0;j<9;j++){const y=640+j*92;for(let x=j%2?150:100;x<=800;x+=100)pin(x,y);if(j%2){seg(0,y-60,46,y-8,16);seg(W,y-60,W-46,y-8,16)}} // 핀
  for(const[x,w]of[[230,.032],[670,-.032]]){bar(x,1600,290,w);bar(x,1600,290,w,Math.PI/2)}  // 바람개비
  seg(0,1840,630,2000);seg(W,2110,270,2270);seg(0,2380,630,2540);           // 지그재그
  for(const[x,y]of[[200,2780],[450,2780],[700,2780],[325,2950],[575,2950],[200,3120],[450,3120],[700,3120]])pin(x,y,42,{restitution:1.25,bump:1},'#ff9b3d'); // 튕김 범퍼
  [135,345,555,765].forEach((x,i)=>bar(x,3390,146,i%2?.06:-.06,i));          // 회전 막대
  st.push(M.Bodies.polygon(W/2,3680,4,120,o('#ff5a9f')));for(const x of[130,770])pin(x,3780,26);
  seg(0,3930,365,4210);seg(W,3930,535,4210);bar(450,4090,150,.075);          // 마지막 깔때기
  const n=list.length,r=Math.max(11,Math.min(20,150/Math.sqrt(n))),per=Math.floor(780/(r*2.3)),b=shuffle(list.map((nm,i)=>({nm,i}))).map(({nm,i},k)=>{
    const q=M.Bodies.circle(W/2+((k%per)-(Math.min(per,n-(k-k%per))-1)/2)*r*2.3+(rnd()-.5)*4,200-Math.floor(k/per)*r*2.3,r,{restitution:.45,friction:.01,frictionAir:.006,density:.002});
    return Object.assign(q,{nm,c:COL[i%COL.length],top:-1e9,since:0})});
  M.Composite.add(e.world,[...st,...b]);
  const race={e,st,sp,b,live:[...b],done:[],n:0,list};
  M.Events.on(e,'collisionStart',v=>{if(!run)return;for(const p of v.pairs){const s=p.collision.depth;if(p.bodyA.bump||p.bodyB.bump){(p.bodyA.bump?p.bodyA:p.bodyB).lit=race.n;tick(520,.05)}else if(s>1.2)tick(900+s*60,.02)}});
  return race}

function step(){ // 1/120초
  R.n++;for(const s of R.sp)M.Body.setAngle(s,s.angle+s.w/2,true);
  M.Engine.update(R.e,1000/120);
  for(let i=R.live.length-1;i>=0;i--){const b=R.live[i],y=b.position.y,v=b.velocity,m=Math.hypot(v.x,v.y);
    if(m>9)M.Body.setVelocity(b,{x:v.x*9/m,y:v.y*9/m});
    if(y>b.top+6){b.top=y;b.since=R.n;if(b.isSensor)b.isSensor=false}
    else if(R.n-b.since>1200)b.isSensor=true;                               // 10초 넘게 갇히면 잠깐 통과
    else if((R.n-b.since)%240===239)M.Body.setVelocity(b,{x:(rnd()-.5)*12,y:-3-rnd()*3}); // 2초 멈추면 톡 치기
    if(b.isSensor&&(b.position.x<20||b.position.x>W-20))M.Body.setPosition(b,{x:W/2,y});
    if(y>FIN){R.live.splice(i,1);b.fin=1;fin.push(b)}}
  if(fin.length){fin.sort((a,b)=>b.position.y-a.position.y).forEach(b=>{R.done.push(b);M.Composite.remove(R.e.world,b)});fin.length=0;return true}}
const fin=[];

/* 소리 */
let lt=0;function tick(f,g,d=.06){if(!snd||snd.currentTime-lt<.025)return;lt=snd.currentTime;const o=snd.createOscillator(),a=snd.createGain();o.frequency.value=f;o.type='triangle';a.gain.setValueAtTime(g,lt);a.gain.exponentialRampToValueAtTime(.0001,lt+d);o.connect(a).connect(snd.destination);o.start();o.stop(lt+d)}

/* 그리기 */
function draw(){
  if(!R)return;const[x,w,h]=fit($('rc')),s=Math.max(Math.min(w/W,h/950),w<600?.52:.5),vw=w/s,vh=h/s;
  const order=[...R.live].sort((a,b)=>b.position.y-a.position.y),L=order[0]||{position:{x:W/2,y:FIN-100}},k=run?.06:1;
  cam.y+=(Math.min(H-vh*.42,Math.max(vh*.5-160,L.position.y-vh*.06))-cam.y)*k;cam.x+=((vw>=W?W/2:Math.min(W-vw/2+16,Math.max(vw/2-16,L.position.x)))-cam.x)*k;
  const ox=w/2-cam.x*s,oy=h/2-cam.y*s,y0=cam.y-vh/2-160,y1=cam.y+vh/2+160;
  x.fillStyle='#1c0212';x.fillRect(0,0,w,h);x.save();x.translate(ox,oy);x.scale(s,s);
  const g=x.createLinearGradient(0,-400,0,H);['#5c0836','#5a2308','#073f52','#4a0a4f','#5c0836'].forEach((c,i)=>g.addColorStop(i/4,c));x.fillStyle=g;x.fillRect(0,-900,W,H+900);
  for(let i=0;i<30;i++){x.fillStyle=i%2?'#fff':'#4a0713';x.fillRect(i*30,FIN,30,16);x.fillStyle=i%2?'#4a0713':'#fff';x.fillRect(i*30,FIN+16,30,16)}
  const shape=b=>{x.beginPath();if(b.circleRadius)x.arc(b.position.x,b.position.y,b.circleRadius,0,7);else{b.vertices.forEach((v,i)=>i?x.lineTo(v.x,v.y):x.moveTo(v.x,v.y));x.closePath()}};
  for(const b of R.st){if(b.bounds.max.y<y0||b.bounds.min.y>y1)continue;shape(b);x.strokeStyle=b.c+'40';x.lineWidth=12;x.stroke();x.fillStyle=b.lit&&R.n-b.lit<16?'#fff':b.c;x.fill();
    if(b.circleRadius>8){x.fillStyle='#ffffff99';x.beginPath();x.arc(b.position.x-b.circleRadius*.3,b.position.y-b.circleRadius*.35,b.circleRadius*.25,0,7);x.fill()}}
  const f=Math.max(20,14/s);x.font=`${f}px Jua,sans-serif`;x.textAlign='center';x.textBaseline='top';x.lineJoin='round';
  for(let i=order.length-1;i>=0;i--){const b=order[i],p=b.position,r=b.circleRadius;if(p.y<y0||p.y>y1)continue;ball(x,p.x,p.y,r,b.c)}
  for(let i=Math.min(order.length,order.length>40?20:40)-1;i>=0;i--){const b=order[i],p=b.position;if(p.y<y0||p.y>y1)continue;x.strokeStyle='#1c0212';x.lineWidth=6;x.strokeText(b.nm,p.x,p.y+b.circleRadius+3);x.fillStyle=i?'#fff':'#ffdc4a';x.fillText(b.nm,p.x,p.y+b.circleRadius+3)}
  x.restore();
  // 미니맵
  const mh=Math.min(h-24,w<600?230:340),ms=mh/(H+300),mw=W*ms;x.save();x.translate(12,12);x.fillStyle='#1c0212cc';x.fillRect(-4,-4,mw+8,mh+8);x.translate(0,300*ms);x.scale(ms,ms);
  for(const b of R.st){if(b.bounds.max.y-b.bounds.min.y>3000)continue;shape(b);x.fillStyle=b.c;x.fill()}
  x.strokeStyle='#fff';x.lineWidth=14;x.strokeRect(Math.max(0,cam.x-vw/2),Math.max(-290,cam.y-vh/2),Math.min(W,vw),vh);
  for(const b of R.live){x.fillStyle=b.c;x.beginPath();x.arc(b.position.x,b.position.y,38,0,7);x.fill()}x.restore();
  // 실시간 순위
  const all=[...R.done,...order],m=Math.min(all.length,w<600?5:Math.floor((h-60)/26),20),pw=w<600?122:190;x.fillStyle='#1c0212b3';x.fillRect(w-pw-8,8,pw,m*24+38);x.textBaseline='middle';x.textAlign='left';x.font='16px Jua,sans-serif';x.fillStyle='#ffdc4a';x.fillText(`도착 ${R.done.length} / ${R.b.length}`,w-pw+2,26);
  const from=Math.max(0,Math.min(all.length-m,R.done.length-Math.ceil(m/2)));
  for(let i=0;i<m;i++){const b=all[from+i],j=from+i;x.fillStyle=b.fin?(j<S.win?'#ffdc4a':'#fff'):b.c;x.fillText(`${j+1} ${b.nm}${b.fin&&w>=600?' 도착':''}`,w-pw+2,50+i*24,pw-18)}
}

function result(){const w=R&&R.done.length?R.done.map(b=>b.nm):S.rank;$('rank').innerHTML=rankLi(w,S.win);$('rsub').textContent=w.length?`먼저 떨어진 순서입니다. ${S.win}등까지 당첨.`:'시작을 누르면 떨어지는 순서대로 순위가 매겨집니다.';
  $('bnext').disabled=run||!S.rank.length||S.rank.length-S.win<2;$('bcopy').disabled=!w.length;$('ball').disabled=run}
function arrived(){const n=R.done.length;if(n<=S.win){$('hit').textContent=`${n}등 ${R.done[n-1].nm}`;hitT=performance.now();tick(660+n*60,.12,.4)}result();
  if(!R.live.length){run=false;S.rank=R.done.map(b=>b.nm);save();$('bgo').textContent='다시 시작';$('hit').textContent=`1등 ${S.rank[0]}`;result();confetti()}}
function loop(t){if(!run)return;requestAnimationFrame(loop);if(App.view()!=='balls'){last=t;return}
  acc+=Math.min(50,t-last)*fast;last=t;const t0=performance.now();while(acc>=1000/120&&run){acc-=1000/120;if(step())arrived();if(performance.now()-t0>24){acc=0;break}}
  if(run&&hitT&&t-hitT>2600){$('hit').textContent='';hitT=0}draw()}
const pool=()=>{const o=[...S.out];return people().filter(n=>{const i=o.indexOf(n);if(i<0)return true;o.splice(i,1);return false})};
function ready(){run=false;R=build(pool());acc=0;$('hit').textContent='';$('bgo').textContent='시작';cam={x:W/2,y:200};draw();result()}
function start(){if(run)return;if(!R||R.n)ready();run=true;last=performance.now();$('bgo').textContent='달리는 중';result();if(!document.fullscreenElement)$('race').scrollIntoView({block:'center'});requestAnimationFrame(loop)}
let key='';on.balls=()=>{const k=JSON.stringify([people(),S.out]);if(k!==key||!R){key=k;ready()}else draw()};
$('bgo').onclick=start;$('bfast').onclick=e=>{fast=fast===1?2:1;e.target.textContent=fast===1?'2배속':'보통 속도'};
$('bskip').onclick=()=>{if(!run)start();let i=0;while(run&&i++<120*600)if(step())arrived();draw()};
$('bsnd').onclick=e=>{if(snd){snd.close();snd=null}else try{snd=new AudioContext()}catch{}e.target.textContent=snd?'소리 끄기':'소리 켜기'};
if(document.fullscreenEnabled)$('bfull').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('race').requestFullscreen().then(()=>{if(!run)start()}).catch(()=>{$('bfull').textContent='전체 화면 불가'});else $('bfull').hidden=true;
document.addEventListener('fullscreenchange',()=>setTimeout(draw,60));
$('bnext').onclick=()=>{S.out=[...S.out,...S.rank.slice(0,S.win)];S.rank=[];save();key='';on.balls();$('race').scrollIntoView({block:'center'})};
$('ball').onclick=()=>{S.out=[];save();key='';on.balls()};$('bcopy').onclick=e=>copy(e.target,S.rank.map((n,i)=>`${i+1}등 ${n}`).join('\n'));
num('win','win',1,200,()=>{result();draw()});
window.__race=()=>R;
show();document.fonts?.ready.then(()=>App.on[App.view()]?.());
}
