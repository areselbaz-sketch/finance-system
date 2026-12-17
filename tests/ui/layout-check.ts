/* עותק של LAYOUT_CHECK_JS מ-packages/core/src/layoutcheck.ts בסטודיו (לקח 190). אחרי שינוי שם מעתיקים לכאן. */
export const LAYOUT_CHECK_JS = String.raw`
// overlapping grid/flex siblings, and text that overflows its box.
(() => {
  const out = [], vis = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getClientRects().length; };
  const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0,2).join('.') : '');
  const T = 1.5;
  // visually hidden boxes (sr-only, form honeypot): 1px or less, everything inside is skipped
  const tiny = [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); return vis(e) && (b.width <= 1 || b.height <= 1) && e.children.length; });
  for (const e of document.querySelectorAll('body *')) {
    if (!vis(e) || e.closest('canvas,svg,pre,code,[data-lc-skip]') || tiny.some(t => t !== e && t.contains(e))) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const p = e.parentElement; if (!p || !vis(p)) continue;
    const ps = getComputedStyle(p), pr = p.getBoundingClientRect();
    const scrolls = /(auto|scroll)/.test(ps.overflowX + ps.overflowY);
    const es = getComputedStyle(e), pos = es.position;
    // an inline box's glyph area is taller than its line (font ascent+descent): allow that, but not padding
    const lh = parseFloat(es.lineHeight), inner = r.height - parseFloat(es.paddingTop) - parseFloat(es.paddingBottom) - parseFloat(es.borderTopWidth) - parseFloat(es.borderBottomWidth);
    const V = es.display === 'inline' && lh > 0 ? Math.max(T, (inner - lh) / 2 + T) : T;
    if (!scrolls && pos !== 'fixed' && pos !== 'absolute' && (r.left < pr.left - T || r.right > pr.right + T || r.bottom > pr.bottom + V))
      out.push(['sticks-out', name(e), 'in', name(p), Math.round(Math.max(pr.left - r.left, r.right - pr.right, r.bottom - pr.bottom)) + 'px']);
    // clipped: parent hides overflow and the child is cut at the bottom/top (content lost)
    if (!scrolls && /hidden|clip/.test(ps.overflowY + ps.overflowX) && pos !== 'absolute' && pos !== 'fixed' && (r.bottom > pr.bottom + V || r.top < pr.top - V))
      out.push(['clipped', name(e), 'in', name(p), Math.round(Math.max(r.bottom - pr.bottom, pr.top - r.top)) + 'px']);
    // text overflow: element with direct text, content wider/taller than box while clipping or not
    const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const s = es;
    if (hasText && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== 'auto' && s.overflowX !== 'scroll' && s.textOverflow !== 'ellipsis')
      out.push(['text-overflow', name(e), (e.textContent || '').trim().slice(0, 30), (e.scrollWidth - e.clientWidth) + 'px']);
  }
  // siblings overlapping inside grid/flex containers
  for (const c of document.querySelectorAll('body *')) {
    const d = getComputedStyle(c).display; if (!vis(c) || !/grid|flex/.test(d)) continue;
    const k = [...c.children].filter(x => vis(x) && !/absolute|fixed/.test(getComputedStyle(x).position));
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
      const a = k[i].getBoundingClientRect(), b = k[j].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 3 && oy > 3) out.push(['overlap', name(k[i]), name(k[j]), Math.round(ox) + 'x' + Math.round(oy)]);
    }
  }
  return out;
})()
`;
