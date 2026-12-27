// Disqus 댓글. 숨은 화면에서는 크기 계산이 틀어지므로 메인 화면이 처음 보일 때 한 번만 불러온다.
window.disqus_config=function(){
  this.page.url='https://fortune.cyg5020.workers.dev/'; // 바꾸면 기존 댓글과 연결이 끊긴다
  this.page.identifier='home';
  this.page.title='행사 뽑기 놀이터';
  this.language='ko';
};
{
let loaded=false;
App.on.home=()=>{
  if(loaded)return;loaded=true;
  const s=document.createElement('script');
  s.src='https://daily-happy.disqus.com/embed.js';
  s.setAttribute('data-timestamp',+new Date());
  s.onerror=()=>{document.getElementById('disqus_thread').textContent='댓글을 불러오지 못했어요. 광고 차단 기능이 켜져 있으면 끄고 새로고침해 주세요.'};
  document.head.append(s)};
}
