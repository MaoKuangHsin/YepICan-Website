const $ = selector => document.querySelector(selector);
const copy = {
  en: {
    soon:'Coming soon',first:'What if',second:'you could?',
    description:'Every big idea starts with a little “Yep, I can.”',
    follow:'Follow on LinkedIn',share:'Share',copied:'Link copied!',
    language:'Language',pause:'Pause animation',play:'Play animation',
    hello:'Say hello to YepICan',greetings:['Yep, I can!', 'You’ve got this!', 'Dream big!']
  },
  'zh-Hant': {
    soon:'即將推出',first:'如果你也',second:'做得到呢？',
    description:'每個大膽的想法，都從一句「這我會！」開始。',
    follow:'在 LinkedIn 追蹤我們',share:'分享',copied:'已複製連結！',
    language:'選擇語言',pause:'暫停動畫',play:'播放動畫',
    hello:'跟 YepICan 打招呼',greetings:['這我會！','你也可以！','一起做大夢！']
  },
  ja: {
    soon:'近日公開',first:'もし、私にも',second:'できたら？',
    description:'大きな夢も、小さな「できる！」から。',
    follow:'LinkedInでフォロー',share:'シェア',copied:'リンクをコピーしました',
    language:'言語を選択',pause:'アニメーションを停止',play:'アニメーションを再生',
    hello:'YepICanに挨拶する',greetings:['できるよ！','きっと大丈夫！','夢は大きく！']
  }
};
const language = $('#language');
const mascot = $('.mascot');
const page = $('.page');
const motion = $('.motion');
const greeting = $('.greeting');
const notice = $('.notice');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let words, greetingTimer, noticeTimer, step = 0;
function updateMotion(){
  motion.setAttribute('aria-label',paused ? words.play : words.pause);
  motion.title = motion.getAttribute('aria-label');
  motion.querySelector('path').setAttribute('d',paused ? 'M7 4L19 12L7 20Z' : 'M8 5v14M16 5v14');
  page.classList.toggle('paused',paused);
}
function showLanguage(lang){
  words = copy[lang];
  language.value = lang;
  document.documentElement.lang = lang;
  document.title = 'YepICan — ' + words.soon;
  $('#languageName').textContent = language.selectedOptions[0].text;
  for (const key of ['soon','first','second','description','follow','share']) {
    $('#'+key).textContent = words[key];
  }
  language.setAttribute('aria-label',words.language);
  mascot.setAttribute('aria-label',words.hello);
  notice.textContent = '';
  greeting.classList.remove('show');
  step = 0;
  updateMotion();
}
function initLanguage(){
  let saved;
  try { saved = localStorage.getItem('yepican.locale'); } catch {}
  const preferred = navigator.language.split('-')[0];
  const locale = new URL(location.href).searchParams.get('lang');
  const choices = {zh:'zh-Hant','zh-TW':'zh-Hant','zh-Hant':'zh-Hant',ja:'ja',en:'en'};
  const valid = l => Object.hasOwn(choices,l) ? choices[l] : null;
  showLanguage(valid(locale) || valid(saved) || valid(preferred) || 'en');
}
language.addEventListener('change',()=>{
  showLanguage(language.value);
  try { localStorage.setItem('yepican.locale',language.value); } catch {}
  if (location.protocol === 'https:' || location.protocol === 'http:'){
    const url = new URL(location.href);
    url.searchParams.set('lang',language.value);
    history.replaceState(null,'',url);
  }
});
initLanguage();
$('#year').textContent = new Date().getFullYear();
motion.addEventListener('click',()=>{paused=!paused; updateMotion()});
reduced.addEventListener('change',e=>{paused=e.matches; updateMotion()});
for (const [x,y,size] of [[44,22,15],[49,35,21],[52,21,11],[88,19,28],[92,27,13],[94,53,19],[86,64,21],[46,68,18],[56,77,11],[68,14,12],[97,44,9],[76,83,10],[25,28,9],[12,67,16],[18,39,13],[30,73,20]]){
  const star = document.createElement('i');
  star.className = 'glimmer';
  star.style.cssText = 'left:'+x+'%;top:'+y+'%;--size:'+size+'px;--speed:'+(1.1+Math.random()*2.3)+'s;animation-delay:-'+Math.random()*4+'s';
  $('#stars').append(star);
}
mascot.addEventListener('click',event=>{
  clearTimeout(greetingTimer);
  greeting.textContent = words.greetings[step++ % words.greetings.length];
  greeting.classList.add('show');
  greetingTimer=setTimeout(()=>greeting.classList.remove('show'),2400);
  if (paused) return;
  const rect = mascot.getBoundingClientRect();
  const x = event.detail ? event.clientX-rect.left : rect.width/2;
  const y = event.detail ? event.clientY-rect.top : rect.height/2;
  for(let i=0;i<18;i++){
    const star = document.createElement('i');
    const angle = i * Math.PI/9;
    const radius = 55 + Math.random()*Math.min(155,rect.width*.42);
    star.className = 'burst';
    star.style.cssText = 'left:'+x+'px;top:'+y+'px;--size:'+(10+Math.random()*20)+'px;--color:'+(i%2?'white':'#ffce48')+';--x:'+Math.cos(angle)*radius+'px;--y:'+Math.sin(angle)*radius+'px';
    mascot.append(star);
    setTimeout(()=>star.remove(),1100);
  }
});
$('.share').addEventListener('click',async()=>{
  const url = new URL(location.protocol==='https:' ? location.href : $('meta[property="og:url"]').content);
  url.search = '';
  url.hash = '';
  url.searchParams.set('lang',language.value);
  if(navigator.share){
    try{await navigator.share({title:document.title,url:url.href});return}
    catch(error){if(error.name==='AbortError')return}
  }
  clearTimeout(noticeTimer);
  try{await navigator.clipboard.writeText(url.href);notice.textContent=words.copied}
  catch{notice.textContent=url.href}
  noticeTimer=setTimeout(()=>notice.textContent='',5500);
});
