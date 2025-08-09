/**
 * @id         stremio-enhanced-mark-show
 * @name       Mark Show Watched / Unwatched (Stremio Enhanced)
 * @version    1.0.2
 * @author     399iejijw9e29ejiwjljasd
 * @description Top-right button on series pages to mark the entire show watched or unwatched. Enhanced-only.
 */

(() => {
  if (window.__MARKSHOW_LOADED__) return;
  window.__MARKSHOW_LOADED__ = true;

  const DEBUG = false;
  const BAR_ID  = 'markshow-bar';
  const BTN_ID  = 'markshow-toggle';
  const TOAST_ID= 'markshow-toast';

  const onSeriesPage = () => /#\/detail\/series\//.test(location.hash);
  const log = (...a) => DEBUG && console.log('[MarkShow]', ...a);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  // ---- toast ----
  function toast(msg, ms=1400) {
    let el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = TOAST_ID;
      Object.assign(el.style, {
        position:'fixed', top:'72px', left:'50%', transform:'translateX(-50%)',
        padding:'10px 14px', background:'rgba(20,20,20,.92)', color:'#fff',
        borderRadius:'10px', zIndex:10000, fontWeight:'600', opacity:'0',
        transition:'opacity .18s'
      });
      document.body.appendChild(el);
    }
    el.textContent = msg; void el.offsetHeight; el.style.opacity = '1';
    if (ms > 0) setTimeout(() => { el.style.opacity='0'; setTimeout(()=>el.remove(),220); }, ms);
  }

  // ---- episode list detection ----
  function queryEpisodeRows() {
    const panel = [...document.querySelectorAll('*')].find(el => {
      const r = el.getBoundingClientRect?.(); if (!r) return false;
      return r.left > window.innerWidth * 0.45 && r.height > 200 && el.querySelector('a[href*="#/player/"], a[href*="#/detail/series/"]');
    });
    if (!panel) return [];
    const rows = [...panel.querySelectorAll('a[href*="#/detail/series/"], a[href*="#/player/"]')]
      .map(a => a.closest('div,li,article,section') || a);
    const out = []; const seen = new Set();
    for (const r of rows) { if (r && !seen.has(r)) { seen.add(r); const txt=(r.textContent||'').trim(); if (txt) out.push(r); } }
    return out;
  }

  function isRowWatched(row) {
    const t = (row.textContent || '').toLowerCase();
    return /\bwatched\b/.test(t) || /progress\s*100%/i.test(row.innerHTML);
  }

  async function toggleRowWatched(row) {
    const selectors = ['button', '[role="button"]', 'a', 'div'];
    const cues = ['watched', 'unwatched', 'mark as watched', 'mark watched', 'mark as unwatched', 'mark unwatched'];

    // First pass: inside the row
    for (const sel of selectors) {
      const cands = [...row.querySelectorAll(sel)];
      for (const el of cands) {
        const txt = (el.textContent || '').toLowerCase().trim();
        if (txt && cues.some(c => txt.includes(c))) { el.click(); return true; }
      }
    }
    // Focus row and retry around it
    row.click(); await sleep(120);
    const vicinity = row.closest('div,section,article') || document;
    for (const sel of selectors) {
      const cands = [...vicinity.querySelectorAll(sel)];
      for (const el of cands) {
        const txt = (el.textContent || '').toLowerCase().trim();
        if (txt && cues.some(c => txt.includes(c))) { el.click(); return true; }
      }
    }
    return false;
  }

  async function applyForShow(markWatched) {
    const rows = queryEpisodeRows();
    if (!rows.length) return toast('Couldn’t find episode list on this page.');

    let changed = 0, skipped = 0;
    toast(`${markWatched ? 'Marking' : 'Unmarking'} ${rows.length} episodes…`, 0);
    for (const row of rows) {
      const watched = isRowWatched(row);
      if ((markWatched && watched) || (!markWatched && !watched)) { skipped++; continue; }
      const ok = await toggleRowWatched(row);
      if (ok) { changed++; await sleep(120); }
    }
    toast(`${markWatched ? 'Marked watched' : 'Marked unwatched'}: ${changed} • Skipped: ${skipped}`);
  }

  function stylePill(btn) {
    Object.assign(btn.style, {
      display:'inline-flex', alignItems:'center', padding:'10px 14px',
      border:'none', borderRadius:'9999px', background:'rgba(255,255,255,0.12)',
      color:'#fff', fontSize:'14px', fontWeight:'600', cursor:'pointer',
      backdropFilter:'blur(4px)', boxShadow:'0 4px 12px rgba(0,0,0,0.35)'
    });
    btn.onmouseenter = () => (btn.style.background = 'rgba(255,255,255,0.22)');
    btn.onmouseleave = () => (btn.style.background = 'rgba(255,255,255,0.12)');
  }

  function computeAllWatched() {
    const rows = queryEpisodeRows();
    if (!rows.length) return false;
    return rows.every(isRowWatched);
  }

  function renderButton() {
    if (!onSeriesPage()) { const b=document.getElementById(BAR_ID); if (b) b.remove(); return; }

    let bar = document.getElementById(BAR_ID);
    if (!bar) {
      bar = document.createElement('div');
      bar.id = BAR_ID;
      Object.assign(bar.style, {
        position:'fixed', top:'20px', right:'26px', zIndex:9999, display:'flex', gap:'8px', flexWrap:'wrap'
      });
      document.body.appendChild(bar);
    }

    let btn = document.getElementById(BTN_ID);
    if (!btn) { btn = document.createElement('button'); btn.id = BTN_ID; stylePill(btn); bar.appendChild(btn); }

    const allWatched = computeAllWatched();
    btn.textContent = allWatched ? 'Mark Show Unwatched' : 'Mark Show Watched';
    btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); applyForShow(!allWatched); };
  }

  function tick() { renderButton(); }
  setInterval(tick, 700);
  window.addEventListener('hashchange', () => setTimeout(tick, 120));
  document.addEventListener('visibilitychange', tick);
  const mo = new MutationObserver(() => tick());
  mo.observe(document.body, { childList:true, subtree:true });
  setTimeout(tick, 250);
})();