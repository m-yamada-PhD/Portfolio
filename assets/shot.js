/* The free throw on the home page. Heights are to scale: 125 px = 1 m, a 3.05 m rim,
   and the ball follows a true parabola. "Take a shot" adds an attempt; the spread
   shrinks with practice. It is an illustration, not a model of learning. */
{
  const svg = document.getElementById('shot'), btn = document.getElementById('shoot'), out = document.getElementById('score');
  const M = 125, FLOOR = 530, RIM = [668, FLOOR - 3.05 * M], POSES = 9, STEP = 23, G = 9.81 * M;
  const seg = { shank: 55, thigh: 55, trunk: 66, neck: 20, uarm: 37, fore: 34, hand: 15 };
  // Angles in degrees from straight up, positive toward the basket
  const keys = [
    [0, { shank: 30, thigh: -46, trunk: 20, uarm: 150, fore: 48, hand: 30 }, 0],
    [.5, { shank: 18, thigh: -26, trunk: 8, uarm: 88, fore: -8, hand: -50 }, 0],
    [.8, { shank: 5, thigh: -5, trunk: 2, uarm: 42, fore: 26, hand: 20 }, 8],
    [1, { shank: 0, thigh: 0, trunk: 2, uarm: 38, fore: 42, hand: 112 }, 16]
  ];
  const pose = t => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [a, A, la] = keys[i], [b, B, lb] = keys[i + 1], u = (t - a) / (b - a);
    const at = k => (A[k] + (B[k] - A[k]) * u) * Math.PI / 180;
    const go = (q, k, len = seg[k]) => [q[0] + len * Math.sin(at(k)), q[1] - len * Math.cos(at(k))];
    const ankle = [24 + t * STEP * (POSES - 1), FLOOR - 9 - la - (lb - la) * u];
    const knee = go(ankle, 'shank'), hip = go(knee, 'thigh'), sh = go(hip, 'trunk'), head = go(sh, 'trunk', seg.neck + 4), el = go(sh, 'uarm'), wr = go(el, 'fore'), fi = go(wr, 'hand');
    return { ankle, toe: [ankle[0] + 22, ankle[1] + 5], knee, hip, sh, head, el, wr, fi };
  };
  const n = v => v.toFixed(1), at = q => n(q[0]) + ' ' + n(q[1]);
  const body = t => { const j = pose(t); return `<path d="M${at(j.toe)}L${at(j.ankle)}L${at(j.knee)}L${at(j.hip)}L${at(j.sh)}L${at(j.el)}L${at(j.wr)}L${at(j.fi)}"/><circle cx="${n(j.head[0])}" cy="${n(j.head[1])}" r="12"/>`; };
  const REL = .8, hold = t => { const j = pose(Math.min(t, REL)); return [j.fi[0] + 7, j.fi[1] - 12]; };
  const from = hold(REL);
  // Launch speed that carries the ball to a landing point dx px from the rim's center
  const flight = (deg, dx) => {
    const a = deg * Math.PI / 180, d = RIM[0] + dx - from[0], h = from[1] - RIM[1];
    const v = Math.sqrt(G * d * d / (2 * Math.cos(a) ** 2 * (d * Math.tan(a) - h)));
    const pos = s => [from[0] + v * Math.cos(a) * s, from[1] - v * Math.sin(a) * s + G * s * s / 2];
    return { pos, T: d / (v * Math.cos(a)), good: Math.abs(dx) < 10 };
  };
  const path = f => { let d = ''; for (let i = 0; i <= 40; i++) d += (i ? 'L' : 'M') + at(f.pos(f.T * i / 40)); return d; };
  const best = flight(52, 0);
  let wrist = ''; for (let i = 0; i <= 40; i++) wrist += (i ? 'L' : 'M') + at(pose(i / 40).wr);

  svg.innerHTML =
    `<g id="tries">${[[47, -46], [57, 34], [50, -24], [55, 17]].map(a => `<path d="${path(flight(...a))}"/>`).join('')}</g>` +
    `<g class="plate">${Array.from({ length: POSES }, (_, i) => `<g opacity="${(.22 + .6 * (i / (POSES - 1)) ** 1.6).toFixed(2)}">${body(i / (POSES - 1))}</g>`).join('')}</g>` +
    `<path class="wrist" d="${wrist}"/><path class="arc" d="${path(best)}"/>` +
    `<g class="strobe">${Array.from({ length: 8 }, (_, i) => { const q = best.pos(best.T * i / 8); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="15"/>`; }).join('')}</g>` +
    `<g class="hoop"><path class="board" d="M${RIM[0] + 48} ${RIM[1] - 112}V${RIM[1] + 20}"/><path class="pole" d="M${RIM[0] + 48} ${RIM[1] - 20}H${RIM[0] + 82}V${FLOOR}"/><path class="net" d="M${RIM[0] - 26} ${RIM[1]}L${RIM[0] - 14} ${RIM[1] + 50}H${RIM[0] + 14}L${RIM[0] + 26} ${RIM[1]}M${RIM[0] - 9} ${RIM[1]}L${RIM[0] + 14} ${RIM[1] + 50}M${RIM[0] + 9} ${RIM[1]}L${RIM[0] - 14} ${RIM[1] + 50}M${RIM[0] - 21} ${RIM[1] + 24}H${RIM[0] + 21}"/><path class="rim" d="M${RIM[0] - 28} ${RIM[1]}H${RIM[0] + 48}"/></g>` +
    `<g id="live" class="live"></g><g id="ball" class="ball"><circle r="15"/><path d="M-15 0H15M0 -15V15M-10.5 -10.5C-4 -4 -4 4 -10.5 10.5M10.5 -10.5C4 -4 4 4 10.5 10.5"/></g>`;

  const live = svg.querySelector('#live'), ball = svg.querySelector('#ball'), tries = svg.querySelector('#tries');
  const put = (q, r = 0) => ball.setAttribute('transform', `translate(${at(q)}) rotate(${r})`);
  put(best.pos(best.T * .5));
  let shots = 0, made = 0, raf = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / .5; // roughly normal, SD 1

  btn.addEventListener('click', () => {
    if (raf) return;
    const spread = 5 + 24 * Math.exp(-shots / 6), f = flight(52 + bell() * spread / 7, bell() * spread);
    const finish = () => {
      raf = 0; live.innerHTML = ''; shots++; if (f.good) made++;
      tries.insertAdjacentHTML('beforeend', `<path class="${f.good ? 'in' : ''}" d="${path(f)}"/>`);
      if (tries.children.length > 24) tries.firstChild.remove();
      out.textContent = `${made} of ${shots} made`;
    };
    if (still) { put(f.pos(f.T)); finish(); return; }
    const t0 = performance.now(), wind = 750, drop = .22;
    const tick = now => {
      const s = (now - t0) / 1000, w = s * 1000 / wind, t = Math.min(1, w);
      if (t < 1 || s < f.T) live.innerHTML = body(t);
      const air = s - REL * wind / 1000;
      if (air < 0) put(hold(t));
      else if (air < f.T) put(f.pos(air), -air * 500);
      else if (air < f.T + drop) { const e = f.pos(f.T), k = air - f.T; put(f.good ? [RIM[0], e[1] + k * 330] : f.pos(f.T - k * .35), -f.T * 500); }
      else { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
}
