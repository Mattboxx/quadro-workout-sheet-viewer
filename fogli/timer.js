(function () {
  'use strict';
  const key = 'quadro:timer';
  const modeKey = 'quadro:timer:mode';
  const returnHash = '#ritorno-timer';
  const isIPhone = /\biPhone\b/i.test(navigator.userAgent);
  const maxSeconds = 6 * 60 * 60;
  const panel = document.getElementById('rest-timer');
  const stateLabel = document.getElementById('timer-state');
  const count = document.getElementById('timer-count');
  const toggle = document.getElementById('timer-toggle');
  const toggleIcon = toggle.querySelector('use');
  const clock = document.getElementById('timer-iphone');
  let state, timeout, audio;
  let mode = 'quadro';
  const normalizeMode = value => isIPhone && ['iphone','iphone-direct'].includes(value) ? value : 'quadro';
  try { mode = normalizeMode(localStorage.getItem(modeKey)); } catch {}

  const isStandalone = () => isIPhone && (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches);
  function callbackURL(address) {
    if (!isIPhone || window.top !== window) return null;
    if (isStandalone()) return webAppReturnURL();
    if (/\bCriOS\//i.test(navigator.userAgent)) {
      return address.href.replace(/^http(s?):/, 'googlechrome$1:');
    }
    return /\bVersion\/[\d.]+\b.*\bSafari\//i.test(navigator.userAgent) ? address.href : null;
  }
  function shortcutURL(seconds, returnURL) {
    if (!isIPhone || !Number.isInteger(seconds) || seconds < 1 || seconds > maxSeconds) return null;
    const command = 'run-shortcut?name=Timer%20Quadro&input=text&text=' + seconds;
    if (!returnURL) return 'shortcuts://' + command;
    const success = 'shortcuts://x-callback-url/' + command + '&x-success=' + encodeURIComponent(returnURL);
    if (returnURL.startsWith('webapp://')) return success;
    const callback = outcome => {
      const url = new URL(returnURL);
      url.searchParams.set('timer-esito',outcome);
      return encodeURIComponent(url.href);
    };
    return success + '&x-cancel=' + callback('annullato') + '&x-error=' + callback('errore');
  }
  function returnPage() {
    return new URL(returnHash,new URL('./',location.href));
  }
  function webAppReturnURL() {
    const page = returnPage();
    return 'webapp://' + page.host + page.pathname;
  }
  function clockURL(seconds) {
    return shortcutURL(seconds,callbackURL(returnPage()));
  }
  function setMode(value) {
    mode = normalizeMode(value);
    update();
    try { localStorage.setItem(modeKey,mode); return true; } catch { return false; }
  }

  function durationIn(value) {
    if (typeof value !== 'string') return 0;
    for (const [, suffix] of value.matchAll(/\b(?:pausa|recupero|timer|cardio|cyclette a fine seduta)\s*[:·]?\s*(\d[^\r\n]*)/gi)) {
      const stamp = /^(\d{1,3}):([0-5]\d)(?![\d:])/.exec(suffix);
      const minutes = /^(\d{1,3}(?:[.,]\d+)?)\s*(?:min(?:ut[oi])?\.?|[′’'])(?![\p{L}\d])(?:\s+(\d{1,2})\s*(?:second[oi]|sec\.?|s|[″”"])(?!\p{L}))?/iu.exec(suffix);
      const secondsOnly = /^(\d{1,4})\s*(?:second[oi]|sec\.?|s)(?![\p{L}\d])/iu.exec(suffix);
      const match = stamp || minutes || secondsOnly;
      if (!match || /^\s*[-–—/]\s*\d/.test(suffix.slice(match[0].length))) continue;
      const seconds = stamp ? Number(stamp[1]) * 60 + Number(stamp[2]) :
        minutes ? Number(minutes[1].replace(',','.')) * 60 + Number(minutes[2] || 0) : Number(secondsOnly[1]);
      if (seconds >= 1 && seconds <= maxSeconds) return Math.round(seconds);
    }
    return 0;
  }
  const format = seconds => Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  const left = () => Math.max(0, state.endsAt ? state.endsAt-Date.now() : state.remaining);

  function store() {
    try {
      if (state) localStorage.setItem(key,JSON.stringify(state));
      else localStorage.removeItem(key);
    } catch {}
  }
  function enableSound() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try { audio ||= new Audio(); audio.resume().catch(() => {}); } catch {}
  }
  function sound() {
    if (audio?.state !== 'running' || document.hidden) return;
    const tone = audio.createOscillator(), volume = audio.createGain(), now = audio.currentTime;
    tone.frequency.value = 660;
    volume.gain.setValueAtTime(.07,now);
    volume.gain.exponentialRampToValueAtTime(.001,now+.28);
    tone.connect(volume).connect(audio.destination);
    tone.start(now); tone.stop(now+.3);
  }
  function update() {
    clearTimeout(timeout);
    panel.hidden = !state;
    if (!state) return;
    const remaining = left(), seconds = Math.ceil(remaining/1000);
    if (!remaining && state.endsAt) {
      state = { endsAt:0, remaining:0 };
      store(); sound();
    }
    const label = !remaining ? 'Tempo scaduto' : state.endsAt ? 'Timer' : 'In pausa';
    if (stateLabel.textContent !== label) stateLabel.textContent = label;
    count.textContent = format(seconds);
    count.dateTime = 'PT' + seconds + 'S';
    panel.classList.toggle('finished', !remaining);
    toggle.hidden = !remaining;
    if (clock) {
      clock.hidden = mode !== 'iphone' || !state.endsAt || !remaining;
      if (!clock.hidden) clock.href = clockURL(seconds);
    }
    const action = state.endsAt ? 'Metti in pausa il timer' : 'Riprendi timer';
    toggle.setAttribute('aria-label',action); toggle.title = action;
    toggleIcon.setAttribute('href',state.endsAt ? '#i-pause' : '#i-play');
    if (state.endsAt) timeout = setTimeout(update, remaining%1000 || 1000);
  }
  function start(seconds) {
    if (!Number.isInteger(seconds) || seconds<1 || seconds>maxSeconds) return;
    enableSound();
    state = { endsAt:Date.now()+seconds*1000, remaining:0 };
    store(); update();
  }
  toggle.addEventListener('click',() => {
    if (!state) return;
    const remaining = left();
    if (!remaining) { update(); return; }
    if (state.endsAt) state = { endsAt:0, remaining };
    else { enableSound(); state = { endsAt:Date.now()+remaining, remaining:0 }; }
    store(); update();
  });
  document.getElementById('timer-close').addEventListener('click',() => { state = null; store(); update(); });
  document.addEventListener('visibilitychange',update);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isFinite(saved.endsAt) && Number.isFinite(saved.remaining)) state = saved;
  } catch {}
  update();
  window.QuadroTimer = { durationIn, format, start, isIPhone, isStandalone, mode:() => mode, setMode, clockURL, callbackURL,
    returnPage, webAppReturnURL };
})();
