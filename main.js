const $ = selector => document.querySelector(selector);
const copy = {
  en: {
    power1:'Everyone has',power2:'a superpower.',
    detail:'What feels easy to you might make someone else ask, “How did you do that?”',
    future1:'The future starts with',future2:'“Yep, I can.”',
    theme:['Night mode','Day mode'],chapters:'Chapters',scroll:['Scroll to explore','Keep going','Back to top'],
    soon:'Coming soon',first:'What if',second:'you could?',
    description:'Every big idea starts with a little “Yep, I can.”',
    linkedin:'YepICan on LinkedIn (opens in a new tab)',share:'Share',copied:'Link copied!',
    language:'Language',pause:'Pause animation',play:'Play animation',
    hello:'Say hello to YepICan',greetings:['Yep, I can!', 'You’ve got this!', 'Dream big!']
  },
  'zh-Hant': {
    power1:'每個人都有',power2:'自己的超能力。',
    detail:'你覺得「這很簡單」，別人卻想問「你怎麼做到的？」',
    future1:'未來，從一句話開始',future2:'「這我會！」',
    theme:['切換至夜間模式','切換至日間模式'],chapters:'章節',scroll:['往下探索','繼續往下','回到頂端'],
    soon:'即將推出',first:'如果你也',second:'做得到呢？',
    description:'每個大膽的想法，都從一句「這我會！」開始。',
    linkedin:'YepICan 的 LinkedIn 公司頁（另開分頁）',share:'分享',copied:'已複製連結！',
    language:'選擇語言',pause:'暫停動畫',play:'播放動畫',
    hello:'跟 YepICan 打招呼',greetings:['這我會！','你也可以！','一起做大夢！']
  },
  ja: {
    power1:'誰にでもある、',power2:'自分だけの力。',
    detail:'あなたの「当たり前」が、誰かの「どうやったの？」になる。',
    future1:'未来をひらく、ひと言。',future2:'「できる！」',
    theme:['夜間モード','昼間モード'],chapters:'チャプター',scroll:['スクロール','次へ','トップに戻る'],
    soon:'近日公開',first:'もし、私にも',second:'できたら？',
    description:'大きな夢も、小さな「できる！」から。',
    linkedin:'YepICan の LinkedIn ページ（新しいタブで開く）',share:'シェア',copied:'リンクをコピーしました',
    language:'言語を選択',pause:'アニメーションを停止',play:'アニメーションを再生',
    hello:'YepICanに挨拶する',greetings:['できるよ！','きっと大丈夫！','夢は大きく！']
  }
};
if(!CSS.supports('height','1svh')){
  const setUnit = () => document.documentElement.style.setProperty('--unit',innerHeight/100+'px');
  setUnit();
  window.addEventListener('resize',setUnit);
}
const language = $('#language');
const mascots = document.querySelectorAll('.mascot');
const story = $('main');
const touchStory = matchMedia('(pointer:coarse)');
const chapters = [...document.querySelectorAll('section')];
const links = [...document.querySelectorAll('nav a')];
const theme = $('.theme');
const page = $('.page');
const motion = $('.motion');

const notice = $('.notice');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let words, greetingTimer, noticeTimer, step = 0;
let act = 0;
let dark = false;
try { dark = localStorage.getItem('yepican.theme') === 'night'; } catch {}
function paintTheme(){
  page.classList.toggle('night',dark);
  $('meta[name="theme-color"]').content=dark?'#17113d':'#f6f2ff';
  theme.setAttribute('aria-label',words.theme[Number(dark)]);
  theme.title = words.theme[Number(dark)];
}
theme.addEventListener('click',()=>{
  dark=!dark;
  paintTheme();
  try {localStorage.setItem('yepican.theme',dark?'night':'day')} catch {}
});
function updateChapters(){
  page.dataset.act = act;
  $('#counter').textContent='0'+(act+1);
  $('#nextLabel').textContent=words.scroll[act];
  links.forEach((link,i)=>{
    if(i===act)link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  });
}
function updateMotion(){
  motion.setAttribute('aria-label',paused ? words.play : words.pause);
  motion.title = motion.getAttribute('aria-label');
  motion.querySelector('path').setAttribute('d',paused ? 'M7 4L19 12L7 20Z' : 'M8 5v14M16 5v14');
  page.classList.toggle('paused',paused);
  if (paused) {page.style.removeProperty('--x');page.style.removeProperty('--y')}
}
function showLanguage(lang){
  words = copy[lang];
  language.value = lang;
  document.documentElement.lang = lang;
  document.title = 'YepICan — ' + words.soon;
  $('#languageName').textContent = language.selectedOptions[0].text;
  for (const key of ['soon','first','second','description','power1','power2','detail','future1','future2','share']) {
    $('#'+key).textContent = words[key];
  }
  language.setAttribute('aria-label',words.language);
  $('.linkedin').setAttribute('aria-label', words.linkedin);
  $('.linkedin').title = words.linkedin;
  mascots.forEach(mascot=>mascot.setAttribute('aria-label',words.hello));
  $('nav').setAttribute('aria-label',words.chapters);
  const titles = [[words.first,words.second],[words.power1,words.power2],[words.future1,words.future2]];
  links.forEach((link,i)=>link.setAttribute('aria-label',(i+1)+' · '+titles[i].join(lang==='en'?' ':'')));
  paintTheme();
  updateChapters();
  notice.textContent = '';
  document.querySelectorAll('.greeting').forEach(el=>el.classList.remove('show'));
  step = 0;
  updateMotion();
}
function initLanguage(){
  let saved;
  try { saved = localStorage.getItem('yepican.locale'); } catch {}
  const preferred = navigator.language.split('-')[0];
  const locale = new URL(location.href).searchParams.get('lang');
  const choices = {zh:'zh-Hant','zh-TW':'zh-Hant','zh-Hant':'zh-Hant',ja:'ja',en:'en'};
  const valid = l => Object.prototype.hasOwnProperty.call(choices,l) ? choices[l] : null;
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
// Let the browser scroll the text and artwork together. Only update the
// fixed navigation when a different chapter passes the viewport center.
function trackChapters(){
  const update = () => {
    const center = (touchStory.matches ? story.clientHeight : innerHeight) / 2;
    const index = chapters.findIndex(section => {
      const {top,bottom} = section.getBoundingClientRect();
      return top <= center && bottom > center;
    });
    if(index >= 0 && index !== act){
      act = index;
      updateChapters();
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries){
        entry.target.classList.toggle('offscreen',!entry.isIntersecting);
      }
      update();
    },{threshold:[0,.4,.5,.6,1]});
    chapters.forEach(section=>observer.observe(section));
  } else {
    window.addEventListener('scroll',update,{passive:true});
    story.addEventListener('scroll',update,{passive:true});
  }
  window.addEventListener('resize',update,{passive:true});
  window.addEventListener('pageshow',update);
  update();
}
function goTo(i){
  const behavior = paused ? 'auto' : 'smooth';
  if(touchStory.matches){
    story.scrollTo({top:chapters[i].offsetTop,behavior});
  }else{
    chapters[i].scrollIntoView({block:'start',behavior});
  }
}
$('.next').addEventListener('click',()=>goTo((act+1)%3));
[...links,$('.home')].forEach((link,i)=>link.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  goTo(i%3);
}));
window.addEventListener('pointermove',event=>{
  if(paused || event.pointerType!=='mouse')return;
  page.style.setProperty('--x',(event.clientX/innerWidth-.5)*25+'px');
  page.style.setProperty('--y',(event.clientY/innerHeight-.5)*19+'px');
},{passive:true});
initLanguage();
trackChapters();
const planet = $('.planet');
if(planet.decode) planet.decode().catch(()=>{}); // The img still loads normally on a decode failure.
const year = $('#year');
year.textContent = Math.max(Number(year.textContent), new Date().getFullYear());
motion.addEventListener('click',()=>{paused=!paused; updateMotion()});
const onMotionChange = e=>{paused=e.matches; updateMotion()};
if(reduced.addEventListener) reduced.addEventListener("change",onMotionChange);
else reduced.addListener(onMotionChange);
for (const [x,y,size] of [[44,22,15],[49,35,21],[52,21,11],[88,19,28],[92,27,13],[94,53,19],[86,64,21],[46,68,18],[56,77,11],[68,14,12],[97,44,9],[76,83,10],[25,28,9],[12,67,16],[18,39,13],[30,73,20]]){
  const star = document.createElement('i');
  star.className = 'glimmer';
  star.style.cssText = 'left:'+x+'%;top:'+y+'%;--size:'+size+'px;--speed:'+(1.1+Math.random()*2.3)+'s;animation-delay:-'+Math.random()*4+'s';
  $('#stars').append(star);
}
const dustCount = touchStory.matches ? 44 : 86;
for(let i=0;i<dustCount;i++){
  const speck=document.createElement('i');
  speck.className='dust';
  const width=1+Math.random()*2.5;
  speck.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+width+'px;height:'+width+'px;animation-delay:-'+Math.random()*7+'s';
  $('#stars').append(speck);
}
mascots.forEach(mascot=>mascot.addEventListener('click',event=>{
  const greeting=mascot.querySelector('.greeting');
  document.querySelectorAll('.greeting').forEach(el=>el.classList.remove('show'));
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
}));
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
