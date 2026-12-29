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
    </div>
  </aside>
  <div id="content-wrap">
  <div class="topbar">
    <div class="topbar-icons">
      <button class="top-icon-btn" id="settings-btn" aria-label="الإعدادات" onclick="zadGo('settings.html')">⚙</button>
      <a class="top-icon-btn" href="adhan.html" aria-label="مواقيت الصلاة">☾</a>
      <button class="top-icon-btn" id="share-site" aria-label="مشاركة الموقع">↗</button>
    </div>
    <div class="zad-clock" role="timer" aria-label="الساعة والتاريخ الآن">
      <span class="zad-clock-ring" aria-hidden="true"><svg viewBox="0 0 44 44"><circle class="zc-track" cx="22" cy="22" r="19"/><circle class="zc-prog" id="zc-prog" cx="22" cy="22" r="19"/></svg><span class="zc-moon">☾</span></span>
      <span class="zad-clock-main"><span class="zad-clock-time" id="zc-time" dir="ltr">--:--:--</span><span class="zad-clock-city" id="zc-city"></span></span>
      <span class="zad-clock-dates"><span id="zc-hijri"></span><span id="zc-greg"></span></span>
    </div>
    <button type="button" class="zad-weather" id="zad-weather" aria-label="الأرصاد الآن — اضغط لتفعيل موقعك" title="الأرصاد الآن">
      <span class="zw-icon" id="zw-icon" aria-hidden="true"></span>
      <span class="zw-main"><span class="zw-temp" id="zw-temp" dir="ltr">--°</span><span class="zw-city" id="zw-city">الأرصاد</span></span>
      <span class="zw-details"><span id="zw-cond">جارٍ التحميل…</span><span id="zw-meta"></span></span>
    </button>
    <div class="search-box"><span aria-hidden="true">⌕</span><input id="global-search" type="search" placeholder="ابحث في زاد الآخرة..." aria-label="ابحث في زاد الآخرة" autocomplete="off"><div id="search-results" hidden></div></div>
  </div>
  <main id="main-col"><div id="page-content"></div></main>
  <footer id="site-footer"><div class="footer-grid"><div><div class="brand"><div class="brand-icon">۞</div><div><h1>زاد الآخرة</h1><span>زادك اليومي إلى الله</span></div></div><p>منصة إسلامية لنشر القرآن والسنة، زادك اليومي لطريق الآخرة.</p><p><a href="https://www.instagram.com/elghysh/" target="_blank" rel="noopener">إنستجرام @elghysh</a> · <a href="https://facebook.com/Accountant.maneger" target="_blank" rel="noopener">فيسبوك</a> · <a href="https://www.youtube.com/@ZadElakhera" target="_blank" rel="noopener" aria-label="قناة زاد الآخرة على يوتيوب">▶ يوتيوب @ZadElakhera</a></p></div><div><h4>أقسام إضافية</h4><a href="khawatir.html">خواطر الشعراوي</a><a href="tilawat.html">المكتبة الصوتية</a><a href="adhan.html">مواقيت الصلاة</a><a href="azkar.html">الأذكار</a></div><div><h4>تواصل معنا</h4><a href="index.html">الرئيسية</a><a href="quran.html">القرآن الكريم</a><a href="ibtihalat.html">الابتهالات</a><a href="sadaqa.html">الصدقة الجارية</a></div></div><div class="footer-note">© 2026 زاد الآخرة — جميع الحقوق محفوظة · صدقة جارية لوجه الله تعالى</div><div class="visitor-counter" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:0 0 14px;font-size:.82rem;color:#c9a961"><span class="vc-label">عدد زوار الموقع</span><img src="https://visitor-badge.laobi.icu/badge?page_id=saidelghysh.zad-elakhera&left_text=Visitors&left_color=0c1424&right_color=c9a961&format=true" alt="عداد زوار الموقع" loading="lazy" style="height:20px" onerror="this.style.display='none';document.getElementById('vc-fallback').style.display='inline'"><span id="vc-fallback" style="display:none;font-size:.78rem">تعذّر تحميل العداد الآن</span></div></footer>
  </div>
  <div id="player-bar" aria-label="مشغل الصوت">
    <div class="p-track">
      <div class="p-cover-wrap"><img id="pt-cover" src="data:image/jpeg;base64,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" alt=""><span class="p-eq" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="p-track-text"><span class="p-now-badge">يُشغَّل الآن</span><div class="p-title" id="pt-title">لم يتم اختيار مقطع</div><div class="p-sub" id="pt-sub">زاد الآخرة</div></div>
    </div>
    <div class="p-center">
      <div class="p-controls">
        <button id="p-prev" class="p-btn" title="السابق" aria-label="السابق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6.5v11L9.5 12Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
        <button id="p-back15" class="p-btn p-btn-sm" title="رجوع 15 ثانية" aria-label="رجوع 15 ثانية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6.5 9.5 11 14M18 5l-4.5 4.5L18 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="21.5" font-size="6.5" text-anchor="middle" fill="currentColor" font-weight="700">15</text></svg></button>
        <button id="p-play" class="p-btn-play" title="تشغيل / إيقاف" aria-label="تشغيل / إيقاف"></button>
        <button id="p-fwd15" class="p-btn p-btn-sm" title="تقديم 15 ثانية" aria-label="تقديم 15 ثانية"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 5 4.5 4.5L13 14M6 5l4.5 4.5L6 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="21.5" font-size="6.5" text-anchor="middle" fill="currentColor" font-weight="700">15</text></svg></button>
        <button id="p-next" class="p-btn" title="التالي" aria-label="التالي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 6.5v11L14.5 12Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="p-progress"><span id="p-cur">00:00</span><div class="p-bar" id="p-bar" role="slider" aria-label="موضع التشغيل"><div class="p-bar-fill" id="p-bar-fill"></div></div><span id="p-dur">00:00</span></div>
    </div>
    <div class="p-right">
      <button id="p-shuffle" class="p-btn p-btn-sm" title="تشغيل عشوائي" aria-label="تشغيل عشوائي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h4l10 12h2m0 0-3-3m3 3-3 3M20 6h-2l-3.2 3.8M4 18h4l2.6-3.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button id="p-repeat" class="p-btn p-btn-sm" title="التكرار" aria-label="التكرار"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3.5 20.5 7 17 10.5M20.5 7H8a4 4 0 0 0-4 4v1M7 20.5 3.5 17 7 13.5M3.5 17H16a4 4 0 0 0 4-4v-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="p-repeat-one" aria-hidden="true">1</span></button>
      <div class="p-volume-wrap"><span class="p-vol-ico" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><input type="range" id="p-volume" min="0" max="100" value="80" aria-label="مستوى الصوت"></div>
      <button id="p-queue" title="قائمة التشغيل" aria-label="قائمة التشغيل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h7M4.5 6h.01M4.5 12h.01M4.5 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>القائمة</span></button>
    </div>
  </div>`;
 document.body.prepend(shell);
 wireShare();wireSearch();startZadClock();syncPlayButtons();
}

let zadClockTimer=null;
function startZadClock(){
 const timeEl=el("zc-time");if(!timeEl)return;
 setClockCity(zadLoc&&zadLoc.source!=="default"?zadLoc.city:tzCity());
 const gregFmt=new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 let hijriFmt=null;
 try{hijriFmt=new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"})}catch(e){}
 const CIRC=2*Math.PI*19;
 function tick(){
  const now=new Date();
  timeEl.textContent=[now.getHours(),now.getMinutes(),now.getSeconds()].map(x=>String(x).padStart(2,"0")).join(":");
  const prog=el("zc-prog");
  if(prog){prog.style.strokeDasharray=String(CIRC);prog.style.strokeDashoffset=String(CIRC*(1-(now.getSeconds()+now.getMilliseconds()/1000)/60))}
  if(el("zc-greg"))el("zc-greg").textContent=gregFmt.format(now)+" م";
  if(el("zc-hijri")&&hijriFmt)el("zc-hijri").textContent=hijriFmt.format(now).replace(/هـ?$/,"")+" هـ";
  const hs=now.getSeconds()+now.getMilliseconds()/1000, hm=now.getMinutes()+hs/60, hh=(now.getHours()%12)+hm/60;
  const setHand=(id,deg)=>{const n=el(id);if(n)n.setAttribute("transform",`rotate(${deg} 100 100)`)};
  setHand("hc-hour",hh*30);setHand("hc-min",hm*6);setHand("hc-sec",hs*6);
 }
 tick();clearInterval(zadClockTimer);zadClockTimer=setInterval(tick,250);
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
  if(e.key==="Enter"){const a=box.querySelector("a");if(a)zadGo(a.getAttribute("href"))}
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
function setRadioFlag(on){try{on?sessionStorage.setItem("zad_radio_playing","1"):sessionStorage.removeItem("zad_radio_playing")}catch(e){}}
function playQueue(queue,index){
 currentQueue=queue;currentIndex=index;radioPlaying=false;setRadioFlag(false);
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
 if(audioEl.paused)audioEl.play().then(()=>{if(radioPlaying)setRadioFlag(true);syncPlayButtons()}).catch(()=>{showToast("تعذّر تشغيل الصوت الآن");syncPlayButtons()});
 else{audioEl.pause();if(radioPlaying)setRadioFlag(false);syncPlayButtons()}
}

function tryRadioSource(i){
 if(i>=RADIO_SOURCES.length){
  showToast("تعذّر الاتصال بالبث المباشر حاليًا، حاول لاحقًا");radioPlaying=false;syncPlayButtons();return;
 }
 radioSourceIndex=i;const attempt=++radioAttempt;radioSwitchAt=Date.now();audioEl.src=RADIO_SOURCES[i];audioEl.load();
 if(el("pt-title"))el("pt-title").textContent="إذاعة القرآن الكريم من القاهرة";
 if(el("pt-sub"))el("pt-sub").textContent="بث مباشر — جارٍ الاتصال...";
 const p=audioEl.play();
 if(p&&p.catch)p.catch(err=>{if(!radioPlaying||attempt!==radioAttempt)return;if(err&&err.name==="NotAllowedError"){radioPlaying=false;setRadioFlag(false);syncPlayButtons();showToast("اضغط تشغيل لاستئناف إذاعة القرآن الكريم")}else tryRadioSource(i+1)});
}
function toggleRadio(){
 if(!radioPlaying){radioPlaying=true;setRadioFlag(true);currentQueue=[];currentIndex=-1;tryRadioSource(0);if(el("radio-play"))el("radio-play").textContent="⏸";if(el("p-play"))el("p-play").innerHTML=ICON_PAUSE}
 else{audioEl.pause();radioPlaying=false;setRadioFlag(false);syncPlayButtons()}
}

function wirePlayer(){
 on("p-play","onclick",togglePlay);on("p-next","onclick",playNext);on("p-prev","onclick",playPrev);
 on("p-back15","onclick",()=>{if(audioEl.src&&isFinite(audioEl.duration))audioEl.currentTime=Math.max(0,audioEl.currentTime-15)});
 on("p-fwd15","onclick",()=>{if(audioEl.src&&isFinite(audioEl.duration))audioEl.currentTime=Math.min(audioEl.duration,audioEl.currentTime+15)});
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
}
function wirePageControls(){
 on("radio-play","onclick",toggleRadio);
 on("listen-adhan-btn","onclick",()=>zadGo("adhan.html#muezzins"));
 document.querySelectorAll('[onclick*="location.href"]').forEach(n=>{
  const m=(n.getAttribute("onclick")||"").match(/location\.href\s*=\s*['"]([^'"]+)['"]/);
  if(m){n.removeAttribute("onclick");n.addEventListener("click",()=>zadGo(m[1]))}
 });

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
 syncPlayButtons();
}

/* ===== Soft navigation: keep the audio element (and radio) alive =====
   Internal page links swap only #page-content instead of reloading the
   whole document, so the Cairo Qur'an radio keeps playing while moving
   between pages. Any failure falls back to a normal full navigation. */
let zadNavigating=false;
const zadLoadedScripts=new Set();
function isInternalPage(u){return u.origin===location.origin&&/\.html$/.test(u.pathname)}
function zadGo(href){softNavigate(href)}
function loadScriptOnce(src){
 const key=src.split("?")[0];
 if(zadLoadedScripts.has(key))return Promise.resolve();
 if([...document.scripts].some(sc=>sc.src&&sc.src.split("?")[0]===key)){zadLoadedScripts.add(key);return Promise.resolve()}
 return new Promise((resolve,reject)=>{
  const sc=document.createElement("script");sc.src=src;
  sc.onload=()=>{zadLoadedScripts.add(key);resolve()};
  sc.onerror=reject;document.body.appendChild(sc);
 });
}
async function softNavigate(href,push=true){
 const url=new URL(href,location.href);
 if(!isInternalPage(url)){location.href=url.href;return}
 if(url.pathname===location.pathname&&url.search===location.search){
  if(url.hash){const t=document.querySelector(url.hash);if(t)t.scrollIntoView()}
  return;
 }
 if(zadNavigating)return;zadNavigating=true;
 try{
  const res=await fetch(url.href);
  if(!res.ok)throw new Error("nav "+res.status);
  const doc=new DOMParser().parseFromString(await res.text(),"text/html");
  for(const sc of doc.querySelectorAll("script[src]")){
   const src=new URL(sc.getAttribute("src"),url).href;
   if(!/\/js\/layout\.js/.test(src))await loadScriptOnce(src);
  }
  let render=null;
  for(const sc of doc.querySelectorAll("script:not([src])")){
   if(sc.type&&sc.type!=="text/javascript")continue;
   const fn=new Function(sc.textContent+"\n;return typeof renderPage===\"function\"?renderPage:null;")();
   if(fn)render=fn;
  }
  if(!render)throw new Error("no renderPage");
  document.querySelectorAll("style[data-zad-page-style]").forEach(n=>n.remove());
  doc.querySelectorAll("head style").forEach(st=>{const c=st.cloneNode(true);c.dataset.zadPageStyle="1";document.head.appendChild(c)});
  document.title=doc.title||document.title;
  const dm=doc.querySelector('meta[name="description"]'),cm=document.querySelector('meta[name="description"]');
  if(dm&&cm)cm.setAttribute("content",dm.getAttribute("content")||"");
  if(push)history.pushState({zadSoft:true},"",url.href);
  const current=url.pathname.split("/").pop()||"index.html";
  document.body.classList.toggle("home-page",current==="index.html");
  document.body.classList.toggle("inner-page",current!=="index.html");
  document.querySelectorAll(".nav-links a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")===current));
  el("page-content").innerHTML="";
  render();
  wirePageControls();
  if(el("prayer-list")){zadPrayerKey="";applyLocation(zadLoc.lat,zadLoc.lng,zadLoc.city,zadLoc.source);if(zadLoc.source==="default")showLocationPrompt()}
  if(url.hash){const t=document.querySelector(url.hash);if(t)t.scrollIntoView();else window.scrollTo(0,0)}
  else window.scrollTo(0,0);
  syncPlayButtons();
 }catch(e){
  location.href=url.href;
 }finally{zadNavigating=false}
}
function initSoftNav(){
 document.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?e.target.closest("a[href]"):null;
  if(!a||a.hasAttribute("download"))return;
  if(a.target&&a.target!=="_self")return;
  const url=new URL(a.getAttribute("href"),location.href);
  if(!isInternalPage(url))return;
  e.preventDefault();softNavigate(url.href);
 });
 window.addEventListener("popstate",()=>softNavigate(location.href,false));
}
function resumeRadioIfNeeded(){
 let on=false;try{on=sessionStorage.getItem("zad_radio_playing")==="1"}catch(e){}
 if(on&&!radioPlaying)toggleRadio();
}

/* ===== Location on first open + weather capsule =====
   First visit: browser asks for location once. Granted -> clock city,
   prayer times/countdown and weather use the real position. Denied ->
   Doha defaults, choice remembered, «فعّل موقعي» stays available. */
const DOHA_LOC={lat:25.2854,lng:51.5310,city:"الدوحة",source:"default"};
let zadLoc={...DOHA_LOC},zadPrayerKey="";
function tzCity(){
 const tz=(Intl.DateTimeFormat().resolvedOptions().timeZone)||"";
 const map={"Asia/Qatar":"الدوحة","Africa/Cairo":"القاهرة","Asia/Riyadh":"الرياض","Asia/Dubai":"دبي","Asia/Kuwait":"الكويت","Asia/Baghdad":"بغداد","Asia/Amman":"عمّان","Asia/Beirut":"بيروت","Asia/Damascus":"دمشق","Europe/Istanbul":"إسطنبول"};
 return map[tz]||(tz.split("/").pop()||"").replace(/_/g," ");
}
function setClockCity(city){
 if(el("zc-city"))el("zc-city").textContent=city?("بتوقيت "+city):"";
}
const WEATHER_ICONS={
 sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="#f3d98b"/><g stroke="#e8c96a" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></g></svg>',
 cloud:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5h10.2a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.2 8.6 4.4 4.4 0 0 0 7 18.5Z" fill="#d9e8dd" stroke="#e8c96a" stroke-width="1.2"/></svg>',
 rain:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15.5h10.2a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.2 5.6 4.4 4.4 0 0 0 7 15.5Z" fill="#d9e8dd" stroke="#e8c96a" stroke-width="1.2"/><g stroke="#8fd0ff" stroke-width="1.9" stroke-linecap="round"><path d="M8.5 18l-1 2.6M12.5 18l-1 2.6M16.5 18l-1 2.6"/></g></svg>',
 snow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15.5h10.2a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.2 5.6 4.4 4.4 0 0 0 7 15.5Z" fill="#eef6f1" stroke="#e8c96a" stroke-width="1.2"/><g fill="#fff"><circle cx="8.5" cy="19" r="1.15"/><circle cx="12.5" cy="20.3" r="1.15"/><circle cx="16.5" cy="19" r="1.15"/></g></svg>',
 storm:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 15.5h10.2a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.2 5.6 4.4 4.4 0 0 0 7 15.5Z" fill="#cfded4" stroke="#e8c96a" stroke-width="1.2"/><path d="M13 15.8 10.4 20h2.2l-1.4 3 4.4-4.7h-2.3l1.5-2.5Z" fill="#f3d98b"/></svg>',
 fog:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5h10.2a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.2 4.6 4.4 4.4 0 0 0 7 14.5Z" fill="#d9e8dd" stroke="#e8c96a" stroke-width="1.2"/><g stroke="#c8dcd0" stroke-width="1.9" stroke-linecap="round"><path d="M5 17.8h14M7.5 21h9"/></g></svg>'
};
function weatherInfo(code){
 if(code===0)return["صافي","sun"];
 if(code===1)return["صافي غالبًا","sun"];
 if(code===2)return["غائم جزئيًا","cloud"];
 if(code===3)return["غائم","cloud"];
 if(code===45||code===48)return["ضباب","fog"];
 if([51,53,55,56,57].includes(code))return["رذاذ","rain"];
 if([61,63,65,66,67,80,81,82].includes(code))return["مطر","rain"];
 if([71,73,75,77,85,86].includes(code))return["ثلج","snow"];
 if([95,96,99].includes(code))return["عواصف رعدية","storm"];
 return["الأرصاد","cloud"];
}
function loadWeather(lat,lng,city){
 if(!el("zad-weather"))return;
 if(el("zw-city"))el("zw-city").textContent=city||"الأرصاد";
 fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`)
 .then(r=>{if(!r.ok)throw new Error("weather");return r.json()})
 .then(d=>{
  const c=d.current||{},[cond,icon]=weatherInfo(c.weather_code);
  if(el("zw-icon"))el("zw-icon").innerHTML=WEATHER_ICONS[icon]||WEATHER_ICONS.cloud;
  if(el("zw-temp"))el("zw-temp").textContent=(typeof c.temperature_2m==="number"?Math.round(c.temperature_2m):"--")+"°";
  if(el("zw-cond"))el("zw-cond").textContent=cond;
  const meta=[];
  if(typeof c.relative_humidity_2m==="number")meta.push("رطوبة "+Math.round(c.relative_humidity_2m)+"٪");
  if(typeof c.wind_speed_10m==="number")meta.push("رياح "+Math.round(c.wind_speed_10m)+" كم/س");
  if(el("zw-meta"))el("zw-meta").textContent=meta.join(" · ");
 }).catch(()=>{
  if(el("zw-icon"))el("zw-icon").innerHTML=WEATHER_ICONS.cloud;
  if(el("zw-cond"))el("zw-cond").textContent="الأرصاد غير متاحة";
  if(el("zw-meta"))el("zw-meta").textContent="";
 });
}
function applyLocation(lat,lng,city,source){
 zadLoc={lat,lng,city:city||tzCity(),source};
 setClockCity(zadLoc.city);
 loadWeather(lat,lng,zadLoc.city);
 const w=el("zad-weather");
 if(w)w.title=source==="gps"?("أرصاد "+zadLoc.city):"فعّل موقعك لأرصاد ومواقيت مدينتك";
 const b=el("enable-location-btn");if(b&&source!=="default")b.remove();
 if(el("prayer-list")){
  const key=lat.toFixed(3)+","+lng.toFixed(3);
  if(key!==zadPrayerKey){zadPrayerKey=key;loadPrayerTimes(lat,lng,zadLoc.city)}
 }
}
function reverseCity(lat,lng){
 return fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`)
  .then(r=>r.ok?r.json():null)
  .then(d=>d&&(d.city||d.locality||d.principalSubdivision)||"")
  .catch(()=>"");
}
function requestLocation(manual){
 if(!navigator.geolocation){if(manual)showToast("متصفحك لا يدعم تحديد الموقع");applyLocation(DOHA_LOC.lat,DOHA_LOC.lng,DOHA_LOC.city,"default");showLocationPrompt();return}
 navigator.geolocation.getCurrentPosition(
  pos=>{
   const{latitude:lat,longitude:lng}=pos.coords;
   localStorage.setItem("zad_geo_choice","granted");
   reverseCity(lat,lng).then(city=>{
    const label=city||tzCity()||"موقعك الحالي";
    localStorage.setItem("zad_geo",JSON.stringify({lat,lng,city:label,ts:Date.now()}));
    applyLocation(lat,lng,label,"gps");
    if(manual)showToast("تم تفعيل موقعك: "+label);
   });
  },
  ()=>{
   localStorage.setItem("zad_geo_choice","denied");
   applyLocation(DOHA_LOC.lat,DOHA_LOC.lng,DOHA_LOC.city,"default");
   showLocationPrompt();
   if(manual)showToast("لم تتم الموافقة — فعّل الموقع من المتصفح أو اختر مدينتك من الإعدادات");
  },
  {timeout:10000,maximumAge:600000}
 );
}
function initLocation(){
 const w=el("zad-weather");
 if(w){
  if(el("zw-icon"))el("zw-icon").innerHTML=WEATHER_ICONS.sun;
  w.onclick=()=>{
   if(zadLoc.source==="gps")loadWeather(zadLoc.lat,zadLoc.lng,zadLoc.city);
   else requestLocation(true);
  };
 }
 /* City chosen manually in Settings wins; no prompt. */
 try{
  const saved=JSON.parse(localStorage.getItem("zad_location")||"null");
  if(saved&&typeof saved.lat==="number"&&typeof saved.lng==="number"){
   applyLocation(saved.lat,saved.lng,saved.label||"مدينتك","saved");return;
  }
 }catch(e){}
 /* Cached GPS from an earlier visit (under a day old): use it, no prompt. */
 try{
  const geo=JSON.parse(localStorage.getItem("zad_geo")||"null");
  if(geo&&typeof geo.lat==="number"&&Date.now()-(geo.ts||0)<86400000){
   applyLocation(geo.lat,geo.lng,geo.city||tzCity(),"gps");return;
  }
 }catch(e){}
 /* Doha defaults first so nothing waits on the permission answer. */
 applyLocation(DOHA_LOC.lat,DOHA_LOC.lng,DOHA_LOC.city,"default");
 if(localStorage.getItem("zad_geo_choice")==="denied"){showLocationPrompt();return}
 /* First open: ask for location right away, once. */
 requestLocation(false);
}
function showLocationPrompt(){
 const sub=el("prayer-location");if(!sub||el("enable-location-btn"))return;
 const btn=document.createElement("button");btn.id="enable-location-btn";btn.textContent="فعّل موقعي لمواقيت أدق";
 btn.style.cssText="display:block;width:100%;margin-top:8px;padding:8px;border-radius:8px;background:rgba(201,169,97,.18);border:1px solid #c9a961;color:#f3d98b;font-size:.82rem;font-weight:800;cursor:pointer";
 btn.onclick=()=>{btn.textContent="⏳ جارٍ الطلب...";requestLocation(true);setTimeout(()=>{if(el("enable-location-btn"))btn.textContent="فعّل موقعي لمواقيت أدق"},12000)};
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
 wirePlayer();wirePageControls();initSoftNav();initLocation();resumeRadioIfNeeded();
});
