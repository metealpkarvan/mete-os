/* A draggable, keyboard-operable AssistiveTouch surface inside the phone shell. */
function createAssistiveTouch({container,t,onAction,onChange}) {
  const root=document.createElement('div');root.className='assistive-root';
  root.innerHTML='<button type="button" class="assistive-button" id="assistive-touch" aria-label="AssistiveTouch" aria-expanded="false" aria-controls="assistive-menu"><span aria-hidden="true"></span></button><button class="assistive-backdrop" aria-label="AssistiveTouch" hidden tabindex="-1"></button><section class="assistive-menu" id="assistive-menu" role="dialog" aria-modal="true" aria-label="AssistiveTouch" hidden></section>';
  container.append(root);
  const button=root.querySelector('.assistive-button'),menu=root.querySelector('.assistive-menu'),backdrop=root.querySelector('.assistive-backdrop');
  let opened=false,drag=null,idleTimer=0,suppressClickUntil=0,position={x:1,y:.66};
  try{const saved=JSON.parse(localStorage.getItem('mete-os:assistive-position'));if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y))position={x:Math.max(0,Math.min(1,saved.x)),y:Math.max(0,Math.min(1,saved.y))};}catch{}
  const glyph=name=>`<span class="sf" style="--symbol:url('assets/ios27/symbols/${name}.png')" aria-hidden="true"></span>`;
  function renderMenu(){
    const items=[['control','square.grid.2x2',t('Denetim Merkezi','Control Center')],['settings','gearshape.fill',t('Ayarlar','Settings')],['lock','lock.fill',t('Ekranı Kilitle','Lock Screen')],['switcher','square.on.square',t('Uygulamalar','App Switcher')],['home',null,t('Ana Ekran','Home')],['search','magnifyingglass',t('Ara','Search')]];
    menu.innerHTML=items.map(([action,symbol,label])=>`<button type="button" class="assistive-item assistive-${action}" data-assistive-action="${action}">${symbol?glyph(symbol):'<span class="assistive-home-icon" aria-hidden="true"></span>'}<span>${label}</span></button>`).join('');
    backdrop.setAttribute('aria-label',t('AssistiveTouch menüsünü kapat','Close AssistiveTouch menu'));
  }
  function limits(){
    const rect=container.getBoundingClientRect(),style=getComputedStyle(root),size=button.offsetWidth||46;
    const safe=side=>Math.max(8,parseFloat(style.getPropertyValue('--assistive-safe-'+side))||0);
    const left=safe('left'),top=safe('top');
    return {left,top,width:Math.max(0,rect.width-size-safe('right')-left),height:Math.max(0,rect.height-size-safe('bottom')-top)};
  }
  function place(){const box=limits();button.style.left=(box.left+position.x*box.width)+'px';button.style.top=(box.top+position.y*box.height)+'px';}
  function persist(){try{localStorage.setItem('mete-os:assistive-position',JSON.stringify(position));}catch{}}
  function wake(){clearTimeout(idleTimer);button.classList.remove('is-idle');if(!opened&&!drag)idleTimer=setTimeout(()=>button.classList.add('is-idle'),2800);}
  function close({focus=true}={}){
    if(!opened)return;opened=false;root.classList.remove('menu-open');menu.hidden=true;backdrop.hidden=true;button.setAttribute('aria-expanded','false');onChange?.();wake();if(focus)button.focus({preventScroll:true});
  }
  function open(){
    if(opened)return;opened=true;renderMenu();root.classList.add('menu-open');menu.hidden=false;backdrop.hidden=false;button.setAttribute('aria-expanded','true');wake();onChange?.();menu.querySelector('button').focus({preventScroll:true});
  }
  button.addEventListener('pointerdown',event=>{
    event.stopPropagation();if(event.button!==0||event.isPrimary===false||drag)return;
    const box=limits();drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:position.x,startY:position.y,box,moved:false};
    button.setPointerCapture(event.pointerId);wake();
  });
  button.addEventListener('pointermove',event=>{
    event.stopPropagation();if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;root.classList.add('is-dragging');
    position={x:drag.box.width?Math.max(0,Math.min(1,drag.startX+dx/drag.box.width)):0,y:drag.box.height?Math.max(0,Math.min(1,drag.startY+dy/drag.box.height)):0};place();
  });
  function endDrag(event){
    event.stopPropagation();if(!drag||event.pointerId!==drag.id)return;
    if(drag.moved){suppressClickUntil=performance.now()+400;persist();}
    drag=null;root.classList.remove('is-dragging');wake();
  }
  button.addEventListener('pointerup',endDrag);button.addEventListener('pointercancel',endDrag);
  button.addEventListener('click',event=>{event.stopPropagation();if(performance.now()<suppressClickUntil&&event.detail!==0){event.preventDefault();return;}if(opened)close();else open();});
  button.addEventListener('contextmenu',event=>event.preventDefault());
  button.addEventListener('keydown',event=>{
    const delta={ArrowLeft:[-.035,0],ArrowRight:[.035,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[event.key];
    if(delta){event.preventDefault();event.stopPropagation();position={x:Math.max(0,Math.min(1,position.x+delta[0])),y:Math.max(0,Math.min(1,position.y+delta[1]))};place();persist();wake();}
  });
  backdrop.addEventListener('click',event=>{event.stopPropagation();close();});
  menu.addEventListener('click',event=>{const item=event.target.closest('[data-assistive-action]');if(!item)return;event.stopPropagation();const action=item.dataset.assistiveAction;close({focus:false});onAction(action);});
  root.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(!opened)return;
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();return;}
    if(event.key==='Tab'){const buttons=[...menu.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if((event.shiftKey&&index<=0)||(!event.shiftKey&&index===buttons.length-1)){event.preventDefault();buttons[event.shiftKey?buttons.length-1:0].focus();}}
  });
  new ResizeObserver(place).observe(container);
  renderMenu();place();wake();
  return {isOpen:()=>opened,close,refresh:()=>{renderMenu();place();}};
}
