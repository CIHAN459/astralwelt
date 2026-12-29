// No requests to Umami until the visitor opts in. Never use an API key here.
(() => {
  'use strict';
  const websiteId = document.currentScript.dataset.websiteId;
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(websiteId) ||
      location.origin !== 'https://cihan459.github.io' ||
      !/^\/astralwelt\/(?:index\.html|tr\.html|en\.html)?$/.test(location.pathname)) return;
  const copy = ({
    de: ['Statistik', 'Besucher zählen?',
      'Mit deiner Zustimmung erfasst Umami Cloud Seitenaufrufe, ungefähren Standort und Zugriffsquelle. Dafür verarbeitet Umami unter anderem deine IP-Adresse und Browserdaten. Du kannst deine Wahl jederzeit unten unter „Statistik“ ändern.',
      'Datenschutz bei Umami', 'Ablehnen', 'Zustimmen', 'Deine Wahl ändern', 'Statistik deaktivieren', 'Statistik aktivieren', 'Schließen'],
    tr: ['İstatistik', 'Ziyaretler sayılsın mı?',
      'İzin verirsen Umami Cloud sayfa görüntülemelerini, yaklaşık konumunu ve hangi siteden geldiğini kaydeder. Bunun için IP adresin ve tarayıcı bilgilerin işlenir. Tercihini sayfanın altındaki “İstatistik” bölümünden değiştirebilirsin.',
      'Umami gizlilik politikası', 'Reddet', 'Kabul et', 'Tercihini değiştir', 'İstatistiği kapat', 'İstatistiği aç', 'Kapat'],
    en: ['Analytics', 'Allow visitor analytics?',
      'With your permission, Umami Cloud measures page views, approximate location and referral sources. Umami processes your IP address and browser information for this purpose. You can change your choice under “Analytics” in the footer at any time.',
      'Umami privacy policy', 'Decline', 'Allow', 'Change your choice', 'Turn analytics off', 'Turn analytics on', 'Close']
  })[document.documentElement.lang];
  const key = 'astraltor.analytics.v1';
  let consent = null, loading = false;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored?.until > Date.now() && typeof stored.allow === 'boolean') consent = stored.allow;
  } catch {}

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = copy[0];
  document.getElementById('shareOpen').before(settings);
  const panel = document.createElement('aside');
  panel.id = 'analytics-choice';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'analytics-heading');
  panel.innerHTML = '<h2 id="analytics-heading"></h2><p></p><a href="https://umami.is/privacy" rel="noreferrer" target="_blank"></a><div><button type="button"></button><button type="button"></button></div>';
  document.body.append(panel);
  const [left, right] = panel.querySelectorAll('button');
  panel.querySelector('p').textContent = copy[2];
  panel.querySelector('a').textContent = copy[3];
  function show(focus) {
    panel.querySelector('h2').textContent = consent === null ? copy[1] : copy[6];
    left.textContent = consent === null ? copy[4] : copy[9];
    right.textContent = consent === null ? copy[5] : consent ? copy[7] : copy[8];
    panel.hidden = false;
    if (focus) left.focus({preventScroll:true});
  }
  function hide() {
    panel.hidden = true;
    if (settings.getBoundingClientRect().top < innerHeight) settings.focus({preventScroll:true});
  }
  settings.onclick = () => show(true);
  left.onclick = () => consent === null ? decide(false) : hide();
  right.onclick = () => decide(!consent);
  panel.onkeydown = e => { if (e.key === 'Escape') left.click() };
  function decide(allow) {
    consent = allow;
    try { localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+180*86400000})) } catch {}
    hide();
    if (allow) start();
  }
  addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    try { consent = JSON.parse(e.newValue)?.allow === true } catch { consent = false }
    panel.hidden = true;
  });
  function start() {
    if (loading || !consent) return;
    loading = true;
    window.astraltorStatsFilter = (type,payload) => {
      if (!consent || type !== 'event') return false;
      // Strip link identifiers, fragments and private referring paths.
      payload.url = location.pathname;
      payload.referrer = '';
      try {
        const ref = new URL(document.referrer);
        if (/^https?:$/.test(ref.protocol) && ref.origin !== location.origin) payload.referrer = ref.origin;
      } catch {}
      const source = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
      if (['instagram','facebook','youtube','tiktok','whatsapp','linkedin','x','threads','telegram'].includes(source)) {
        payload.url += '?utm_source=' + source;
      }
      return payload;
    };
    const script = document.createElement('script');
    script.src = 'https://cloud.umami.is/script.js';
    script.defer = true;
    script.referrerPolicy = 'no-referrer';
    Object.assign(script.dataset, { websiteId, domains:'cihan459.github.io', excludeHash:'true',
      excludeSearch:'true', beforeSend:'astraltorStatsFilter', doNotTrack:'true', fetchCredentials:'omit' });
    document.head.append(script);
  }
  if (consent === null) show(false);
  else if (consent) start();
})();
