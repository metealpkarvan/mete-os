(function(){
if(document.documentElement.dataset.platform!=='desktop')return;
const shell=document.getElementById('macos-shell').content.cloneNode(true);document.body.replaceChildren(shell);
'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const symbolMap={grid:'house.fill',folder:'folder.fill',user:'person.crop.circle',note:'doc.text.fill',mail:'envelope.fill',arrow:'arrow.up.right',search:'magnifyingglass',sun:'sun.max.fill',moon:'moon.fill',phone:'phone.fill',contacts:'person.crop.circle',settings:'gearshape.fill',code:'square.grid.2x2',heart:'heart',lock:'lock.fill',wifi:'wifi',copy:'square.on.square',download:'arrow.down.to.line',check:'checkmark',chevron:'chevron.right',back:'chevron.left',briefcase:'externaldrive.fill',paw:'heart.fill',calendar:'clock'};
const icon=(name,extra='')=>socialProfiles[name]?`<img class="icon social-icon ${extra}" src="assets/ios27/${name}.jpg" alt="">`:`<span class="icon ${extra}" style="--symbol:url('assets/ios27/symbols/${symbolMap[name]||'doc.text.fill'}.png')" aria-hidden="true"></span>`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const socialProfiles = {
  github: {label:'GitHub', url:'https://github.com/metealpkarvan'},
  linkedin: {label:'LinkedIn', url:'https://www.linkedin.com/in/mete-alp-karvan/'}
};
function readSetting(key, fallback) { try { return localStorage.getItem(`mete-os:${key}`) || fallback; } catch { return fallback; } }
function saveSetting(key, value) { try { localStorage.setItem(`mete-os:${key}`, value); return true; } catch { return false; } }
let language = readSetting('language', 'tr') === 'en' ? 'en' : 'tr';
let theme = readSetting('theme', 'light') === 'dark' ? 'dark' : 'light';
const t = (tr, en) => language === 'tr' ? tr : en;
const contactApps=createContactApps({t,escapeHTML});
const contactPages={contacts:'root',phone:'root'};
const windows = new Map();
let zIndex = 10;
let activeApp = 'home';
let projectFilter = 'all';
let projectSearch = '';
let selectedProject = null;
let selectedNote = 0;
let toastTimeout;
let spotlightIndex = 0;
let spotlightItems = [];
let previousSpotlightFocus = null;

const copy = {
  projects:['Projeler','Projects'],about:['Hakkımda','About me'],contact:['İletişim','Contact'],settings:['Görünüm','Appearance'],lock:['Ekranı kilitle','Lock screen'],hello:['MERHABA, BEN','HELLO, I’M'],widgetDesc:['Yazılım geliştirici.<br>Meraklı bir üretici.','Software developer.<br>Curious maker.'],meet:['Biraz tanışalım','A little about me'],sticky:['İyi bir fikir,<br>denemeye değer.','A good idea<br>is worth a try.'],notes:['Notlarım','My notes'],myProjects:['Projelerim','My projects'],madeCurious:['Merakla<br>üretildi.','Made with<br>curiosity.'],hint:['Burası benim dijital masaüstüm. Biraz kurcalayabilirsin.','This is my digital desktop. Make yourself at home.'],navigate:['gezin','navigate'],open:['aç','open'],welcome:['Dijital dünyama hoş geldin.','Welcome to my digital world.'],now:['şimdi','now'],unlock:['Keşfetmek için aç','Unlock to explore']
};


function appInfo(id) {
  const info = {
    home:{label:t('Çalışma Alanı','Workspace'),icon:'grid',dock:'home'},
    projects:{label:t('Projeler','Projects'),icon:'folder',dock:'folder'},
    about:{label:t('Hakkımda','About me'),icon:'user',dock:'about'},
    notes:{label:t('Notlar','Notes'),icon:'note',dock:'notes'},
    phone:{label:t('Telefon','Phone'),icon:'phone',dock:'phone'},
    contacts:{label:t('Kişiler','Contacts'),icon:'contacts',dock:'contacts'},
    contact:{label:t('İletişim','Contact'),icon:'mail',dock:'mail'},
    settings:{label:t('Sistem Ayarları','System Settings'),icon:'settings',dock:'settings'}
  };
  return info[id];
}

function artwork(project) {
  const asset = project.image || project.badge || 'ios27/folder.png';
  const style = project.image ? 'project-thumbnail' : project.badge ? 'project-badge' : 'project-folder';
  return `<div class="project-art file-art"><img class="${style}" src="assets/${asset}" alt="" decoding="async"></div>`;
}

function sidebar(current) {
  return `<aside class="sidebar"><div class="sidebar-label">${t('Favoriler','Favorites')}</div>${['home','projects','about','notes','phone','contacts','contact'].map(id => `<button data-open="${id}" class="${id === current ? 'active' : ''}">${icon(appInfo(id).icon)}<span class="sidebar-item-label">${appInfo(id).label}</span></button>`).join('')}<div class="sidebar-divider"></div><div class="sidebar-label">${t('Bağlantılar','Links')}</div><button data-external="github">${icon('github')}<span class="sidebar-item-label">GitHub</span>${icon('arrow')}</button><button data-external="linkedin">${icon('linkedin')}<span class="sidebar-item-label">LinkedIn</span>${icon('arrow')}</button><div class="sidebar-bottom">Mete Alp Karvan<br>${t('Biraz kod. Bolca merak.','A little code. A lot of curiosity.')}<br><br><span class="status-dot"></span> ${t('Keşfetmeye devam.','Always exploring.')}</div></aside>`;
}

function homeHTML() {
 return `${sidebar('home')}<div class="window-content finder-home"><h1>Mete Alp Karvan</h1><p>${t('Yazılım geliştirici · .NET, Swift ve web','Software developer · .NET, Swift and web')}</p><h2>${t('Favoriler','Favorites')}</h2><div class="finder-favorites">${[['projects','folder',t('Projelerim','My projects')],['about','user',t('Hakkımda ve CV','About me & CV')],['notes','note',t('Notlarım','My notes')],['contact','mail',t('İletişim','Contact')]].map(([id,glyph,label])=>`<button data-open="${id}">${icon(glyph)}<span>${label}</span></button>`).join('')}</div><h2>${t('Öne Çıkan Projeler','Featured Projects')}</h2><div class="featured-grid">${featuredProjects.map(p=>`<button class="feature-card" data-project="${p.id}">${artwork(p)}<h3>${p.name}</h3><span>${p.stack}</span></button>`).join('')}</div></div>`;
}

function projectsHTML() {
  if (selectedProject) return projectDetailHTML(selectedProject);
  return `${sidebar('projects')}<div class="window-content page-content"><div class="page-heading"><div><h1>${t('Projelerim','My projects')}</h1><p>${t('Küçük ihtiyaçlardan doğan uygulamalar ve denemeler.','Apps and experiments that start with everyday needs.')}</p></div></div><div class="project-tools"><div class="filters" aria-label="${t('Proje kategorileri','Project categories')}">${[['all',t('Tümü','All')],['mac','macOS'],['web','Web'],['dev',t('Araçlar','Tools')],['research',t('Araştırma','Research')]].map(([id,label])=>`<button data-filter="${id}" class="filter-button ${projectFilter === id ? 'active' : ''}" aria-pressed="${projectFilter === id}">${label}</button>`).join('')}</div><label class="search-field">${icon('search')}<input id="project-search" type="search" aria-label="${t('Projelerde ara','Search projects')}" placeholder="${t('Projelerde ara…','Search projects…')}" value="${escapeHTML(projectSearch)}"></label></div><div id="projects-grid" class="projects-grid">${projectCardsHTML()}</div></div>`;
}

function filteredProjects() {
  const query = projectSearch.toLocaleLowerCase(language === 'tr' ? 'tr-TR' : 'en-US');
  return projects.filter(p => (projectFilter === 'all' || p.category === projectFilter) && `${p.name} ${p.stack} ${p.description[language === 'tr' ? 0 : 1]}`.toLocaleLowerCase(language === 'tr' ? 'tr-TR' : 'en-US').includes(query));
}

function projectCardsHTML() {
  const filtered = filteredProjects();
  if (!filtered.length) return `<div class="empty-state">${t('Burada eşleşen bir proje yok. Başka bir kelime deneyebilirsin.','No projects match. Try another search.')}</div>`;
  return filtered.map(p=>`<button class="project-card" data-project="${p.id}">${artwork(p)}<div class="project-copy"><h2>${p.name}${icon('arrow')}</h2><p>${p.description[language === 'tr' ? 0 : 1]}</p><span class="tag">${p.stack}</span></div></button>`).join('');
}

function projectDetailHTML(id) {
  const p = projects.find(p=>p.id === id);
  if (!p) { selectedProject = null; return projectsHTML(); }
  const repository = p.repo ? `https://github.com/metealpkarvan/${p.repo}` : null;
  return `${sidebar('projects')}<div class="window-content page-content project-detail"><button class="back-button" id="back-projects">${icon('back')}${t('Bütün projeler','All projects')}</button><div class="detail-hero">${artwork(p)}</div><h1>${p.name}</h1><p class="description">${p.detail[language === 'tr' ? 0 : 1]}</p><div class="detail-tags">${p.stack.split(' · ').map(tag=>`<span>${tag}</span>`).join('')}${p.research ? `<span>2024–2025</span>` : ''}</div><div class="detail-actions">${p.live ? `<a class="primary-button" href="${escapeHTML(projectDemoURL(p))}" target="_blank" rel="noopener noreferrer">${t('Canlı uygulamayı aç','Open live app')}${icon('arrow')}</a>` : ''}${p.download ? `<a class="${p.live ? 'secondary' : 'primary'}-button" href="${repository}/releases/latest" target="_blank" rel="noopener noreferrer">${t('Mac için indir','Download for Mac')}${icon('download')}</a>` : ''}${repository ? `<a class="secondary-button" href="${repository}" target="_blank" rel="noopener noreferrer">${icon('github')}${t('Kaynak kodu','Source code')}${icon('arrow')}</a>` : ''}${p.research ? `<a class="primary-button" href="assets/Mete_Alp_Karvan_CV.pdf" target="_blank" rel="noopener noreferrer">${t('CV’de incele','Read in my CV')}${icon('arrow')}</a>` : ''}</div>${p.image ? `<img class="detail-screenshot" src="assets/${p.image}" alt="${escapeHTML(p.name)} ${t('uygulamasının gerçek ekran görüntüsü','actual application screenshot')}" loading="lazy"><p class="detail-caption">${t('Uygulamadan bir ekran görüntüsü.','An actual screenshot from the application.')}</p>` : ''}</div>`;
}

function aboutHTML() {
  const experience = [
    {
      company: zaraExperience.company,
      role: t(...zaraExperience.role),
      date: t(...zaraExperience.date),
      text: t(...zaraExperience.description)
    },
    {company:'EPAM Systems',role:t('Yazılım Geliştirme Stajyeri · .NET','Software Development Intern · .NET'),date:t('Şub — May 2026','Feb — May 2026'),text:t('C#, ASP.NET Core ve backend geliştirme. SQL, ilişkisel veritabanları, temiz kod, Git ve Agile/Scrum süreçleri.','C#, ASP.NET Core and backend development. SQL, relational databases, clean code, Git and Agile/Scrum workflows.')},
    {company:'TÜBİTAK 2209/A · Ege Üniversitesi',role:t('Mobil uygulama araştırma projesi','Mobile application research project'),date:t('Eki 2024 — May 2025','Oct 2024 — May 2025'),text:t('İlkokul öğrencilerinin el yazısı becerileri için .NET MAUI uygulaması. Oyunlaştırma, gelişim takibi ve kullanıcı geri bildirimiyle pilot çalışmalar.','.NET MAUI application for first-grade handwriting skills, with gamification, progress tracking and pilot studies informed by user feedback.')},
    {company:t('Bilişim Teknolojileri Öğretmenlik Stajları','IT Teaching Internships'),role:t('Suphi Koyuncuoğlu · Şehit Polis Mehmet Çelik','Suphi Koyuncuoğlu · Şehit Polis Mehmet Çelik'),date:'',text:t('Kodlama temelleri, bilişim etiği ve mBlock ile birlikte üretilen öğrenci projeleri.','Coding fundamentals, IT ethics and collaborative student projects using mBlock.')}
  ];
  return `${sidebar('about')}<div class="window-content page-content"><div class="about-intro"><img src="assets/mete.jpg" alt="Mete Alp Karvan" width="81" height="81"><div><h1>Mete Alp Karvan<span class="orange">.</span></h1><p>${t('Yazılım geliştirici · Meraklı bir üretici','Software developer · Curious maker')}<br>İstanbul & İzmir, Türkiye</p></div></div><p class="about-summary">${t('Teknolojiyi, eğitimi ve insan ihtiyaçlarını bir araya getirmeyi seviyorum. <strong>Ege Üniversitesi BÖTE mezunuyum.</strong> .NET ve backend geliştirmeye odaklanırken; Mac uygulamaları, web araçları ve etkileşimli deneyimler de üretiyorum.','I enjoy bringing technology, education and human needs together. <strong>I’m a Computer Education and Instructional Technology graduate from Ege University.</strong> My focus is .NET and backend development, alongside Mac apps, browser tools and interactive experiences.')}</p><div class="skill-tags">${['C#','.NET','ASP.NET Core','SQL','Entity Framework','.NET MAUI','REST API','Swift','JavaScript','Python','Git'].map(s=>`<span>${s}</span>`).join('')}</div><h2 class="subheading">${icon('briefcase')}${t('DENEYİM & ARAŞTIRMA','EXPERIENCE & RESEARCH')}</h2><div class="timeline">${experience.map(e=>`<article class="timeline-item"><span class="timeline-dot"></span><div class="timeline-info"><div class="timeline-top"><h3>${e.company}</h3><time>${e.date}</time></div><h4>${e.role}</h4><p>${e.text}</p></div></article>`).join('')}</div><h2 class="subheading">${icon('note')}${t('ÖĞRENMEYE DEVAM','ALWAYS LEARNING')}</h2><div class="education-grid">${[
    [t('Ege Üniversitesi','Ege University'),t('Bilgisayar ve Öğretim Teknolojileri Eğitimi','Computer Education & Instructional Technology'),'2021–2026'],
    [t('Anadolu Üniversitesi','Anadolu University'),t('İşletme','Business Administration'),'2021–2027'],
    ['University of Opole',t('Erasmus+ · Pedagoji','Erasmus+ · Pedagogy'),'2023'],
    ['Justus Liebig University','Virtual International Programme · IT','2026']
  ].map(([a,b,c])=>`<div class="education-card"><b>${a}</b><span>${b}<br>${c}</span></div>`).join('')}</div><h2 class="subheading">${icon('grid')}${t('DİLLER & SERTİFİKALAR','LANGUAGES & CERTIFICATES')}</h2><p class="about-summary">${t('Türkçe · Ana dil &nbsp; / &nbsp; İngilizce · B2<br>Almanca · B1 &nbsp; / &nbsp; Lehçe · A2','Turkish · Native &nbsp; / &nbsp; English · B2<br>German · B1 &nbsp; / &nbsp; Polish · A2')}<br><br>IBM · Introduction to Cloud Computing<br>Google · Project Management<br>Yale · Financial Markets</p><div class="cv-download"><div><b>${t('Biraz daha detay?','Want the full picture?')}</b><span>${t('Deneyimim ve eğitimim, tek dosyada.','My experience and education, in one file.')}</span></div><a href="assets/Mete_Alp_Karvan_CV.pdf" download class="primary-button">${t('CV’mi indir','Download CV')}${icon('download')}</a></div><p class="detail-caption">${t('Deneyim ve dil seviyeleri CV’deki bilgilere dayanır. Güncel profil için','Experience and language levels follow my CV. For my current profile, visit')} <a href="https://www.linkedin.com/in/mete-alp-karvan/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">LinkedIn ↗</a></p></div>`;
}


function noteBodyHTML() {
  const note = noteData(t)[selectedNote] || noteData(t)[0];
  return `<button class="mobile-notes-back" id="back-notes">${icon('back')}${t('Bütün notlar','All notes')}</button><div class="note-meta">${note.date}</div><h1>${note.title}</h1>${note.personal ? `<p>${t('Aklına gelen bir şeyi buraya yazabilirsin. Bu not site sahibine gönderilmez; yalnız bu tarayıcıda tutulur.','Write down a passing thought. This note is not sent to the site owner; it stays only in this browser.')}</p><label for="visitor-note" class="visitor-note-label">${t('Kişisel notun','Your personal note')}</label><textarea class="visitor-note" id="visitor-note" maxlength="10000" placeholder="${t('Bir fikir, bir hatırlatma…','An idea, a reminder…')}">${escapeHTML(readSetting('visitor-note',''))}</textarea><div class="local-note-status" id="local-note-status" role="status">${t('Otomatik olarak bu tarayıcıya kaydedilir. Tarayıcı verileri silinirse not da silinir.','Saved automatically in this browser. Clearing browser data also clears this note.')}</div><button class="secondary-button" id="download-note" style="margin-top:14px">${icon('download')}${t('Notumu indir','Download my note')}</button>` : `${note.body}<div class="note-signature">Mete.</div>`}`;
}

function notesHTML() {
  return `<div class="notes-layout"><aside class="notes-list"><div class="sidebar-label">${t('NOT DEFTERİ','NOTEBOOK')}</div>${noteData(t).map((n,i)=>`<button class="note-list-item ${selectedNote === i ? 'active' : ''}" data-note="${i}"><b>${n.title}</b><span>${n.excerpt}</span></button>`).join('')}</aside><div class="note-content">${noteBodyHTML()}</div></div>`;
}

function contactHTML() {
 return `<div class="window-content contact-content"><img class="contact-avatar" src="assets/mete.jpg" alt="" width="72" height="72"><h1>Mete Alp Karvan</h1><p>${t('Yazılım geliştirici','Software developer')}</p><div class="contact-links">${Object.entries(socialProfiles).map(([id,social])=>`<a class="contact-link" href="${social.url}" target="_blank" rel="noopener noreferrer">${icon(id)}<div><b>${social.label}</b><small>${id==='github'?'@metealpkarvan':'Mete Alp Karvan'}</small></div>${icon('arrow')}</a>`).join('')}</div><div class="contact-email">${icon('mail')}<a href="mailto:metealp85@gmail.com">metealp85@gmail.com</a><button class="copy-email" id="copy-email" aria-label="${t('E-posta adresini kopyala','Copy email address')}">${icon('copy')}</button></div></div>`;
}

function settingsHTML() {
 return `<div class="window-content"><div class="settings-content"><h1>${t('Görünüm','Appearance')}</h1><div class="setting-row"><div><b>${t('Görünüm','Appearance')}</b><small>${t('Açık veya koyu','Light or dark')}</small></div><div class="segmented">${[['light',t('Açık','Light')],['dark',t('Koyu','Dark')]].map(([id,label])=>`<button data-theme-option="${id}" class="${theme===id?'selected':''}" aria-pressed="${theme===id}">${label}</button>`).join('')}</div></div><div class="setting-row"><div><b>Liquid Glass</b><small>${t('Camın opaklığı','Glass opacity')}</small></div><input id="desktop-glass" type="range" min="0" max="100" value="${readSetting('glass','42')}" aria-label="Liquid Glass"></div><div class="setting-row"><div><b>${t('Dil','Language')}</b></div><div class="segmented"><button data-language="tr" class="${language==='tr'?'selected':''}">Türkçe</button><button data-language="en" class="${language==='en'?'selected':''}">English</button></div></div></div></div>`;
}

const renderers = {home:homeHTML,projects:projectsHTML,about:aboutHTML,notes:notesHTML,phone:()=>contactApps.phoneHTML(contactPages.phone),contacts:()=>contactApps.contactsHTML(contactPages.contacts),contact:contactHTML,settings:settingsHTML};

function renderFeaturedWidget() {
  const project = featuredProjects[0];
  const widget = $('#desktop-project-widget');
  const artwork = project?.image || project?.badge;
  widget.hidden = !artwork;
  if (!artwork) return;
  widget.dataset.project = project.id;
  widget.innerHTML = `<img src="assets/${artwork}" alt="" decoding="async"><span>${project.name}</span>`;
}

function renderDock() {
 const artwork={home:'site-icon-192.png',projects:'folder.png',about:'contacts.jpg',notes:'notes.jpg',phone:'phone.jpg',contacts:'contacts.jpg',contact:'mail.jpg',settings:'settings.png',github:'github.jpg',linkedin:'linkedin.jpg'};
 $('#dock').innerHTML=['home','projects','notes','phone','contacts','contact','divider','github','linkedin','settings'].map(id=>{
  if(id==='divider')return '<span class="dock-divider" aria-hidden="true"></span>';
  const social=socialProfiles[id],label=social?social.label:appInfo(id).label;
  const contents=`<span class="dock-tooltip">${label}</span><img class="dock-icon" src="${id === 'home' ? 'assets/' : 'assets/ios27/'}${artwork[id]}" alt="" width="56" height="56"><span class="dock-active"></span>`;
  return social?`<a class="dock-item" href="${social.url}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${contents}</a>`:`<button class="dock-item" data-app="${id}" data-open="${id}" aria-label="${label}">${contents}</button>`;
 }).join('');updateDock();
}

function updateDock() {
  $$('[data-app]', $('#dock')).forEach(button=>{
    const win = windows.get(button.dataset.app);
    button.classList.toggle('is-open', !!win);
    button.classList.toggle('is-minimized', !!win && win.hidden);
    button.setAttribute('aria-expanded', String(!!win && !win.hidden));
  });
}

function frontWindow(win) {
  $$('.app-window').forEach(w=>w.classList.remove('is-front'));
  win.classList.add('is-front');
  win.style.zIndex = ++zIndex;
  activeApp = win.dataset.app;
  $('.current-app').textContent = appInfo(activeApp).label;
  
  updateDock();
}

function setNextFront() {
  const visible = [...windows.values()].filter(w=>!w.hidden && !w.classList.contains('closing'));
  const top = visible.sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0];
  if (top) { frontWindow(top); top.focus({preventScroll:true}); }
  else { activeApp='home';$('.current-app').textContent=appInfo('home').label;$('.desktop-widgets').inert=false;$('.desktop-shortcuts').inert=false;$('#workspace').focus({preventScroll:true}); }
}

function openApp(id, options = {}) {
  if (!appInfo(id)) return;
  $('#system-menu').hidden=true;
  $('#brand-menu').setAttribute('aria-expanded','false');
  let win = windows.get(id);
  if (win) {
    win.hidden=false;win.inert=false;win.classList.remove('minimizing');
    if(options.render) renderWindow(id);
    frontWindow(win); win.focus({preventScroll:true}); return;
  }
  const info=appInfo(id);
  win=document.createElement('section');
  win.className='app-window';win.dataset.app=id;win.tabIndex=-1;
  win.setAttribute('role','dialog');win.setAttribute('aria-labelledby',`title-${id}`);
  win.innerHTML=`<header class="window-bar"><div class="traffic-lights"><button class="close" data-window-action="close" aria-label="${t('Pencereyi kapat','Close window')}"><span>×</span></button><button class="minimize" data-window-action="minimize" aria-label="${t('Pencereyi küçült','Minimize window')}"><span>−</span></button><button class="maximize" data-window-action="maximize" aria-label="${t('Pencereyi büyüt','Maximize window')}"><span>+</span></button></div><span class="window-title" id="title-${id}">${icon(info.icon)}${info.label}</span><div class="window-utility"><button data-search-trigger aria-label="${t('Ara','Search')}">${icon('search')}</button></div></header><div class="window-body">${renderers[id]()}</div><footer class="window-status"><span>${icon(info.icon)}<span>${t('Mete’nin kişisel alanı','Mete’s personal space')}</span></span><span><i class="status-dot"></i>${t('Merakla üretildi.','Made with curiosity.')}</span></footer>`;
  const visibleCount=[...windows.values()].filter(w=>!w.hidden).length;
  if(visibleCount && innerWidth>700){win.style.translate=`${Math.min(visibleCount,3)*14}px ${Math.min(visibleCount,3)*12}px`;}
  $('#windows').append(win); windows.set(id,win); setupDrag(win);frontWindow(win);win.focus({preventScroll:true});
}

function renderWindow(id) {
  const win=windows.get(id);if(!win)return;
  const body=$('.window-body',win); const scroll=$('.window-content',body)?.scrollTop || 0;
  const wasReading=$('.notes-layout',body)?.classList.contains('reading-note');
  body.innerHTML=renderers[id]();
  if(id==='notes' && wasReading) $('.notes-layout',body).classList.add('reading-note');
  if($('.window-content',body)) $('.window-content',body).scrollTop=scroll;
}

function closeWindow(id) {
  const win=windows.get(id);if(!win)return;
  windows.delete(id);win.inert=true;win.classList.add('closing');
  setTimeout(()=>win.remove(),180);setNextFront();updateDock();
}

function minimizeWindow(id) {
  const win=windows.get(id);if(!win)return;
  win.classList.add('minimizing');win.inert=true;
  setTimeout(()=>{if(!win.classList.contains('minimizing'))return;win.hidden=true;setNextFront();updateDock();},240);
}

function maximizeWindow(win) {win.classList.toggle('maximized');frontWindow(win);}

function setupDrag(win) {
  const bar=$('.window-bar',win);
  bar.addEventListener('dblclick',event=>{if(!event.target.closest('button')) maximizeWindow(win);});
  bar.addEventListener('pointerdown',event=>{
    if(event.button!==0 || event.target.closest('button') || win.classList.contains('maximized'))return;
    const start=win.getBoundingClientRect(),workspace=$('#workspace').getBoundingClientRect();
    const dx=event.clientX-start.left,dy=event.clientY-start.top;
    frontWindow(win);win.style.translate='none';
    win.style.left=`${start.left-workspace.left}px`;win.style.top=`${start.top-workspace.top}px`;
    bar.setPointerCapture(event.pointerId);
    const move=e=>{
      win.style.left=`${Math.max(-win.offsetWidth+150,Math.min(workspace.width-150,e.clientX-workspace.left-dx))}px`;
      win.style.top=`${Math.max(0,Math.min(workspace.height-140,e.clientY-workspace.top-dy))}px`;
    };
    const end=()=>{bar.removeEventListener('pointermove',move);bar.removeEventListener('pointerup',end);bar.removeEventListener('pointercancel',end);};
    bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
  });
  win.addEventListener('pointerdown',()=>{if(!win.classList.contains('is-front'))frontWindow(win);});
}

function updateClock() {
 const date=new Date(),locale=language==='tr'?'tr-TR':'en-GB',zone={timeZone:'Europe/Istanbul'};
 const format=options=>new Intl.DateTimeFormat(locale,{...zone,...options}).format(date);
 const time=format({hour:'2-digit',minute:'2-digit',hour12:false});
 $('#lock-time').textContent=time;
 $('#widget-day').textContent=format({day:'numeric'});
 $('#widget-date').textContent=format({weekday:'long',day:'numeric',month:'short'});
 $('#lock-date').textContent=format({weekday:'long',day:'numeric',month:'long'});
 $('#menu-time').textContent=format({day:'numeric',month:'short',weekday:'short'})+' '+time;
 const weekday=new Intl.DateTimeFormat('en-US',{...zone,weekday:'short'}).format(date);
 const today=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(weekday);
 $('#widget-week').innerHTML=(language==='tr'?['P','S','Ç','P','C','C','P']:['M','T','W','T','F','S','S']).map((day,i)=>`<span class="${i===today?'today':''}">${day}</span>`).join('');
}

function applyAppearance() {
  document.body.dataset.theme=theme;document.documentElement.style.setProperty('--glass-alpha',String(.38+Number(readSetting('glass','42'))*.004));
  $('#theme-toggle').innerHTML=icon(theme==='dark'?'moon':'sun');
  $('#theme-toggle').setAttribute('aria-label',theme==='dark'?t('Gündüz görünümünü aç','Switch to day mode'):t('Gece görünümünü aç','Switch to night mode'));
  $('meta[name="theme-color"]').content=theme==='dark'?'#33231b':'#5c4438';
}

function setTheme(value) {theme=value;saveSetting('theme',theme);applyAppearance();renderWindow('settings');}
function setLanguage(value) {
  language=value;saveSetting('language',language);document.documentElement.lang=language;
  $$('[data-i18n]').forEach(el=>{const value=copy[el.dataset.i18n];if(value)el.innerHTML=value[language==='tr'?0:1];});
  $('#language-toggle').textContent=language.toUpperCase();$('#language-toggle').setAttribute('aria-label',t('Switch to English','Türkçeye geç'));
  $('#spotlight-trigger').setAttribute('aria-label',t('Ara','Search'));
  $('#spotlight-input').placeholder=t('Bir proje veya uygulama ara…','Search projects or apps…');
  $('#spotlight-input').setAttribute('aria-label',t('Masaüstünde ara','Search desktop'));
  windows.forEach((win,id)=>{renderWindow(id);$('#title-'+id,win).innerHTML=`${icon(appInfo(id).icon)}${appInfo(id).label}`;const labels={close:t('Pencereyi kapat','Close window'),minimize:t('Pencereyi küçült','Minimize window'),maximize:t('Pencereyi büyüt','Maximize window')};$$('[data-window-action]',win).forEach(b=>b.setAttribute('aria-label',labels[b.dataset.windowAction]));$('.window-status',win).innerHTML=`<span>${icon(appInfo(id).icon)}<span>${t('Mete’nin kişisel alanı','Mete’s personal space')}</span></span><span><i class="status-dot"></i>${t('Merakla üretildi.','Made with curiosity.')}</span>`;$('[data-search-trigger]',win).setAttribute('aria-label',t('Ara','Search'));});
  $('.current-app').textContent=appInfo(activeApp).label;
  renderDock();renderFeaturedWidget();updateClock();applyAppearance();
  if($('#spotlight').open)renderSpotlight();
}

function showToast(message) {clearTimeout(toastTimeout);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimeout=setTimeout(()=>$('#toast').classList.remove('visible'),2800);}

function renderSpotlight() {
  const q=$('#spotlight-input').value.trim().toLocaleLowerCase(language==='tr'?'tr-TR':'en-US');
  const apps=['home','projects','about','notes','phone','contacts','contact','settings'].map(id=>({type:'app',id,name:appInfo(id).label,icon:appInfo(id).icon,subtitle:t('Uygulama','Application')}));
  const all=[...apps,...projects.map(p=>({type:'project',id:p.id,name:p.name,icon:p.icon,subtitle:p.stack}))];
  spotlightItems=all.filter(item=>`${item.name} ${item.subtitle}`.toLocaleLowerCase(language==='tr'?'tr-TR':'en-US').includes(q)).slice(0,q?10:6);
  spotlightIndex=Math.min(spotlightIndex,Math.max(0,spotlightItems.length-1));
  $('#spotlight-results').innerHTML=spotlightItems.length ? spotlightItems.map((item,i)=>`<button class="spotlight-result ${i===spotlightIndex?'active':''}" id="spotlight-result-${i}" data-spotlight-result="${i}">${icon(item.icon)}<span>${item.name}</span><small>${item.subtitle}</small>${icon('chevron')}</button>`).join('') : `<div class="empty-state">${t('Bir sonuç bulunamadı.','No results found.')}</div>`;
}

function openSpotlight() {if(!$('#lock-screen').hidden)return;previousSpotlightFocus=document.activeElement;$('#spotlight-input').value='';spotlightIndex=0;renderSpotlight();$('#spotlight').showModal();$('#spotlight-input').focus();}
function selectSpotlight(index) {const item=spotlightItems[index];if(!item)return;previousSpotlightFocus=null;$('#spotlight').close();if(item.type==='project'){selectedProject=item.id;openApp('projects',{render:true});}else openApp(item.id);}

function lockScreen() {
  if($('#spotlight').open)$('#spotlight').close();
  $('#system-menu').hidden=true;$('#brand-menu').setAttribute('aria-expanded','false');
  $('#lock-screen').classList.remove('unlocking');$('#lock-screen').hidden=false;
  $('#workspace').inert=true;$('#dock').inert=true;$('.menubar').inert=true;
  $('#lock-screen').tabIndex=-1;$('#lock-screen').focus({preventScroll:true});
}

function unlockScreen() {
  $('#lock-screen').classList.add('unlocking');
  $('#workspace').inert=false;$('#dock').inert=false;$('.menubar').inert=false;
  setTimeout(()=>{$('#lock-screen').hidden=true;$('#lock-screen').classList.remove('unlocking');setNextFront();},500);
  try {sessionStorage.setItem('mete-os:unlocked','yes');}catch{}
}

document.addEventListener('click',event=>{
  const target=event.target.closest('button,a');if(!target)return;
  if(contactApps.handleClick(event,{openCard:app=>{contactPages[app]='card';renderWindow(app);},back:app=>{contactPages[app]='root';renderWindow(app);},refresh:app=>renderWindow(app)}))return;
  if(target.dataset.open){if(target.dataset.open==='projects')selectedProject=null;openApp(target.dataset.open,{render:target.dataset.open==='projects'});return;}
  if(target.dataset.project){selectedProject=target.dataset.project;openApp('projects',{render:true});$('.window-content',windows.get('projects')).scrollTop=0;return;}
  if(target.dataset.windowAction){const win=target.closest('.app-window');const action=target.dataset.windowAction;if(action==='close')closeWindow(win.dataset.app);else if(action==='minimize')minimizeWindow(win.dataset.app);else maximizeWindow(win);return;}
  if(target.dataset.filter){projectFilter=target.dataset.filter;$$('[data-filter]',windows.get('projects')).forEach(b=>{b.classList.toggle('active',b.dataset.filter===projectFilter);b.setAttribute('aria-pressed',String(b.dataset.filter===projectFilter));});$('#projects-grid').innerHTML=projectCardsHTML();return;}
  if(target.dataset.note!==undefined){selectedNote=Number(target.dataset.note);const win=windows.get('notes');$('.note-content',win).innerHTML=noteBodyHTML();$('.note-content',win).scrollTop=0;$('.notes-layout',win).classList.add('reading-note');$$('[data-note]',win).forEach(b=>b.classList.toggle('active',Number(b.dataset.note)===selectedNote));return;}
  if(target.dataset.external && target.tagName!=='A'){const profile=socialProfiles[target.dataset.external];if(profile)window.open(profile.url,'_blank','noopener,noreferrer');return;}
  if(target.dataset.themeOption){setTheme(target.dataset.themeOption);return;}
  if(target.dataset.language){setLanguage(target.dataset.language);return;}
  if(target.dataset.searchTrigger!==undefined){openSpotlight();return;}
  if(target.dataset.spotlightResult!==undefined){selectSpotlight(Number(target.dataset.spotlightResult));return;}
  if(target.id==='back-projects'){selectedProject=null;renderWindow('projects');return;}
  if(target.id==='back-notes'){$('.notes-layout',windows.get('notes')).classList.remove('reading-note');return;}
  if(target.id==='brand-menu'){const menu=$('#system-menu');menu.hidden=!menu.hidden;target.setAttribute('aria-expanded',String(!menu.hidden));return;}
  if(target.id==='language-toggle'){setLanguage(language==='tr'?'en':'tr');return;}
  if(target.id==='theme-toggle'){setTheme(theme==='dark'?'light':'dark');return;}
  if(target.id==='spotlight-trigger'){openSpotlight();return;}
  if(target.id==='lock-trigger'){lockScreen();return;}
  if(target.id==='unlock-button'){unlockScreen();return;}
  if(target.id==='copy-email'){copyEmail();return;}
  if(target.id==='download-note'){const note=$('#visitor-note')?.value||'';const url=URL.createObjectURL(new Blob([note],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='mete-os-notum.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
});

document.addEventListener('pointerdown',event=>{if(!event.target.closest('#system-menu')&&!event.target.closest('#brand-menu')){$('#system-menu').hidden=true;$('#brand-menu').setAttribute('aria-expanded','false');}});
document.addEventListener('input',event=>{
  if(contactApps.handleInput(event))return;
  if(event.target.id==='desktop-glass'){saveSetting('glass',event.target.value);applyAppearance();}
  if(event.target.id==='project-search'){projectSearch=event.target.value;$('#projects-grid').innerHTML=projectCardsHTML();}
  if(event.target.id==='spotlight-input'){spotlightIndex=0;renderSpotlight();}
  if(event.target.id==='visitor-note'){const saved=saveSetting('visitor-note',event.target.value);$('#local-note-status').textContent=saved?t('Bu tarayıcıya kaydedildi. Site sahibine gönderilmez.','Saved in this browser. Not sent to the site owner.'):t('Bu tarayıcıda kayıt kullanılamıyor. Notunu indirme düğmesiyle saklayabilirsin.','Storage is unavailable. Use the download button to keep your note.');}
});

document.addEventListener('keydown',event=>{
  if(!$('#lock-screen').hidden){if(event.key==='Enter'||event.key===' '){event.preventDefault();unlockScreen();}return;}
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();if($('#spotlight').open)$('#spotlight').close();else openSpotlight();return;}
  if($('#spotlight').open){
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();spotlightIndex=Math.max(0,Math.min(spotlightItems.length-1,spotlightIndex+(event.key==='ArrowDown'?1:-1)));renderSpotlight();$('#spotlight-result-'+spotlightIndex)?.scrollIntoView({block:'nearest'});}
    if(event.key==='Enter'){event.preventDefault();selectSpotlight(spotlightIndex);}
    return;
  }
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='w'){event.preventDefault();closeWindow(activeApp);return;}
  if(event.key==='Escape'){event.preventDefault();if(!$('#system-menu').hidden){$('#system-menu').hidden=true;$('#brand-menu').focus();}else if(windows.has(activeApp)&&!windows.get(activeApp).hidden)closeWindow(activeApp);}
});

$('#spotlight').addEventListener('click',event=>{if(event.target===$('#spotlight')){const rect=$('#spotlight').getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)$('#spotlight').close();}});
$('#spotlight').addEventListener('close',()=>{if(previousSpotlightFocus?.isConnected)previousSpotlightFocus.focus({preventScroll:true});});
let lockTouchY=null;
$('#lock-screen').addEventListener('pointerdown',event=>{lockTouchY=event.clientY;});
$('#lock-screen').addEventListener('pointerup',event=>{if(lockTouchY!==null&&lockTouchY-event.clientY>60)unlockScreen();lockTouchY=null;});
$('#lock-screen').addEventListener('pointercancel',()=>{lockTouchY=null;});

async function copyEmail() {
  try {await navigator.clipboard.writeText('metealp85@gmail.com');showToast(t('E-posta adresi kopyalandı.','Email address copied.'));}
  catch {showToast(t('E-posta: metealp85@gmail.com','Email: metealp85@gmail.com'));}
}

let resizeFrame;
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{
 windows.forEach(win=>{
  win.inert=win.hidden;
  win.style.translate='none';
  const rect=win.getBoundingClientRect(),space=$('#workspace').getBoundingClientRect();
  if(rect.left<space.left||rect.right>space.right)win.style.left=`${Math.max(8,Math.min(rect.left-space.left,space.width-win.offsetWidth-8))}px`;
  if(rect.bottom>space.bottom-85||rect.top<space.top)win.style.top='12px';
 });
});});

applyAppearance();setLanguage(language);updateClock();setInterval(updateClock,15000);
openApp('home');

})();
