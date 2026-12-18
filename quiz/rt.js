// リアルタイム通信（WebSocket）の小さなクライアント
// - 切れたら自動で再接続（0.5秒〜3秒間隔）
// - 15秒ごとに生存確認し、応答がなければ即つなぎ直す（Wi-Fi⇔モバイル通信の切替対策）
// - 画面に戻った時・ネットワーク復帰時はすぐに確認
// 使い方: const socket = io(); socket.on('connect'|'disconnect'|'state', fn); socket.emit(name, data, callback)
(function () {
  function createSocket() {
    const handlers = {};
    const fire = (ev, x) => (handlers[ev] || []).forEach((f) => f(x));
    const pending = new Map();
    let ws = null, seq = 0, retry = 0, pingTimer = null, pongTimer = null, reconnectTimer = null, isOpen = false;
    const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';

    function open() {
      clearTimeout(reconnectTimer);
      const w = new WebSocket(url);
      ws = w;
      w.onopen = () => {
        if (w !== ws) return;
        retry = 0; isOpen = true;
        startPing();
        fire('connect');
      };
      w.onmessage = (e) => {
        if (w !== ws) return;
        if (e.data === 'pong') { clearTimeout(pongTimer); return; }
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'ack') { const cb = pending.get(m.id); if (cb) { pending.delete(m.id); cb(m.d); } }
        else if (m.t === 'state') fire('state', m.d);
      };
      w.onclose = () => { if (w === ws) drop(); };
      w.onerror = () => { if (w === ws) drop(); };
    }

    // 接続を捨てて、少し待ってつなぎ直す
    function drop() {
      const w = ws; ws = null;
      if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) {} }
      stopPing();
      for (const cb of pending.values()) cb({ error: '通信が切れました', offline: true });
      pending.clear();
      if (isOpen) { isOpen = false; fire('disconnect'); }
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(open, Math.min(500 * Math.pow(2, retry++), 3000));
    }

    function check() {
      if (!ws || ws.readyState !== 1) return;
      ws.send('ping');
      clearTimeout(pongTimer);
      pongTimer = setTimeout(drop, 6000);
    }
    function startPing() { stopPing(); pingTimer = setInterval(check, 15000); }
    function stopPing() { clearInterval(pingTimer); clearTimeout(pongTimer); }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (ws && ws.readyState === 1) check(); else { retry = 0; clearTimeout(reconnectTimer); if (!ws) open(); }
    });
    window.addEventListener('online', () => { if (ws && ws.readyState === 1) check(); else { retry = 0; if (!ws) open(); } });

    open();

    return {
      on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
      emit(t, d, cb) {
        if (!ws || ws.readyState !== 1) { if (cb) cb({ error: '通信が切れています', offline: true }); return; }
        const id = ++seq;
        if (cb) pending.set(id, cb);
        ws.send(JSON.stringify({ t, id, d: d || {} }));
      },
      get connected() { return isOpen; },
    };
  }
  window.io = createSocket;

  // 参加用URLとQRコード（このページのURLから作る）
  window.JOIN_URL = new URL('./', location.href).href;
  let svgCache = null;
  window.joinQrSvg = function () {
    if (svgCache) return svgCache;
    if (typeof qrcode !== 'function') return '';
    const q = qrcode(0, 'M');
    q.addData(window.JOIN_URL);
    q.make();
    // 枠に合わせて伸縮するよう固定サイズを外す
    svgCache = q.createSvgTag({ cellSize: 4, margin: 2 })
      .replace(/<svg[^>]*>/, (tag) => tag.replace(/\s(width|height)="[^"]*"/g, ''));
    return svgCache;
  };
})();
