/* Shared by every page: the menu, the footer, and the lists of posts.
   To rename or add a menu item, edit MENU. */
const MENU = [
  ['blog.html', 'Study topics'],
  ['research.html', 'Research'],
  ['publications.html', 'Publications'],
  ['teaching.html', 'Teaching'],
  ['team.html', 'Team'],
  ['about.html', 'About']
];
{
  const root = document.currentScript.dataset.root || '';
  const here = document.body.dataset.page || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const links = MENU.map(([u, t]) => `<a href="${root}${u}"${u === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  document.currentScript.insertAdjacentHTML('beforebegin',
    `<a class="skip" href="#main">Skip to content</a>
     <header class="top"><div class="wrap"><a class="brand" href="${root}index.html">Masahiro Yamada, Ph.D.</a>
     <nav aria-label="Main">${links}</nav></div></header>`);

  document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    document.body.insertAdjacentHTML('beforeend',
      `<footer class="foot"><div class="wrap"><div><strong>Masahiro Yamada, Ph.D., NSCA-CSCS</strong>Assistant Professor of Kinesiology, California State University San Marcos<br>For research, speaking or mentorship, find me on LinkedIn: Masahiro Yamada, Ph.D.</div>
       <nav aria-label="Footer">${links}</nav></div></footer>`);
    if (!window.POSTS) return;
    const label = p => [SERIES[p.series], p.vol && 'Vol. ' + p.vol, p.level, p.date].filter(Boolean).map(esc).join(' · ');

    const key = p => p.file.replace('.html', '');
    const card = p => `<article class="${esc(p.series)}"><div class="pic">${artFor(key(p), p.series)}</div><p class="meta">${label(p)}</p><h3><a href="${root}posts/${p.file}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p></article>`;

    // A series page: all posts in that series
    if ($('series')) $('series').innerHTML = POSTS.filter(p => p.series === $('series').dataset.series).map(card).join('');

    // Study topics: search and filters
    if ($('posts')) {
      const opts = (id, vals) => $(id).insertAdjacentHTML('beforeend', vals.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''));
      opts('f-series', Object.entries(SERIES).filter(([k]) => POSTS.some(p => p.series === k)));
      opts('f-level', [...new Set(POSTS.map(p => p.level).filter(Boolean))].map(l => [l, l]));
      const draw = () => {
        const q = $('q').value.trim().toLowerCase(), s = $('f-series').value, l = $('f-level').value;
        const hit = POSTS.filter(p => (!s || p.series === s) && (!l || p.level === l) &&
          (!q || [p.title, p.summary, ...(p.terms || [])].join(' ').toLowerCase().includes(q)));
        $('count').textContent = hit.length ? `${hit.length} ${hit.length === 1 ? 'topic' : 'topics'}` : 'No topics match. Try a broader word, or clear the filters.';
        $('posts').innerHTML = hit.map(card).join('');
      };
      ['q', 'f-series', 'f-level'].forEach(i => $(i).addEventListener('input', draw));
      draw();
    }

    // Inside a post: label, series list, previous/next, author note
    const file = document.body.dataset.post, me = POSTS.find(p => p.file === file);
    if (me) {
      const set = POSTS.filter(p => p.series === me.series), i = set.indexOf(me);
      $('meta').innerHTML = label(me);
      if ($('art')) $('art').innerHTML = artFor(key(me), me.series);
      document.querySelector('.ptop')?.classList.add(me.series);
      $('toc').innerHTML = `<strong>${esc(SERIES[me.series])}</strong><ol>` + set.map(p =>
        `<li><a href="${p.file}"${p === me ? ' aria-current="page"' : ''}>${p.vol ? esc(p.vol) + '. ' : ''}${esc(p.title)}</a></li>`).join('') + `</ol><p style="margin-top:14px"><a href="${root}blog.html" style="border:0;text-decoration:underline">All study topics</a></p>`;
      const pn = (p, t) => p ? `<a href="${p.file}"><small>${t}</small>${esc(p.title)}</a>` : '';
      $('after').innerHTML = `<nav class="pn" aria-label="Previous and next">${pn(set[i - 1], 'Previous')}${pn(set[i + 1], 'Next')}</nav>
        <aside class="author"><p><strong>Written by Dr. Masa.</strong> Masahiro Yamada is an assistant professor of kinesiology at California State University San Marcos who studies motor learning and control. See his <a href="${root}research.html">research</a>, <a href="${root}teaching.html">teaching</a> or <a href="${root}about.html">bio</a>.</p></aside>`;
    }
  });
}
