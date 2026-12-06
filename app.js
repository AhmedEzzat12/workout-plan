{
  const UI = {
    ar: { title: 'التمرين', week: n => `الأسبوع ${n}`, video: 'فيديو', done: 'خلصت', notDone: 'تم؟',
      prog: (d, t) => `${d} من ${t}`, reset: 'ابدأ اليوم من جديد', updated: d => `آخر تحديث للخطة: ${d}`,
      loadErr: 'مش قادر أحمّل الخطة. اتأكد إنك متصل بالإنترنت أول مرة تفتح فيها التطبيق.',
      iosInstall: 'ثبّتها على الموبايل: من Safari دوس زرار المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».',
      installAsk: 'ثبّت التطبيق على الموبايل عشان يفتح من غير المتصفح.', installBtn: 'تثبيت',
      secTrain: 'التمرين', secFood: 'التغذية', foodTitle: 'التغذية',
      foodUpdated: d => `آخر تحديث للجدول: ${d}`, rules: 'قواعد عامة',
      colMeal: 'الوجبة', colFood: 'الأكل', colAmount: 'الكمية', dateLoc: 'ar-EG-u-nu-latn',
      foodErr: 'مش قادر أحمّل جدول الأكل. اتأكد إنك متصل بالإنترنت أول مرة تفتح فيها التطبيق.',
      refresh: 'تحديث التطبيق', refreshing: 'جاري التحديث…', refreshOffline: 'التحديث محتاج إنترنت.',
      howInstall: 'إزاي أثبّت التطبيق؟', macInstall: 'ثبّتها على الماك: في Safari افتح قايمة File واختار «Add to Dock».',
      anyInstall: 'من قايمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' },
    en: { title: 'Training', week: n => `Week ${n}`, video: 'Video', done: 'Done', notDone: 'Done?',
      prog: (d, t) => `${d} of ${t}`, reset: 'Restart today', updated: d => `Plan last updated: ${d}`,
      loadErr: "Couldn't load the plan. Make sure you're online the first time you open the app.",
      iosInstall: 'Install it: in Safari tap Share, then "Add to Home Screen".',
      installAsk: 'Install the app so it opens without the browser.', installBtn: 'Install',
      secTrain: 'Training', secFood: 'Nutrition', foodTitle: 'Nutrition',
      foodUpdated: d => `Meal plan last updated: ${d}`, rules: 'General rules',
      colMeal: 'Meal', colFood: 'Food', colAmount: 'Amount', dateLoc: 'en-GB',
      foodErr: "Couldn't load the meal plan. Make sure you're online the first time you open the app.",
      refresh: 'Update app', refreshing: 'Updating…', refreshOffline: 'Updating needs an internet connection.',
      howInstall: 'How to install', macInstall: 'Install it on your Mac: in Safari open the File menu and choose "Add to Dock".',
      anyInstall: 'From the browser menu choose "Install app" or "Add to Home Screen".' }
  };

  const $ = id => document.getElementById(id);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  let plan = null;
  let lang = store.get('fit:lang') === 'en' ? 'en' : 'ar';
  const t = () => UI[lang];
  const tx = obj => (obj && (obj[lang] || obj.ar || obj.en)) || '';
  const doneKey = (tab, id) => `fit:done:w${plan.week}:${tab}:${id}`;
  const currentTab = () => {
    const h = location.hash.slice(1);
    return plan.tabs.some(x => x.id === h) ? h : (store.get('fit:tab') || plan.tabs[0].id);
  };

  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';

  // Section: 'train' (workout, plan.json) or 'food' (nutrition, nutrition.json).
  let nutri = null, nutriErr = false;
  const FOOD_HASH = 'nutrition';
  let section = location.hash.slice(1) === FOOD_HASH ? 'food'
    : location.hash.length > 1 ? 'train'
    : store.get('fit:section') === 'food' ? 'food' : 'train';

  function renderChrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t().title;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('#sect button').forEach(b => {
      b.textContent = b.dataset.sec === 'food' ? t().secFood : t().secTrain;
      b.setAttribute('aria-pressed', String(b.dataset.sec === section));
    });
    const food = section === 'food';
    $('train').hidden = food; $('tabs').hidden = food;
    $('food').hidden = !food; $('ntabs').hidden = !food;
    if (food) { renderFoodChrome(); return; }
    $('title').textContent = t().title;
    if (!plan) return;
    $('week').textContent = t().week(plan.week);
    $('rule').textContent = tx(plan.rule);
    $('rule').hidden = !plan.rule;
    $('phase').textContent = tx(plan.phase);
    $('updated').textContent = t().updated(plan.updated);
    $('reset').textContent = t().reset;
  }

  function renderTabs(active) {
    $('tabs').innerHTML = plan.tabs.map(tab =>
      `<a href="#${esc(tab.id)}" ${tab.id === active ? 'aria-current="page"' : ''}>${esc(tx(tab.label))}</a>`).join('');
  }

  function card(tabId, id) {
    const ex = plan.exercises[id];
    if (!ex) return '';
    const done = store.get(doneKey(tabId, id)) === '1';
    const cues = (ex.cues && (ex.cues[lang] || ex.cues.ar)) || [];
    const q = encodeURIComponent(ex.video || (ex.name && ex.name.en) || id);
    return `<article class="card${done ? ' done' : ''}" data-id="${esc(id)}">
      <div class="stage">${window.Figures ? window.Figures.build(ex.anim) : ''}</div>
      <div class="body">
        <div class="nm"><h3>${esc(tx(ex.name))}</h3><span class="sets">${esc(tx(ex.sets))}</span></div>
        <ol class="cues">${cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol>
        ${ex.note ? `<p class="note">${esc(tx(ex.note))}</p>` : ''}
        <div class="act">
          <a class="btn" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">${PLAY}${esc(t().video)}</a>
          <button type="button" class="btn ok" aria-pressed="${done}" data-done="${esc(id)}">${CHECK}${esc(done ? t().done : t().notDone)}</button>
        </div>
      </div>
    </article>`;
  }

  function renderDay() {
    const active = currentTab();
    store.set('fit:tab', active);
    renderTabs(active);
    const tab = plan.tabs.find(x => x.id === active);
    $('dayTitle').textContent = tx(tab.label);
    $('daySub').textContent = tx(tab.sub);
    $('list').innerHTML = tab.items.map(it =>
      typeof it === 'string' ? card(active, it) : `<h3 class="sec">${esc(tx(it.heading))}</h3>`).join('');
    updateProgress(tab);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) document.querySelectorAll('.stage svg').forEach(s => { try { s.pauseAnimations(); s.setCurrentTime(0); } catch (e) {} });
  }

  function updateProgress(tab) {
    const ids = tab.items.filter(i => typeof i === 'string');
    const d = ids.filter(id => store.get(doneKey(tab.id, id)) === '1').length;
    $('prog').textContent = t().prog(d, ids.length);
    $('reset').hidden = d === 0;
  }

  $('list').addEventListener('click', e => {
    const b = e.target.closest('[data-done]');
    if (!b) return;
    const tab = plan.tabs.find(x => x.id === currentTab());
    const id = b.dataset.done, k = doneKey(tab.id, id);
    const now = store.get(k) !== '1';
    now ? store.set(k, '1') : store.del(k);
    b.setAttribute('aria-pressed', String(now));
    b.innerHTML = CHECK + esc(now ? t().done : t().notDone);
    b.closest('.card').classList.toggle('done', now);
    updateProgress(tab);
  });

  $('reset').addEventListener('click', () => {
    const tab = plan.tabs.find(x => x.id === currentTab());
    tab.items.forEach(id => typeof id === 'string' && store.del(doneKey(tab.id, id)));
    renderDay();
  });

  document.querySelector('.lang').addEventListener('click', e => {
    const b = e.target.closest('button[data-lang]');
    if (!b || b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    store.set('fit:lang', lang);
    renderSection();
    renderInstall();
  });

  // ---- Nutrition ----
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let nday = null;

  function renderFoodChrome() {
    $('title').textContent = t().foodTitle;
    $('rule').hidden = true;
    if (!nutri) { $('week').textContent = ''; $('phase').textContent = ''; $('updated').textContent = ''; return; }
    $('week').textContent = t().week(nutri.week);
    $('phase').textContent = tx(nutri.intro);
    $('updated').textContent = t().foodUpdated(nutri.updated);
  }

  function pickDay() {
    const days = nutri.days;
    if (nday && days.some(d => d.id === nday)) return nday;
    const today = days.find(d => d.date === todayISO());
    if (today) return today.id;
    const saved = store.get('fit:nday');
    return days.some(d => d.id === saved) ? saved : days[0].id;
  }

  function fmtDate(iso) {
    if (!iso) return '';
    try { return new Date(iso + 'T12:00:00').toLocaleDateString(t().dateLoc, { day: 'numeric', month: 'long' }); }
    catch (e) { return ''; }
  }

  function renderFood() {
    renderFoodChrome();
    if (!nutri) {
      $('ntabs').innerHTML = '';
      $('nTitle').textContent = ''; $('nSub').textContent = ''; $('nRules').innerHTML = ''; $('nRulesH').textContent = '';
      $('nBody').innerHTML = `<p class="msg">${esc(nutriErr ? t().foodErr : '…')}</p>`;
      return;
    }
    nday = pickDay();
    const today = todayISO();
    $('ntabs').innerHTML = nutri.days.map(d =>
      `<button type="button" class="chip${d.date === today ? ' today' : ''}" data-nday="${esc(d.id)}" aria-pressed="${d.id === nday}">${esc(tx(d.label))}</button>`).join('');
    const sel = $('ntabs').querySelector('[aria-pressed="true"]');
    if (sel) try { sel.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    const day = nutri.days.find(d => d.id === nday);
    $('nTitle').textContent = [tx(day.label), fmtDate(day.date)].filter(Boolean).join(' ');
    $('nSub').textContent = tx(day.sub);
    const head = `<thead><tr><th scope="col">${esc(t().colMeal)}</th><th scope="col">${esc(t().colFood)}</th><th scope="col">${esc(t().colAmount)}</th></tr></thead>`;
    const groups = (day.meals || []).map(m => {
      const items = m.items || [];
      if (!items.length) return '';
      const label = `<th scope="rowgroup" class="ml" rowspan="${items.length}">${esc(tx(m.meal))}` +
        (m.time ? `<span class="tm">${esc(tx(m.time))}</span>` : '') +
        (m.note ? `<span class="mnote">${esc(tx(m.note))}</span>` : '') + '</th>';
      return '<tbody>' + items.map((it, i) =>
        `<tr>${i === 0 ? label : ''}<td>${esc(tx(it.food))}${it.note ? `<span class="nnote">${esc(tx(it.note))}</span>` : ''}</td><td class="amt">${esc(tx(it.amount))}</td></tr>`).join('') + '</tbody>';
    }).join('');
    $('nBody').innerHTML = `<table class="ntable">${head}${groups}</table>`;
    const rules = nutri.rules || [];
    $('nRulesH').textContent = rules.length ? t().rules : '';
    $('nRules').innerHTML = rules.map(r => `<li>${esc(tx(r))}</li>`).join('');
  }

  $('ntabs').addEventListener('click', e => {
    const b = e.target.closest('[data-nday]');
    if (!b) return;
    nday = b.dataset.nday;
    store.set('fit:nday', nday);
    renderFood();
  });

  function renderSection() {
    renderChrome();
    if (section === 'food') renderFood();
    else if (plan) renderDay();
  }

  function setSection(sec) {
    section = sec;
    store.set('fit:section', sec);
    const hash = sec === 'food' ? FOOD_HASH : (store.get('fit:tab') || (plan ? plan.tabs[0].id : ''));
    history.replaceState(null, '', location.pathname + location.search + (hash ? '#' + hash : ''));
    renderSection();
    window.scrollTo(0, 0);
  }

  $('sect').addEventListener('click', e => {
    const b = e.target.closest('button[data-sec]');
    if (b && b.dataset.sec !== section) setSection(b.dataset.sec);
  });

  window.addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if (h === FOOD_HASH) section = 'food';
    else if (plan && plan.tabs.some(x => x.id === h)) section = 'train';
    store.set('fit:section', section);
    renderSection();
  });

  // Install prompt
  let deferred = null, installHelp = false;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isMacSafari = !isIOS && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua);
  function renderInstall() {
    const box = $('install');
    $('refresh').textContent = t().refresh;
    $('howInstall').textContent = t().howInstall;
    $('howInstall').hidden = standalone();
    const hint = isIOS || isMacSafari;
    if (standalone() || (!installHelp && (store.get('fit:installX') === '1' || !(deferred || hint)))) { box.classList.remove('show'); return; }
    $('installText').textContent = deferred ? t().installAsk : isIOS ? t().iosInstall : isMacSafari ? t().macInstall : t().anyInstall;
    $('installBtn').hidden = !deferred;
    $('installBtn').textContent = t().installBtn;
    box.classList.add('show');
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; renderInstall(); });
  $('installBtn').addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null; renderInstall();
  });
  $('installX').addEventListener('click', () => { installHelp = false; store.set('fit:installX', '1'); renderInstall(); });
  $('howInstall').addEventListener('click', () => { installHelp = true; renderInstall(); $('install').scrollIntoView({ block: 'nearest' }); });

  // Service worker: look for a new version on every open, and reload once when a new one takes over.
  let swReg = null;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && swReg) swReg.update().catch(() => {});
    });
  }

  // "Update app": drop the service worker and its caches, refetch the files past the
  // browser cache, then reload. Fonts stay cached.
  const APP_FILES = ['./', 'index.html', 'app.js', 'anim.js', 'sw.js', 'manifest.webmanifest', 'plan.json', 'nutrition.json'];
  $('refresh').addEventListener('click', async () => {
    const btn = $('refresh');
    if (!navigator.onLine) { $('refreshMsg').textContent = t().refreshOffline; return; }
    btn.disabled = true;
    btn.textContent = t().refreshing;
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister()));
      }
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => k !== 'fonts').map(k => caches.delete(k)));
      }
      await Promise.all(APP_FILES.map(f => fetch(f, { cache: 'reload' }).catch(() => {})));
    } catch (e) {}
    location.replace(location.pathname + '?v=' + Date.now() + location.hash);
  });
  if (/[?&]v=\d+/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);

  renderSection();
  fetch('plan.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(p => { plan = p; renderSection(); renderInstall(); })
    .catch(() => { $('list').innerHTML = `<p class="msg">${esc(t().loadErr)}</p>`; });
  fetch('nutrition.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(n => { if (!n || !Array.isArray(n.days) || !n.days.length) throw new Error('empty'); nutri = n; if (section === 'food') renderSection(); })
    .catch(() => { nutriErr = true; if (section === 'food') renderSection(); });
}
