/* Shared Phone and Contacts views for the iPhone and Mac shells. */
function createContactApps({t,escapeHTML}) {
  const person=contactProfile;
  let phoneTab='calls',dialNumber='',contactQuery='';
  const glyph=name=>`<span class="cc-symbol" style="--cc-symbol:url('assets/ios27/symbols/${name}.png')" aria-hidden="true"></span>`;
  const myCard=()=>t('Kartım','My Card');
  const avatar=(extra='')=>`<img class="cc-avatar ${extra}" src="${person.avatar}" alt="" width="64" height="64">`;
  const cardButton=(compact=false)=>`<button class="cc-my-card ${compact?'cc-compact':''}" data-contact-card>${avatar()}<span><b>${person.fullName}</b><small>${myCard()}</small></span>${glyph('chevron.right')}</button>`;
  const contactResults=()=>{
    const query=contactQuery.trim().toLocaleLowerCase().replace(/\s/g,'');
    const matches=[person.fullName,person.email,person.phone,person.phoneLabel].some(value=>value.toLocaleLowerCase().replace(/\s/g,'').includes(query));
    return matches?`${cardButton()}<div class="cc-letter">M</div><button class="cc-contact-row" data-contact-card><span>Mete Alp <b>Karvan</b></span></button><p class="cc-contact-count">1 ${t('kişi','contact')}</p>`:`<div class="cc-empty">${glyph('person.crop.circle')}<h2>${t('Sonuç Yok','No Results')}</h2></div>`;
  };
  const searchField=()=>`<label class="cc-search">${glyph('magnifyingglass')}<input type="search" data-contact-search autocomplete="off" value="${escapeHTML(contactQuery)}" placeholder="${t('Ara','Search')}" aria-label="${t('Rehberde ara','Search contacts')}"></label>`;
  const contactList=()=>`<div class="cc-scroll"><header class="cc-heading"><h1>${t('Kişiler','Contacts')}</h1></header><div class="cc-contact-results">${contactResults()}</div></div><div class="cc-search-wrap">${searchField()}</div>`;
  const contactCard=()=>`<div class="cc-scroll cc-card-scroll"><nav class="cc-card-nav"><button data-contact-back>${glyph('chevron.left')}${t('Kişiler','Contacts')}</button><button data-contact-save aria-label="${t('Kişi kartını indir','Download contact card')}">${glyph('square.and.arrow.up')}</button></nav><header class="cc-card-hero">${avatar()}<h1>${person.fullName}</h1><p>${myCard()}</p></header><div class="cc-quick-actions"><a href="sms:${person.phone}">${glyph('message.fill')}<span>${t('mesaj','message')}</span></a><a href="tel:${person.phone}">${glyph('phone.fill')}<span>${t('ara','call')}</span></a><a href="mailto:${person.email}">${glyph('envelope.fill')}<span>mail</span></a></div><div class="cc-fields"><a href="tel:${person.phone}" class="cc-field"><small>${t('cep','mobile')}</small><span>${person.phoneLabel}</span></a><a href="mailto:${person.email}" class="cc-field"><small>${t('e-posta','email')}</small><span>${person.email}</span></a></div><div class="cc-fields"><a class="cc-field" href="https://github.com/metealpkarvan" target="_blank" rel="noopener noreferrer"><small>GitHub</small><span>metealpkarvan ${glyph('arrow.up.right')}</span></a><a class="cc-field" href="https://www.linkedin.com/in/mete-alp-karvan/" target="_blank" rel="noopener noreferrer"><small>LinkedIn</small><span>Mete Alp Karvan ${glyph('arrow.up.right')}</span></a></div><div class="cc-fields"><button class="cc-save-card" data-contact-save>${t('Kişiyi Kaydet','Save Contact')}${glyph('arrow.down.to.line')}</button></div></div>`;
  const phoneTabs=()=>`<nav class="cc-phone-tabs" aria-label="${t('Telefon bölümleri','Phone sections')}">${[['calls','phone.fill',t('Aramalar','Calls')],['contacts','person.crop.circle',t('Kişiler','Contacts')],['keypad','circle.grid.3x3.fill',t('Klavye','Keypad')]].map(([id,symbol,title])=>`<button data-phone-tab="${id}" class="${phoneTab===id?'selected':''}" aria-pressed="${phoneTab===id}">${glyph(symbol)}<span>${title}</span></button>`).join('')}</nav>`;
  const calls=()=>`<div class="cc-scroll"><header class="cc-heading"><h1>${t('Aramalar','Calls')}</h1></header><h2 class="cc-section-title">${t('Favoriler','Favorites')}</h2>${cardButton(true)}<h2 class="cc-section-title cc-recents-heading">${t('Son Aramalar','Recents')}</h2><div class="cc-empty cc-no-calls">${glyph('phone.fill')}<h2>${t('Son Arama Yok','No Recent Calls')}</h2></div></div>`;
  const callHref=()=>dialNumber?'tel:'+dialNumber:'tel:';
  const keypad=()=>`<div class="cc-keypad"><label class="cc-dial-display"><span class="visually-hidden">${t('Telefon numarası','Phone number')}</span><input data-dial-input type="tel" inputmode="tel" autocomplete="off" maxlength="32" value="${escapeHTML(dialNumber)}" aria-label="${t('Telefon numarası','Phone number')}"></label><div class="cc-key-grid">${[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['*',''],['0','+'],['#','']].map(([number,letters])=>`<button data-dial-key="${number}" aria-label="${number}"><b>${number}</b><small>${letters||'&nbsp;'}</small></button>`).join('')}<span></span><a class="cc-call-button" data-dial-call href="${callHref()}" aria-label="${t('Numarayı ara','Call number')}" aria-disabled="${!dialNumber}" ${!dialNumber?'tabindex="-1"':''}>${glyph('phone.fill')}</a><button class="cc-delete-button" data-dial-delete aria-label="${t('Son rakamı sil','Delete last digit')}">${glyph('delete.left.fill')}</button></div></div>`;
  function contactsHTML(page='root') {return `<div class="contact-app cc-contacts" data-contact-app="contacts">${page==='card'?contactCard():contactList()}</div>`;}
  function phoneHTML(page='root') {return `<div class="contact-app cc-phone" data-contact-app="phone">${page==='card'?contactCard():`${phoneTab==='calls'?calls():phoneTab==='contacts'?contactList():keypad()}${phoneTabs()}`}</div>`;}
  function syncDial(root) {
    const input=root.querySelector('[data-dial-input]'),call=root.querySelector('[data-dial-call]');
    if(input)input.value=dialNumber;
    if(call){call.href=callHref();call.setAttribute('aria-disabled',String(!dialNumber));call.tabIndex=dialNumber?0:-1;}
  }
  function handleClick(event,{openCard,back,refresh}) {
    const button=event.target.closest('button,a'),root=button?.closest('[data-contact-app]');
    if(!root)return false;
    const app=root.dataset.contactApp;
    if(button.hasAttribute('data-contact-card')){openCard(app);return true;}
    if(button.hasAttribute('data-contact-back')){back(app);return true;}
    if(button.hasAttribute('data-contact-save')){
      const card=['BEGIN:VCARD','VERSION:3.0','N:'+person.familyName+';'+person.givenName+';;;','FN:'+person.fullName,'TEL;TYPE=CELL:'+person.phone,'EMAIL;TYPE=INTERNET:'+person.email,'URL:'+location.origin,'END:VCARD',''].join('\r\n');
      const url=URL.createObjectURL(new Blob([card],{type:'text/vcard;charset=utf-8'})),link=document.createElement('a');
      link.href=url;link.download='Mete-Alp-Karvan.vcf';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;
    }
    if(button.dataset.phoneTab){phoneTab=button.dataset.phoneTab;refresh(app);return true;}
    if(button.dataset.dialKey!==undefined){dialNumber=(dialNumber+button.dataset.dialKey).slice(0,32);syncDial(root);return true;}
    if(button.hasAttribute('data-dial-delete')){dialNumber=dialNumber.slice(0,-1);syncDial(root);return true;}
    if(button.hasAttribute('data-dial-call')){if(!dialNumber)event.preventDefault();return true;}
    return false;
  }
  function handleInput(event) {
    const field=event.target,root=field.closest('[data-contact-app]');
    if(!root)return false;
    if(field.hasAttribute('data-contact-search')){contactQuery=field.value;root.querySelector('.cc-contact-results').innerHTML=contactResults();return true;}
    if(field.hasAttribute('data-dial-input')){dialNumber=field.value.replace(/[^0-9+*#]/g,'').slice(0,32);syncDial(root);return true;}
    return false;
  }
  return {contactsHTML,phoneHTML,handleClick,handleInput};
}
