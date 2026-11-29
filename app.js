(function(){
if(document.documentElement.dataset.platform!=='phone')return;
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(key,fallback=''){try{return localStorage.getItem('mete-os:'+key)||fallback;}catch{return fallback;}}
function save(key,value){try{localStorage.setItem('mete-os:'+key,value);return true;}catch{return false;}}
let language=read('language','tr')==='en'?'en':'tr';
const t=(tr,en)=>language==='tr'?tr:en;
let theme=read('theme','light')==='dark'?'dark':'light';
let glass=Math.min(100,Math.max(0,Number(read('glass','42'))||42));
let iconSize=read('icon-size','small');
const sf=(name,cls='')=>`<span class="sf ${cls}" style="--symbol:url('assets/ios27/symbols/${name}.png')" aria-hidden="true"></span>`;
const socials={github:{label:'GitHub',url:'https://github.com/metealpkarvan'},linkedin:{label:'LinkedIn',url:'https://www.linkedin.com/in/mete-alp-karvan/'}};
const appNames={calendar:['Takvim','Calendar'],photos:['Fotoğraflar','Photos'],files:['Dosyalar','Files'],notes:['Notlar','Notes'],contacts:['Kişiler','Contacts'],clock:['Saat','Clock'],settings:['Ayarlar','Settings'],shortcuts:['Kestirmeler','Shortcuts'],cv:['CV','Résumé'],phone:['Telefon','Phone'],safari:['Safari','Safari'],mail:['Mail','Mail'],messages:['Mesajlar','Messages'],...Object.fromEntries(Object.entries(socials).map(([k,v])=>[k,[v.label,v.label]]))};
const contactApps=createContactApps({t,escapeHTML:esc});
const label=id=>(appNames[id]||[id,id])[language==='tr'?0:1];
const homeApps=['calendar','photos','files','notes','contacts','clock','settings','shortcuts','github','linkedin','cv'];
const photos=[{id:'pati',src:'assets/pati-cepte.png',title:'Pati Cepte'},{id:'mazi',src:'assets/mazi-sandigi.png',title:'Mazi Sandığı'},{id:'patch',src:'assets/patch-atlas.png',title:'Patch Atlas'}];
let route=null,stack=[],recentApps=[],projectFilter='all',projectQuery='',filesMode='grid',photoIndex=null,noteIndex=null,calendarOffset=0,selectedDay=null;
let locked=true,toastTimer,clockTimer,stopwatchRunning=false,stopwatchStart=0,stopwatchElapsed=0,timerRunning=false,timerEnd=0,timerRemaining=300;
let homeEditing=false,homeHold=null,assistiveTouch=null;
let appearancePage=false,settingsQuery='',photosTab='library',searchIndex=0,searchItems=[],lastHomeTrigger=null;
const appIcon=(id,extra='')=>{
 if(id==='clock')return liveClockMarkup(extra);
 if(id==='settings')return `<span class="native-icon settings-icon ${extra}"><img class="settings-artwork-light" src="assets/ios27/settings-ios27-light.png" alt="" draggable="false"><img class="settings-artwork-dark" src="assets/ios27/settings-ios27-dark.png" alt="" draggable="false"></span>`;
 if(id==='messages')return `<span class="native-icon ${extra}"><img class="messages-sprite" src="assets/ios27/apple-icons.jpg" alt="" draggable="false"></span>`;
 if(id==='cv')return `<span class="native-icon cv-icon ${extra}">${sf('doc.richtext')}<span>PDF</span></span>`;
 return `<span class="native-icon ${extra}"><img src="assets/ios27/${id}.jpg" alt="" draggable="false">${id==='calendar'?'<span class="calendar-live"><small></small><b></b></span>':''}</span>`;
};
function invitationDraft(){return {subject:t('İşe davet','Job invitation'),body:'Yarın gel işe başla.'};}
function mailtoURL(subject,body){return 'mailto:'+contactProfile.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);}
const appButton=(id,dock=false,editable=false)=>{
 const social=socials[id],draft=invitationDraft();
 const button=`<${social?'a':'button'} class="app-button ${dock?'dock-app':''}" ${social?`href="${social.url}" target="_blank" rel="noopener noreferrer"`:`data-app="${id}"`} ${editable?`data-home-app="${id}"`:''} aria-label="${label(id)}">${appIcon(id)}${dock?'':`<span class="app-label">${label(id)}</span>`}</${social?'a':'button'}>`;
 return editable?`<div class="home-app-slot">${button}<a class="app-remove" data-home-remove="${id}" href="${mailtoURL(draft.subject,draft.body)}" aria-label="${t(label(id)+' uygulamasını kaldır','Remove '+label(id))}" hidden><span aria-hidden="true">−</span></a></div>`:button;
};
function stopHomeHold(){if(homeHold)clearTimeout(homeHold.timer);homeHold=null;}
function setHomeEditing(value){
 const wasEditing=homeEditing;
 homeEditing=Boolean(value&&!locked&&!route);
 if(!homeEditing)stopHomeHold();
 $('#home-screen').classList.toggle('is-editing',homeEditing);
 $('#home-edit-done').hidden=!homeEditing;
 $$('.app-remove',$('#home-screen')).forEach(button=>button.hidden=!homeEditing);
 if(homeEditing&&!wasEditing){gesture=null;try{navigator.vibrate?.(15);}catch{}}
}

const now=()=>new Date();
const dateParts=()=>Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone:'Europe/Istanbul',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now()).map(x=>[x.type,x.value]));
function featuredWidgetHTML(){
 const title = t('Öne Çıkanlar', 'Featured Work');
 const entries = featuredProjects.map(project => `<button type="button" data-project="${project.id}">
   <img src="assets/${project.badge}" alt="" width="28" height="28">
   <strong>${project.name}</strong>
   ${sf('chevron.right')}
 </button>`);
 return `<section class="home-widget-wrap featured-widget-wrap" aria-label="${title}">
   <div class="featured-widget">
     <h2>${title}</h2>
     <div class="featured-widget-items">${entries.join('')}</div>
   </div>
 </section>`;
}
function renderHome(){
 $('#home-apps').innerHTML=homeApps.map(id=>appButton(id,false,true)).join('');
 $('#home-dock').innerHTML=['phone','safari','mail','messages'].map(id=>appButton(id,true,true)).join('');
 $('#home-widgets').innerHTML=`<div class="home-widget-wrap"><button class="calendar-widget" data-app="calendar"><span class="widget-weekday" id="widget-weekday"></span><strong id="widget-day"></strong><span class="calendar-widget-event"><i></i><span><b>Mete Alp Karvan</b><small>${t('Kişisel portfolyo','Personal portfolio')}</small></span></span></button><span class="widget-name">${label('calendar')}</span></div>${featuredWidgetHTML()}`;
 $('#home-edit-done').textContent=t('Bitti','Done');setHomeEditing(homeEditing);
 $('#home-search').innerHTML=sf('magnifyingglass')+'<span>'+t('Ara','Search')+'</span>';
 $('#search-symbol').innerHTML=sf('magnifyingglass');$('#search-cancel').textContent=t('Vazgeç','Cancel');
 $('#spotlight-input').placeholder=t('Ara','Search');$('#unlock-button').textContent=t('Portfolyoyu aç','Open portfolio');
 $('#lock-top').innerHTML=sf('lock.fill');
 $('#lock-widgets').innerHTML=`<button data-unlock="files" aria-label="${t('Projelerimi aç','Open my projects')}"><b>${projects.length}</b><small>${t('PROJE','PROJECTS')}</small></button><button data-unlock="contacts" aria-label="${t('Hakkımda','About me')}">${sf('person.crop.circle')}<small>METE</small></button><button data-unlock="notes" aria-label="${label('notes')}">${sf('square.and.pencil')}<small>${t('NOTLAR','NOTES')}</small></button><button data-unlock="settings" aria-label="${label('settings')}">${sf('globe')}<small>TR / EN</small></button>`;
 $('#lock-notification').innerHTML=`${appIcon('contacts')}<span><b>Mete Alp Karvan</b><span>${t('Yazılım, projeler ve biraz merak.','Software, projects and a little curiosity.')}</span></span><small>${t('Kişisel portfolyo','Personal portfolio')}</small>`;
 $('#flashlight-button').innerHTML=sf('flashlight.off.fill');$('#lock-photos').innerHTML=sf('camera.fill');
 updateClock();
}
function applyAppearance(){
 assistiveTouch?.refresh();
 document.body.dataset.theme=theme;document.body.dataset.iconSize=iconSize;
 document.documentElement.lang=language;
 document.documentElement.style.setProperty('--glass-alpha',String(.13+glass*.004));
 document.documentElement.style.setProperty('--glass-blur',(12+glass*.22)+'px');
 $('meta[name="theme-color"]').content=theme==='dark'?'#33231b':'#5c4438';
}
function updateClock(){
 const fmt=(opts,zone='Europe/Istanbul')=>new Intl.DateTimeFormat(language==='tr'?'tr-TR':'en-GB',{timeZone:zone,...opts}).format(now());
 const time=fmt({hour:'2-digit',minute:'2-digit',hour12:false});$('#status-time').textContent=time;$('#lock-time').textContent=time;
 $('#lock-date').textContent=fmt({weekday:'long',day:'numeric',month:'long'});
 $('#widget-weekday').textContent=fmt({weekday:'long'}).toLocaleUpperCase(language==='tr'?'tr-TR':'en');$('#widget-day').textContent=fmt({day:'numeric'});
 $$('.calendar-live').forEach(el=>{$('small',el).textContent=fmt({weekday:'short'});$('b',el).textContent=fmt({day:'numeric'});});
 if(route?.app==='clock')updateClockApp();
}
function glassButton(symbol,action,aria,extra=''){return `<button class="toolbar-button glass ${extra}" data-action="${action}" aria-label="${aria}">${sf(symbol)}</button>`;}
function nav(title,backLabel=t('Ana Ekran','Home'),action='home',right=''){
 return `<nav class="app-nav"><button class="back-button" data-action="${action}">${sf('chevron.left')}<span>${backLabel}</span></button><span class="nav-title">${title}</span><div class="nav-right">${right}</div></nav>`;
}
function heading(title,subtitle=''){return `<header class="large-title"><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</header>`;}
function row(icon,title,description='',attrs='',extra=''){return `<button class="list-row" ${attrs}>${sf(icon,'row-symbol')}<span class="row-text"><b>${title}</b>${description?`<small>${description}</small>`:''}</span>${extra||sf('chevron.right','row-chevron')}</button>`;}
function go(app,page='root',data=null,{replace=false}={}){
 if(socials[app]){window.open(socials[app].url,'_blank','noopener,noreferrer');return;}
 if(!appNames[app])return;
 if(route&&!replace)stack.push({...route});
 route={app,page,data};
 recentApps=[route.app,...recentApps.filter(id=>id!==route.app)].slice(0,6);
 hideOverlays();$('#home-screen').inert=true;$('#application').hidden=false;$('#iphone').classList.add('app-open');
 renderApp();
 const origin=lastHomeTrigger?.getBoundingClientRect(),phone=$('#iphone').getBoundingClientRect();
 if(origin){$('#application').style.transformOrigin=`${origin.left-phone.left+origin.width/2}px ${origin.top-phone.top+origin.height/2}px`;}
 $('#application').classList.remove('opening');void $('#application').offsetWidth;$('#application').classList.add('opening');
 setTimeout(()=>$('#application').classList.remove('opening'),400);
 $('.app-page')?.focus({preventScroll:true});
}
function back(){if(stack.length){route=stack.pop();renderApp();}else home();}
function home(){
 hideOverlays();route=null;stack=[];$('#application').hidden=true;$('#iphone').classList.remove('app-open');$('#home-screen').inert=false;$('#home-screen').focus({preventScroll:true});
}
function hideOverlays(){setHomeEditing(false);$('#search-screen').hidden=true;$('#control-center').hidden=true;$('#app-switcher')?.remove();$('#iphone').classList.remove('overlay-open');}
function dismissOverlay(){
 const fromControl = !$('#control-center').hidden;
 hideOverlays();
 syncLayers();
 const target = fromControl ? $('#control-trigger') : route ? $('.app-page') : $('#home-search');
 target?.focus({preventScroll:true});
}
function renderApp(){
 if(!route)return;
 const renderers={files:filesHTML,phone:phoneHTML,contacts:contactsHTML,cv:cvHTML,notes:notesHTML,photos:photosHTML,calendar:calendarHTML,clock:clockHTML,settings:settingsHTML,safari:safariHTML,mail:mailHTML,messages:messagesHTML,shortcuts:shortcutsHTML};
 $('#app-content').innerHTML=`<section class="app-page ${route.app}-page ${route.page!=='root'?'detail-page':''}" data-app="${route.app}" tabindex="-1">${renderers[route.app]?.()||''}</section>`;
 $('#application').setAttribute('aria-label',label(route.app));
 if(route.app==='clock')updateClockApp();
 syncLayers();
}
function filesHTML(){
 if(route.page==='project')return projectDetailHTML(route.data);
 const projectsView=route.page==='projects';
 const header=nav(projectsView?t('Projelerim','My projects'):'',projectsView?t('Göz At','Browse'):t('Ana Ekran','Home'),projectsView?'back':'home',glassButton('ellipsis','files-view',t('Görünümü değiştir','Change view')));
 if(!projectsView)return `${header}<div class="app-scroll">${heading(t('Göz At','Browse'))}<div class="section-label">${t('FAVORİLER','FAVORITES')}</div><div class="group">${row('folder.fill',t('Projelerim','My projects'),`${projects.length} ${t('proje','projects')}`,'data-action="projects"')}${row('doc.text.fill',t('CV ve Deneyim','CV & Experience'),'Mete Alp Karvan.pdf','data-app="cv"')}${row('photo',t('Ekran Görüntüleri','Screenshots'),t('Uygulamalarımdan','From my applications'),'data-app="photos"')}</div><div class="section-label">${t('KONUMLAR','LOCATIONS')}</div><div class="group"><a class="list-row" href="${socials.github.url}" target="_blank" rel="noopener noreferrer">${sf('externaldrive.fill','row-symbol')}<span class="row-text"><b>GitHub</b><small>metealpkarvan</small></span>${sf('arrow.up.right','row-chevron')}</a></div></div>${filesBottom('browse')}`;
 return `${header}<div class="app-scroll"><div class="folder-title">${sf('folder.fill')}<h1>${t('Projelerim','My projects')}</h1><span>${projects.length} ${t('öğe','items')}</span></div><div class="file-filters">${[['all',t('Tümü','All')],['mac','Mac'],['web','Web'],['dev',t('Araçlar','Tools')],['research',t('Araştırma','Research')]].map(([id,name])=>`<button data-filter="${id}" class="${id===projectFilter?'selected':''}" aria-pressed="${id===projectFilter}">${name}</button>`).join('')}</div><div id="file-grid" class="file-grid ${filesMode==='list'?'file-list':''}">${fileCardsHTML()}</div></div><div class="app-search-wrap glass"><label class="app-search">${sf('magnifyingglass')}<input id="project-search" type="search" placeholder="${t('Projelerde Ara','Search Projects')}" aria-label="${t('Projelerde ara','Search projects')}" value="${esc(projectQuery)}"></label></div>`;
}
function filesBottom(active){return `<nav class="bottom-tabs glass"><button data-action="projects">${sf('clock')}<span>${t('Projeler','Projects')}</span></button><button data-app="cv">${sf('doc.richtext')}<span>CV</span></button><button class="selected" data-action="files-root">${sf('folder.fill')}<span>${t('Göz At','Browse')}</span></button></nav>`;}
function filteredProjects(){const q=projectQuery.toLocaleLowerCase(language==='tr'?'tr-TR':'en');return projects.filter(p=>(projectFilter==='all'||p.category===projectFilter)&&`${p.name} ${p.stack} ${p.description[language==='tr'?0:1]}`.toLocaleLowerCase(language==='tr'?'tr-TR':'en').includes(q));}
function fileCardsHTML(){const list=filteredProjects();if(!list.length)return `<div class="empty-state">${sf('magnifyingglass')}<b>${t('Sonuç Yok','No Results')}</b><p>${t('Başka bir sözcük aramayı deneyin.','Try searching for another word.')}</p></div>`;return list.map(p=>`<button class="file-item" data-project="${p.id}">${sf(p.research?'doc.text.fill':'folder.fill','file-icon')}<span class="file-name">${p.name}</span><small>${p.stack.split(' · ')[0]}</small></button>`).join('');}
function projectDetailHTML(id){const p=projects.find(p=>p.id===id);if(!p)return '';const repo=p.repo?`https://github.com/metealpkarvan/${p.repo}`:'';return `${nav(p.name,t('Projelerim','My projects'),'back',glassButton('square.and.arrow.up','share-project',t('Bağlantıyı kopyala','Copy project link')))}<div class="app-scroll project-detail"><div class="project-file-icon">${sf('folder.fill')}</div><h1>${p.name}</h1><p class="project-stack">${p.stack}</p><div class="group project-facts"><div class="info-row"><span>${t('Tür','Kind')}</span><b>${p.category==='mac'?t('Mac uygulaması','Mac application'):p.research?t('Araştırma projesi','Research project'):p.category==='web'?t('Web uygulaması','Web application'):t('Geliştirici aracı','Developer tool')}</b></div></div><p class="project-description">${p.detail[language==='tr'?0:1]}</p><div class="project-actions">${p.live?`<a class="ios-button" href="${esc(projectDemoURL(p))}" target="_blank" rel="noopener noreferrer">${t('Uygulamayı Aç','Open App')}${sf('arrow.up.right')}</a>`:''}${p.download?`<a class="ios-button ${p.live?'secondary':''}" href="${repo}/releases/latest" target="_blank" rel="noopener noreferrer">${t('Mac için İndir','Download for Mac')}${sf('arrow.down.to.line')}</a>`:''}${repo?`<a class="ios-button secondary" href="${repo}" target="_blank" rel="noopener noreferrer">${t('Kaynak Kodu','Source Code')}${sf('arrow.up.right')}</a>`:`<button class="ios-button" data-app="cv">${t('CV’de İncele','Read in CV')}</button>`}</div>${p.image?`<img class="project-screenshot" src="assets/${p.image}" alt="${esc(p.name)} ${t('ekran görüntüsü','screenshot')}" loading="lazy">`:''}</div>`;}
function contactsHTML(){return nav('',t('Ana Ekran','Home'),'home')+contactApps.contactsHTML(route.page);}
function phoneHTML(){return nav('',t('Ana Ekran','Home'),'home')+contactApps.phoneHTML(route.page);}

function cvHTML(){return `${nav('Mete Alp Karvan.pdf',t('Geri','Back'),'back',`<a class="toolbar-button glass" href="assets/Mete_Alp_Karvan_CV.pdf" download aria-label="${t('CV’yi indir','Download CV')}">${sf('arrow.down.to.line')}</a>`)}<div class="app-scroll resume-scroll"><article class="resume-paper"><h1>Mete Alp Karvan</h1><p class="resume-role">Software Development · .NET</p><p>${t('Bilgisayar ve Öğretim Teknolojileri Eğitimi mezunu. C#, .NET, SQL ve web teknolojileriyle insan odaklı yazılımlar.','Computer Education and Instructional Technology graduate, building user-focused software with C#, .NET, SQL and web technologies.')}</p><h2>${t('DENEYİM','EXPERIENCE')}</h2>
  <h3>${zaraExperience.company}</h3>
  <span class="resume-date">${t(...zaraExperience.date)}</span>
  <b>${t(...zaraExperience.role)}</b>
  <p>${t(...zaraExperience.description)}</p>
  <h3>EPAM Systems</h3><span class="resume-date">${t('Şubat — Mayıs 2026','February — May 2026')}</span><b>Software Development Intern · .NET</b><p>C# · ASP.NET Core · SQL · Git · Agile/Scrum</p><h3>TÜBİTAK 2209/A · Ege Üniversitesi</h3><span class="resume-date">${t('Ekim 2024 — Mayıs 2025','October 2024 — May 2025')}</span><p>${t('Birinci sınıf öğrencilerinin el yazısı becerilerini geliştirmeye yönelik .NET MAUI uygulaması. Oyunlaştırma, gelişim takibi ve kullanıcı geri bildirimleriyle pilot çalışma.','.NET MAUI application to improve first-grade handwriting skills, with gamification, progress tracking and user-informed pilot testing.')}</p><h3>${t('Bilişim Teknolojileri Öğretmenlik Stajları','IT Teaching Internships')}</h3><p>Suphi Koyuncuoğlu · Şehit Polis Mehmet Çelik<br>${t('Kodlama, bilişim etiği ve mBlock.','Coding, IT ethics and mBlock.')}</p><h2>${t('EĞİTİM','EDUCATION')}</h2><h3>${t('Ege Üniversitesi','Ege University')}</h3><p>BÖTE · 2021–2026</p><h3>${t('Anadolu Üniversitesi','Anadolu University')}</h3><p>${t('İşletme','Business Administration')} · 2021–2027</p><h3>University of Opole</h3><p>Erasmus+ · Pedagogy · 2023</p><h3>Justus Liebig University</h3><p>Virtual International Programme · IT · 2026</p><h2>${t('TEKNOLOJİLER','TECHNOLOGIES')}</h2><p>C# · .NET · ASP.NET Core · SQL · Entity Framework · .NET MAUI · REST API · Swift · JavaScript · Python · Git</p><h2>${t('DİLLER','LANGUAGES')}</h2><p>${t('Türkçe · Ana dil','Turkish · Native')}<br>English · B2 &nbsp; German · B1 &nbsp; Polish · A2</p><h2>${t('SERTİFİKALAR','CERTIFICATES')}</h2><p>IBM · Introduction to Cloud Computing<br>Google · Project Management<br>Yale · Financial Markets</p></article><a class="ios-button" href="assets/Mete_Alp_Karvan_CV.pdf" target="_blank" rel="noopener noreferrer">${t('PDF’yi Aç','Open PDF')}${sf('arrow.up.right')}</a></div>`;}
function notesHTML(){const notes=noteData(t);if(route.page==='note'){const n=notes[noteIndex||0];return `${nav('',label('notes'),'back',glassButton('square.and.arrow.up','download-note',t('Notu indir','Download note')))}<div class="app-scroll note-paper"><div class="note-date">${n.date}</div><h1>${n.title}</h1>${n.personal?`<p class="local-explanation">${t('Bu not yalnız bu tarayıcıda saklanır; Mete’ye gönderilmez.','This note stays only in this browser; it is not sent to Mete.')}</p><textarea id="visitor-note" aria-label="${t('Kişisel notun','Your note')}" maxlength="10000" placeholder="${t('Bir not yazın…','Write a note…')}">${esc(read('visitor-note'))}</textarea><small id="note-save-status" role="status"></small>`:n.body+'<div class="note-signature">Mete.</div>'}</div>`;}
 return `${nav('',t('Ana Ekran','Home'),'home',glassButton('square.and.pencil','personal-note',t('Kişisel not yaz','Write a personal note')))}<div class="app-scroll">${heading(label('notes'))}<div class="section-label">${t('METE’NİN NOTLARI','METE’S NOTES')}</div><div class="group notes-list">${notes.map((n,i)=>`<button data-note="${i}" class="note-row"><b>${n.title}</b><span>${n.excerpt}</span><small>${n.date}</small></button>`).join('')}</div></div><div class="notes-footer">${notes.length} ${t('Not','Notes')}<button data-action="personal-note" aria-label="${t('Not yaz','Write note')}">${sf('square.and.pencil')}</button></div>`;}
function photosHTML(){if(route.page==='photo'){const p=photos[photoIndex||0];return `${nav(p.title,label('photos'),'back',glassButton('square.and.arrow.up','download-photo',t('Görseli indir','Download image')))}<div class="photo-view"><img src="${p.src}" alt="${p.title}"></div><nav class="photo-toolbar glass"><button data-photo-step="-1" aria-label="${t('Önceki','Previous')}">${sf('chevron.left')}</button><button data-project="${p.id}">${t('Projeyi Aç','Open Project')}</button><button data-photo-step="1" aria-label="${t('Sonraki','Next')}">${sf('chevron.right')}</button></nav>`;}
 return `${nav('',t('Ana Ekran','Home'),'home',`<button class="avatar-button" data-app="contacts" aria-label="Mete Alp Karvan"><img src="assets/mete.jpg" alt=""></button>`)}<div class="app-scroll">${heading(label('photos'))}<div class="photo-collection"><h2>${t('Projelerim','My Projects')}</h2><span>${photos.length} ${t('fotoğraf','photos')}</span></div><div class="photo-grid">${photos.map((p,i)=>`<button data-photo="${i}" aria-label="${p.title}"><img src="${p.src}" alt="${p.title}"><span>${p.title}</span></button>`).join('')}</div>${photosTab==='collections'?`<div class="group" style="margin-top:24px">${row('folder.fill',t('Bütün Projeler','All Projects'),`${projects.length} ${t('proje','projects')}`,'data-action="projects"')}${row('person.crop.circle','Mete Alp Karvan',t('Kişi kartım','My contact card'),'data-app="contacts"')}</div>`:''}</div><nav class="bottom-tabs glass"><button data-photos-tab="library" class="${photosTab==='library'?'selected':''}">${sf('photo')}<span>${t('Arşiv','Library')}</span></button><button data-photos-tab="collections" class="${photosTab==='collections'?'selected':''}">${sf('square.grid.2x2')}<span>${t('Koleksiyonlar','Collections')}</span></button></nav>`;}
function calendarHTML(){const part=dateParts(),today=new Date(Number(part.year),Number(part.month)-1,Number(part.day));const month=new Date(today.getFullYear(),today.getMonth()+calendarOffset,1);const start=(month.getDay()+6)%7,total=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();const fmt=new Intl.DateTimeFormat(language==='tr'?'tr-TR':'en',{month:'long',year:'numeric'});return `${nav(String(month.getFullYear()),t('Ana Ekran','Home'),'home',glassButton('arrow.clockwise','calendar-today',t('Bugün','Today')))}<div class="app-scroll"><div class="calendar-month-heading"><h1>${fmt.format(month)}</h1><button data-calendar-step="-1" aria-label="${t('Önceki ay','Previous month')}">${sf('chevron.left')}</button><button data-calendar-step="1" aria-label="${t('Sonraki ay','Next month')}">${sf('chevron.right')}</button></div><div class="month-grid">${t(['P','S','Ç','P','C','C','P'],['M','T','W','T','F','S','S']).map(d=>`<span class="weekday">${d}</span>`).join('')}${Array.from({length:start},()=>'<span></span>').join('')}${Array.from({length:total},(_,i)=>`<button data-day="${i+1}" class="${!calendarOffset&&i+1===today.getDate()?'today':''} ${selectedDay===i+1?'chosen':''}">${i+1}</button>`).join('')}</div><div class="calendar-agenda"><h2>${t('Önemli Dönemler','Milestones')}</h2><div class="agenda-item"><i></i><div><b>EPAM Systems</b><span>${t('Şubat — Mayıs 2026 · .NET stajı','February — May 2026 · .NET internship')}</span></div></div><div class="agenda-item"><i></i><div><b>TÜBİTAK 2209/A</b><span>${t('Ekim 2024 — Mayıs 2025 · Araştırma','October 2024 — May 2025 · Research')}</span></div></div><button class="text-action" data-app="cv">${t('CV’nin tamamını görüntüle','View full CV')}${sf('chevron.right')}</button></div></div>`;}
function clockHTML(){const mode=route.page==='root'?'world':route.page;return `${nav('',t('Ana Ekran','Home'),'home')}<div class="app-scroll clock-scroll">${heading(mode==='world'?t('Dünya Saati','World Clock'):mode==='stopwatch'?t('Kronometre','Stopwatch'):t('Sayaç','Timers'))}${mode==='world'?`<div class="world-clocks">${[['İstanbul','Europe/Istanbul'],['İzmir','Europe/Istanbul'],['Opole','Europe/Warsaw'],['Gießen','Europe/Berlin']].map(([city,zone])=>`<div class="world-clock"><div><small>${t('Bugün','Today')}</small><b>${city}</b></div><time data-zone="${zone}"></time></div>`).join('')}</div>`:mode==='stopwatch'?`<div class="stopwatch-time" id="stopwatch-time"></div><div class="timer-controls"><button class="round-control" data-action="stopwatch-reset">${t('Sıfırla','Reset')}</button><button class="round-control green" data-action="stopwatch-toggle">${stopwatchRunning?t('Durdur','Stop'):t('Başlat','Start')}</button></div>`:`<div class="timer-picker"><label>${t('Dakika','Minutes')}<input id="timer-minutes" type="number" min="0" max="180" value="${Math.floor(timerRemaining/60)}"></label><label>${t('Saniye','Seconds')}<input id="timer-seconds" type="number" min="0" max="59" value="${timerRemaining%60}"></label></div><div class="stopwatch-time" id="timer-time"></div><div class="timer-controls"><button class="round-control" data-action="timer-reset">${t('Sıfırla','Reset')}</button><button class="round-control green" data-action="timer-toggle">${timerRunning?t('Duraklat','Pause'):t('Başlat','Start')}</button></div>`}</div><nav class="bottom-tabs glass"><button data-clock-tab="world" class="${mode==='world'?'selected':''}">${sf('globe')}<span>${t('Dünya Saati','World Clock')}</span></button><button data-clock-tab="stopwatch" class="${mode==='stopwatch'?'selected':''}">${sf('stopwatch')}<span>${t('Kronometre','Stopwatch')}</span></button><button data-clock-tab="timer" class="${mode==='timer'?'selected':''}">${sf('timer')}<span>${t('Sayaç','Timers')}</span></button></nav>`;}
function updateClockApp(){ $$('[data-zone]').forEach(el=>el.textContent=new Intl.DateTimeFormat(language==='tr'?'tr-TR':'en-GB',{timeZone:el.dataset.zone,hour:'2-digit',minute:'2-digit',hour12:false}).format(now()));const elapsed=stopwatchElapsed+(stopwatchRunning?performance.now()-stopwatchStart:0);if($('#stopwatch-time'))$('#stopwatch-time').textContent=formatSeconds(elapsed/1000,true);if(timerRunning){timerRemaining=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));if(!timerRemaining){timerRunning=false;showToast(t('Sayaç tamamlandı','Timer finished'));renderApp();}}if($('#timer-time'))$('#timer-time').textContent=formatSeconds(timerRemaining);}
function formatSeconds(seconds,fraction=false){const whole=Math.floor(seconds);return `${String(Math.floor(whole/60)).padStart(2,'0')}:${String(whole%60).padStart(2,'0')}${fraction?'.'+String(Math.floor((seconds%1)*100)).padStart(2,'0'):''}`;}
function settingsHTML(){if(route.page==='appearance')return `${nav(t('Görünüm','Appearance'),label('settings'),'back')}<div class="app-scroll"><div class="appearance-choices">${['light','dark'].map(mode=>`<button data-theme="${mode}" aria-pressed="${theme===mode}"><span class="appearance-preview ${mode}"><img src="assets/workspace-wallpaper-warm.jpg" alt=""><span>${['calendar','photos','files','notes'].map(id=>appIcon(id)).join('')}</span></span><b>${mode==='light'?t('Açık','Light'):t('Koyu','Dark')}</b>${theme===mode?sf('checkmark.circle.fill','selected'):'<span class="appearance-radio"></span>'}</button>`).join('')}</div><div class="section-label">LIQUID GLASS</div><div class="group glass-setting"><p>${t('Saydamlığı size göre ayarlayın.','Adjust the translucency to your liking.')}</p><label><span>${t('Berrak','Clear')}</span><input id="glass-range" type="range" min="0" max="100" value="${glass}" aria-label="Liquid Glass"><span>${t('Renkli','Tinted')}</span></label></div><div class="section-label">${t('ANA EKRAN','HOME SCREEN')}</div><div class="group"><div class="info-row"><span>${t('Simge Boyutu','Icon Size')}</span><div class="segmented">${[['small',t('Küçük','Small')],['large',t('Büyük','Large')]].map(([v,n])=>`<button data-icon-size="${v}" class="${iconSize===v?'selected':''}" aria-pressed="${iconSize===v}">${n}</button>`).join('')}</div></div></div></div>`;
 const settingsRows=[['circle.lefthalf.filled',t('Görünüm','Appearance'),'appearance'],['globe',t('Dil ve Bölge','Language & Region'),'language'],['lock.fill',t('Ekranı Kilitle','Lock Screen'),'lock'],['person.crop.circle',t('Hakkımda','About Me'),'contacts']];
 return `${nav('',t('Ana Ekran','Home'),'home')}<div class="app-scroll">${heading(label('settings'))}<div class="group account-group"><button data-app="contacts"><img src="assets/mete.jpg" alt=""><span><b>Mete Alp Karvan</b><small>${t('Kişisel portfolyo','Personal portfolio')}</small></span>${sf('chevron.right')}</button></div><div class="group">${settingsRows.map(([symbol,title,action])=>`<button class="list-row setting-row" data-setting="${action}"><span class="setting-icon ${action}">${sf(symbol)}</span><span class="row-text"><b>${title}</b></span>${action==='language'?'<small>'+language.toUpperCase()+'</small>':''}${sf('chevron.right','row-chevron')}</button>`).join('')}</div><div class="group"><a class="list-row" href="${socials.github.url}" target="_blank" rel="noopener noreferrer">${appIcon('github')}<span class="row-text"><b>GitHub</b><small>metealpkarvan</small></span>${sf('arrow.up.right','row-chevron')}</a></div><div class="settings-info"><b>Mete’nin çalışma alanı</b><p>${t('Projeler, notlar ve hikâyem.','Projects, notes and my story.')}</p><small>${t('Kişisel portfolyo','Personal portfolio')}</small></div></div>`;}
function safariHTML(){return `${nav('',t('Ana Ekran','Home'),'home',glassButton('arrow.clockwise','safari-refresh',t('Yenile','Reload')))}<div class="app-scroll safari-start"><div class="safari-profile"><img src="assets/mete.jpg" alt=""><h1>Mete Alp Karvan</h1><p>${t('Başlangıç Sayfası','Start Page')}</p></div><h2>${t('Favoriler','Favorites')}</h2><div class="safari-favorites">${Object.entries(socials).map(([id,s])=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${appIcon(id)}<span>${s.label}</span></a>`).join('')}<button data-action="projects">${appIcon('files')}<span>${t('Projeler','Projects')}</span></button></div><h2>${t('Seçili Projeler','Selected Projects')}</h2><div class="group">${projects.slice(0,6).map(p=>row('link',p.name,p.description[language==='tr'?0:1],`data-project="${p.id}"`)).join('')}</div></div><div class="safari-toolbar glass"><div>${sf('lock.fill')}<span>metealpkarvan</span><button data-action="search" aria-label="${t('Ara','Search')}">${sf('magnifyingglass')}</button></div><nav><button data-action="home" aria-label="${t('Ana ekran','Home')}">${sf('chevron.left')}</button><button data-action="share-contact" aria-label="${t('Paylaş','Share')}">${sf('square.and.arrow.up')}</button><button data-action="projects" aria-label="${t('Projeler','Projects')}">${sf('square.on.square')}</button></nav></div>`;}
function mailHTML(){
 const draft=route.data||{},subject=draft.subject||'',body=draft.body||'';
 return `${nav(t('Yeni İleti','New Message'),t('Vazgeç','Cancel'),'back')}<form id="mail-form" class="mail-compose"><div class="mail-field"><span>${t('Kime:','To:')}</span><a href="mailto:${contactProfile.email}">${contactProfile.email}</a></div><label class="mail-field"><span>${t('Konu:','Subject:')}</span><input id="mail-subject" value="${esc(subject)}" placeholder="${t('Merhaba Mete','Hello Mete')}" maxlength="180"></label><textarea id="mail-body" placeholder="${t('Bir merhaba, bir fikir, bir proje…','A hello, an idea, a project…')}" aria-label="${t('İleti','Message')}" maxlength="10000">${esc(body)}</textarea><a class="ios-button" id="mail-open-draft" href="${mailtoURL(subject||t('Merhaba Mete','Hello Mete'),body)}">${t('E-posta Uygulamasında Aç','Open in Email App')}${sf('arrow.up.right')}</a><p>${t('Taslağın e-posta uygulamanda açılır. Göndermeyi oradan seçebilirsin.','Your draft opens in your email app. You can choose to send it there.')}</p></form>`;
}

function messagesHTML(){return `${nav('',t('Ana Ekran','Home'),'home',glassButton('square.and.pencil','compose',t('Yeni ileti','New message')))}<div class="app-scroll">${heading(label('messages'))}<button class="message-thread" data-app="mail"><img src="assets/mete.jpg" alt=""><span><b>Mete Alp Karvan</b><small>${t('Bir fikir veya bir merhaba için iletişime geç.','Get in touch with an idea or just a hello.')}</small></span>${sf('chevron.right')}</button><div class="message-intro"><p>${t('Tanışalım mı?','Shall we meet?')}</p><span>${t('Projeler, yazılım ve yeni fikirler üzerine konuşabiliriz.','We can talk about projects, software and new ideas.')}</span><button class="ios-button" data-app="mail">${t('Bir Merhaba Yaz','Say Hello')}</button></div></div>`;}
function shortcutsHTML(){return `${nav('',t('Ana Ekran','Home'),'home')}<div class="app-scroll">${heading(t('Kestirmeler','Shortcuts'))}<div class="shortcut-grid">${[['files','folder.fill',t('Projelerimi Aç','Open Projects'),'blue'],['cv','doc.text.fill',t('CV’mi Görüntüle','Read My CV'),'purple'],['mail','envelope.fill',t('Bir Merhaba Yaz','Say Hello'),'orange'],['settings','circle.lefthalf.filled',t('Görünümü Değiştir','Change Appearance'),'green']].map(([app,symbol,name,color])=>`<button class="shortcut-tile ${color}" data-app="${app}">${sf(symbol)}<b>${name}</b></button>`).join('')}</div></div>`;}
function syncLayers(){
 const controlOpen = !$('#control-center').hidden;
 const systemOverlay = controlOpen || !$('#search-screen').hidden || !!$('#app-switcher');
 const overlay = systemOverlay || !!assistiveTouch?.isOpen();
 const lightChrome = locked || !route || systemOverlay || route.app === 'clock' ||
  (route.app === 'photos' && route.page === 'photo');
 $('#home-screen').inert = locked || !!route || overlay;
 $('#application').inert = locked || overlay;
 $('#lock-screen').inert = overlay;
 $('#control-trigger').setAttribute('aria-expanded', String(controlOpen));
 $('#status-bar').classList.toggle('light-status', lightChrome);
 $('#home-indicator').classList.toggle('light-indicator', lightChrome);
}
function lockScreen(){hideOverlays();locked=true;$('#lock-screen').hidden=false;$('#iphone').classList.add('is-locked');$('#lock-screen').classList.remove('unlocking');syncLayers();$('#lock-screen').focus({preventScroll:true});}
function unlock(app=null){if(!locked)return;locked=false;$('#lock-screen').classList.add('unlocking');$('#iphone').classList.remove('is-locked');try{sessionStorage.setItem('mete-os:ios27-unlocked','yes');}catch{}setTimeout(()=>{$('#lock-screen').hidden=true;$('#lock-screen').classList.remove('unlocking');syncLayers();if(app)go(app);else $('#home-screen').focus({preventScroll:true});},430);}
function showToast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400);}
async function copyText(text){try{await navigator.clipboard.writeText(text);showToast(t('Kopyalandı','Copied'));}catch{showToast(text);}}
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();}
function renderSearch(){
 $('#search-clear').hidden = $('#spotlight-input').value === '';
 const q=$('#spotlight-input').value.trim().toLocaleLowerCase(language==='tr'?'tr-TR':'en');const all=[...['phone',...homeApps].map(id=>({type:'app',id,name:label(id),sub:socials[id]?t('Bağlantı','Link'):t('Uygulama','App')})),...projects.map(p=>({type:'project',id:p.id,name:p.name,sub:p.stack}))];searchItems=all.filter(item=>(item.name+' '+item.sub).toLocaleLowerCase(language==='tr'?'tr-TR':'en').includes(q)).slice(0,q?12:6);searchIndex=Math.max(0,Math.min(searchIndex,searchItems.length-1));$('#spotlight-apps').innerHTML=`<div class="spotlight-title">${t('Öneriler','Suggestions')}</div><div>${['files','contacts','notes','settings'].map(id=>appButton(id)).join('')}</div>`;$('#search-results').innerHTML=`<h2>${q?t('En İyi Sonuçlar','Top Hits'):t('Uygulamalar ve Projeler','Apps & Projects')}</h2><div class="search-result-group glass">${searchItems.length?searchItems.map((item,i)=>`<button class="search-result ${i===searchIndex?'selected':''}" data-search-result="${i}" id="search-result-${i}">${item.type==='app'?appIcon(item.id):sf('folder.fill','search-folder')}<span><b>${item.name}</b><small>${item.sub}</small></span>${sf('chevron.right')}</button>`).join(''):`<div class="search-empty">${t('Sonuç Yok','No Results')}</div>`}</div>`;}
function openSearch(){if(locked)return;setHomeEditing(false);$('#control-center').hidden=true;$('#search-screen').hidden=false;$('#iphone').classList.add('overlay-open');$('#spotlight-input').value='';searchIndex=0;renderSearch();syncLayers();$('#spotlight-input').focus();}
function selectSearch(index){const item=searchItems[index];if(!item)return;if(item.type==='project')go('files','project',item.id);else go(item.id);syncLayers();}
function controlHTML(){return `<div class="control-heading"><span>${t('Mete’nin çalışma alanı','Mete’s workspace')}</span><button data-action="close-control" aria-label="${t('Kapat','Close')}">${sf('xmark')}</button></div><div class="control-grid"><div class="connectivity glass"><button class="control-round orange" data-control-toggle aria-label="${t('Uçak modu görünümü','Airplane mode appearance')}">${sf('airplane')}</button><button class="control-round green" data-control-toggle aria-label="${t('Hücresel görünümü','Cellular appearance')}">${sf('antenna.radiowaves.left.and.right')}</button><button class="control-round blue" data-control-toggle aria-label="Wi-Fi">${sf('wifi')}</button><button class="control-round blue" data-control-toggle aria-label="AirDrop">${sf('globe')}</button></div><div class="control-media glass"><span>${t('Çalmıyor','Not Playing')}</span><div>${sf('square.on.square')}<button disabled aria-label="${t('Medya çalmıyor','No media playing')}">${sf('play.fill')}</button>${sf('arrow.right')}</div></div><button class="control-wide glass" data-action="toggle-theme">${sf(theme==='dark'?'moon.fill':'sun.max.fill')}<span>${t('Görünüm','Appearance')}<small>${theme==='dark'?t('Koyu','Dark'):t('Açık','Light')}</small></span></button><button class="control-wide glass" data-action="lock">${sf('lock.fill')}<span>${t('Ekranı Kilitle','Lock Screen')}</span></button><label class="control-slider glass">${sf('sun.max.fill')}<input id="brightness-range" type="range" min="25" max="100" value="100" aria-label="${t('Ekran görünümü parlaklığı','Screen appearance brightness')}"></label><label class="control-slider glass" style="--level:${glass}%">${sf('circle.lefthalf.filled')}<input id="control-glass" type="range" min="0" max="100" value="${glass}" aria-label="Liquid Glass"></label><button class="control-wide glass" data-action="control-appearance">${sf('gearshape.fill')}<span>${t('Ayarlar','Settings')}</span></button><button class="control-wide glass" data-action="language">${sf('globe')}<span>${language==='tr'?'Türkçe':'English'}</span></button><button class="control-round glass" data-action="flashlight" aria-label="${t('El feneri görünümü','Flashlight appearance')}">${sf('flashlight.off.fill')}</button><button class="control-round glass" data-action="control-photos" aria-label="${label('photos')}">${sf('camera.fill')}</button><button class="control-round glass" data-action="control-clock" aria-label="${label('clock')}">${sf('timer')}</button><button class="control-round glass" data-action="control-note" aria-label="${label('notes')}">${sf('square.and.pencil')}</button></div>`;}
function openControl(){setHomeEditing(false);$('#search-screen').hidden=true;$('#control-center').innerHTML=controlHTML();$('#control-center').hidden=false;$('#iphone').classList.add('overlay-open');syncLayers();}
function changeLanguage(){language=language==='tr'?'en':'tr';save('language',language);applyAppearance();renderHome();if(route)renderApp();if(!$('#control-center').hidden)$('#control-center').innerHTML=controlHTML();syncLayers();}
function setTheme(value){theme=value;save('theme',theme);applyAppearance();if(route?.app==='settings')renderApp();if(!$('#control-center').hidden)$('#control-center').innerHTML=controlHTML();}
function openSwitcher(){if(locked)return;hideOverlays();const section=document.createElement('section');section.id='app-switcher';section.className='app-switcher';section.setAttribute('aria-label',t('Uygulama Değiştirici','App Switcher'));section.innerHTML=`<div class="switcher-cards">${recentApps.map(id=>`<button class="switcher-card" data-app="${id}"><span>${appIcon(id)}<b>${label(id)}</b></span><div class="switcher-preview"><h2>${label(id)}</h2>${id==='files'?projects.slice(0,6).map(p=>`<p>${sf('folder.fill')}${p.name}</p>`).join(''):id==='notes'?noteData(t).map(n=>`<p>${n.title}</p>`).join(''):id==='contacts'?'<img src="assets/mete.jpg" alt=""><h3>Mete Alp Karvan</h3>':'<span class="switcher-app-logo">'+appIcon(id)+'</span>'}</div></button>`).join('')}</div><button class="switcher-home" data-action="home">${t('Ana Ekran','Home')}</button>`;$('#iphone').append(section);$('#iphone').classList.add('overlay-open');syncLayers();}
const actions={home,back,projects:()=>go('files','projects'), 'files-root':()=>go('files','root'),search:openSearch,'files-view':()=>{filesMode=filesMode==='grid'?'list':'grid';renderApp();},'share-project':()=>{const p=projects.find(p=>p.id===route?.data);copyText(p?.repo?'https://github.com/metealpkarvan/'+p.repo:new URL("./", location.href).href);},'share-contact':()=>copyText(new URL("./", location.href).href),'copy-email':()=>copyText('metealp85@gmail.com'),'personal-note':()=>{noteIndex=3;go('notes','note');},'download-note':()=>{const n=noteData(t)[noteIndex||0];const text=n.personal?($('#visitor-note')?.value||read('visitor-note')):n.title+'\n\n'+$('.note-paper').innerText;const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));download(u,'Mete-not.txt');setTimeout(()=>URL.revokeObjectURL(u),1000);},'download-photo':()=>{const p=photos[photoIndex||0];download(p.src,p.title+'.png');},'calendar-today':()=>{calendarOffset=0;selectedDay=null;renderApp();},'safari-refresh':()=>renderApp(),compose:()=>go('mail'),language:changeLanguage,lock:lockScreen,'toggle-theme':()=>setTheme(theme==='light'?'dark':'light'),'close-control':dismissOverlay,'control-appearance':()=>{if(locked)unlock('settings');else go('settings','appearance');},'control-photos':()=>{if(locked)unlock('photos');else go('photos');},'control-clock':()=>{if(locked)unlock('clock');else go('clock');},'control-note':()=>{if(locked)unlock('notes');else go('notes');},flashlight:()=>$('#iphone').classList.toggle('flashlight-on'),'stopwatch-toggle':()=>{if(stopwatchRunning){stopwatchElapsed+=performance.now()-stopwatchStart;stopwatchRunning=false;}else{stopwatchStart=performance.now();stopwatchRunning=true;}renderApp();},'stopwatch-reset':()=>{stopwatchElapsed=0;stopwatchStart=performance.now();renderApp();},'timer-reset':()=>{timerRunning=false;timerRemaining=300;renderApp();},'timer-toggle':()=>{if(timerRunning){timerRemaining=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));timerRunning=false;}else{const minutes=Number($('#timer-minutes')?.value||0),seconds=Number($('#timer-seconds')?.value||0);timerRemaining=Math.max(1,Math.min(10800,Math.floor((Number.isFinite(minutes)?minutes:0)*60+(Number.isFinite(seconds)?seconds:0))));timerEnd=Date.now()+timerRemaining*1000;timerRunning=true;}renderApp();}};
let suppressClickUntil=0;
document.addEventListener('click',event=>{
 if(performance.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();return;}
 if(homeEditing){
  const remove=event.target.closest('[data-home-remove]');
  if(remove){
   const openNative=!event.defaultPrevented,href=remove.href,draft=invitationDraft();
   event.preventDefault();setHomeEditing(false);go('mail','root',draft);syncLayers();
   if(openNative)location.href=href;
   return;
  }
  if(event.target.closest('#home-edit-done')){event.preventDefault();setHomeEditing(false);return;}
  if(event.target.closest('#home-screen')){event.preventDefault();event.stopPropagation();if(!event.target.closest('.home-app-slot'))setHomeEditing(false);return;}
 }

 const b=event.target.closest('button,a');if(!b)return;
 if(contactApps.handleClick(event,{openCard:app=>go(app,'card'),back:()=>back(),refresh:()=>renderApp()})){syncLayers();return;}
 if(b.dataset.unlock){unlock(b.dataset.unlock);return;}
 if(b.dataset.app){lastHomeTrigger=b.closest('.home-screen')?b:null;go(b.dataset.app);syncLayers();return;}
 if(b.dataset.project){go('files','project',b.dataset.project);syncLayers();return;}
 if(b.dataset.action){actions[b.dataset.action]?.();syncLayers();return;}
 if(b.dataset.filter){projectFilter=b.dataset.filter;$$('[data-filter]').forEach(e=>{e.classList.toggle('selected',e.dataset.filter===projectFilter);e.setAttribute('aria-pressed',String(e.dataset.filter===projectFilter));});$('#file-grid').innerHTML=fileCardsHTML();return;}
 if(b.dataset.note!==undefined){noteIndex=Number(b.dataset.note);go('notes','note');syncLayers();return;}
 if(b.dataset.photo!==undefined){photoIndex=Number(b.dataset.photo);go('photos','photo');syncLayers();return;}
 if(b.dataset.photoStep){photoIndex=((photoIndex||0)+Number(b.dataset.photoStep)+photos.length)%photos.length;renderApp();return;}
 if(b.dataset.photosTab){photosTab=b.dataset.photosTab;renderApp();return;}
 if(b.dataset.calendarStep){calendarOffset+=Number(b.dataset.calendarStep);selectedDay=null;renderApp();return;}
 if(b.dataset.day){selectedDay=Number(b.dataset.day);renderApp();return;}
 if(b.dataset.clockTab){route.page=b.dataset.clockTab==='world'?'root':b.dataset.clockTab;renderApp();return;}
 if(b.dataset.setting){const setting=b.dataset.setting;if(setting==='appearance')go('settings','appearance');if(setting==='language')changeLanguage();if(setting==='lock')lockScreen();if(setting==='contacts')go('contacts');syncLayers();return;}
 if(b.dataset.theme){setTheme(b.dataset.theme);return;}
 if(b.dataset.iconSize){iconSize=b.dataset.iconSize;save('icon-size',iconSize);applyAppearance();renderApp();return;}
 if(b.dataset.searchResult!==undefined){selectSearch(Number(b.dataset.searchResult));return;}
 if(b.dataset.controlToggle!==undefined){b.classList.toggle('inactive');b.setAttribute('aria-pressed',String(!b.classList.contains('inactive')));return;}
 if(b.id==='home-indicator'){if(locked)unlock();else home();syncLayers();return;}
 if(b.id==='unlock-button'){unlock();return;}
 if(b.id==='power-button'){lockScreen();return;}
 if(b.id==='home-search'){openSearch();return;}
 if(b.id==='control-trigger'){if($('#control-center').hidden)openControl();else{hideOverlays();syncLayers();}return;}
 if(b.id==='flashlight-button'){$('#iphone').classList.toggle('flashlight-on');b.setAttribute('aria-pressed',String($('#iphone').classList.contains('flashlight-on')));return;}
 if(b.id==='search-cancel'){dismissOverlay();return;}
 if(b.id==='search-clear'){$('#spotlight-input').value='';renderSearch();$('#spotlight-input').focus();return;}
 if(b.id==='status-time'){$('.app-scroll')?.scrollTo({top:0,behavior:'smooth'});}
});
document.addEventListener('input',event=>{
 if(contactApps.handleInput(event))return;
 const e=event.target;
 if(e.id==='mail-subject'||e.id==='mail-body'){$('#mail-open-draft').href=mailtoURL($('#mail-subject').value||t('Merhaba Mete','Hello Mete'),$('#mail-body').value);}

 if(e.id==='project-search'){projectQuery=e.value;$('#file-grid').innerHTML=fileCardsHTML();}
 if(e.id==='visitor-note'){const ok=save('visitor-note',e.value);$('#note-save-status').textContent=ok?t('Bu tarayıcıya kaydedildi.','Saved in this browser.'):t('Kayıt kullanılamıyor. Paylaş düğmesiyle notunu indirebilirsin.','Storage unavailable. Use Share to download your note.');}
 if(e.id==='spotlight-input'){searchIndex=0;renderSearch();}
 if(e.id==='glass-range'||e.id==='control-glass'){glass=Number(e.value);save('glass',String(glass));e.closest('.control-slider')?.style.setProperty('--level',glass+'%');applyAppearance();}
 if(e.id==='brightness-range'){$('#iphone').style.setProperty('--screen-brightness',String(Number(e.value)/100));e.closest('.control-slider').style.setProperty('--level',e.value+'%');}
});
document.addEventListener('submit',event=>{
 if(event.target.id==='search-form'){event.preventDefault();selectSearch(searchIndex);}
 if(event.target.id==='mail-form'){event.preventDefault();const subject=$('#mail-subject').value||t('Merhaba Mete','Hello Mete');const body=$('#mail-body').value;location.href=mailtoURL(subject,body);}
});
document.addEventListener('keydown',event=>{
 if(locked && $('#control-center').hidden){
  if(event.target === $('#lock-screen') && (event.key === 'Enter' || event.key === ' ')){
   event.preventDefault();
   unlock();
  }
  return;
 }
 if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch();return;}
 if(event.key==='Escape'&&assistiveTouch?.isOpen()){event.preventDefault();assistiveTouch.close();return;}
 if(event.key==='Escape'){event.preventDefault();if(!$('#search-screen').hidden||!$('#control-center').hidden||$('#app-switcher'))dismissOverlay();else back();return;}
 if(!$('#search-screen').hidden&&(event.key==='ArrowDown'||event.key==='ArrowUp')){event.preventDefault();searchIndex=Math.max(0,Math.min(searchItems.length-1,searchIndex+(event.key==='ArrowDown'?1:-1)));renderSearch();$('#search-result-'+searchIndex)?.scrollIntoView({block:'nearest'});}
});
// Keep a short tap distinct from a long press, scroll, swipe, or cancelled touch.
$('#home-screen').addEventListener('pointerdown',event=>{
 if(event.isPrimary===false){stopHomeHold();return;}
 if(locked||route||homeEditing||event.button!==0)return;
 const app=event.target.closest('[data-home-app]');if(!app)return;
 stopHomeHold();
 const hold={pointerId:event.pointerId,x:event.clientX,y:event.clientY,timer:null};
 hold.timer=setTimeout(()=>{if(homeHold===hold)setHomeEditing(true);},550);
 homeHold=hold;
},{passive:true});
document.addEventListener('pointermove',event=>{
 if(homeHold&&event.pointerId===homeHold.pointerId&&Math.hypot(event.clientX-homeHold.x,event.clientY-homeHold.y)>10)stopHomeHold();
},{passive:true});
document.addEventListener('pointerup',event=>{if(homeHold&&event.pointerId===homeHold.pointerId)stopHomeHold();},{passive:true});
document.addEventListener('pointercancel',stopHomeHold,{passive:true});
window.addEventListener('blur',stopHomeHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHomeHold();});
$('#home-screen').addEventListener('contextmenu',event=>{
 if(!event.target.closest('[data-home-app]')||locked||route)return;
 event.preventDefault();setHomeEditing(true);
});
$('#home-screen').addEventListener('keydown',event=>{
 if((event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10'))&&event.target.closest('[data-home-app]')){event.preventDefault();setHomeEditing(true);}
});
let gesture=null;
$('#iphone').addEventListener('pointerdown',event=>{if(event.target.closest('.assistive-root'))return;const r=$('#iphone').getBoundingClientRect();gesture={x:event.clientX,y:event.clientY,time:performance.now(),localX:event.clientX-r.left,localY:event.clientY-r.top,width:r.width,height:r.height,home:!!event.target.closest('#home-screen'),input:!!event.target.closest('input,textarea')};},{passive:true});
$('#iphone').addEventListener('pointerup',event=>{
 if(event.target.closest('.assistive-root')){gesture=null;return;}
 if(!gesture||gesture.input){gesture=null;return;}
 const g=gesture;gesture=null;const dx=event.clientX-g.x,dy=event.clientY-g.y;let handled=false;
 if(locked&&dy< -55){unlock();handled=true;}
 else if(!locked&&g.localY>g.height-40&&dy< -45){if(performance.now()-g.time>450)openSwitcher();else home();handled=true;}
 else if(g.localY<60&&g.localX>g.width*.64&&dy>65){openControl();handled=true;}
 else if(!locked&&route&&g.localX<24&&dx>65&&Math.abs(dy)<80){back();handled=true;}
 else if(!locked&&g.home&&dy>80&&Math.abs(dx)<80){openSearch();handled=true;}
 else if(!$('#control-center').hidden&&dy< -80){hideOverlays();handled=true;}
 if(handled){suppressClickUntil=performance.now()+350;syncLayers();}
},{passive:true});
$('#iphone').addEventListener('pointercancel',()=>{gesture=null;});
$('#home-indicator').addEventListener('dblclick',()=>{if(!locked)openSwitcher();});
applyAppearance();renderHome();
let wasUnlocked=false;try{wasUnlocked=sessionStorage.getItem('mete-os:ios27-unlocked')==='yes';}catch{}
if(wasUnlocked){locked=false;$('#lock-screen').hidden=true;syncLayers();}else lockScreen();
function assistiveAction(action){
 const run=()=>{
  if(action==='home')home();
  if(action==='control')openControl();
  if(action==='settings')go('settings');
  if(action==='lock')lockScreen();
  if(action==='switcher')openSwitcher();
  if(action==='search')openSearch();
  syncLayers();
 };
 if(locked&&['home','settings','switcher','search'].includes(action)){unlock();if(action==='home'){home();syncLayers();}else setTimeout(run,450);}else run();
}
assistiveTouch=createAssistiveTouch({container:$('#iphone'),t,onAction:assistiveAction,onChange:()=>{stopHomeHold();gesture=null;syncLayers();}});
startLiveClocks($('#iphone'),()=>!locked&&(!route||!$('#search-screen').hidden||!!$('#app-switcher')));
setInterval(updateClock,1000);setInterval(()=>{if(route?.app==='clock')updateClockApp();},50);

function fitHome(){
 const phone = $('#iphone');
 // Leave space for the full search button below the app grid.
 const minimumHeight = phone.clientWidth * 1.88 + 44;
 phone.classList.toggle('compact-home', phone.clientHeight < minimumHeight);
}
new ResizeObserver(fitHome).observe($('#iphone'));fitHome();

})();
