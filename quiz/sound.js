// BGM・効果音（ブラウザの Web Audio で、その場で音を合成する。音源ファイルは使わない）
//
//  ループ：  Sound.loop('lobby' | 'think' | 'drumroll' | null, 開始までの秒数)
//  効果音：  Sound.play('intro' | 'reveal' | 'bigFanfare' | 'interim' | 'results' | 'buzzer' | 'beep', 引数)
//           不正解の演出：'tear' | 'fire' | 'wave' | 'shatter' | 'zap' | 'crush' | 'explosion'　AIの演出：'aiLaugh' | 'stamp'
//  設定：    Sound.config({ on, volume })   ※ volume は 0〜1
//  ブラウザの仕様で、最初に一度クリックなどの操作の中で Sound.unlock() を呼ぶ必要がある
(function () {
  let ctx = null, master = null, noiseBuf = null;
  let on = true, volume = 0.6, unlocked = false;
  let cur = null, timer = null, step = 0, nextAt = 0, startAt = 0, startTimer = null;
  const active = new Set(); // 鳴っているループの音（切り替え時に止める。効果音は止めない）
  let inLoop = false;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.connect(ctx.destination);
    applyGain();
    // 2秒分のホワイトノイズ（ドラム・シンバル用）
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function applyGain() { if (master) master.gain.setTargetAtTime(on ? volume : 0, ctx.currentTime, 0.05); }

  // ---------- 音の部品 ----------
  function env(g, t, peak, attack, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function track(node, end) {
    if (inLoop) { active.add(node); node.onended = () => active.delete(node); }
    node.stop(end);
  }
  function tone(t, freq, dur, type = 'square', peak = 0.12, opts = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    if (opts.detune) o.detune.value = opts.detune;
    let out = g;
    if (opts.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; g.connect(f); out = f; }
    o.connect(g); out.connect(master);
    env(g, t, peak, opts.attack || 0.005, dur);
    o.start(t); track(o, t + dur + 0.05);
  }
  function noise(t, dur, peak, type, freq, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(g); g.connect(master);
    env(g, t, peak, 0.002, dur);
    s.start(t); track(s, t + dur + 0.05);
  }
  // 周波数が変化するノイズ（破れる・燃える・波などの効果音用）
  function sweep(t, dur, peak, type, f0, f1, q = 1, attack = 0.01) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    env(g, t, peak, attack, dur);
    s.start(t); track(s, t + dur + 0.05);
  }
  const kick = (t, p = 0.5) => tone(t, 140, 0.16, 'sine', p, { to: 42 });
  const hat = (t, p = 0.06) => noise(t, 0.04, p, 'highpass', 7500);
  const snare = (t, p = 0.18) => { noise(t, 0.12, p, 'bandpass', 1900, 0.8); tone(t, 190, 0.07, 'triangle', p * 0.5); };
  const clap = (t, p = 0.14) => { noise(t, 0.09, p, 'bandpass', 1300, 1.2); noise(t + 0.012, 0.1, p * 0.8, 'bandpass', 1300, 1.2); };
  const cymbal = (t, p = 0.22, dur = 2.4) => noise(t, dur, p, 'highpass', 5200);
  const brass = (t, freq, dur, p = 0.07) => { // ラッパ風（ノコギリ波2本を少しずらす）
    tone(t, freq, dur, 'sawtooth', p, { lp: 2400, attack: 0.03, detune: -7 });
    tone(t, freq, dur, 'sawtooth', p, { lp: 2400, attack: 0.03, detune: 7 });
  };
  const chord = (t, freqs, dur, p) => freqs.forEach((f) => brass(t, f, dur, p));
  const N = (name) => { // 'E4' などの音名 → 周波数
    const m = /^([A-G])(#?)(\d)$/.exec(name);
    const idx = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12;
    return 440 * Math.pow(2, idx / 12);
  };

  // ---------- ループBGM ----------
  const LOOPS = {
    // 参加受付：軽快なダンスビート（124BPM）
    lobby: { bpm: 124, play(s, t) {
      const bar = Math.floor(s / 16) % 4, i = s % 16;
      const roots = ['E2', 'C2', 'D2', 'B1'][bar];
      const chords = [['E4', 'G4', 'B4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['B3', 'D4', 'F#4']][bar];
      if (i % 4 === 0) kick(t, 0.45);
      if (i % 4 === 2) hat(t, 0.07);
      if (i === 4 || i === 12) clap(t, 0.12);
      if (i % 2 === 0) tone(t, N(roots) * (i % 4 === 2 ? 2 : 1), 0.18, 'square', 0.05, { lp: 900 });
      if (i === 2 || i === 7 || i === 10) chords.forEach((n) => tone(t, N(n), 0.12, 'square', 0.022, { lp: 3000 }));
    } },
    // シンキングタイム：時計のチクタク＋低いパルス（100BPM）
    think: { bpm: 100, play(s, t) {
      const i = s % 16;
      if (i % 4 === 0) tone(t, i % 8 === 0 ? 1500 : 1100, 0.03, 'triangle', 0.2);
      if (i % 4 === 0) tone(t, 82.4, 0.25, 'sine', 0.18);
      if (i === 0) tone(t, N('E3'), 1.1, 'triangle', 0.04, { attack: 0.2 });
      if (i === 8) tone(t, N('G3'), 1.1, 'triangle', 0.035, { attack: 0.2 });
    } },
    // ドラムロール：だんだん大きくなる連打
    drumroll: { bpm: 150, play(s, t, elapsed) {
      const p = Math.min(0.32, 0.07 + elapsed * 0.05);
      noise(t, 0.07, p, 'bandpass', 1700 + Math.random() * 300, 0.7);
      if (s % 2 === 0) noise(t + 0.03, 0.06, p * 0.8, 'bandpass', 1500, 0.7);
      if (s % 16 === 0) tone(t, 70, 0.3, 'sine', 0.12 + p * 0.3);
    } },
  };
  function schedule() {
    const L = LOOPS[cur]; if (!L) return;
    const stepDur = 60 / L.bpm / 4;
    inLoop = true;
    while (nextAt < ctx.currentTime + 0.12) {
      L.play(step, nextAt, nextAt - startAt);
      nextAt += stepDur; step++;
    }
    inLoop = false;
  }
  function stopLoopSounds() { clearInterval(timer); timer = null; for (const n of active) { try { n.stop(); } catch (e) {} } active.clear(); }
  function loop(name, delay = 0) {
    clearTimeout(startTimer);
    if (name === 'lobby' || name === 'think') name = null; // BGMは鳴らさない（ドラムロールと効果音だけ）
    if (name === cur && timer) return;
    stopLoopSounds(); cur = name || null;
    if (!cur || !ctx) return;
    const begin = () => { step = 0; startAt = nextAt = ctx.currentTime + 0.05; timer = setInterval(schedule, 25); schedule(); };
    if (delay > 0) startTimer = setTimeout(begin, delay * 1000); else begin();
  }

  // ---------- 効果音 ----------
  const SFX = {
    // 作成者発表：駆け上がる音＋ジャン！
    intro(t) {
      ['E5', 'G5', 'B5', 'E6'].forEach((n, i) => tone(t + i * 0.08, N(n), 0.12, 'square', 0.06));
      chord(t + 0.34, [N('E4'), N('G#4'), N('B4'), N('E5')], 0.7, 0.05);
      kick(t + 0.34, 0.5); cymbal(t + 0.34, 0.16, 1.4);
    },
    // 正解発表：シンバル＋「タッタラー！」
    reveal(t) {
      cymbal(t, 0.24, 2.6); kick(t, 0.55);
      chord(t, [N('G4'), N('B4'), N('D5')], 0.14, 0.05);
      chord(t + 0.16, [N('G4'), N('B4'), N('D5')], 0.14, 0.05);
      chord(t + 0.32, [N('C5'), N('E5'), N('G5'), N('C6')], 1.1, 0.055);
    },
    // 1位発表：大きなファンファーレ
    bigFanfare(t) {
      cymbal(t, 0.28, 3.2); kick(t, 0.6);
      const seq = [['C5', 0], ['C5', 0.14], ['C5', 0.28], ['C5', 0.42], ['G#4', 0.6], ['A#4', 0.84], ['C5', 1.08], ['A#4', 1.3], ['C5', 1.44]];
      seq.forEach(([n, d]) => chord(t + d, [N(n), N(n) / 2], d === 1.44 ? 1.8 : 0.13, 0.05));
      chord(t + 1.44, [N('C4'), N('E4'), N('G4'), N('C5'), N('E5')], 1.8, 0.04);
      cymbal(t + 1.44, 0.26, 3);
      kick(t + 1.44, 0.6);
    },
    // 途中結果：軽いジングル
    interim(t) {
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(t + i * 0.1, N(n), 0.14, 'square', 0.06));
      chord(t + 0.42, [N('C5'), N('E5'), N('G5')], 0.7, 0.045); cymbal(t + 0.42, 0.12, 1.2);
    },
    // 最終結果の開始：ジャーン
    results(t) {
      kick(t, 0.55); cymbal(t, 0.24, 2.6);
      chord(t, [N('D4'), N('F#4'), N('A4'), N('D5')], 1.4, 0.05);
    },
    // 時間切れ：ブー
    buzzer(t) {
      tone(t, 110, 0.75, 'sawtooth', 0.16, { lp: 1200 });
      tone(t, 117, 0.75, 'sawtooth', 0.16, { lp: 1200 });
    },
    // 残り5秒のカウント：ピッ（残り1秒は高く）
    beep(t, rem) { tone(t, rem === 1 ? 1760 : 1320, 0.12, 'sine', 0.3); },
    // ---------- 不正解の演出 ----------
    // ビリビリッ（紙が裂ける）
    tear(t) { t += 0.35; for (let i = 0; i < 3; i++) sweep(t + i * 0.13, 0.16, 0.35, 'bandpass', 2600, 900, 2.5); sweep(t + 0.42, 0.5, 0.28, 'bandpass', 3200, 700, 2); },
    // ボオッ（一気に燃え上がる）
    fire(t) { sweep(t, 0.5, 0.5, 'lowpass', 300, 2600, 0.8, 0.15); sweep(t + 0.4, 1.8, 0.3, 'bandpass', 900, 400, 0.6, 0.05); for (let i = 0; i < 14; i++) noise(t + 0.4 + Math.random() * 1.6, 0.02, 0.18, 'highpass', 4000); },
    // ザバーン（大波が来て引いていく）
    wave(t) { sweep(t, 0.9, 0.45, 'lowpass', 300, 2500, 0.7, 0.6); kick(t + 0.75, 0.4); sweep(t + 0.85, 1.6, 0.4, 'lowpass', 3000, 250, 0.7, 0.05); },
    // パリーン（ガラスが割れる）
    shatter(t) { kick(t + 0.12, 0.35); noise(t + 0.12, 0.35, 0.45, 'highpass', 3500); for (let i = 0; i < 12; i++) tone(t + 0.15 + Math.random() * 0.9, 2500 + Math.random() * 3500, 0.12, 'sine', 0.05); },
    // バリバリッ（雷）
    zap(t) { noise(t, 0.25, 0.6, 'highpass', 1200); kick(t, 0.6); for (let i = 0; i < 16; i++) tone(t + 0.45 + i * 0.055, 90 + Math.random() * 160, 0.05, 'sawtooth', 0.12, { lp: 3000 }); sweep(t + 1.4, 1.2, 0.12, 'lowpass', 800, 200, 0.6); },
    // ドスン、グシャ（重りで潰れる）
    crush(t) { t += 0.5; tone(t, 90, 0.5, 'sine', 0.8, { to: 35 }); noise(t, 0.25, 0.4, 'lowpass', 900); sweep(t + 0.02, 0.3, 0.25, 'bandpass', 1800, 500, 1.5); },
    // ドカーン（大爆発）
    explosion(t) { tone(t, 70, 1.4, 'sine', 0.9, { to: 25 }); noise(t, 0.12, 0.7, 'highpass', 800); sweep(t, 2.4, 0.6, 'lowpass', 2500, 120, 0.7, 0.01); for (let i = 0; i < 10; i++) noise(t + 0.3 + Math.random() * 1.2, 0.04, 0.15, 'highpass', 3000); },
    // ---------- AIの演出 ----------
    // ロボットの笑い声「ハッハッハッ」
    aiLaugh(t) {
      for (let i = 0; i < 6; i++) {
        const f = 420 - i * 22, tt = t + i * 0.17;
        tone(tt, f, 0.12, 'square', 0.09, { to: f * 0.8, lp: 2200 });
        tone(tt, f * 1.5, 0.12, 'square', 0.03, { to: f * 1.2, lp: 2200 });
        noise(tt, 0.05, 0.05, 'bandpass', 2400, 2);
      }
      tone(t + 1.1, 300, 0.5, 'square', 0.06, { to: 160, lp: 1800 });
    },
    // ロボットの登場音（ピピッ）
    aiIn(t) { [880, 1320, 1760].forEach((f, i) => tone(t + i * 0.07, f, 0.08, 'square', 0.06)); sweep(t, 0.5, 0.15, 'bandpass', 400, 3000, 3); },
    // 最終結果の6位以下の発表：ポン
    rankPop(t) { tone(t, 660, 0.12, 'triangle', 0.22, { to: 990 }); tone(t + 0.06, 1320, 0.16, 'sine', 0.1); },
    // ハンコ（ドン）
    stamp(t) { kick(t, 0.4); noise(t, 0.06, 0.2, 'lowpass', 1500); },
  };
  function play(name, arg) {
    if (!ctx || !SFX[name]) return;
    SFX[name](ctx.currentTime + 0.02, arg);
  }

  window.Sound = {
    unlock() { if (!ctx) init(); ctx.resume(); unlocked = true; },
    get unlocked() { return unlocked && ctx && ctx.state === 'running'; },
    config(c) { if (!c) return; on = c.on !== false; if (typeof c.volume === 'number') volume = Math.max(0, Math.min(1, c.volume)); if (ctx) applyGain(); },
    loop() {}, play() {}, // 音は鳴らさない（BGM・効果音ともオフ）
    get current() { return cur; },
  };
})();
