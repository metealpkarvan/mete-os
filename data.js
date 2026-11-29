const contactProfile=Object.freeze({givenName:'Mete Alp',familyName:'Karvan',fullName:'Mete Alp Karvan',email:'metealp85@gmail.com',phone:'+905443613186',phoneLabel:'+90 544 361 31 86',avatar:'assets/mete.jpg'});

const zaraExperience = {
  company: 'Zara / Inditex',
  role: ['Satış Danışmanı', 'Sales Consultant'],
  date: ['Mayıs 2026 - Devam ediyor', 'May 2026 - Present'],
  description: [
    'Müşterilere ürün seçimi ve kombin konusunda yardımcı oluyorum. Deneme kabinleri, ürün takviyesi ve mağaza düzeninde ekibe destek veriyorum.',
    'I help customers choose and style products and support fitting rooms, restocking, and store presentation.'
  ]
};

// Catalogue order puts active work and substantial projects first.
const projects = [
  {
    id: 'pano', name: 'Pano', category: 'mac', stack: 'Swift · SwiftUI · AppKit',
    icon: 'doc.text.fill', repo: 'pano', download: true, featured: true,
    badge: 'projects/pano.png', image: 'projects/pano-preview.png',
    description: ['macOS için yerel pano geçmişi.', 'Local clipboard history for macOS.'],
    detail: ['Menü çubuğunda çalışan Pano; metin, bağlantı, görsel, PDF ve dosyaları cihazda saklar. Arama ve tür filtreleriyle geçmişi tarayabilir, öğeleri sabitleyebilir ve seçtiğin öğeyi klavyeyle etkin uygulamaya yapıştırabilirsin. macOS 14 ve üzerini destekler.', 'A menu bar app that stores clipboard history for text, links, images, PDFs and files on the Mac. Search and filter history, pin items, and paste a selected item into the active app from the keyboard. Supports macOS 14 and later.']
  },
  {
    id: 'bandroute', name: 'BandRoute', category: 'web', stack: 'JavaScript · Python',
    icon: 'doc.text.fill', repo: 'bandroute-ielts', live: true, featured: true,
    badge: 'projects/bandroute.png',
    description: ['Türkçe yönlendirmeli IELTS hazırlığı.', 'IELTS preparation with Turkish guidance.'],
    detail: ['Academic ve General Training için dersler, süreli alıştırmalar, Listening kayıtları ve tekrar planı. IELTS içeriğinin yanında iş ortamlarına göre sektörel İngilizce rotaları var.', 'Lessons, timed exercises, listening practice and review plans for Academic and General Training. The site also offers English courses tailored to specific workplaces.']
  },
  {
    id: 'sahne', name: 'Sahne', category: 'web', stack: 'JavaScript · Node.js · PostgreSQL',
    icon: 'play.fill', repo: 'sahne-dizi-kesif', live: 'https://sahne-dizi-kesif.vercel.app/', featured: true,
    badge: 'projects/sahne.png',
    description: ['Türkçe dizi keşfi ve izleme günlüğü.', 'TV discovery and a watch journal in Turkish.'],
    detail: ['Filtrelenebilir bir dizi kataloğu, kişisel öneriler, izleme listeleri ve bölüm takibi. Kullanıcılar dizi sayfalarında topluluk sohbetlerine katılabiliyor.', 'A searchable TV catalogue with personalized recommendations, watchlists and episode tracking. Viewers can join discussions on show pages.']
  },
  {
    id: 'astral', name: 'Astral', category: 'web', stack: 'Next.js · TypeScript · PostgreSQL',
    icon: 'star.fill', repo: 'astral', live: 'https://astral-inky.vercel.app/',
    badge: 'projects/astral.png',
    description: ['Türkçe doğum haritası, tarot ve astroloji.', 'Birth charts, tarot and astrology in Turkish.'],
    detail: ['Doğum haritası, astrokartografi ve tarot okumalarını tek yerde toplayan mobil uyumlu uygulama. Arkadaş profilleri üzerinden haritalar karşılaştırılabiliyor.', 'A responsive app for birth charts, astrocartography and tarot. Compare charts through friend profiles.']
  },
  {id:'receipt',name:'Run Receipt',category:'dev',stack:'Swift · JavaScript · Node.js',icon:'code',repo:'run-receipt',download:true,live:true,bg:'#ddd7bc',ink:'#766f40',description:['AI oturumlarını yerel olarak incele.','Inspect your AI sessions locally.'],detail:['Codex ve Claude araç çağrılarını yerelde inceleyen; seçili kanıtları Markdown veya JSON fişlerine dönüştüren geliştirici aracı. Mac uygulaması, bağımsız HTML ve CLI seçenekleri bulunur.','Inspect Codex and Claude tool calls locally and export selected evidence as Markdown or JSON receipts. Available as a Mac app, standalone HTML and CLI.']},
  {
    id: 'sor-fm', name: 'sor.fm', category: 'web', stack: 'React · Vite · PostgreSQL',
    icon: 'message.fill', repo: 'sor-fm', live: 'https://sor-fm.vercel.app/',
    badge: 'projects/sor-fm.svg',
    description: ['Mobil öncelikli soru-cevap prototipi.', 'A mobile-first Q&A prototype.'],
    detail: ['Profil, gizli hesap ve takip onayı özellikleriyle mobil soru-cevap deneyimi. Hesap ve takip ilişkileri sunucuda saklanıyor. Soru ve cevap akışı tarayıcıda çalışan bir demo.', 'A mobile Q&A experience with profiles, private accounts and follow approvals. Accounts and follows persist on the server. The Q&A feed is a browser-local demo.']
  },
  {id:'patch',name:'Patch Atlas',category:'web',stack:'JavaScript · Local-first',art:'patch',icon:'code',repo:'patch-atlas',live:true,image:'patch-atlas.png',description:['Kod değişikliklerine daha yakından bak.','A closer look at your code changes.'],detail:['Bir diff yapıştır; dosyalar arasında gezin, kontrol listelerini doldur ve inceleme notlarını dışa aktar. Değişiklikleri gözden geçirirken düşüncelerini tek yerde tutmak için geliştirildi.','Paste a diff, navigate its files, complete review checklists and export your notes. Built to keep review evidence and decisions together.']},
  {id:'serit',name:'Şerit',category:'mac',stack:'Swift · AppKit',icon:'note',repo:'touch-bar-post',download:true,bg:'#c3d1dc',ink:'#4a687e',description:['Notlar, duyurular ve hatırlatmalar.','Notes, announcements and reminders.'],detail:['Touch Bar için kaydırılabilir metinler, saklanan notlar ve hatırlatmalar. Seçili mesajını ve şerit genişliğini hatırlayan küçük bir Mac yardımcısı.','Scrolling announcements, saved notes and reminders for the Touch Bar, with remembered selections and adjustable strip width.']},
  {id:'loom',name:'Link Loom',category:'web',stack:'JavaScript · Local-first',icon:'folder',repo:'link-loom',live:true,bg:'#cbd8cc',ink:'#59705b',description:['Bağlantılarına düzenli bir yuva.','A tidy home for your links.'],detail:['Bağlantıları koleksiyonlarda topla, ara ve takip parametrelerini temizle. Yerel verileri taşınabilir yedeklerle sakla; yer imlerini veya Markdown listesini dışa aktar.','Collect and search links, clean tracking parameters and keep local data safe with portable backups. Export bookmarks or Markdown.']},
  {id:'arcade',name:'Touch Bar Arcade',category:'mac',stack:'Swift · AppKit',icon:'grid',repo:'touch-bar-arcade',download:true,bg:'#384d58',ink:'#e0c584',description:['Küçük ekran. Küçük büyük oyunlar.','Small screen. Big little games.'],detail:['MacBook Pro Touch Bar için üç özgün mini oyun. Touch Bar olmayan Mac’lerde de pencere içi kontrollerle oynanabilir.','Three original mini games for the MacBook Pro Touch Bar, with playable window controls for other Macs.']},
  {id:'capsule',name:'Context Capsule',category:'web',stack:'JavaScript · Local-first',icon:'briefcase',repo:'context-capsule',live:true,bg:'#d4cde0',ink:'#746084',description:['Konuşmalar arasında bağlamı koru.','Keep context between conversations.'],detail:['AI konuşmalarındaki hedefleri, kararları ve önemli notları taşınabilir kartlarda sakla. Sabitlenen kartlar ve karakter bütçesiyle bağlamı derle.','Keep goals, decisions and important notes from AI conversations in portable cards, with pinned context and a character budget.']},
  {id:'later',name:'Later Lane',category:'web',stack:'JavaScript · Local-first',icon:'note',repo:'later-lane',live:true,bg:'#e0cfb8',ink:'#94734c',description:['Sonra okuyacaklarına küçük bir alan.','A little space for your reading queue.'],detail:['Zaman bütçene göre en fazla üç bağlantıdan oluşan bir okuma tepsisi. Okuma niyetini ve sonrasında öğrendiklerini kaydet.','A reading tray of up to three links selected around a time budget. Capture your intention and takeaways.']},
  {id:'harbor',name:'Reply Harbor',category:'web',stack:'JavaScript · Local-first',icon:'mail',repo:'reply-harbor',live:true,bg:'#bcd3d1',ink:'#4b7c78',description:['Yanıtlarına biraz düşünme alanı aç.','Give your replies room to breathe.'],detail:['Zaman ve enerji bütçesine göre küçük konuşma grupları, düzenlenebilir yanıt taslakları ve takvim takipleri.','Small conversation batches, editable reply drafts and calendar follow-ups within a time and energy budget.']},
  {id:'veil',name:'Veil Paste',category:'web',stack:'JavaScript · Local-first',icon:'lock',repo:'veil-paste',live:true,bg:'#cecfc2',ink:'#70715b',description:['Paylaşmadan önce özel alanları gizle.','Mask private fields before sharing.'],detail:['Seçtiğin özel alanlara tutarlı takma adlar ver ve bilinen değerleri yerelde geri yükle. Paylaşılacak metni gözden geçirmek için küçük bir araç.','Apply consistent aliases to selected private fields, with local restoration of known values. A small tool for reviewing text before sharing.']},
  {id:'claim',name:'Claim Lantern',category:'web',stack:'JavaScript · Local-first',icon:'sun',repo:'claim-lantern',live:true,bg:'#eee0b5',ink:'#ac8339',description:['İddiaları kaynaklarıyla birlikte incele.','Review claims alongside their sources.'],detail:['İddiaları, kaynak alıntılarını ve kendi değerlendirmelerini bir arada tut. Bir yanıtı paylaşmadan önce manuel inceleme yap.','Keep claims, source excerpts and your own review judgments together before sharing an answer.']},
  {id:'return',name:'Return Ticket',category:'web',stack:'JavaScript · Local-first',icon:'back',repo:'return-ticket',live:true,bg:'#dfc9c4',ink:'#9f6e63',description:['Yarım bıraktığın işe dönüş bileti.','A ticket back to interrupted work.'],detail:['Görev kontrol noktaları, bir sonraki somut adım ve kısa bir odak zamanlayıcısıyla kaldığın yerden devam et.','Resume interrupted work with task checkpoints, one concrete next action and a short focus timer.']},
  {id:'trial',name:'Trial Tally',category:'web',stack:'JavaScript · Local-first',icon:'calendar',repo:'trial-tally',live:true,bg:'#d2d9e4',ink:'#6c7b94',description:['Deneme aboneliklerini gözden kaçırma.','Keep your trial decisions in sight.'],detail:['Deneme aboneliklerinin karar tarihleri, makbuz notları ve takvim dışa aktarımı. Kararını vermeden önce bilgileri tek yerde topla.','Trial subscription decision dates, receipt notes and calendar export. Keep the information together before deciding.']},
  {id:'ship',name:'Ship Notes',category:'dev',stack:'Python · CLI',icon:'code',repo:'ship-notes',bg:'#cbd1c3',ink:'#5d6e50',description:['Gerçek commit’lerden anlaşılır notlara.','Real commits, readable progress notes.'],detail:['Gerçek Git geçmişini okuyarak Markdown veya JSON ilerleme notları oluşturan çevrimdışı Python komut satırı aracı.','An offline Python CLI that turns real Git history into readable Markdown or JSON progress notes.']},
  {id:'pati',name:'Pati Cepte',category:'mac',stack:'Swift · AppKit',art:'pati',icon:'paw',repo:'touch-bar-pet',download:true,image:'pati-cepte.png',description:['Touch Bar’da yaşayan küçük bir dost.','A little friend living on your Touch Bar.'],detail:['Bir kalıcı evcil hayvan, değiştirilebilir dünyalar, maceralar ve mini oyunlar. Yerel kayıt ve kurtarma desteğiyle, Mac’in küçük ekranına karakter katan bir uygulama.','A persistent pet, changeable worlds, adventures and mini games. A native app that brings character to the Mac’s little screen, with local saves and recovery.']},
  {id:'handwriting',name:'El Yazısı Uygulaması',category:'research',stack:'.NET MAUI · TÜBİTAK 2209/A',icon:'note',bg:'#e4d9c4',ink:'#9a8055',description:['Teknolojiyle öğrenmeye küçük bir katkı.','A small contribution to learning.'],detail:['TÜBİTAK 2209/A kapsamında yürüttüğüm, birinci sınıf öğrencilerinin el yazısı becerilerine yönelik mobil uygulama projesi. Çizgili etkinlikler, oyunlaştırma ve başarı takibi; öğretmen ve öğrenci geri bildirimleriyle yapılan pilot çalışmalarla geliştirildi.','A TÜBİTAK 2209/A-supported mobile application project I led to improve first-grade handwriting skills. Guided-line activities, gamification and success tracking were refined through pilot testing with teacher and student feedback.'],research:true}
];

const featuredProjects = projects.filter(project => project.featured);

function projectDemoURL(project) {
  if (typeof project.live === 'string') return project.live;
  return project.live ? `https://metealpkarvan.github.io/${project.repo}/` : '';
}


function noteData(t) {
  return [
    {title:t('Önce ihtiyaç, sonra kod.','The need comes before the code.'),date:t('Çalışma notları · 001','Working notes · 001'),excerpt:t('Küçük bir sorunu iyi çözmek.','Solving a small problem well.'),body:`<p>${t('Projelerimin ortak noktası, gündelik hayattaki küçük bir ihtiyaca odaklanmaları. Bir bağlantıyı kaybetmemek, yarım kalan işe dönebilmek, değişen kodu daha rahat okuyabilmek…','My projects have a common thread: an everyday need. Keeping a link safe, returning to interrupted work, reading a code change more comfortably…')}</p><blockquote>${t('Küçük ama gerçekten<br>işe yarayan bir şey.','Something small.<br>Something useful.')}</blockquote><p>${t('Bir fikri anlaşılır bir ilk sürüme dönüştürmek; ardından deneyerek, geri bildirim alarak ve ayrıntıları iyileştirerek ilerlemek. GitHub profilimdeki projelere bu gözle bakabilirsin.','Turn an idea into a clear first version. Then try it, listen to feedback and refine the details. That is a useful way to explore the projects on my GitHub profile.')}</p>`},
    {title:t('Veri sende kalsın.','Keep your data close.'),date:t('Çalışma notları · 002','Working notes · 002'),excerpt:t('Yerel kayıtlar, taşınabilir yedekler.','Local records, portable backups.'),body:`<p>${t('Tarayıcı araçlarımın çoğu hesap açmadan çalışıyor. Notlar, bağlantılar ve çalışma kayıtları yerel olarak saklanıyor; taşınabilir dışa aktarımlar ise veriyi bir uygulamaya bağımlı bırakmıyor.','Most of my browser tools work without an account. Notes, links and work records stay local, while portable exports keep the data independent of one application.')}</p><blockquote>${t('İyi bir araç, verini<br>sana bırakır.','A useful tool leaves<br>your data with you.')}</blockquote><p>${t('Link Loom, Context Capsule ve Return Ticket bu yaklaşımın farklı örnekleri. Bu masaüstündeki “Sana ait bir not” da yalnız kullandığın tarayıcıda saklanır.','Link Loom, Context Capsule and Return Ticket explore different parts of this approach. “A note of your own” on this desktop also stays only in your browser.')}</p>`},
    {title:t('Kodun ötesinde.','Beyond the code.'),date:t('Çalışma notları · 003','Working notes · 003'),excerpt:t('Teknoloji, eğitim ve insan.','Technology, education and people.'),body:`<p>${t('BÖTE geçmişim, teknolojiye öğrenme ve kullanıcı deneyimi tarafından da bakmamı sağlıyor. TÜBİTAK projemde öğrenciler ve öğretmenlerle yapılan pilot çalışmalar, uygulamanın geliştirilmesine yön verdi.','My background in educational technology adds learning and user experience to the way I think about software. In my TÜBİTAK project, pilot work with students and teachers helped guide development.')}</p><blockquote>${t('Ekranın diğer tarafında<br>bir insan var.','There is a person<br>on the other side.')}</blockquote><p>${t('Bir eğitim etkinliği, küçük bir Mac oyunu veya geliştirici aracı: kullanımın anlaşılır olması ve gerçek ihtiyaca karşılık gelmesi hepsinin ortak noktası.','A learning activity, a tiny Mac game or a developer tool: understandable interactions and an everyday purpose connect them.')}</p>`},
    {title:t('Sana ait bir not','A note of your own'),date:t('Yalnız bu tarayıcıda','Only in this browser'),excerpt:t('Bir fikir bırak. Burada seni beklesin.','Leave an idea here for yourself.'),personal:true}
  ];
}

