// 正解発表の演出（投影画面用）
//  不正解の演出：①破れる ②燃える ③大波 ⑤ガラス ⑥雷 ⑨ぺしゃんこ ⑩大爆発 を問題ごとに順番に使う（7問を超えたら最初に戻る）
//  AIの演出：AIダミーの選択肢を選んだ人に、ロボットが笑って釣り針と「AIに騙された」のハンコ
//  正解の演出：正解者の写真が金色に光る（クラッカーは screen.html 側）
(function () {
const R = (a, b) => a + Math.random() * (b - a);
const L = (cls, style = '', html = '') => `<div class="L ${cls}" style="${style}">${html}</div>`;

// ---------- 質感テクスチャ ----------
const SOOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .06  0 0 0 0 .045  0 0 0 0 .03  2.2 0 0 0 -.95"/></filter><rect width="200" height="200" filter="url(#a)"/></svg>`;
document.documentElement.style.setProperty('--soot', `url("data:image/svg+xml,${encodeURIComponent(SOOT_SVG)}")`);

const after = (sec, fn) => setTimeout(fn, sec * 1000);
const urlOf = (bg) => (bg.match(/url\(["']?(.*?)["']?\)$/) || [])[1];

function wisps(ph, n, top) {
  let h = '';
  for (let i = 0; i < n; i++) h += L('wisp', `left:${R(10, 55)}%;top:${top}%;--wx:${R(-40, 40)}%;--wd:${R(0, 2.4).toFixed(2)}s`);
  ph.insertAdjacentHTML('beforeend', h);
}
function embers(ph, n) {
  let h = '';
  for (let i = 0; i < n; i++) { const e = Math.random() < .5; h += L('ember', `left:${e ? R(0, 96) : (Math.random() < .5 ? R(0, 6) : R(90, 96))}%;top:${e ? (Math.random() < .5 ? R(0, 5) : R(91, 96)) : R(0, 96)}%;--ed:${R(0, 1).toFixed(2)}s`); }
  ph.insertAdjacentHTML('beforeend', h);
}


// ⑤ ガラス
function fxGlass(ph, bg, d) {
  const cx = R(40, 56), cy = R(36, 50), n = 9, rays = [];
  for (let i = 0; i < n; i++) rays.push((i + R(-.3, .3)) * Math.PI * 2 / n);
  rays.sort((a, b) => a - b);
  const edge = (a) => { const dx = Math.cos(a), dy = Math.sin(a); let t = 1e9;
    if (dx > 0) t = Math.min(t, (100 - cx) / dx); if (dx < 0) t = Math.min(t, -cx / dx);
    if (dy > 0) t = Math.min(t, (100 - cy) / dy); if (dy < 0) t = Math.min(t, -cy / dy); return [cx + dx * t, cy + dy * t]; };
  const ring = rays.map((a) => { const r = R(16, 26); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const corners = [[100, 100], [0, 100], [0, 0], [100, 0]].map((p) => ({ p, a: (Math.atan2(p[1] - cy, p[0] - cx) + Math.PI * 2) % (Math.PI * 2) }));
  const polys = [];
  for (let i = 0; i < n; i++) {
    const a1 = rays[i], a2 = i + 1 < n ? rays[i + 1] : rays[0] + Math.PI * 2, j = (i + 1) % n;
    polys.push({ pts: [[cx, cy], ring[i], ring[j]], inner: true });
    const mid = []; corners.forEach((c) => { let a = c.a; if (a < a1) a += Math.PI * 2; if (a < a2) mid.push({ p: c.p, a }); });
    mid.sort((x, y) => x.a - y.a);
    const out = [ring[i], edge(a1), ...mid.map((m) => m.p), edge(a2), ring[j]];
    if (Math.random() < .55 && out.length === 4) { // 外側をさらに2つに割る
      const m1 = [(out[0][0] + out[1][0]) / 2, (out[0][1] + out[1][1]) / 2], m2 = [(out[2][0] + out[3][0]) / 2, (out[2][1] + out[3][1]) / 2];
      polys.push({ pts: [out[0], m1, m2, out[3]] }, { pts: [m1, out[1], out[2], m2] });
    } else polys.push({ pts: out });
  }
  let lines = '';
  rays.forEach((a, i) => { const e = edge(a); lines += `M${cx} ${cy} L${ring[i][0]} ${ring[i][1]} L${e[0]} ${e[1]} `; });
  lines += 'M' + ring.map((p) => p.join(' ')).join(' L') + ' Z';
  ph.insertAdjacentHTML('beforeend', `<svg class="L crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="k1" d="${lines}"/><path class="k2" d="${lines}"/></svg>` + L('impact', `left:${cx}%;top:${cy}%`));
  const s = ph.clientWidth, safeBg = bg.replace(/"/g, "'");
  after(d + .5, () => {
    if (!ph.isConnected) return;
    ph.querySelector('.crack')?.remove(); ph.querySelector('.impact')?.remove();
    const p = ph.querySelector('.pic'); if (p) p.style.opacity = 0;
    polys.forEach((poly) => {
      const w = document.createElement('div'); w.className = 'sh';
      const ang = R(0, 360) | 0;
      w.innerHTML = `<i style="clip-path:polygon(${poly.pts.map((q) => q[0].toFixed(1) + '% ' + q[1].toFixed(1) + '%').join(',')});background-image:linear-gradient(${ang}deg, rgba(255,255,255,.28), rgba(255,255,255,0) 40%, rgba(255,255,255,0) 70%, rgba(200,230,255,.15)),${safeBg};filter:brightness(${R(.85, 1.12).toFixed(2)})"></i>`;
      ph.appendChild(w);
      const mx = poly.pts.reduce((a, q) => a + q[0], 0) / poly.pts.length - cx, my = poly.pts.reduce((a, q) => a + q[1], 0) / poly.pts.length - cy;
      if (poly.inner || Math.random() < .3) {
        w.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: `translate(${mx * .02 * s}px,${s * 2.2}px) rotateZ(${R(-70, 70)}deg) rotateX(${R(40, 120)}deg)`, opacity: 0 }],
          { duration: R(800, 1200), delay: R(0, 380), fill: 'forwards', easing: 'cubic-bezier(.55,0,1,.45)' });
      } else {
        w.animate([{ transform: 'none' }, { transform: `translate(${mx * .0025 * s}px,${my * .0025 * s + s * .01}px) rotate(${R(-2, 2)}deg)` }], { duration: 200, fill: 'forwards' });
      }
    });
    for (let i = 0; i < 16; i++) { // 細かいかけら
      const el = document.createElement('i'); el.className = 'sliver';
      const w = R(.02, .05) * s; el.style.width = w + 'px'; el.style.height = w * R(.5, 1.4) + 'px';
      el.style.left = cx + '%'; el.style.top = cy + '%'; el.style.clipPath = 'polygon(0 0,100% 30%,40% 100%)'; ph.appendChild(el);
      const vx = R(-1, 1) * s * .8, up = R(.1, .5) * s;
      el.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${vx * .5}px,${-up}px) rotate(${R(-200, 200)}deg)`, opacity: 1, offset: .3 },
        { transform: `translate(${vx}px,${s * 1.6}px) rotate(${R(-500, 500)}deg)`, opacity: 0 }], { duration: R(800, 1200), fill: 'forwards', easing: 'cubic-bezier(.3,.5,.7,1)' });
    }
  });
}

// ⑥ 雷
function boltPts(x0, y0, x1, y1, n, amp) {
  let w = 0; const walk = [0];
  for (let k = 1; k <= n; k++) { w += R(-amp, amp); walk.push(w); }
  const pts = [];
  for (let k = 0; k <= n; k++) { const t = k / n; pts.push([x0 + (x1 - x0) * t + walk[k] - t * walk[n], y0 + (y1 - y0) * t]); }
  return pts;
}
function fxZap(ph, d) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'L boltsvg'); svg.setAttribute('viewBox', '-30 -90 160 190'); svg.setAttribute('preserveAspectRatio', 'none');
  ph.appendChild(svg);
  const pic = ph.querySelector('.pic');
  const draw = (paths) => { svg.innerHTML = paths.map(([p, w]) => { const pts = p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    return `<polyline class="g" points="${pts}" stroke-width="${w * 3}"/><polyline class="c" points="${pts}" stroke-width="${w}"/>`; }).join(''); };
  const strike = () => {
    const main = boltPts(50 + R(-35, 35), -90, R(35, 65), R(18, 40), 16, 7), paths = [[main, 1.6]];
    for (let b = 0; b < 3; b++) { const k = 3 + (Math.random() * 9 | 0), st = main[k]; paths.push([boltPts(st[0], st[1], st[0] + R(-35, 35), st[1] + R(20, 45), 6, 4), .7]); }
    draw(paths);
  };
  const arcs = () => { const paths = [];
    for (let i = 0; i < 3; i++) { const a = [R(5, 95), R(5, 95)], b = [a[0] + R(-35, 35), a[1] + R(-35, 35)]; paths.push([boltPts(a[0], a[1], b[0], b[1], 7, 4), .5]); }
    draw(paths); };
  const seq = [[0, 'S'], [.06, 'X'], [.11, 'S'], [.17, 'X'], [.27, 'S'], [.4, 'X']];
  seq.forEach(([t, m]) => after(d + t, () => {
    if (!ph.isConnected) return;
    if (m === 'S') { strike(); pic.style.filter = 'brightness(2.6) contrast(.8) saturate(.3)'; }
    else { svg.innerHTML = ''; pic.style.filter = 'brightness(.6) saturate(.6)'; }
  }));
  for (let t = .45; t < 1.35; t += .07) after(d + t, () => { if (!ph.isConnected) return; arcs(); pic.style.filter = `brightness(${R(.7, 1.6).toFixed(2)}) saturate(.5)`; });
  after(d + 1.4, () => {
    if (!ph.isConnected) return;
    svg.innerHTML = ''; pic.style.filter = ''; pic.classList.add('burnt');
    ph.insertAdjacentHTML('beforeend', L('scorch')); requestAnimationFrame(() => ph.querySelector('.scorch')?.classList.add('on'));
    wisps(ph, 4, 0); embers(ph, 5);
  });
}



// ---------- 列全体にかける演出（③大波・⑩大爆発） ----------
function rel(el, root) { const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
function clipOf(root) { return root.closest('#app') || root; }

// ③ 画面の外側から大波が来て、引き波で写真を画面の外へさらう
function groupWater(root, tiles, d) {
  const clip = clipOf(root), C = clip.getBoundingClientRect(), r = rel(root, clip);
  const fromRight = r.x + r.w / 2 > C.width / 2; // 外側から
  const margin = r.w * .08;
  const wave = document.createElement('div'); wave.className = 'gfx wave';
  const W = fromRight ? C.width - r.x + margin * 2 : r.x + r.w + margin * 2;
  Object.assign(wave.style, { top: (r.y - r.h * .12) + 'px', height: (r.h * 1.24) + 'px', width: W + 'px',
    left: fromRight ? (r.x - margin) + 'px' : (r.x + r.w + margin - W) + 'px' });
  if (!fromRight) wave.style.transform = 'scaleX(-1)';
  wave.innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="none">
    <defs><linearGradient id="wg${fromRight}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#d8f0ff" stop-opacity=".9"/><stop offset=".08" stop-color="#7cc4ee" stop-opacity=".78"/><stop offset=".35" stop-color="#2b86c4" stop-opacity=".72"/><stop offset="1" stop-color="#114f8c" stop-opacity=".8"/></linearGradient>
    <linearGradient id="wv${fromRight}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#001a33" stop-opacity=".35"/></linearGradient></defs>
    <path class="body" d="M150 0 L1000 0 L1000 600 L40 600 C90 520 20 430 70 340 C110 270 40 200 90 130 C120 80 110 40 150 0Z" fill="url(#wg${fromRight})"/>
    <path d="M150 0 L1000 0 L1000 600 L40 600 C90 520 20 430 70 340 C110 270 40 200 90 130 C120 80 110 40 150 0Z" fill="url(#wv${fromRight})"/>
    <path class="foam" d="M150 0 C110 40 120 80 90 130 C40 200 110 270 70 340 C20 430 90 520 40 600" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" filter="url(#foam)" opacity=".95"/>
    <path d="M260 40 C230 160 290 300 240 420 M420 0 C380 200 460 380 400 600 M640 60 C600 240 680 360 630 560" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="10" filter="url(#foam)"/>
  </svg>`;
  clip.appendChild(wave);
  const sign = fromRight ? 1 : -1, off = (W + 10) * sign;
  const T1 = .8, HOLD = .25, T2 = 1.3, TT = T1 + HOLD + T2;
  after(d, () => {
    if (!wave.isConnected) return;
    wave.animate([{ transform: `translateX(${off}px)${fromRight ? '' : ' scaleX(-1)'}`, easing: 'cubic-bezier(.25,.6,.45,1)' },
      { transform: `translateX(0)${fromRight ? '' : ' scaleX(-1)'}`, offset: T1 / TT },
      { transform: `translateX(${-sign * 6}px)${fromRight ? '' : ' scaleX(-1)'}`, offset: (T1 + HOLD) / TT, easing: 'cubic-bezier(.4,0,.8,.6)' },
      { transform: `translateX(${off}px)${fromRight ? '' : ' scaleX(-1)'}` }],
      { duration: TT * 1000, fill: 'forwards' }).onfinish = () => wave.remove();
    // 波の先端のしぶき
    after(T1 * .85, () => {
      for (let i = 0; i < 26; i++) {
        const el = document.createElement('i'); el.className = 'drop gfx'; const sz = R(4, 12);
        el.style.width = el.style.height = sz + 'px';
        el.style.left = (fromRight ? r.x - margin * .3 : r.x + r.w + margin * .3) + 'px'; el.style.top = (r.y + R(0, r.h)) + 'px';
        clip.appendChild(el);
        const vx = -sign * R(20, 110), up = R(30, 120);
        el.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${vx * .6}px,${-up}px)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.4,0,1,1)' },
          { transform: `translate(${vx}px,${up * .6}px)`, opacity: 0 }], { duration: R(600, 900), fill: 'forwards' }).onfinish = () => el.remove();
      }
    });
  });
  const front0 = fromRight ? C.width : 0, front1 = fromRight ? r.x - margin : r.x + r.w + margin;
  tiles.forEach((t) => {
    const ph = t.querySelector('.ph'), p = rel(ph, clip), cx = p.x + p.w / 2;
    const k = Math.min(1, Math.max(0, (front0 - cx) / (front0 - front1) * sign));
    const hit = d + T1 * (1 - Math.pow(1 - k, .6)); // 先端が届く時刻（おおよそ）
    const recede = d + T1 + HOLD, carry = T2 * .9;
    const dist = fromRight ? C.width - p.x + p.w * .6 : -(p.x + p.w * 1.6);
    const hold = Math.max(.05, recede - hit), tot = hold + carry;
    after(hit, () => {
      if (!ph.isConnected) return;
      const rot = R(-25, 25);
      ph.animate([{ transform: 'none', filter: 'none' },
        { transform: `translate(${-sign * R(4, 14)}%, ${R(-14, -4)}%) rotate(${rot}deg)`, filter: 'saturate(.7) brightness(.85)', offset: .12 / tot, easing: 'ease-in-out' },
        { transform: `translate(${-sign * R(2, 8)}%, ${R(-4, 8)}%) rotate(${rot * -.6}deg)`, filter: 'saturate(.65) brightness(.8)', offset: hold / tot, easing: 'cubic-bezier(.5,0,.9,.7)' },
        { transform: `translate(${dist}px, ${R(-.15, .15) * C.height}px) rotate(${sign * R(160, 420)}deg)`, filter: 'saturate(.6) brightness(.7)' }],
        { duration: tot * 1000, fill: 'forwards' });
    });
  });
}

// ⑩ 不正解側の真ん中で大爆発、写真が画面の外へ吹っ飛ぶ
function groupBoom(root, tiles, d) {
  const clip = clipOf(root), C = clip.getBoundingClientRect(), r = rel(root, clip);
  const cx = r.x + r.w / 2, cy = r.y + r.h * .42, big = Math.min(r.w, r.h) * 1.05;
  const mk = (cls, css) => { const el = document.createElement('i'); el.className = cls + ' gfx'; Object.assign(el.style, css); clip.appendChild(el); return el; };
  const scorch = document.createElement('div'); scorch.className = 'gfx boomscorch';
  root.insertBefore(scorch, root.firstChild);
  after(d, () => {
    if (!clip.isConnected) return;
    const fl = mk('gflash', {}); fl.animate([{ opacity: 0 }, { opacity: .95, offset: .08 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).onfinish = () => fl.remove();
    clip.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-12px,6px)' }, { transform: 'translate(10px,-8px)' }, { transform: 'translate(-7px,5px)' }, { transform: 'translate(4px,-3px)' }, { transform: 'translate(0,0)' }], { duration: 600 });
    const ring = mk('shock', { left: cx + 'px', top: cy + 'px', width: big + 'px', height: big + 'px' });
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.05)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.2)', opacity: 0 }], { duration: 650, fill: 'forwards', easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => ring.remove();
    for (let i = 0; i < 12; i++) {
      const z = big * R(.45, .85), el = mk('fb', { left: cx + 'px', top: cy + 'px', width: z + 'px', height: z + 'px' });
      const x = R(-.3, .3) * big, y = R(-.3, .15) * big;
      el.animate([{ transform: `translate(-50%,-50%) translate(${x * .2}px,${y * .2}px) scale(.05)`, opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: .35 },
        { transform: `translate(-50%,-50%) translate(${x * 1.2}px,${y - big * .35}px) scale(1.2)`, opacity: 0 }], { duration: R(900, 1300), fill: 'forwards', easing: 'ease-out' }).onfinish = () => el.remove();
    }
    for (let i = 0; i < 9; i++) {
      const z = big * R(.3, .6), el = mk('sm', { left: cx + 'px', top: cy + 'px', width: z + 'px', height: z + 'px' });
      const a = R(0, Math.PI * 2), v = big * R(.15, .55);
      el.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 0 },
        { transform: `translate(-50%,-50%) translate(${Math.cos(a) * v}px,${Math.sin(a) * v * .6}px) scale(1)`, opacity: .75, offset: .25 },
        { transform: `translate(-50%,-50%) translate(${Math.cos(a) * v * 1.4}px,${Math.sin(a) * v * .6 - big * .6}px) scale(1.7)`, opacity: 0 }],
        { duration: R(2200, 3200), delay: 150, fill: 'both', easing: 'ease-out' }).onfinish = () => el.remove();
    }
    for (let i = 0; i < 40; i++) {
      const el = mk('spark', { left: cx + 'px', top: cy + 'px', width: R(3, 6) + 'px', height: R(3, 6) + 'px' });
      const a = R(0, Math.PI * 2), v = big * R(.4, 1.1);
      el.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${Math.cos(a) * v}px,${Math.sin(a) * v - big * .2}px)`, opacity: 1, offset: .5 },
        { transform: `translate(-50%,-50%) translate(${Math.cos(a) * v * 1.3}px,${Math.sin(a) * v + big * .4}px)`, opacity: 0 }], { duration: R(900, 1500), fill: 'forwards', easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => el.remove();
    }
    scorch.classList.add('on');
    const diag = Math.hypot(C.width, C.height);
    tiles.forEach((t) => {
      const ph = t.querySelector('.ph'), p = rel(ph, clip);
      let vx = p.x + p.w / 2 - cx, vy = p.y + p.h / 2 - cy; const n = Math.hypot(vx, vy) || 1;
      if (n < 5) { vx = R(-1, 1); vy = -1; }
      const ux = vx / n, uy = vy / n - .25, D = diag * R(.8, 1.1), rot = R(360, 900) * (ux >= 0 ? 1 : -1);
      ph.animate([{ transform: 'none', filter: 'none' },
        { transform: `translate(${ux * p.w * .25}px,${uy * p.w * .25}px) rotate(${rot * .04}deg) scale(1.12)`, filter: 'brightness(2.2) saturate(.6)', offset: .1 },
        { transform: `translate(${ux * D}px,${uy * D}px) rotate(${rot}deg) scale(.7)`, filter: 'sepia(.6) brightness(.35) contrast(1.4)' }],
        { duration: R(1500, 1900), delay: R(0, 60), fill: 'forwards', easing: 'cubic-bezier(.45,.15,.6,1)' });
    });
  });
}


// ---------- 外から使う部分 ----------
const FX_ORDER = [1, 2, 3, 5, 6, 9, 10];
const FX_SOUND = { 1: 'tear', 2: 'fire', 3: 'wave', 5: 'shatter', 6: 'zap', 9: 'crush', 10: 'explosion' };
const fxFor = (qNo) => FX_ORDER[(Math.max(1, qNo) - 1) % FX_ORDER.length];

function build(k, ph, img, d) {
  let h = '';
  if (k === 1) {
    h += L('half l', `background-image:${img}`) + L('half r', `background-image:${img}`);
  } else if (k === 2) {
    let f = ''; // 一気に燃え上がる炎
    for (let i = 0; i < 24; i++) { const w = R(18, 32), t = R(.5, .85); f += `<i style="left:${R(10, 90 - w).toFixed(1)}%;width:${w.toFixed(1)}%;aspect-ratio:.7;--x:${R(-20, 20).toFixed(0)}%;--t:${t.toFixed(2)}s;--dl:${(-R(0, t)).toFixed(2)}s"></i>`; }
    h += L('fireglow') + L('fire', '', f) + L('ash', '', '<i></i><i></i>') + L('smoke', 'left:35%');
  } else if (k === 9) {
    h += L('weight', '', '100t') + L('stars', '', '★ ☆ ★');
  }
  if (h) ph.insertAdjacentHTML('beforeend', h);
  if (k === 5) fxGlass(ph, img, d);
  if (k === 6) fxZap(ph, d);
}
function applyFx(tile, k, delay) {
  tile.style.setProperty('--d', delay + 's');
  tile.classList.add('lose', 'fx' + k);
  const ph = tile.querySelector('.ph');
  build(k, ph, ph.querySelector('.pic').style.backgroundImage.replace(/"/g, "'"), delay);
}

// 不正解の演出（col：その選択肢の列、tiles：不正解者の写真タイル）
function wrong(col, tiles, qNo) {
  if (!tiles.length) return;
  const k = fxFor(qNo), d = .3;
  tiles.forEach((t) => applyFx(t, k, d));
  if (k === 3) groupWater(col, tiles, d);
  if (k === 10) groupBoom(col, tiles, d);
  if ([5, 6, 9].includes(k)) setTimeout(() => shake(), k === 9 ? 900 : 500);
  if (window.Sound) setTimeout(() => Sound.play(FX_SOUND[k]), d * 1000 - 100);
}
function shake() {
  const app = document.getElementById('app');
  app.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(6px,-5px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'translate(0,0)' }], { duration: 450 });
}
// 発表済みの状態をアニメーションなしで表示（画面の読み込み直し・描き直し用）
function wrongStatic(tiles) { tiles.forEach((t) => t.classList.add('lose', 'gone')); }

// AIの演出（choice：AIダミーの選択肢、tiles：それを選んだ人）
const robot = document.createElement('div');
robot.className = 'robot';
robot.innerHTML = `<svg class="bot" viewBox="0 0 120 140">
        <line x1="60" y1="4" x2="60" y2="22" stroke="#9adfff" stroke-width="4"/><circle cx="60" cy="6" r="6" fill="#ff2e88"/>
        <rect x="10" y="22" width="100" height="78" rx="18" fill="#cfd8e6" stroke="#3ee8ff" stroke-width="3"/>
        <rect x="20" y="34" width="80" height="50" rx="10" fill="#0b1830"/>
        <path class="eye" d="M32 58 Q40 46 48 58" stroke="#3ee8ff" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path class="eye" d="M72 58 Q80 46 88 58" stroke="#3ee8ff" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect id="bot-mouth" x="44" y="66" width="32" height="10" rx="5" fill="#3ee8ff"/>
        <rect x="0" y="48" width="10" height="24" rx="4" fill="#9aa6b8"/><rect x="110" y="48" width="10" height="24" rx="4" fill="#9aa6b8"/>
        <rect x="34" y="104" width="52" height="34" rx="8" fill="#cfd8e6" stroke="#3ee8ff" stroke-width="3"/>
        <text x="60" y="127" text-anchor="middle" font-family="Dela Gothic One" font-size="14" fill="#0b1830">AI</text>
      </svg><div class="rbubble"></div>`;
const dim = document.createElement('div');
dim.className = 'aidim';
let aiTimers = [];
function marks(tiles, animate) {
  tiles.forEach((t, i) => {
    t.querySelectorAll('.hook,.stamp,.www').forEach((e) => e.remove());
    const sd = `--sd:${animate ? i * .04 : 0}s`;
    t.insertAdjacentHTML('beforeend', (animate ? `<div class="hook" style="${sd}"></div>` : '') + `<div class="stamp" style="${sd}${animate ? '' : ';animation-duration:0s'}">AIに騙された<b>−1点</b></div>` +
      `<div class="www" style="left:-10%;top:-10%;${sd}">ｗ</div><div class="www" style="right:-10%;top:10%;--sd:${(animate ? i * .04 : 0) + .6}s">ｗ</div>`);
  });
}
function ai(col, tiles, choice) {
  if (!robot.isConnected) document.body.append(dim, robot);
  aiTimers.forEach(clearTimeout); aiTimers = [];
  const bubble = robot.querySelector('.rbubble');
  bubble.innerHTML = '';
  robot.classList.remove('laugh');
  dim.classList.add('show'); robot.classList.add('show');
  if (window.Sound) Sound.play('aiIn');
  aiTimers.push(setTimeout(() => { bubble.innerHTML = `${choice} は、わたし <em>AI</em> が作った<br><em>ニセモノの答え</em> でした。`; }, 700));
  aiTimers.push(setTimeout(() => {
    bubble.innerHTML = tiles.length ? 'まんまと騙されましたね、<br>人間のみなさん <span class="w">ｗｗｗ</span><br><small>（AIを選んだ人は −1点）</small>' : '……誰も騙されませんでした。<br>人間、やりますね。';
    if (tiles.length) { robot.classList.add('laugh'); marks(tiles, true); if (window.Sound) { Sound.play('aiLaugh'); Sound.play('stamp'); } }
    col.classList.add('ai');
  }, 2600));
  aiTimers.push(setTimeout(hideAI, 6800));
}
function hideAI() { aiTimers.forEach(clearTimeout); aiTimers = []; robot.classList.remove('show', 'laugh'); dim.classList.remove('show'); }
function aiStatic(col, tiles) { col.classList.add('ai'); marks(tiles, false); }

// 正解者が光る
function correct(col, tiles, animate) {
  col.classList.add('win');
  tiles.forEach((t) => { t.style.setProperty('--d', animate ? '0s' : '-1s'); t.classList.add('win'); });
}

// フィルター（炎のゆらぎ・波の泡）
document.addEventListener('DOMContentLoaded', () => {
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><filter id="firefx" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.025 0.07" numOctaves="2" seed="11"><animate attributeName="baseFrequency" dur="0.9s" values="0.025 0.07;0.03 0.09;0.025 0.07" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="28" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.2"/></filter><filter id="foam" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="2"/><feDisplacementMap in="SourceGraphic" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2"/></filter></svg>`);
});
window.FX = { wrong, wrongStatic, ai, aiStatic, hideAI, correct, fxFor };
})();
