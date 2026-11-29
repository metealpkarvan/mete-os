/* Phone layout follows the visible screen, including browser bars and keyboard. */
(function () {
  'use strict';
  if (document.documentElement.dataset.platform !== 'phone') return;
  const root=document.documentElement;
  let resizeFrame=0,fullscreenAttempted=false;
  const standalone=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches;
  function fitViewport() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
      const viewport=window.visualViewport;
      if(viewport&&viewport.scale!==1)return; // Preserve browser pinch zoom.
      const height=viewport?.height||window.innerHeight;
      root.style.setProperty('--phone-viewport-height',height+'px');
      root.dataset.standalone=String(standalone());
    });
  }
  function enterFullscreen(event) {
    if(fullscreenAttempted||standalone()||document.fullscreenElement||document.querySelector('#home-screen')?.classList.contains('is-editing'))return;
    const target=event.target.closest?.('#unlock-button,#home-indicator,button[data-unlock],.home-screen button[data-app],#lock-screen');
    if(!target)return;
    const request=root.requestFullscreen;
    if(typeof request!=='function'||document.fullscreenEnabled!==true)return;
    fullscreenAttempted=true;
    try {
      const result=request.call(root,{navigationUI:'hide'});
      if(result?.catch)result.catch(()=>{}); // Unsupported hosts keep the full-viewport layout.
    } catch {}
  }
  window.addEventListener('resize',fitViewport,{passive:true});
  window.addEventListener('orientationchange',fitViewport,{passive:true});
  window.addEventListener('pageshow',fitViewport);
  window.addEventListener('focus',fitViewport);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitViewport();});
  window.visualViewport?.addEventListener('resize',fitViewport,{passive:true});
  window.visualViewport?.addEventListener('scroll',fitViewport,{passive:true});
  document.addEventListener('fullscreenchange',fitViewport);
  document.addEventListener('webkitfullscreenchange',fitViewport);
  document.addEventListener('click',enterFullscreen,{capture:true});
  document.addEventListener('pointerup',enterFullscreen,{passive:true});
  fitViewport();
})();
