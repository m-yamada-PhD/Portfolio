/* Drawings used across the site.
   ART holds one small picture per study post (the key is the post's file name without .html)
   and one per page. A post with no picture of its own gets its series picture (ml or neuro).
   To add one: copy an entry, keep inside a 320 x 200 box.
   Classes: a = accent line, d = faint line, f = solid shape, g = accent solid shape. */
{
  const p = (d, c = '') => `<path d="${d}" class="${c}"/>`;
  const o = (x, y, r, c = 'f') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
  const run = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const curve = (x0, x1, f, step = 3) => { let s = ''; for (let x = x0; x <= x1; x += step) s += (s ? 'L' : 'M') + x + ' ' + f(x).toFixed(1); return s; };
  const limb = (x, y, r, a, b, c) => { const k = [x + 70 * Math.cos(a), y + 70 * Math.sin(a)], w = [k[0] + 62 * Math.cos(b), k[1] + 62 * Math.sin(b)]; return p(`M${x} ${y}L${k.map(Math.round).join(' ')}L${w.map(Math.round).join(' ')}`, c) + o(...k.map(Math.round), r) + o(...w.map(Math.round), r, c === 'd' ? 'f' : 'g'); };
  const spike = 'M20 138H90C108 138 114 130 122 118C138 90 142 32 156 32C172 32 176 158 198 160C224 162 234 138 266 138H300';
  const burst = (x, y) => run(7, i => p(`M${x + i * 6} ${y - [6, 14, 22, 26, 20, 13, 5][i]}V${y + [6, 14, 22, 26, 20, 13, 5][i]}`));
  // A sway path like the ones a force plate records, from a fixed seed so it never changes
  const sway = (() => { let s = 7, x = 160, y = 100, vx = 0, vy = 0, d = 'M160 100'; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .5; for (let i = 0; i < 260; i++) { vx = vx * .8 + r() * 9 - (x - 160) * .012; vy = vy * .8 + r() * 6 - (y - 100) * .02; x += vx; y += vy; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return d; })();

  const ART = {
    'motor-learning-1': limb(90, 60, 5, 1.35, .75, 'd') + limb(90, 60, 5, 1, .3, 'd') + limb(90, 60, 5, .6, -.1, 'd') + limb(90, 60, 6, .2, -.55, '') + p('M173 157C205 128 212 88 212 41', 'a') + o(90, 60, 9),
    'motor-learning-2': o(60, 150, 8) + p('M60 150C80 80 170 40 254 54', 'd') + p('M60 150C120 150 220 120 254 54', 'd') + p('M60 150L254 54', 'a') + o(262, 50, 26, '') + o(262, 50, 9, 'g'),
    'motor-learning-3': p('M160 28L88 78M88 78L52 128M88 78L124 128M52 128L34 172M52 128L70 172M124 128L106 172M160 28L232 78L268 128M232 78L196 128M268 128L286 172M268 128L250 172M196 128L178 172', 'd') + p('M160 28L88 78L124 128L142 172', 'a') + o(160, 28, 8) + o(88, 78, 7) + o(232, 78, 5) + o(124, 128, 7) + o(142, 172, 9, 'g'),
    'motor-learning-4': p('M20 62H300M20 138H300', 'd') + burst(40, 62) + burst(150, 62) + burst(260, 62) + burst(95, 138) + burst(205, 138),
    'motor-learning-5': p('M40 70H112M196 70H280', '') + p('M268 60L282 70L268 80', '') + p('M112 42H196V98H112Z', 'a') + p('M280 92V152H196M132 152H70V92', 'd') + p('M176 140L152 164M152 140L176 164', 'a'),
    'motor-learning-6': [[24, 160, .5], [90, 146, .85], [186, 128, 1.25]].map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M0 0C10 -60 26 -60 26 -20C26 10 40 10 48 -20C56 -60 70 -60 66 -20C62 14 78 10 88 -14', i === 2 ? 'a' : '')}</g>`).join(''),
    'motor-learning-7': p('M40 24V172H296', 'd') + p('M52 158L284 40', 'a') + [[70, 140], [92, 150], [112, 118], [138, 124], [160, 92], [184, 100], [206, 70], [232, 78], [254, 46]].map(c => o(...c, 6)).join(''),
    'motor-learning-8': o(126, 100, 68, '') + o(194, 100, 68, 'a') + p('M160 41A68 68 0 0 1 160 159A68 68 0 0 1 160 41Z', 'g'),
    'motor-learning-9': p(curve(24, 296, x => { const u = (x - 160) / 92; return 124 - 60 * (u ** 4 - 1.7 * u * u); }).replace(/ (\d)/g, ' $1'), '') + p('M160 98C178 100 190 108 200 118', 'a') + o(160, 110, 13, 'g'),
    'neurophysiology-1': o(72, 90, 24, '') + o(72, 90, 8) + p('M54 74L30 46M38 56L20 60M52 104L26 128M36 119L34 142M72 66L78 32M76 46L94 30M66 113L62 150') + p('M96 92C116 96 120 96 132 96', '') + run(4, i => p(`M${138 + i * 32} 96h20`, 'thick')) + p('M132 96H264', '') + p('M264 96L292 66M264 96L300 96M264 96L292 126') + o(292, 66, 6, 'g') + o(300, 96, 6, 'g') + o(292, 126, 6, 'g'),
    'neurophysiology-2': run(14, i => (Math.floor(i / 2) === 3 ? '' : o(30 + i * 20, 84, 7) + o(30 + i * 20, 116, 7) + p(`M${30 + i * 20} 91V109`, 'd'))) + p('M146 70V130M174 70V130', 'a') + run(6, i => { const x = 40 + i * 48; return p(`M${x - 7} 44h14M${x} 37v14`, 'a') + p(`M${x - 7} 158h14`); }),
    'neurophysiology-3': p('M20 118H300', 'd dash') + p(spike, 'a'),
    'neurophysiology-4': p('M20 60H300', 'd dash') + p('M20 150H50C60 150 62 134 70 134C82 134 90 150 104 150H130C140 150 144 112 154 112C168 112 176 150 192 150H214C224 150 228 82 240 82C256 82 266 150 284 150H300', 'a'),
    'neurophysiology-5': p('M70 118C52 84 78 36 132 28C190 20 252 46 256 92C258 122 236 130 214 130C196 146 164 142 150 132C122 142 84 146 70 118Z') + p('M150 132C166 112 134 98 100 106M164 26C156 56 172 70 158 94M208 40C204 68 224 84 254 84', 'd') + p('M164 26C158 56 176 72 160 96', 'a') + p('M212 132C240 126 252 144 240 158C226 172 200 164 198 144', 'a') + p('M182 142C184 160 190 172 188 186M200 150C200 164 206 172 204 186'),
    'neurophysiology-6': p('M160 20V184', 'd dash') + p('M96 176V120C96 92 224 92 224 62V26', 'a') + p('M214 38L224 24L234 38', 'a') + o(96, 176, 7) + o(96, 120, 7) + o(224, 62, 7),
    'neurophysiology-7': p('M160 16V184', 'd dash') + p('M96 24V84C96 112 224 104 224 134V174', 'a') + p('M214 162L224 176L234 162', 'a') + o(96, 24, 7) + o(224, 134, 7),
    'neurophysiology-8': p('M32 34V166M288 34V166', 'thick') + run(4, i => p(`M32 ${48 + i * 34.6}H132M188 ${48 + i * 34.6}H288`)) + run(3, i => p(`M92 ${65 + i * 34.6}H228`, 'a thick') + run(4, j => p(`M${100 + j * 12} ${65 + i * 34.6}l-6 -9M${220 - j * 12} ${65 + i * 34.6}l6 -9`, 'a'))),
    'neurophysiology-9': p('M20 168H300', 'd') + p('M24 168C32 168 36 128 44 128C56 128 62 168 78 168H92C98 168 102 128 108 128C116 128 118 146 124 146C130 146 130 104 138 104C146 104 148 122 154 122C160 122 160 90 168 90C176 90 178 108 184 108C190 108 190 82 196 82', '') + p('M206 168C212 80 220 42 244 40H290', 'a'),
    'neurophysiology-10': p('M160 24V172M28 172H296', 'd') + p(curve(28, 290, x => { const v = (x - 160) / 130; return 172 - 92 * (v >= 0 ? (1 - v) / (1 + v / .25) : 1 + .4 * (1 - Math.exp(v / .18))); }), 'a') + o(160, 80, 8),
    'neurophysiology-11': o(82, 78, 46, '') + p('M58 62C70 74 72 74 82 76C92 74 94 74 106 62M58 100C70 86 74 84 82 84C90 84 94 86 106 100', 'd') + p('M104 62C170 20 230 40 252 112', '') + p('M242 132C190 170 140 140 104 96', 'a') + p('M118 98L102 94L104 111', 'a') + p('M250 104C232 124 232 156 250 178C268 156 268 124 250 104Z', 'thin') + o(104, 62, 6),
    research: p('M160 20V180M50 100H270', 'd dash') + p(sway, 'a thin') + o(160, 100, 5),
    publications: [2, 1, 0].map(i => `<g transform="translate(${110 + i * 26} ${40 - i * 10}) rotate(${i * 5 - 4})">${p('M0 0H92V126H0Z', 'sheet')}${i ? '' : p('M14 22H78', 'a') + run(6, j => p(`M14 ${40 + j * 12}H${j === 5 ? 50 : 78}`, 'd'))}</g>`).join(''),
    teaching: p('M40 24V172H296', 'd') + p('M48 46C78 124 130 146 288 152', 'a') + [[56, 66], [74, 84], [92, 120], [112, 112], [136, 142], [162, 134], [190, 154], [220, 144], [250, 156], [280, 148]].map(c => o(...c, 5)).join(''),
    team: run(5, i => { const x = 48 + i * 56, h = [0, 10, -4, 12, 4][i], y = 60 + h, c = i === 2 ? 'a' : ''; return o(x, y, 12, i === 2 ? 'g' : 'f') + p(`M${x} ${y + 14}V122M${x} 122L${x - 14} 174M${x} 122L${x + 14} 174`, c) + (i < 4 ? p(`M${x} ${y + 26}L${x + 28} ${100}L${x + 56} ${60 + [10, -4, 12, 4][i] + 26}`, 'd') : ''); }) + p('M20 176H300', 'd'),
    about: p('M40 172C84 4 190 -8 250 74', 'a dash') + p('M222 78H280', 'thick') + p('M228 82L238 122H264L274 82M240 82L262 122M262 82L240 122', 'd') + p('M288 34V92') + o(60, 118, 17, 'g') + p('M43 118H77M60 101V135', 'seam')
  };
  ART.ml = ART.blog = ART['motor-learning-9']; ART.neuro = ART['neurophysiology-1'];
  window.artFor = (key, series) => `<svg class="art" viewBox="0 0 320 200" aria-hidden="true">${ART[key] || ART[series] || ''}</svg>`;

  for (const el of document.querySelectorAll('[data-art]')) el.innerHTML = artFor(el.dataset.art);
}
