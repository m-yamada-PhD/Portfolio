/* Interactive models. A post shows one by including <div class="lab" data-lab="ap|force|info"></div>.
   These are simplified teaching models, not fitted to data. */
{
  const slider = (id, text, min, max, step, val) => `<label for="${id}">${text}: <output id="${id}-o"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sgn = n => (n < 0 ? '−' : '') + Math.abs(n);

  // Small SVG line chart. lines: [{pts:[[x,y]...], c, w, dash}], dots: [[x,y,label]]
  function chart(svg, o) {
    const W = svg.clientWidth || 600, H = 270, L = 52, R = 12, T = 12, B = 42;
    const X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R), Y = v => H - B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - T - B);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = o.yt.map(v => `<path d="M${L} ${Y(v)}H${W - R}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${sgn(v)}</text>`).join('') +
      o.xt.map(v => `<text x="${X(v)}" y="${H - B + 18}" text-anchor="middle">${sgn(v)}</text>`).join('') +
      `<text x="${(L + W - R) / 2}" y="${H - 5}" text-anchor="middle">${o.xl}</text>` +
      o.lines.map(l => `<path d="M${l.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${l.c}" stroke-width="${l.w || 2.5}" stroke-dasharray="${l.dash || ''}" stroke-linejoin="round"/>`).join('') +
      (o.dots || []).map(d => `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="6" fill="var(--green)"/>`).join('') +
      (o.notes || []).map(n => `<text x="${X(n[0])}" y="${Y(n[1])}" text-anchor="${n[3] || 'start'}">${n[2]}</text>`).join('');
  }

  const LABS = {
    ap: {
      html: `<h2>Try it: can you fire an action potential?</h2><p>The same stimulus is given twice. Change its strength and how soon the second one arrives.</p>` +
        slider('ap-s', 'Stimulus strength', 5, 45, 1, 20) + slider('ap-t', 'Second stimulus arrives after', 1, 8, .5, 6) +
        `<svg role="img" aria-label="Membrane voltage over time"></svg><p class="verdict" aria-live="polite"></p><p class="small soft" style="margin:12px 0 0">Simplified model: voltage in mV, resting potential −70, threshold −55. Just after a spike the threshold is raised and then recovers.</p>`,
      draw(el, $) {
        const s = +$('ap-s').value, d = +$('ap-t').value, a = 1, b = a + d;
        $('ap-s-o').textContent = `+${s} mV, reaching ${sgn(s - 70)} mV`; $('ap-t-o').textContent = `${d} ms`;
        const shape = [[0, -70], [.3, -55], [.7, 35], [1.4, -72], [1.9, -80], [3, -75], [5, -70]];
        const spike = t => { if (t < 0 || t >= 5) return -70; let i = 0; while (t >= shape[i + 1][0]) i++; const [p, q] = [shape[i], shape[i + 1]], u = (t - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * u * u * (3 - 2 * u); };
        const bump = t => t < 0 ? 0 : s * (t < .4 ? t / .4 : Math.exp(-(t - .4) / .5));
        const one = s >= 15, thr = -55 + 25 * Math.exp(-Math.max(0, d - 1.5) / 1.2);
        const base = spike(d), absolute = d < 2, two = one ? !absolute && base + s >= thr : false;
        const pts = []; for (let t = 0; t <= 14; t += .05) {
          let v = one ? spike(t - a) : -70 + bump(t - a);
          if (t >= b) { if (two) v = spike(t - b); else if (!one) v = Math.min(v + bump(t - b), -55.5); else if (!absolute) v = Math.min(v + bump(t - b), thr - .5); }
          pts.push([t, v]);
        }
        chart(el.querySelector('svg'), { x: [0, 14], y: [-90, 45], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [-70, -35, 0, 35], xl: 'Time (ms)', lines: [{ pts: [[0, -55], [14, -55]], c: 'var(--brass)', w: 2, dash: '6 5' }, { pts, c: 'var(--navy)' }], notes: [[13.9, -52, 'threshold', 'end'], [a, -87, '1st', 'middle'], [b, -87, '2nd', 'middle']] });
        return !one ? `<strong>No action potential.</strong> The membrane reaches only ${sgn(s - 70)} mV, short of the −55 mV threshold. A stimulus that falls short gives a small graded shift, never a small spike.`
          : two ? `<strong>Two action potentials.</strong> ${s > 20 && d < 5 ? 'The second stimulus is strong enough to overcome the raised threshold.' : 'The membrane has recovered enough to fire again.'} Both spikes are the same size, whatever the stimulus strength: all or none.`
          : absolute ? `<strong>The second stimulus fails.</strong> At ${d} ms the Na⁺ channels are inactivated, so no stimulus can fire the neuron. This is the absolute refractory period.`
          : `<strong>The second stimulus fails.</strong> The membrane is hyperpolarized and harder to excite. Wait longer or use a stronger stimulus. This is the relative refractory period.`;
      }
    },
    force: {
      html: `<h2>Try it: what sets the force of a contraction?</h2><p>Change the firing rate, the speed and direction of the movement, and the elbow angle.</p>` +
        slider('fo-r', 'Firing rate', 4, 50, 1, 24) + slider('fo-v', 'Contraction speed', -100, 100, 5, 30) + slider('fo-a', 'Elbow angle', 20, 150, 5, 90) +
        `<svg role="img" aria-label="Force plotted against contraction velocity"></svg><p class="verdict" aria-live="polite"></p><p class="small soft" style="margin:12px 0 0">Simplified model. The curve is force as a percentage of maximum isometric force, using a Hill-type force-velocity relationship. Real fusion rates depend on the muscle and fiber type.</p>`,
      draw(el, $) {
        const r = +$('fo-r').value, v = +$('fo-v').value, a = +$('fo-a').value;
        const act = clamp(1 / (1 + Math.exp(-(r - 18) / 6)) / .995, 0, 1);
        const fv = x => x >= 0 ? (1 - x) / (1 + x / .25) : 1 + .4 * (1 - Math.exp(x / .18));
        const F = x => 100 * act * fv(x / 100), arm = Math.sin(a * Math.PI / 180);
        const state = r >= 40 ? 'fused tetanus' : r >= 12 ? 'unfused tetanus' : 'single twitches';
        $('fo-r-o').textContent = `${r} Hz, ${state}`; $('fo-v-o').textContent = v ? `${Math.abs(v)}% of maximum, ${v > 0 ? 'shortening (concentric)' : 'lengthening (eccentric)'}` : 'isometric'; $('fo-a-o').textContent = `${a}°`;
        const pts = []; for (let x = -100; x <= 100; x += 2) pts.push([x, F(x)]);
        chart(el.querySelector('svg'), { x: [-100, 100], y: [0, 150], xt: [-100, -50, 0, 50, 100], yt: [0, 50, 100, 150], xl: 'Lengthening  ←  velocity (% of maximum)  →  shortening', lines: [{ pts, c: 'var(--navy)' }], dots: [[v, F(v)]] });
        const f = Math.round(F(v));
        return `<strong>Force: ${f}% of maximum isometric. Joint torque: ${Math.round(f * arm)}%.</strong> ${v > 0 ? 'The faster the muscle shortens, the fewer cross-bridges are attached, so force falls.' : v < 0 ? 'While lengthening, the muscle resists with more force than it can produce by shortening.' : 'With no movement, force depends on how strongly the muscle is activated.'} ${a === 90 ? 'At 90° the moment arm is longest.' : `At ${a}° the moment arm is ${Math.round(arm * 100)}% of its longest, so the same force turns the joint less.`}`;
      }
    },
    info: {
      html: `<h2>Try it: how many yes/no questions?</h2><p>One key is hidden in one of many boxes. Change the number of boxes, then add noise that flips some of the answers.</p>` +
        slider('in-n', 'Boxes', 1, 10, 1, 10) + slider('in-p', 'Noise', 0, 40, 5, 0) +
        `<svg role="img" aria-label="Boxes remaining after each question"></svg><p class="verdict" aria-live="polite"></p><p class="small soft" style="margin:12px 0 0">The chart shows the noise-free case. With noise, each answer carries 1 − H(p) bits, the capacity of a binary symmetric channel. Bits divided by capacity gives the fewest questions needed on average.</p>`,
      draw(el, $) {
        const b = +$('in-n').value, N = 2 ** b, p = $('in-p').value / 100;
        $('in-n-o').textContent = N.toLocaleString('en-US'); $('in-p-o').textContent = p ? `${Math.round(p * 100)}% of answers are wrong` : 'none';
        const H = p ? -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)) : 0, cap = 1 - H;
        const pts = []; for (let q = 0; q <= b; q++) { pts.push([q, N / 2 ** q]); if (q < b) pts.push([q + 1, N / 2 ** q]); }
        chart(el.querySelector('svg'), { x: [0, b], y: [0, N], xt: [...Array(b + 1).keys()], yt: [0, N / 2, N], xl: 'Questions asked (boxes remaining on the left)', lines: [{ pts, c: 'var(--navy)' }] });
        return `<strong>${N.toLocaleString('en-US')} boxes = ${b} ${b === 1 ? 'bit' : 'bits'}.</strong> Each clear answer halves what is left, so ${b === 1 ? 'one question is' : b + ' questions are'} enough. ` + (p ? `With ${Math.round(p * 100)}% noise each answer carries only ${cap.toFixed(2)} bits, so you need about ${Math.ceil(b / cap - 1e-9)} questions or more.` : 'Add noise to see why messages need repeating.');
      }
    }
  };
  const $ = id => document.getElementById(id);
  for (const el of document.querySelectorAll('[data-lab]')) {
    const lab = LABS[el.dataset.lab]; if (!lab) continue;
    el.innerHTML = lab.html;
    const go = () => { el.querySelector('.verdict').innerHTML = lab.draw(el, $); };
    el.addEventListener('input', go); addEventListener('resize', go); go();
  }
}
