/* زاد الآخرة - الهيكل العام المشترك بين كل الصفحات */
const NAV_ITEMS=[
 {href:"index.html",label:"الرئيسية",icon:"⌂"},
 {href:"quran.html",label:"القرآن الكريم",icon:"☾"},
 {href:"tilawat.html",label:"المكتبة الصوتية",icon:"◉"},
 {href:"rare.html",label:"تلاوات نادرة",icon:"۞"},
 {href:"umayyad.html",label:"المسجد الأموي",icon:"♜"},
 {href:"external.html",label:"حفلات خارجية",icon:"♫"},
 {href:"ibtihalat.html",label:"الابتهالات",icon:"★"},
 {href:"khawatir.html",label:"خواطر الشعراوي",icon:"✎"},
 {href:"azkar.html",label:"الأذكار",icon:"◎"},
 {href:"adhan.html",label:"الأذان ومواقيت الصلاة",icon:"☾"},
 {href:"sadaqa.html",label:"صدقة جارية",icon:"♡"},
 {href:"favorites.html",label:"المفضلة",icon:"♥"},
 {href:"settings.html",label:"الإعدادات",icon:"⚙"}
];
const PRAYER_NAMES={Fajr:"الفجر",Sunrise:"الشروق",Dhuhr:"الظهر",Asr:"العصر",Maghrib:"المغرب",Isha:"العشاء"};
let currentQueue=[],currentIndex=-1,shuffleOn=false,repeatMode=0,radioPlaying=false,radioSourceIndex=0,radioAttempt=0,radioSwitchAt=0,prayerTimer=null;
const audioEl=new Audio();
const RADIO_SOURCES=["https://radio.xecod.com/station/quran-cairo","https://stream.radiojar.com/8s5u5tpdtwzuv"];

function el(id){return document.getElementById(id)}
function on(id,evt,fn){const n=el(id);if(n)n[evt]=fn}
function fmtTime(s){if(!isFinite(s)||isNaN(s))return"00:00";return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0")}
function showToast(msg){
 let t=el("zad-toast");
 if(!t){t=document.createElement("div");t.id="zad-toast";t.style.cssText="position:fixed;bottom:92px;left:50%;transform:translateX(-50%);background:#064e3b;color:#fff8e6;padding:10px 20px;border-radius:20px;border:1px solid #c9a961;font-size:.88rem;font-weight:700;z-index:9999;transition:opacity .3s;max-width:92vw;text-align:center";document.body.appendChild(t)}
 t.textContent=msg;t.style.opacity="1";clearTimeout(t._timer);t._timer=setTimeout(()=>t.style.opacity="0",2800);
}

function injectFixes(){
 if(!document.querySelector('link[data-zad-fonts]')){
  const l=document.createElement("link");l.rel="stylesheet";l.dataset.zadFonts="1";
  l.href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Tajawal:wght@400;500;700;900&display=swap";
  document.head.appendChild(l);
 }
 const s=document.createElement("style");s.dataset.zadFixes="1";s.textContent=`
  :focus-visible{outline:3px solid #e8c96a;outline-offset:2px}
  .media-card,.lib-card .thumb{background-image:linear-gradient(145deg,#0a6b4f,#04382a 65%,#8a6d1f)!important}
  .media-card .media-caption,.lib-card .thumb{color:#fff8e6}
  body.inner-page .row-sub,body.inner-page .page-heading p,body.inner-page .panel .sub{color:#d3e2d9!important}
  body.inner-page .row-title,body.inner-page .text-card,body.inner-page .lib-card h3{color:#fff8e6!important}
  body.inner-page .lib-card p{color:#d3e2d9!important}
  .row-item{cursor:pointer}
  #share-menu a,#share-menu button{text-decoration:none}
  #search-results{position:absolute;top:calc(100% + 8px);right:0;left:0;z-index:500;background:#06382b;color:#f7f1df;border:1px solid #c9a961;border-radius:14px;box-shadow:0 16px 38px rgba(0,0,0,.35);overflow:hidden}
  #search-results a{display:block;padding:10px 14px;color:#f7f1df;border-bottom:1px solid rgba(201,169,97,.18);font-weight:700}
  #search-results a:hover,#search-results a:focus{background:#0a6b4f;color:#fff2d5}
  #search-results small{display:block;color:#d3e2d9;font-weight:500;margin-top:2px}
  .search-box{position:relative}
  #queue-menu{position:fixed;bottom:96px;left:16px;z-index:9998;width:min(380px,92vw);max-height:55vh;overflow:auto;background:#06382b;color:#f7f1df;border:1px solid #c9a961;border-radius:16px;padding:12px;box-shadow:0 16px 38px rgba(0,0,0,.4)}
  #queue-menu h3{color:#f3d98b;margin:2px 4px 10px}
  #queue-menu button{display:block;width:100%;text-align:right;padding:9px 10px;border-radius:10px;color:#f7f1df}
  #queue-menu button:hover,#queue-menu button.active{background:#0a6b4f;color:#fff2d5}
  #queue-menu small{display:block;color:#d3e2d9;margin-top:2px}
  .p-controls button.on{color:#e8c96a!important;text-decoration:underline;text-underline-offset:4px}
  @media(min-width:761px){
    .mushaf-toolbar{justify-content:flex-start!important;font-size:.76rem}
    .mushaf-toolbar button,.mushaf-toolbar select,.mushaf-toolbar input{padding:3px 8px;font-size:.76rem}
  }
  @media(max-width:760px){
    #queue-menu{bottom:88px;left:8px}
  }`;
 document.head.appendChild(s);
}

function buildShell(){
 injectFixes();
 const shell=document.createElement("div");shell.id="app-shell";
 const current=location.pathname.split("/").pop()||"index.html";
 document.body.classList.add(current==="index.html"||current===""?"home-page":"inner-page");
 shell.innerHTML=`
  <aside id="topnav" aria-label="القائمة الرئيسية">
    <a href="index.html" class="brand"><div class="brand-icon">۞</div><div><h1>زاد الآخرة</h1><span>خير الزاد ليوم المعاد</span></div></a>
    <nav class="nav-links">${NAV_ITEMS.map(it=>`<a href="${it.href}" class="${current===it.href?"active":""}"><span class="nav-ico">${it.icon}</span><span>${it.label}</span></a>`).join("")}</nav>
    <div class="sidebar-foot">
      <a class="app-download" href="https://github.com/Saidelghysh/Zad-Elakhera-Releases/releases/latest/download/app-release.apk">⬇ تحميل التطبيق</a>
      <p>صدقة جارية على روح الحاج عبد الحميد إبراهيم الغايش، ولكل من نشرها وانتفع بها</p>
    </div>
  </aside>
  <div id="content-wrap">
  <div class="topbar">
    <div class="topbar-icons">
      <button class="top-icon-btn" id="settings-btn" aria-label="الإعدادات" onclick="location.href='settings.html'">⚙</button>
      <a class="top-icon-btn" href="adhan.html" aria-label="مواقيت الصلاة">☾</a>
      <button class="top-icon-btn" id="share-site" aria-label="مشاركة الموقع">↗</button>
    </div>
    <div class="search-box"><span aria-hidden="true">⌕</span><input id="global-search" type="search" placeholder="ابحث في زاد الآخرة..." aria-label="ابحث في زاد الآخرة" autocomplete="off"><div id="search-results" hidden></div></div>
  </div>
  <main id="main-col"><div id="page-content"></div></main>
  <footer id="site-footer"><div class="footer-grid"><div><div class="brand"><div class="brand-icon">۞</div><div><h1>زاد الآخرة</h1><span>زادك اليومي إلى الله</span></div></div><p>منصة إسلامية لنشر القرآن والسنة، زادك اليومي لطريق الآخرة.</p><p><a href="https://www.instagram.com/elghysh/" target="_blank" rel="noopener">إنستجرام @elghysh</a> · <a href="https://facebook.com/Accountant.maneger" target="_blank" rel="noopener">فيسبوك</a></p></div><div><h4>أقسام إضافية</h4><a href="khawatir.html">خواطر الشعراوي</a><a href="tilawat.html">المكتبة الصوتية</a><a href="adhan.html">مواقيت الصلاة</a><a href="azkar.html">الأذكار</a></div><div><h4>تواصل معنا</h4><a href="index.html">الرئيسية</a><a href="quran.html">القرآن الكريم</a><a href="ibtihalat.html">الابتهالات</a><a href="sadaqa.html">الصدقة الجارية</a></div></div><div class="footer-note">© 2026 زاد الآخرة — جميع الحقوق محفوظة · صدقة جارية لوجه الله تعالى</div><div class="visitor-counter" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:0 0 14px;font-size:.82rem;color:#c9a961"><span class="vc-label">عدد زوار الموقع</span><img src="https://visitor-badge.laobi.icu/badge?page_id=saidelghysh.zad-elakhera&left_text=Visitors&left_color=0c1424&right_color=c9a961&format=true" alt="عداد زوار الموقع" loading="lazy" style="height:20px" onerror="this.style.display='none';document.getElementById('vc-fallback').style.display='inline'"><span id="vc-fallback" style="display:none;font-size:.78rem">تعذّر تحميل العداد الآن</span></div></footer>
  </div>
  <div id="player-bar" aria-label="مشغل الصوت">
    <div class="p-track">
      <div class="p-cover-wrap"><img id="pt-cover" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23064e3b'/%3E%3Ctext x='50' y='66' font-size='46' text-anchor='middle' fill='%23e8c96a'%3E۞%3C/text%3E%3C/svg%3E" alt=""><span class="p-eq" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="p-track-text"><div class="p-title" id="pt-title">لم يتم اختيار مقطع</div><div class="p-sub" id="pt-sub">زاد الآخرة</div></div>
    </div>
    <div class="p-center">
      <div class="p-controls">
        <button id="p-shuffle" class="p-btn p-btn-sm" title="تشغيل عشوائي" aria-label="تشغيل عشوائي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h4l10 12h2m0 0-3-3m3 3-3 3M20 6h-2l-3.2 3.8M4 18h4l2.6-3.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button id="p-prev" class="p-btn" title="السابق" aria-label="السابق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6.5v11L9.5 12Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
        <button id="p-play" class="p-btn-play" title="تشغيل / إيقاف" aria-label="تشغيل / إيقاف"></button>
        <button id="p-next" class="p-btn" title="التالي" aria-label="التالي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 6.5v11L14.5 12Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
        <button id="p-repeat" class="p-btn p-btn-sm" title="التكرار" aria-label="التكرار"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3.5 20.5 7 17 10.5M20.5 7H8a4 4 0 0 0-4 4v1M7 20.5 3.5 17 7 13.5M3.5 17H16a4 4 0 0 0 4-4v-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="p-repeat-one" aria-hidden="true">1</span></button>
      </div>
      <div class="p-progress"><span id="p-cur">00:00</span><div class="p-bar" id="p-bar" role="slider" aria-label="موضع التشغيل"><div class="p-bar-fill" id="p-bar-fill"></div></div><span id="p-dur">00:00</span></div>
    </div>
    <div class="p-right">
      <div class="p-volume-wrap"><span class="p-vol-ico" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><input type="range" id="p-volume" min="0" max="100" value="80" aria-label="مستوى الصوت"></div>
      <button id="p-queue" title="قائمة التشغيل" aria-label="قائمة التشغيل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h7M4.5 6h.01M4.5 12h.01M4.5 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>القائمة</span></button>
    </div>
  </div>`;
 document.body.prepend(shell);
 wireShare();wireSearch();syncPlayButtons();
}

function wireShare(){
 const b=el("share-site");if(!b)return;
 b.onclick=async e=>{
  e.preventDefault();
  const url="https://saidelghysh.github.io/Elghysh/";
  const text="زاد الآخرة — قرآن وتلاوات نادرة وابتهالات وأذكار، صدقة جارية لكل من نشرها وانتفع بها";
  if(navigator.share){try{await navigator.share({title:"زاد الآخرة",text,url});return}catch(err){if(err&&err.name==="AbortError")return}}
  let menu=el("share-menu");if(menu){menu.remove();return}
  menu=document.createElement("div");menu.id="share-menu";
  menu.style.cssText="position:fixed;top:120px;left:50%;transform:translateX(-50%);z-index:9999;background:#06382b;color:#f7f1df;border:1px solid #c9a961;border-radius:16px;padding:16px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;box-shadow:0 14px 36px rgba(0,0,0,.35)";
  menu.innerHTML=`<a target="_blank" rel="noopener" style="background:#25d366;color:#fff;padding:9px 18px;border-radius:20px;font-weight:800" href="https://wa.me/?text=${encodeURIComponent(text+" "+url)}">واتساب</a><a target="_blank" rel="noopener" style="background:#1877f2;color:#fff;padding:9px 18px;border-radius:20px;font-weight:800" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">فيسبوك</a><button id="share-copy" style="background:#e8c96a;color:#17352b;padding:9px 18px;border-radius:20px;font-weight:800">نسخ الرابط</button>`;
  document.body.appendChild(menu);
  el("share-copy").onclick=async()=>{try{await navigator.clipboard.writeText(url);showToast("تم نسخ رابط الموقع")}catch(err){showToast(url)}menu.remove()};
  setTimeout(()=>document.addEventListener("click",function close(ev){if(!menu.contains(ev.target)&&ev.target!==b){menu.remove();document.removeEventListener("click",close)}}),0);
 };
}

function wireSearch(){
 const input=el("global-search"),box=el("search-results");if(!input||!box)return;
 const sections=NAV_ITEMS.concat([{href:"mushaf.html",label:"المصحف الشريف",icon:"۞"}]);
 function render(){
  const q=input.value.trim();
  if(!q){box.hidden=true;box.innerHTML="";return}
  const hits=[];
  sections.forEach(s=>{if(s.label.includes(q))hits.push({href:s.href,title:s.label,sub:"قسم في الموقع"})});
  if(typeof SURAHS!=="undefined")SURAHS.forEach((s,i)=>{if(s[0].includes(q))hits.push({href:"quran.html?q="+encodeURIComponent(s[0]),title:"سورة "+s[0],sub:"استمع من صفحة القرآن الكريم"})});
  if(typeof RECITERS!=="undefined")RECITERS.forEach(r=>{if(r.name.includes(q))hits.push({href:"tilawat.html",title:r.name,sub:"في المكتبة الصوتية"})});
  box.innerHTML=hits.length?hits.slice(0,8).map(h=>`<a href="${h.href}">${h.title}<small>${h.sub}</small></a>`).join(""):`<a href="tilawat.html">لا توجد نتيجة مطابقة<small>جرّب اسم سورة أو قسم</small></a>`;
  box.hidden=false;
 }
 input.addEventListener("input",render);
 input.addEventListener("keydown",e=>{
  if(e.key==="Enter"){const a=box.querySelector("a");if(a)location.href=a.getAttribute("href")}
  if(e.key==="Escape"){box.hidden=true;input.blur()}
 });
 document.addEventListener("click",e=>{if(!e.target.closest(".search-box"))box.hidden=true});
}

const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';
function syncPlayButtons(){
 if(el("p-play")){el("p-play").innerHTML=audioEl.paused?ICON_PLAY:ICON_PAUSE;el("p-play").classList.remove("loading")}
 const bar=el("player-bar");if(bar)bar.classList.toggle("is-playing",!audioEl.paused&&!!audioEl.src);
 if(el("radio-play"))el("radio-play").textContent=radioPlaying?(audioEl.paused?"▶":"⏸"):"▶";
}
function playQueue(queue,index){
 currentQueue=queue;currentIndex=index;radioPlaying=false;
 const item=queue[index];if(!item)return Promise.resolve();
 audioEl.src=item.url;audioEl.load();
 if(el("pt-title"))el("pt-title").textContent=item.title;
 if(el("pt-sub"))el("pt-sub").textContent="⏳ جارٍ التحميل... "+(item.subtitle||"زاد الآخرة");
 if(el("p-play")){el("p-play").innerHTML="";el("p-play").classList.add("loading")}
 let settled=false;
 const onPlaying=()=>{settled=true;if(el("pt-sub"))el("pt-sub").textContent=item.subtitle||"زاد الآخرة";syncPlayButtons();audioEl.removeEventListener("playing",onPlaying)};
 audioEl.addEventListener("playing",onPlaying);
 const p=audioEl.play();if(p&&p.catch)p.catch(()=>{});
 setTimeout(()=>{
  if(!settled&&audioEl.src===item.url&&audioEl.paused){
   showToast("الملف بياخد وقت أطول من المتوقع... انتظر قليلًا أو جرّب مقطعًا آخر");
   if(el("pt-sub"))el("pt-sub").textContent=item.subtitle||"زاد الآخرة";syncPlayButtons();
  }
 },25000);
 return p;
}
function playSingle(title,subtitle,url){return playQueue([{title,subtitle,url}],0)}
function playNext(){
 if(!currentQueue.length)return;
 if(shuffleOn&&currentQueue.length>1){let n=currentIndex;while(n===currentIndex)n=Math.floor(Math.random()*currentQueue.length);playQueue(currentQueue,n);return}
 if(currentIndex<currentQueue.length-1)playQueue(currentQueue,currentIndex+1);
 else if(repeatMode===2)playQueue(currentQueue,0);
}
function playPrev(){if(currentIndex>0)playQueue(currentQueue,currentIndex-1)}
function togglePlay(){
 if(!audioEl.src){showToast("اختر مقطعًا أو شغّل الإذاعة أولًا");return}
 if(audioEl.paused)audioEl.play().then(syncPlayButtons).catch(()=>{showToast("تعذّر تشغيل الصوت الآن");syncPlayButtons()});
 else{audioEl.pause();syncPlayButtons()}
}

function tryRadioSource(i){
 if(i>=RADIO_SOURCES.length){
  showToast("تعذّر الاتصال بالبث المباشر حاليًا، حاول لاحقًا");radioPlaying=false;syncPlayButtons();return;
 }
 radioSourceIndex=i;const attempt=++radioAttempt;radioSwitchAt=Date.now();audioEl.src=RADIO_SOURCES[i];audioEl.load();
 if(el("pt-title"))el("pt-title").textContent="إذاعة القرآن الكريم من القاهرة";
 if(el("pt-sub"))el("pt-sub").textContent="بث مباشر — جارٍ الاتصال...";
 const p=audioEl.play();
 if(p&&p.catch)p.catch(()=>{if(radioPlaying&&attempt===radioAttempt)tryRadioSource(i+1)});
}
function toggleRadio(){
 if(!radioPlaying){radioPlaying=true;currentQueue=[];currentIndex=-1;tryRadioSource(0);if(el("radio-play"))el("radio-play").textContent="⏸";if(el("p-play"))el("p-play").innerHTML=ICON_PAUSE}
 else{audioEl.pause();radioPlaying=false;syncPlayButtons()}
}

function wirePlayer(){
 on("p-play","onclick",togglePlay);on("p-next","onclick",playNext);on("p-prev","onclick",playPrev);
 on("p-shuffle","onclick",()=>{shuffleOn=!shuffleOn;el("p-shuffle").classList.toggle("on",shuffleOn);showToast(shuffleOn?"التشغيل العشوائي يعمل":"التشغيل العشوائي متوقف")});
 on("p-repeat","onclick",()=>{
  repeatMode=(repeatMode+1)%3;el("p-repeat").classList.toggle("on",repeatMode>0);
  el("p-repeat").classList.toggle("one",repeatMode===1);
  showToast(repeatMode===0?"التكرار متوقف":repeatMode===1?"تكرار المقطع الحالي":"تكرار القائمة كلها");
 });
 on("p-queue","onclick",()=>{
  let menu=el("queue-menu");if(menu){menu.remove();return}
  menu=document.createElement("div");menu.id="queue-menu";
  menu.innerHTML="<h3>قائمة التشغيل</h3>"+(currentQueue.length?currentQueue.map((q,i)=>`<button data-i="${i}" class="${i===currentIndex?"active":""}">${q.title}<small>${q.subtitle||"زاد الآخرة"}</small></button>`).join(""):"<p>لا توجد مقاطع في القائمة بعد.</p>");
  document.body.appendChild(menu);
  menu.querySelectorAll("button[data-i]").forEach(b=>b.onclick=()=>{playQueue(currentQueue,parseInt(b.dataset.i,10));menu.remove()});
  setTimeout(()=>document.addEventListener("click",function close(ev){if(!menu.contains(ev.target)&&ev.target!==el("p-queue")){menu.remove();document.removeEventListener("click",close)}}),0);
 });
 const vol=el("p-volume");if(vol)vol.oninput=e=>audioEl.volume=e.target.value/100;
 audioEl.volume=.8;
 audioEl.addEventListener("playing",()=>{if(radioPlaying&&el("pt-sub"))el("pt-sub").textContent="بث مباشر";syncPlayButtons()});
 audioEl.addEventListener("pause",syncPlayButtons);
 audioEl.addEventListener("error",()=>{
  if(radioPlaying&&Date.now()-radioSwitchAt>1500)tryRadioSource(radioSourceIndex+1);
  else if(audioEl.src){showToast("تعذّر تحميل هذا المقطع، جرّب مقطعًا آخر");syncPlayButtons()}
 });
 audioEl.addEventListener("timeupdate",()=>{
  if(el("p-cur"))el("p-cur").textContent=fmtTime(audioEl.currentTime);
  if(el("p-dur"))el("p-dur").textContent=isFinite(audioEl.duration)?fmtTime(audioEl.duration):"مباشر";
  const pct=audioEl.duration&&isFinite(audioEl.duration)?audioEl.currentTime/audioEl.duration*100:0;
  if(el("p-bar-fill"))el("p-bar-fill").style.width=pct+"%";
 });
 const pbar=el("p-bar");
 if(pbar)pbar.addEventListener("click",e=>{
  if(!audioEl.duration||!isFinite(audioEl.duration))return;
  const r=e.currentTarget.getBoundingClientRect();audioEl.currentTime=((r.right-e.clientX)/r.width)*audioEl.duration;
 });
 audioEl.addEventListener("ended",()=>{
  if(repeatMode===1&&currentQueue[currentIndex])playQueue(currentQueue,currentIndex);
  else if(currentIndex<currentQueue.length-1||shuffleOn||repeatMode===2)playNext();
  else syncPlayButtons();
 });
 on("radio-play","onclick",toggleRadio);
 on("listen-adhan-btn","onclick",()=>location.href="adhan.html#muezzins");

 const dailyBtn=el("daily-audio-btn"),dailyNote=el("daily-audio-note");
 if(dailyBtn){
  dailyBtn.textContent="▶ استمع لسورة الرعد";
  if(dailyNote)dailyNote.textContent="تلاوة سورة الرعد بصوت الشيخ محمد صديق المنشاوي";
  dailyBtn.onclick=()=>{
   dailyBtn.textContent="⏳ جارٍ التشغيل...";
   const p=playSingle("سورة الرعد","الشيخ محمد صديق المنشاوي (مجود)","https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/013.mp3");
   if(p&&p.then)p.then(()=>dailyBtn.textContent="⏸ السورة تعمل من المشغل أسفل الصفحة").catch(()=>dailyBtn.textContent="▶ استمع لسورة الرعد");
  };
 }
 const def=localStorage.getItem("zad_default_reciter");
 if(def){
  ["reciter-select","full-reciter"].forEach(id=>{
   const sel=el(id);
   if(sel&&[...sel.options].some(o=>o.value===def)&&sel.value!==def){sel.value=def;sel.dispatchEvent(new Event("change"))}
  });
 }
}

function initPrayerTimes(){
 if(!el("prayer-list"))return;
 const saved=localStorage.getItem("zad_location");
 if(saved){
  try{const loc=JSON.parse(saved);if(loc&&typeof loc.lat==="number"&&typeof loc.lng==="number"){loadPrayerTimes(loc.lat,loc.lng,loc.label||"موقع محفوظ");return}}catch(e){}
 }
 /* Default is Doha (as in the reference design). GPS is used only if
    permission was already granted, or when the visitor taps the button. */
 loadPrayerTimes(25.2854,51.5310,"الدوحة");
 showLocationPrompt();
 if(navigator.geolocation&&navigator.permissions&&navigator.permissions.query){
  navigator.permissions.query({name:"geolocation"}).then(st=>{
   if(st.state==="granted"){
    navigator.geolocation.getCurrentPosition(
     pos=>{loadPrayerTimes(pos.coords.latitude,pos.coords.longitude,"موقعك الحالي (GPS)");const b=el("enable-location-btn");if(b)b.remove()},
     ()=>{}
    );
   }
  }).catch(()=>{});
 }
}
function showLocationPrompt(){
 const sub=el("prayer-location");if(!sub||el("enable-location-btn"))return;
 const btn=document.createElement("button");btn.id="enable-location-btn";btn.textContent="فعّل موقعي لمواقيت أدق";
 btn.style.cssText="display:block;width:100%;margin-top:8px;padding:8px;border-radius:8px;background:rgba(201,169,97,.18);border:1px solid #c9a961;color:#f3d98b;font-size:.82rem;font-weight:800;cursor:pointer";
 btn.onclick=()=>{
  btn.textContent="⏳ جارٍ الطلب...";
  navigator.geolocation.getCurrentPosition(
   pos=>{loadPrayerTimes(pos.coords.latitude,pos.coords.longitude,"موقعك الحالي (GPS)");btn.remove();showToast("تم تفعيل الموقع بنجاح")},
   ()=>{showToast("لم تتم الموافقة — فعّل الموقع من المتصفح أو اختر مدينتك من الإعدادات");btn.textContent="فعّل موقعي لمواقيت أدق"}
  );
 };
 sub.after(btn);
}
function loadPrayerTimes(lat,lng,cityLabel){
 if(!el("prayer-list"))return;
 const method=localStorage.getItem("zad_calc_method")||"4";
 fetch(`https://api.aladhan.com/v1/timings/${Math.floor(Date.now()/1000)}?latitude=${lat}&longitude=${lng}&method=${method}`)
 .then(r=>{if(!r.ok)throw new Error("prayer");return r.json()})
 .then(data=>{
  const t=data.data.timings;
  if(el("prayer-date")&&data.data.date){const hd=data.data.date.hijri,gd=data.data.date.gregorian;el("prayer-date").textContent=`${hd.weekday.ar} ${hd.day} ${hd.month.ar} ${hd.year}هـ - ${gd.day} ${gd.month.en} ${gd.year}م`}
  if(el("prayer-location"))el("prayer-location").textContent=cityLabel;
  const list=el("prayer-list");list.innerHTML="";
  const now=new Date();let nextName=null,nextDate=null;
  ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].forEach(key=>{
   const timeStr=t[key].split(" ")[0],[h,m]=timeStr.split(":").map(Number),d=new Date();d.setHours(h,m,0,0);
   if(!nextDate&&d>now){nextDate=d;nextName=key}
   const row=document.createElement("div");row.className="prayer-row";row.dataset.key=key;
   row.innerHTML=`<span class="name">${PRAYER_NAMES[key]}</span><span class="time">${timeStr}</span>`;list.appendChild(row);
  });
  if(!nextDate){
   nextName="Fajr";nextDate=new Date();nextDate.setDate(nextDate.getDate()+1);
   const[h,m]=t.Fajr.split(" ")[0].split(":").map(Number);nextDate.setHours(h,m,0,0);
  }
  const nextRow=list.querySelector(`[data-key="${nextName}"]`);if(nextRow)nextRow.classList.add("active");
  if(el("next-prayer-name"))el("next-prayer-name").textContent=PRAYER_NAMES[nextName];
  if(el("countdown-label"))el("countdown-label").textContent=`الوقت المتبقي لصلاة ${PRAYER_NAMES[nextName]}`;
  clearInterval(prayerTimer);
  const tick=()=>{
   const diff=nextDate-new Date();
   if(el("countdown-val"))el("countdown-val").textContent=diff<=0?"00:00:00":[Math.floor(diff/3600000),Math.floor(diff/60000)%60,Math.floor(diff/1000)%60].map(x=>String(x).padStart(2,"0")).join(":");
  };
  tick();prayerTimer=setInterval(tick,1000);
 }).catch(()=>{const l=el("prayer-list");if(l)l.innerHTML=`<div class="empty-msg">تعذّر تحميل المواقيت (تحقق من الاتصال بالإنترنت)</div>`});
}

function getFavorites(){try{return JSON.parse(localStorage.getItem("zad_favorites")||"[]")}catch(e){return[]}}
function saveFavorites(list){localStorage.setItem("zad_favorites",JSON.stringify(list))}
function isFavorite(url){return getFavorites().some(f=>f.url===url)}
function toggleFavorite(item){
 const list=getFavorites(),idx=list.findIndex(f=>f.url===item.url);
 if(idx>=0){list.splice(idx,1);showToast("تم الحذف من المفضلة")}else{list.push(item);showToast("تمت الإضافة إلى المفضلة")}
 saveFavorites(list);
}

document.addEventListener("DOMContentLoaded",()=>{
 buildShell();
 if(typeof renderPage==="function")renderPage();
 wirePlayer();initPrayerTimes();
});
