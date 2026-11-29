/* Live vector clock: the static App Store artwork is replaced only for Clock. */
function liveClockAngles(hour,minute,second,millisecond=0) {
  const seconds=second+millisecond/1000;
  return {hour:(hour%12)*30+minute*.5+seconds/120,minute:minute*6+seconds*.1,second:seconds*6};
}
const liveClockFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
let liveClockSecond=-1,liveClockParts;
function liveClockTime(date=new Date()) {
  const wholeSecond=Math.floor(date.getTime()/1000);
  if(wholeSecond!==liveClockSecond){liveClockSecond=wholeSecond;liveClockParts=Object.fromEntries(liveClockFormatter.formatToParts(date).filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));}
  return {...liveClockAngles(Number(liveClockParts.hour),Number(liveClockParts.minute),Number(liveClockParts.second),date.getMilliseconds()),time:liveClockParts.hour+':'+liveClockParts.minute+':'+liveClockParts.second};
}
function liveClockMarkup(extra='') {
  const hands=liveClockTime();
  const ticks=Array.from({length:60},(_,i)=>`<line x1="50" y1="6" x2="50" y2="${i%5===0?14:11.8}" stroke="${i%5===0?'#515151':'#c8c8c8'}" stroke-width="${i%5===0?1.6:1.1}" stroke-linecap="round" transform="rotate(${i*6} 50 50)"/>`).join('');
  return `<span class="native-icon live-clock ${extra}" data-live-clock data-clock-time="${hands.time}"><svg viewBox="0 0 100 100" aria-hidden="true">${ticks}<g class="live-clock-numbers" fill="#505050" font-family="-apple-system,BlinkMacSystemFont,Arial,sans-serif" font-size="13.5" font-weight="500" text-anchor="middle" dominant-baseline="central"><text x="50" y="23">12</text><text x="77" y="50">3</text><text x="50" y="77">6</text><text x="23" y="50">9</text></g><circle cx="50" cy="50" r="3.2" fill="#111"/><g data-clock-hand="hour" transform="rotate(${hands.hour} 50 50)"><line x1="50" y1="53" x2="50" y2="27" stroke="#111" stroke-width="4.4" stroke-linecap="round"/></g><g data-clock-hand="minute" transform="rotate(${hands.minute} 50 50)"><line x1="50" y1="53" x2="50" y2="14" stroke="#111" stroke-width="4.2" stroke-linecap="round"/></g><g data-clock-hand="second" transform="rotate(${hands.second} 50 50)"><line x1="50" y1="56" x2="50" y2="11" stroke="#ff9f0a" stroke-width="1.8" stroke-linecap="round"/></g><circle cx="50" cy="50" r="1.6" fill="#ff9f0a"/><circle cx="50" cy="50" r=".55" fill="#fff"/></svg></span>`;
}
function startLiveClocks(container,isVisible=()=>true) {
  let frame=0,lastPaint=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function update() {
    const time=liveClockTime();
    container.querySelectorAll('[data-live-clock]').forEach(icon=>{
      for(const hand of ['hour','minute','second'])icon.querySelector(`[data-clock-hand="${hand}"]`).setAttribute('transform',`rotate(${time[hand]} 50 50)`);
      if(icon.dataset.clockTime!==time.time){icon.dataset.clockTime=time.time;icon.title=time.time;}
    });
  }
  function paint(timestamp) {
    frame=0;if(document.hidden)return;
    if(timestamp-lastPaint>=(reducedMotion.matches?1000:1000/30)&&isVisible()){update();lastPaint=timestamp;}
    frame=requestAnimationFrame(paint);
  }
  function resume(){if(!document.hidden){update();if(!frame)frame=requestAnimationFrame(paint);}else{cancelAnimationFrame(frame);frame=0;}}
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  resume();
  return {refresh:update};
}
