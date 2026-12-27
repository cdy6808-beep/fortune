// 강아지상·고양이상 판독기: Teachable Machine 이미지 모델을 브라우저에서 실행한다. 사진은 전송하지 않는다.
{
const{$,on,esc,copy,view}=App,URL_='https://teachablemachine.withgoogle.com/models/mAc-qVtUU/';
let model,stream=null,text='',job=0;
const lib=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)});
// 큰 파일이라 이 화면을 처음 열 때만 받는다. 실패하면 다음에 다시 시도한다.
const load=()=>model??=(async()=>{if(!window.tf)await lib('tf.min.js');if(!window.tmImage)await lib('tm-image.min.js');return tmImage.load(URL_+'model.json',URL_+'metadata.json')})().catch(e=>{model=null;throw e});
const kind=t=>/강아지|멍|개상|^개$|dog|puppy/i.test(t)?'dog':/고양이|냥|cat|kitt/i.test(t)?'cat':'';
const NAME={dog:'강아지상',cat:'고양이상'},HUE={dog:'#ffb14a',cat:'#9fc4ff','':'#5fe0c0'};
const SAY={dog:['순하고 다정한 인상이에요. 처음 만난 사람도 금방 마음을 엽니다.','강아지 쪽이 앞서지만 고양이의 새침함도 살짝 보여요.'],cat:['또렷하고 도도한 인상이에요. 조용히 있어도 눈길이 갑니다.','고양이 쪽이 앞서지만 강아지의 다정함도 살짝 보여요.']};
const say=(a,b='')=>{$('fres').textContent=a;$('ftxt').textContent=b};
function clear(){$('fbars').innerHTML='';$('fcopy').hidden=true}
async function judge(src,w,h,mirror){
  const me=++job,c=$('fc'),x=c.getContext('2d'),s=Math.min(w,h);
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,640,640);if(mirror)x.setTransform(-1,0,0,1,640,0);
  x.drawImage(src,(w-s)/2,(h-s)/2,s,s,0,0,640,640);
  $('fnone').hidden=true;c.hidden=false;$('fclr').hidden=false;clear();say('살펴보는 중이에요…');
  try{
    const m=await load();if(me!==job)return;await new Promise(r=>setTimeout(r,30));
    const p=(await m.predict(c)).map(q=>({k:kind(q.className),n:NAME[kind(q.className)]||q.className,v:q.probability})).sort((a,b)=>b.v-a.v);
    if(me!==job)return;
    const t=p[0],pc=v=>Math.round(v*100),close=p[1]&&t.k&&p[1].k&&t.v-p[1].v<.1;
    if(close)say('반반 매력',`${t.n}과 ${p[1].n}이 거의 비슷해요. 볼수록 새로운 얼굴입니다.`);
    else say(`${t.n} ${pc(t.v)}%`,t.k?SAY[t.k][t.v>=.75?0:1]:'');
    $('fbars').innerHTML=p.map(q=>`<div class="row"><b>${esc(q.n)}</b><div class="tr"><div class="bar" style="--c:${HUE[q.k]};width:${q.v*100}%"></div></div><span>${pc(q.v)}%</span></div>`).join('');
    text=`나는 ${close?'강아지상 반, 고양이상 반':`${t.n} ${pc(t.v)}%`}! 행사 뽑기 놀이터에서 테스트해 보세요. https://fortune.cyg5020.workers.dev/#pet`;
    $('fcopy').hidden=false;confetti()
  }catch(e){if(me===job){console.warn(e);say('판독하지 못했어요','인터넷 연결을 확인하고 사진을 다시 골라 주세요.')}}
}
function file(f){
  if(!f)return;stop();const u=URL.createObjectURL(f),i=new Image();
  i.onload=()=>{judge(i,i.naturalWidth,i.naturalHeight);URL.revokeObjectURL(u)};
  i.onerror=()=>{URL.revokeObjectURL(u);say('사진을 열지 못했어요','JPG나 PNG 사진으로 다시 골라 주세요.')};i.src=u}
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null;$('fv').srcObject=null;$('fv').hidden=true;$('fcam').textContent='카메라 켜기';if($('fc').hidden)$('fnone').hidden=false}
function wipe(){job++;stop();$('fc').getContext('2d').clearRect(0,0,640,640);$('fc').hidden=true;$('fclr').hidden=true;$('fnone').hidden=false;clear();say('누구를 닮았을까요?')}
$('fpick').onclick=()=>$('ffile').click();$('ffile').onchange=e=>{file(e.target.files[0]);e.target.value=''};
$('fclr').onclick=wipe;$('fcopy').onclick=e=>copy(e.target,text);
const box=$('fbox');box.ondragover=e=>{e.preventDefault();box.classList.add('over')};box.ondragleave=()=>box.classList.remove('over');
box.ondrop=e=>{e.preventDefault();box.classList.remove('over');file(e.dataTransfer.files[0])};
if(!navigator.mediaDevices?.getUserMedia)$('fcam').hidden=true;
$('fcam').onclick=async()=>{const v=$('fv');
  if(stream){if(!v.videoWidth)return;const t=judge(v,v.videoWidth,v.videoHeight,true);stop();return t}
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280}}});if(view()!=='pet')return s.getTracks().forEach(t=>t.stop());
    wipe();stream=s;v.srcObject=s;$('fnone').hidden=true;v.hidden=false;await v.play();$('fcam').textContent='찰칵, 판독하기'}
  catch{stop();say('카메라를 켜지 못했어요','브라우저에서 카메라를 허용하거나 사진을 골라 주세요.')}};
on.pet=()=>{load().catch(()=>{})};
on.petleave=()=>{if(stream)stop()};
}
