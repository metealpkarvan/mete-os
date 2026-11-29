/* Small desktop windows remain desktops; tablets also use the desktop shell. */
(function () {
  'use strict';
  function isPhone(device) {
    const ua = device.userAgent || '';
    if (/iPad|Tablet|PlayBook|Silk|Kindle|Android(?!.*Mobile)/i.test(ua)) return false;
    return /iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini/i.test(ua) || device.mobile === true;
  }
  const phone = isPhone({userAgent:navigator.userAgent,mobile:navigator.userAgentData?.mobile});
  document.documentElement.dataset.platform = phone ? 'phone' : 'desktop';
  document.getElementById('interface-style').href = phone ? 'style.css?v=20261129-workspace' : 'desktop.css?v=20261129-workspace';
})();
