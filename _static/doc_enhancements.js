(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const html = document.documentElement;
  const root = html.dataset.root;
  const isEn = (html.lang || '').toLowerCase().startsWith('en');

  const L = isEn ? {
    themes: ['System', 'Light', 'Dark'],
    themeTitles: ['System theme — switch to Light', 'Light theme — switch to Dark', 'Dark theme — switch to System'],
    loadingIdx: 'Loading search index…',
    groupCourse: 'Fundamentals Course',
    groupDocs: 'Developer Docs',
    idxErr: 'Unable to load search index. Please open the docs via an HTTP server.',
    noMatches: 'No matches found. Try a shorter keyword.',
    copied: 'Copied',
    copyManual: 'Press Ctrl+C to copy',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    wrap: 'Wrap',
    copy: 'Copy',
    items: n => n + ' items',
    filterPlaceholder: 'Filter this table',
    emptyTable: 'No matching rows',
    clickToCopy: 'Click to copy',
    demo3d: 'Interactive 3D Demo',
    videoDemo: 'Video Walkthrough',
    zoomImg: 'Click to zoom',
    doneChapter: '✓ Completed · Undo',
    markChapter: 'Mark chapter as completed',
    toggleSection: 'Toggle subheadings',
  } : {
    themes: ['系统', '浅色', '深色'],
    themeTitles: ['跟随系统，切换浅色', '浅色，切换深色', '深色，跟随系统'],
    loadingIdx: '正在加载索引…',
    groupCourse: '基础课程',
    groupDocs: '开发者文档',
    idxErr: '无法读取索引，请通过 HTTP 服务打开文档后重试。',
    noMatches: '没有找到匹配项，请尝试更短的关键词。',
    copied: '已复制',
    copyManual: '请手动复制',
    fullscreen: '全屏',
    exitFullscreen: '退出全屏',
    wrap: '换行',
    copy: '复制',
    items: n => n + ' 项',
    filterPlaceholder: '筛选当前表格',
    emptyTable: '没有匹配项',
    clickToCopy: '点击复制',
    demo3d: '3D 交互演示',
    videoDemo: '视频演示',
    zoomImg: '放大查看',
    doneChapter: '✓ 已完成本章 · 撤销',
    markChapter: '标记本章已完成',
    toggleSection: '展开或收起子标题',
  };

  const rollingClose = $('.rolling-close');
  if (rollingClose) {
    rollingClose.addEventListener('click', () => {
      html.dataset.rollingDismissed = '1';
      try { sessionStorage.setItem('oa-rolling-dismissed', '1'); } catch { /* ignore */ }
    });
  }

  // First-visit release notes modal + unread bell dot state.
  const releaseModal = $('#release-modal');
  const releaseId = html.dataset.releaseId || 'v6.1-rolling-2026-12-23';
  function markReleaseRead() {
    html.dataset.releaseRead = '1';
    try { localStorage.setItem('oa-release-read', releaseId); } catch { /* ignore */ }
  }
  function openReleaseModal() {
    if (!releaseModal) return;
    closeNav();
    if (!releaseModal.open) releaseModal.showModal();
  }
  if (releaseModal) {
    releaseModal.addEventListener('close', markReleaseRead);
    all('[data-open-release]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        openReleaseModal();
      });
    });
    if (html.dataset.siteVersion !== '6.0' && html.dataset.releaseRead !== '1' && !location.pathname.endsWith('/search.html')) {
      setTimeout(() => {
        if (!$('dialog[open]')) openReleaseModal();
      }, 220);
    }
  }

  // Interactive tabs for migrated V6.0 pages (same styling as sphinx-tabs).
  for (const group of all('[data-v60-tabs]')) {
    const tabs = all('[role="tab"]', group);
    const panels = all('[role="tabpanel"]', group);
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === idx)));
        panels.forEach((p, i) => { p.hidden = i !== idx; });
      });
    });
  }

  // Community QR modal triggers (floating QR button, hero Join Us button, footer QR).
  const joinBtn = $('#join-btn');
  const joinModal = $('#join-modal');
  let lastJoinTrigger = null;
  if (joinModal) {
    all('[data-open-join]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        lastJoinTrigger = el;
        closeNav();
        if (!joinModal.open) joinModal.showModal();
      });
    });
    joinModal.addEventListener('close', () => {
      lastJoinTrigger?.blur();
      joinBtn?.blur();
    });
  }

  const verTrigger = $('#ver-trigger');
  const verMenu = $('#ver-menu');
  function closeVerMenu() {
    if (!verTrigger || !verMenu) return;
    verMenu.hidden = true;
    verTrigger.setAttribute('aria-expanded', 'false');
  }
  if (verTrigger && verMenu) {
    verTrigger.addEventListener('click', e => {
      e.stopPropagation();
      const opening = verMenu.hidden;
      verMenu.hidden = !opening;
      verTrigger.setAttribute('aria-expanded', String(opening));
    });
    verMenu.querySelector('[data-ver-current]')?.addEventListener('click', closeVerMenu);
    document.addEventListener('click', e => {
      if (!verMenu.hidden && !e.target.closest('.ver-switcher')) closeVerMenu();
    });
  }

  // Restore exact section reading offset after clicking the CN/EN language toggle button.
  try {
    const rawSync = sessionStorage.getItem('oa-lang-pos');
    if (rawSync) {
      sessionStorage.removeItem('oa-lang-pos');
      const sync = JSON.parse(rawSync);
      const headings = all('main article :is(h1, h2, h3, h4)');
      if (typeof sync.k === 'number' && headings[sync.k]) {
        requestAnimationFrame(() => {
          const targetY = headings[sync.k].getBoundingClientRect().top + scrollY - sync.topOffset;
          scrollTo({ top: Math.max(0, targetY), behavior: 'instant' });
        });
      } else if (typeof sync.ratio === 'number') {
        requestAnimationFrame(() => {
          const maxScroll = Math.max(0, html.scrollHeight - innerHeight);
          scrollTo({ top: sync.ratio * maxScroll, behavior: 'instant' });
        });
      }
    }
  } catch { /* ignore storage restrictions */ }

  for (const sw of all('#lang-switch, .lang-switch-mobile')) {
    sw.addEventListener('click', () => {
      try {
        localStorage.setItem('oa-lang', isEn ? 'zh-CN' : 'en');
        const headings = all('main article :is(h1, h2, h3, h4)');
        let bestIdx = -1, bestTop = -Infinity;
        headings.forEach((h, idx) => {
          const t = h.getBoundingClientRect().top;
          if (t <= 150 && t > bestTop) { bestTop = t; bestIdx = idx; }
        });
        const maxScroll = Math.max(1, html.scrollHeight - innerHeight);
        if (scrollY > 40 && bestIdx >= 0) {
          sessionStorage.setItem('oa-lang-pos', JSON.stringify({ k: bestIdx, topOffset: bestTop, ratio: scrollY / maxScroll }));
        } else if (scrollY > 40) {
          sessionStorage.setItem('oa-lang-pos', JSON.stringify({ ratio: scrollY / maxScroll }));
        }
      } catch { /* ignore */ }
    });
  }

  // The first formula may be several screens below the introduction.
  const mathArticle = $('article[data-mathjax]');
  if (mathArticle) {
    const observer = new IntersectionObserver(changes => {
      if (!changes.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      window.MathJax = {options:{processHtmlClass:'math|mathjax_process|tex2jax_process'}};
      const script = document.createElement('script');
      script.src = mathArticle.dataset.mathjax;
      document.head.append(script);
    }, {rootMargin:'800px 0px'});
    for (const formula of all('.math',mathArticle)) observer.observe(formula);
  }
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private browsing */ } };
  function button(parent, name, action) {
    const el = document.createElement('button');
    el.textContent = name;
    el.addEventListener('click', action);
    parent.append(el);
    return el;
  }
  const system = matchMedia('(prefers-color-scheme: dark)');
  const modes = ['system', 'light', 'dark'];
  let mode = modes.includes(read('oa-theme')) ? read('oa-theme') : 'system';
  function applyTheme() {
    html.dataset.theme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    const idx = modes.indexOf(mode);
    $('#theme span').textContent = ['◐', '☀', '☾'][idx];
    $('#theme small').textContent = L.themes[idx];
    $('#theme').title = L.themeTitles[idx];
    $('#theme').setAttribute('aria-label', $('#theme').title);
  }
  applyTheme();
  system.addEventListener('change', applyTheme);
  $('#theme').onclick = () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    save('oa-theme', mode);
    applyTheme();
  };

  const scrim = $('.scrim');
  const triggers = all('.top [aria-controls]');
  function closeNav() {
    for (const t of triggers) {
      t.setAttribute('aria-expanded','false');
      document.getElementById(t.getAttribute('aria-controls')).classList.remove('open');
    }
    scrim.hidden = true;
  }
  for (const t of triggers) t.onclick = () => {
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    const opening = !panel.classList.contains('open');
    closeNav();
    if (opening) {
      t.setAttribute('aria-expanded','true');
      scrim.hidden = false;
      panel.classList.add('open');
      $('a.current, a[aria-current]', panel)?.focus({preventScroll:true});
    }
  };
  scrim.onclick = closeNav;

  // Collapsible top-level sidebar chapters with H2 subheadings.
  for (const li of all('#chapters li.toctree-l1')) {
    const sub = li.querySelector(':scope > ul');
    const link = li.querySelector(':scope > a');
    if (!sub || !link) continue;
    const row = document.createElement('div');
    row.className = 'nav-row';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'nav-toggle';
    toggle.setAttribute('aria-label', L.toggleSection);
    toggle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';
    link.before(row);
    row.append(link, toggle);

    const isCurrent = li.classList.contains('current') || link.classList.contains('current');
    const setOpen = open => {
      li.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    setOpen(isCurrent);
    li.classList.add('nav-init');

    toggle.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!li.classList.contains('nav-open'));
    });

    link.addEventListener('click', e => {
      if (link.getAttribute('href') === '#') {
        e.preventDefault();
        setOpen(!li.classList.contains('nav-open'));
      }
    });
  }

  // Preserve left sidebar scroll position across page navigations and keep active item visible.
  const chaptersNav = $('#chapters');
  if (chaptersNav) {
    const navKey = 'oa-nav-scroll:' + (document.body.classList.contains('course') ? 'course' : 'docs');
    try {
      const saved = sessionStorage.getItem(navKey);
      if (saved !== null) {
        const y = parseFloat(saved);
        if (!Number.isNaN(y)) chaptersNav.scrollTop = y;
      }
    } catch { /* ignore */ }
    const curItem = $('#chapters li.toctree-l1.current > .nav-row, #chapters a.current');
    if (curItem) {
      const top = curItem.offsetTop;
      const bottom = top + curItem.offsetHeight;
      if (top < chaptersNav.scrollTop || bottom > chaptersNav.scrollTop + chaptersNav.clientHeight) {
        chaptersNav.scrollTop = Math.max(0, top - chaptersNav.clientHeight / 2 + curItem.offsetHeight / 2);
      }
    }
    const saveNavScroll = () => {
      try { sessionStorage.setItem(navKey, String(chaptersNav.scrollTop)); } catch { /* ignore */ }
    };
    chaptersNav.addEventListener('scroll', saveNavScroll, { passive: true });
    addEventListener('pagehide', saveNavScroll);
  }

  all('#outline a, #chapters a').forEach(a => a.addEventListener('click', () => {
    if (a.closest('#chapters li.toctree-l1 > .nav-row') && a.getAttribute('href') === '#') return;
    closeNav();
  }));
  for (const width of [960,1220]) matchMedia('(max-width:'+width+'px)').addEventListener('change',closeNav);
  $('#up').onclick = () => scrollTo(0,0);
  const sections = all('#outline a').map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))])
    .filter(pair => pair[1]);
  const chapterSubs = all('#chapters li.toctree-l1.current > ul > li.toctree-l2 > a[href^="#"]')
    .map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))])
    .filter(pair => pair[1]);
  let active, activeSub, pending = false;
  function setActiveSub(target) {
    if (activeSub === target) return;
    activeSub?.removeAttribute('aria-current');
    activeSub = target;
    activeSub?.setAttribute('aria-current','location');
    if (activeSub) {
      const nav = $('#chapters');
      if (nav && (activeSub.offsetTop < nav.scrollTop || activeSub.offsetTop + activeSub.offsetHeight > nav.scrollTop + nav.clientHeight)) {
        nav.scrollTop = activeSub.offsetTop - nav.clientHeight / 2;
      }
    }
  }
  for (const [a] of chapterSubs) a.addEventListener('click', () => setActiveSub(a));
  function position() {
    pending = false;
    const distance = html.scrollHeight - innerHeight;
    const ratio = distance > 0 ? Math.min(1,scrollY / distance) : 0;
    $('#progress').style.transform = 'scaleX('+ratio+')';
    $('#up').hidden = scrollY < 520;
    if (sections.length) {
      let current = sections[0][0];
      for (const [a, section] of sections) {
        if (section.getBoundingClientRect().top > 115 && ratio < .999) break;
        current = a;
      }
      if (active !== current) {
        active?.removeAttribute('aria-current');
        active = current;
        active.setAttribute('aria-current','location');
        const panel = $('#outline');
        if (active.offsetTop < panel.scrollTop || active.offsetTop + active.offsetHeight > panel.scrollTop + panel.clientHeight) {
          panel.scrollTop = active.offsetTop - panel.clientHeight / 2;
        }
      }
    }
    if (chapterSubs.length) {
      let currentSub = chapterSubs[0][0];
      for (const [a, section] of chapterSubs) {
        if (section.getBoundingClientRect().top > 135 && ratio < .999) break;
        currentSub = a;
      }
      setActiveSub(currentSub);
    }
  }
  function update() {
    if (!pending) { pending = true; requestAnimationFrame(position); }
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('hashchange',update);
  new ResizeObserver(update).observe($('main'));
  update();

  // Load search data only on demand. Search terms never leave this origin.
  const finder = $('#finder'), query = $('input',finder), results = $('#results');
  let entries, selected = -1;
  async function openFinder() {
    closeNav();
    finder.showModal();
    query.focus();
    query.select();
    if (entries) return;
    results.textContent = L.loadingIdx;
    const data = await Promise.allSettled(['','course/'].map(async prefix => {
      const response = await fetch(root+prefix+'sections.json');
      if (!response.ok) throw Error(response.status);
      return (await response.json()).map(([title, name, link, text]) =>
        ({title, name, href:root+prefix+link, text, group:prefix ? L.groupCourse : L.groupDocs}));
    }));
    entries = data.flatMap(item => item.value || []);
    if (!entries.length) {
      entries = null;
      results.textContent = L.idxErr;
      return;
    }
    search();
  }
  function search() {
    if (!entries) return;
    const terms = query.value.trim().toLowerCase().split(/\s+/);
    const matches = [];
    for (const item of entries) {
      const fields = [item.name,item.title,item.text].map(s => s.toLowerCase());
      const ranks = terms.map(t => fields.findIndex(field => field.includes(t)));
      if (ranks.includes(-1)) continue;
      if (!terms[0] && item.title !== item.name) continue;
      const score = ranks.reduce((a,b) => a+b,0);
      matches.push({item, score, index:fields[2].indexOf(terms[0])});
    }
    results.replaceChildren();
    selected = -1;
    for (const {item,index} of matches.sort((a,b) => a.score-b.score).slice(0,60)) {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.name;
      const meta = document.createElement('small');
      meta.textContent = item.group + ' / ' + item.title;
      a.prepend(meta);
      if (terms[0] && index >= 0) {
        const desc = document.createElement('small');
        desc.textContent = (index > 16 ? '…' : '') + item.text.slice(Math.max(index-16,0), index+80);
        a.append(desc);
      }
      a.onclick = () => finder.close();
      results.append(a);
    }
    if (!matches.length) results.textContent = L.noMatches;
  }
  query.oninput = search;
  query.onkeydown = e => {
    const links = all('a',results);
    if (e.isComposing || !links.length) return;
    if (e.key === 'Enter') return links[Math.max(0,selected)].click();
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    links[selected]?.classList.remove('selected');
    selected = e.key === 'ArrowDown' ? (selected+1)%links.length : (selected<=0 ? links.length-1 : selected-1);
    links[selected].classList.add('selected');
    links[selected].scrollIntoView({block:'nearest'});
  };
  all('.search-open').forEach(b => b.onclick = openFinder);
  if (location.pathname.endsWith('/search.html')) {
    query.value = new URLSearchParams(location.search).get('q') || '';
    openFinder();
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeNav(); closeVerMenu(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog[open]')) {
      e.preventDefault();
      openFinder();
    }
  });
  all('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  all('dialog').forEach(d => d.addEventListener('click', e => {
    if (e.target === d && !d.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentNode)) d.close();
  }));

  // Code and table actions.
  async function copy(text, el) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch {
      const field = document.createElement('textarea');
      field.value = text;
      (document.fullscreenElement || document.body).append(field);
      field.select();
      try { ok = document.execCommand('copy'); } finally { field.remove(); }
    }
    const tip = document.createElement('span');
    tip.className = 'feedback';
    tip.setAttribute('role','status');
    tip.textContent = ok ? L.copied : L.copyManual;
    (document.fullscreenElement || document.body).append(tip);
    setTimeout(() => tip.remove(),1400);
    el.focus({preventScroll:true});
  }
  function toolbar(box, name) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    const info = document.createElement('span');
    info.textContent = name;
    bar.append(info);
    box.prepend(bar);
    if (document.fullscreenEnabled) {
      const expand = button(bar, L.fullscreen, async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await box.requestFullscreen();
      });
      box.addEventListener('fullscreenchange', () => {
        expand.textContent = document.fullscreenElement === box ? L.exitFullscreen : L.fullscreen;
      });
    }
    return bar;
  }
  for (const box of all('[data-language]')) {
    const code = $('pre',box);
    const bar = toolbar(box, box.dataset.language.toUpperCase());
    const wrap = button(bar, L.wrap, () => wrap.setAttribute('aria-pressed',box.classList.toggle('wrap-code')));
    wrap.setAttribute('aria-pressed','false');
    button(bar, L.copy, e => copy(code.textContent,e.currentTarget));
  }
  function wrapBox(el, name) {
    const box = document.createElement('div');
    box.className = name;
    el.before(box);
    box.append(el);
    return box;
  }
  for (const table of all('.interfaces .table-scroll')) {
    const box = wrapBox(table,'table-box');
    const rows = all('tbody tr',table);
    const bar = toolbar(box, L.items(rows.length));
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = L.filterPlaceholder;
    input.setAttribute('aria-label',input.placeholder);
    bar.prepend(input);
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = L.emptyTable;
    empty.hidden = true;
    box.append(empty);
    input.oninput = () => {
      let count = 0;
      for (const row of rows) {
        row.hidden = !row.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
        if (!row.hidden) count++;
      }
      $('span',bar).textContent = L.items(count);
      empty.hidden = !!count;
    };
    for (const code of all('td code',table)) {
      if (!code.textContent.includes('/') && !code.textContent.includes('_')) continue;
      code.dataset.copy = '';
      code.tabIndex = 0;
      code.title = L.clickToCopy;
      code.setAttribute('role','button');
      code.onclick = () => copy(code.textContent,code);
      code.onkeydown = e => {
        if ([' ','Enter'].includes(e.key)) { e.preventDefault(); code.click(); }
      };
    }
  }
  for (const frame of all('article iframe')) {
    const src = frame.getAttribute('src') || '';
    const isWidget = src.includes('/widgets/');
    const label = frame.dataset.label || (isWidget ? L.demo3d : L.videoDemo);
    toolbar(wrapBox(frame,'frame-box'), label);
  }

  // Zoom and pan without loading a third-party viewer.
  const viewer = $('#viewer'), stage = $('.image-stage'), image = $('img',stage);
  const pointers = new Map();
  let zoom, x, y;
  function draw() {
    const bound = (n,size) => Math.max(-size*(zoom-1)/2, Math.min(n,size*(zoom-1)/2));
    x = bound(x,stage.clientWidth);
    y = bound(y,stage.clientHeight);
    image.style.transform = 'translate('+x+'px,'+y+'px) scale('+zoom+')';
  }
  function scale(by) {
    const prior = zoom;
    zoom = by === 1 ? 1 : Math.max(1, Math.min(10,zoom*by));
    x *= zoom/prior; y *= zoom/prior;
    draw();
  }
  for (const img of all('article img:not(.robot)')) {
    img.tabIndex = 0;
    img.setAttribute('role','button');
    img.title = L.zoomImg;
    img.onclick = e => {
      e.preventDefault();
      image.src = img.src;
      image.alt = img.alt;
      viewer.showModal();
      zoom = 1; x = y = 0;
      draw();
    };
    img.onkeydown = e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); img.click(); } };
  }
  all('[data-scale]').forEach(b => b.onclick = () => scale(+b.dataset.scale));
  stage.onwheel = e => { e.preventDefault(); scale(e.deltaY < 0 ? 1.2 : 1/1.2); };
  stage.onpointerdown = e => { stage.setPointerCapture(e.pointerId); pointers.set(e.pointerId,e); };
  stage.onlostpointercapture = e => pointers.delete(e.pointerId);
  viewer.onclose = () => pointers.clear();
  stage.onpointermove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const other = [...pointers.values()].find(p => p.pointerId !== e.pointerId);
    if (other) {
      const distance = a => Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY);
      const factor = distance(e)/Math.max(distance(prev),1);
      if (factor !== 1) scale(factor);
    } else {
      x += e.clientX-prev.clientX; y += e.clientY-prev.clientY;
      draw();
    }
    pointers.set(e.pointerId,e);
  };

  const complete = $('#complete');
  function showCompletion() {
    for (const a of all('.course #chapters li a')) {
      const key = new URL(a.href).pathname.split('/course/').pop().replace(/\.html$/,'');
      a.classList.toggle('done', read('oa-done:'+key) === '1');
    }
    if (complete) {
      const done = read('oa-done:'+complete.dataset.chapter) === '1';
      complete.textContent = done ? L.doneChapter : L.markChapter;
      complete.setAttribute('aria-pressed',done);
    }
  }
  if (complete) complete.onclick = () => {
    const key = 'oa-done:'+complete.dataset.chapter;
    save(key,read(key)==='1' ? '0' : '1');
    showCompletion();
  };
  showCompletion();
})();
