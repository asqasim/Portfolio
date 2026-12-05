/* Replaces inline onerror="..." handlers so the page CSP can forbid inline scripts.
   Put data-fb="remove" | "thumb" | "mark" | "pd" on an <img>; the matching fallback runs if it fails to load. */
(() => {
  const act = {
    remove: i => i.remove(),
    thumb: i => { if (window.thumbErr) window.thumbErr(i) },
    pd: i => { if (window.pdImgErr) window.pdImgErr(i) },
    mark: i => { if (i.parentNode) i.parentNode.classList.remove('has-img'); i.remove() }
  };
  const run = i => { const a = act[i.dataset.fb]; if (a) a(i) };
  document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset.fb) run(t) }, true);
  document.addEventListener('load', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset.ok === 'has-img' && t.parentNode) t.parentNode.classList.add('has-img') }, true);
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('img[data-fb]').forEach(i => { if (i.complete && !i.naturalWidth) run(i) }));
})();
