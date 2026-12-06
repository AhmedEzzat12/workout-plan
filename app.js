{
  const UI = {
    ar: { title: 'تمرين أحمد', week: n => `الأسبوع ${n}`, video: 'فيديو', done: 'خلصت', notDone: 'تم؟',
      prog: (d, t) => `${d} من ${t}`, reset: 'ابدأ اليوم من جديد', updated: d => `آخر تحديث للخطة: ${d}`,
      loadErr: 'مش قادر أحمّل الخطة. اتأكد إنك متصل بالإنترنت أول مرة تفتح فيها التطبيق.',
      iosInstall: 'ثبّتها على الموبايل: من Safari دوس زرار المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».',
      installAsk: 'ثبّت التطبيق على الموبايل عشان يفتح من غير المتصفح.', installBtn: 'تثبيت' },
    en: { title: "Ahmed's training", week: n => `Week ${n}`, video: 'Video', done: 'Done', notDone: 'Done?',
      prog: (d, t) => `${d} of ${t}`, reset: 'Restart today', updated: d => `Plan last updated: ${d}`,
      loadErr: "Couldn't load the plan. Make sure you're online the first time you open the app.",
      iosInstall: 'Install it: in Safari tap Share, then "Add to Home Screen".',
      installAsk: 'Install the app so it opens without the browser.', installBtn: 'Install' }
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

  function renderChrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t().title;
    $('title').textContent = t().title;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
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
    renderChrome();
    if (plan) renderDay();
    renderInstall();
  });

  window.addEventListener('hashchange', () => plan && renderDay());

  // Install prompt
  let deferred = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function renderInstall() {
    const box = $('install');
    if (standalone() || store.get('fit:installX') === '1' || !(deferred || isIOS)) { box.classList.remove('show'); return; }
    $('installText').textContent = deferred ? t().installAsk : t().iosInstall;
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
  $('installX').addEventListener('click', () => { store.set('fit:installX', '1'); renderInstall(); });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  renderChrome();
  fetch('plan.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(p => { plan = p; renderChrome(); renderDay(); renderInstall(); })
    .catch(() => { $('list').innerHTML = `<p class="msg">${esc(t().loadErr)}</p>`; });
}
