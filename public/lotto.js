{
const $=i=>document.getElementById(i),mod=(a,b)=>(a%b+b)%b;
const EL=['목(나무)','화(불)','토(흙)','금(쇠)','수(물)'],ENDS=[[3,8],[2,7],[5,0],[4,9],[1,6]];
const HUE=['#3ddc84','#ff4d5e','#ffd23f','#f1f1f6','#38b6ff']; // 오방색
const STEM='갑을병정무기경신임계',BR='자축인묘진사오미신유술해',ANI=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
const BE=[4,2,0,0,2,1,1,2,3,3,2,4];
// 오늘 천간이 내 일간에 대해 갖는 관계(십신): [같은 음양, 다른 음양]
const F=[
[['나와 닮은 기운이 드는 날','생각이 통하는 사람을 만나기 쉽습니다. 혼자 정하기보다 믿는 사람과 나누면 운이 커집니다.'],['경쟁이 붙는 날','씀씀이가 커지기 쉬우니 지갑은 가볍게 여세요. 욕심을 줄인 만큼 남는 날입니다.']],
[['먹을 복이 있는 날','마음이 느긋하고 하는 일이 잘 풀립니다. 가볍게 시작한 일이 뜻밖의 즐거움으로 돌아옵니다.'],['재주가 빛나는 날','아이디어가 잘 떠오릅니다. 말은 한 번 더 고르고, 떠오른 것은 바로 적어 두세요.']],
[['뜻밖의 재물이 드는 날','횡재수가 있다고 보는 날입니다. 다만 크게 걸기보다 작게 즐기는 쪽이 길합니다.'],['차곡차곡 쌓이는 날','성실하게 해 온 일이 돈이 됩니다. 미뤄 둔 정산이나 정리를 하기에 좋습니다.']],
[['긴장 속에 기회가 있는 날','일이 몰릴 수 있지만 해내면 인정받습니다. 서두르지 말고 하나씩 끝내세요.'],['이름이 오르는 날','윗사람의 도움과 좋은 평가가 따릅니다. 약속과 절차를 지키면 운이 단단해집니다.']],
[['직감이 맞는 날','처음 떠오른 생각이 답에 가깝습니다. 조용한 시간을 잠깐 가져 보세요.'],['귀인이 돕는 날','도움과 좋은 소식이 들어옵니다. 고마운 사람에게 먼저 연락해 보세요.']]];
const jdn=(y,m,d)=>Date.UTC(y,m-1,d)/864e5+2440588;
const pillar=(y,m,d)=>mod(jdn(y,m,d)+49,60);
function lunarToSolar(y,m,d){
  const f=new Intl.DateTimeFormat('en-u-ca-dangi',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
  if(f.resolvedOptions().calendar!=='dangi')return null;
  for(let i=0,t=Date.UTC(y,0,15);i<410;i++,t+=864e5){
    const p={};f.formatToParts(t).forEach(x=>p[x.type]=x.value);
    if(+(p.relatedYear||p.year)===y&&p.month===String(m)&&+p.day===d){const s=new Date(t);return[s.getUTCFullYear(),s.getUTCMonth()+1,s.getUTCDate()]}
  }
  return null}
function rng(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function read(b,t,n){ // b 양력 생일, t 오늘, n 다시 뽑은 횟수
  const me=pillar(...b),td=pillar(...t),ms=me%10,ts=td%10,my=ms>>1,te=ts>>1;
  const w=[1,1,1,1,1];w[te]+=3;w[BE[td%12]]+=2;w[(my+2)%5]+=2;w[my]+=1;
  const r=rng([...b,...t,n].join('/')),games=[];
  while(games.length<5){
    const pool=Array.from({length:45},(_,i)=>i+1),g=[];
    while(g.length<6){
      const ws=pool.map(x=>w[ENDS.findIndex(e=>e.includes(x%10))]);let k=r()*ws.reduce((a,c)=>a+c),i=0;
      while(i<ws.length-1&&(k-=ws[i])>=0)i++;
      g.push(pool.splice(i,1)[0])}
    games.push(g.sort((a,c)=>a-c))}
  const zy=b[1]<2||b[1]===2&&b[2]<4?b[0]-1:b[0];
  return{games,w,me,my,ani:ANI[mod(zy-4,12)],f:F[mod(te-my,5)][ms%2===ts%2?0:1]}}
const col=n=>n<11?'#fbc400':n<21?'#69c8f2':n<31?'#ff7f7f':n<41?'#b9b9be':'#a9d43c';

const POP=[[112,84,7,36],[200,44,18,42],[290,80,27,36],[158,126,33,33],[244,124,42,33]];
$('pop').innerHTML=POP.map(([x,y,n,r],i)=>`<g style="animation-delay:${-i*.8}s"><radialGradient id="b${i}" cx=".34" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".28" stop-color="${col(n)}"/><stop offset=".75" stop-color="${col(n)}"/><stop offset="1" stop-color="#5a1030"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#b${i})"/><text x="${x}" y="${y+r*.34}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${r}" fill="#1d0a10">${n}</text></g>`).join('');
$('stars').innerHTML=[[48,60,16],[352,34,20],[30,196,11],[368,186,14],[150,14,10],[330,322,12],[66,382,10]].map(([x,y,r],i)=>`<path style="animation-delay:${-i*.5}s" d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z"/>`).join('');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function party(){ // 꽃가루
  if(calm.matches)return;
  for(let i=0;i<70;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${Math.random()*100}vw;background:${['#ffdc4a','#ff3d8b','#35dcf5','#ff8a2b','#fff'][i%5]};--x:${Math.random()*160-80}px;--r:${Math.random()*1000-500}deg;animation-delay:${Math.random()*.7}s`;document.body.append(e);setTimeout(()=>e.remove(),3500)}}

const now=new Date(),opt=(a,b,u)=>{let s='';for(let i=a;a<b?i<=b:i>=b;i+=a<b?1:-1)s+=`<option value="${i}">${i}${u}</option>`;return s};
window.confetti=party;
$('y').innerHTML=opt(now.getFullYear(),1920,'년');$('m').innerHTML=opt(1,12,'월');$('d').innerHTML=opt(1,31,'일');
let n=0,cur=null,sample=true;
const state=()=>({l:$('lunar').checked,y:$('y').value,m:$('m').value,d:$('d').value,n,sample});
const put=s=>{$(s.l?'lunar':'solar').checked=true;for(const k of['y','m','d'])$(k).value=s[k];n=s.n|0;sample=!!s.sample};
function draw(){
  const y=+$('y').value,m=+$('m').value,d=+$('d').value,l=$('lunar').checked,t=new Date();let b=[y,m,d];
  if(l)b=lunarToSolar(y,m,d);
  else if(new Date(Date.UTC(y,m-1,d)).getUTCDate()!==d)b=null;
  if(!b){$('msg').textContent=l?'그 음력 날짜를 찾지 못했어요. 날짜를 확인하거나 양력으로 입력해 주세요.':`${y}년 ${m}월에는 ${d}일이 없어요.`;return false}
  const T=[t.getFullYear(),t.getMonth()+1,t.getDate()];
  if(jdn(...b)>jdn(...T)){$('msg').textContent='아직 오지 않은 날짜예요.';return false}
  $('msg').textContent=sample?'지금 보이는 결과는 예시 생일이에요.':l?`양력으로는 ${b[0]}년 ${b[1]}월 ${b[2]}일이에요.`:'';
  cur=read(b,T,n);
  $('who').textContent=`${T[1]}월 ${T[2]}일, ${cur.ani}띠의 행운 번호`;
  $('sub').textContent=`${STEM[cur.me%10]}${BR[cur.me%12]}일에 태어난 ${EL[cur.my]}의 사람${n?` · ${n+1}번째 추첨`:''}`;
  $('games').innerHTML=cur.games.map((g,i)=>`<li><b>${'ABCDE'[i]}</b><div class="balls">${g.map((x,j)=>`<span class="ball" style="--c:${col(x)};animation-delay:${i*90+j*45}ms">${x}</span>`).join('')}</div></li>`).join('');
  $('ft').textContent=cur.f[0];$('fx').textContent=cur.f[1];
  const mx=Math.max(...cur.w),k=cur.w.indexOf(mx);
  $('best').innerHTML=`가장 강한 기운은 <b>${EL[k]}</b>, 행운의 끝자리는 <b>${ENDS[k].join(', ')}</b>입니다.`;
  $('el').innerHTML=EL.map((e,i)=>`<div class="row"><b>${e}</b><div class="tr"><div class="bar" style="--c:${HUE[i]};width:${cur.w[i]/mx*100}%"></div></div><span>끝자리 ${ENDS[i].join(', ')}</span></div>`).join('');
  $('copy').textContent='번호 복사';return true}
const save=()=>{try{localStorage.setItem('birth',JSON.stringify(state()))}catch{}};
$('f').addEventListener('submit',e=>{e.preventDefault();n=0;sample=false;if(draw()){save();party();$('res').scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})}});
$('again').addEventListener('click',()=>{n++;if(draw()){party();if(!sample)save()}});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(cur.games.map((g,i)=>'ABCDE'[i]+': '+g.join(', ')).join('\n'));$('copy').textContent='복사했어요'}catch{$('copy').textContent='복사가 막혀 있어요'}});
const Q=['qn','qe','qm'];
$('ask').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,m=$('asked');$('send').disabled=true;m.textContent='보내는 중이에요…';
  try{const a=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});
    if(!a.ok)throw 0;f.reset();m.textContent='문의가 접수됐어요. 고맙습니다!'}
  catch{m.innerHTML='보내지 못했어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 시도하거나 <a href="https://fortune.cyg5020.workers.dev/">사이트</a>에서 보내 주세요.'}
  $('send').disabled=false});
function start(s){
  s?.q?.forEach((v,i)=>$(Q[i]).value=v);
  if(!s?.y)try{s=JSON.parse(localStorage.getItem('birth'));if(s)s.n=0}catch{}
  put(s?.y?s:{y:1990,m:5,d:15,n:0,sample:true});
  if(!draw()){put({y:1990,m:5,d:15,n:0,sample:true});draw()}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...state(),q:Q.map(i=>$(i).value)}));
hot?.ready?hot.ready(start):start(hot?.data);
}
