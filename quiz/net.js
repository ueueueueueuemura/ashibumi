// 通信：管理画面を開いたPCが「親機」になり、投影画面と参加者のスマホはMQTT経由で親機につなぐ
(function () {
  var PREFIX = 'aidiot-quizking26-k3v9x7q2/';
  var BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  var rand = function () { return Math.random().toString(36).slice(2, 10); };
  // クイズ用の接続（rt.js が開く /ws）だけ差し替え、それ以外（MQTTのブローカー接続）は本物のWebSocketを使う
  var NativeWS = window.WebSocket;
  function install(Impl) {
    var W = function (url, protocols) {
      if (/\/ws$/.test(String(url)) && String(url).indexOf(location.host) >= 0) return new Impl();
      return protocols === undefined ? new NativeWS(url) : new NativeWS(url, protocols);
    };
    W.CONNECTING = 0; W.OPEN = 1; W.CLOSING = 2; W.CLOSED = 3; W.prototype = NativeWS.prototype;
    window.WebSocket = W;
  }
  var clients = [], subs = new Set(), onMsg = function () {}, onUp = function () {};
  function start() {
    BROKERS.forEach(function (u) {
      var c = mqtt.connect(u, { clientId: 'q' + rand() + rand(), clean: true, reconnectPeriod: 2000, connectTimeout: 8000, keepalive: 20 });
      c.on('connect', function () { subs.forEach(function (t) { c.subscribe(PREFIX + t, { qos: 1 }); }); onUp(); });
      c.on('message', function (t, p) { var d; try { d = JSON.parse(p.toString()); } catch (e) { return; } onMsg(t.slice(PREFIX.length), d); });
      c.on('error', function () {});
      clients.push(c);
    });
  }
  function sub(t) { if (subs.has(t)) return; subs.add(t); clients.forEach(function (c) { if (c.connected) c.subscribe(PREFIX + t, { qos: 1 }); }); }
  function unsub(t) { if (!subs.delete(t)) return; clients.forEach(function (c) { if (c.connected) c.unsubscribe(PREFIX + t); }); }
  function pub(t, o, retain) { var s = JSON.stringify(o); clients.forEach(function (c) { if (c.connected) c.publish(PREFIX + t, s, { qos: 1, retain: !!retain }); }); }
  var isState = function (x) { return typeof x === 'string' && x.lastIndexOf('{"t":"state"', 0) === 0; };

  // ================= 親機（管理画面） =================
  if (window.QUIZ_HOST) {
    var epoch = rand() + rand(), startAt = Date.now(), dead = false;
    var hub = QuizHub.createHub({ ADMIN_KEY: 'design' });
    window.__hub = hub;
    // 管理画面自身は親機に直接つなぐ
    var LocalWS = function () { var me = this; me.readyState = 0; setTimeout(function () { me._s = hub.connect(me); }, 0); };
    LocalWS.prototype._open = function () { this.readyState = 1; if (this.onopen) this.onopen(); };
    LocalWS.prototype._recv = function (t) { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: t }); };
    LocalWS.prototype.send = function (d) { if (this._s) this._s.send(d); };
    LocalWS.prototype.close = function () { this.readyState = 3; if (this._s) this._s.close(); };
    install(LocalWS);

    var rem = new Map(), phPub = new Map();
    var down = function (id, t, d) { var r = rem.get(id); pub('dn/' + id, { n: r ? ++r.dn : 0, t: t, d: d, e: epoch }); };
    var photos = function (text) {
      var re = /\/photo\/([0-9a-f]{24})(\?v=\d+)?/g, m;
      while ((m = re.exec(text))) (function (full, key) {
        if (phPub.get(key) === full) return;
        phPub.set(key, full);
        hub.storage.get('ph:' + key).then(function (img) { if (img) pub('ph/' + key, { r: full, u: 'data:' + img.type + ';base64,' + img.data }, true); else phPub.delete(key); });
      })(m[0], m[1]);
    };
    onUp = function () { pub('host', { e: epoch, at: startAt }, true); phPub.clear(); rem.forEach(function (r) { r.last = ''; }); };
    onMsg = function (t, d) {
      if (!d) return;
      if (t === 'host') {
        if (d.e !== epoch && d.at > startAt && !dead) {
          dead = true; clients.forEach(function (c) { c.end(true); });
          var b = document.createElement('div');
          b.textContent = '別のタブ（または別のPC）で管理画面が開かれました。この画面は使えません。閉じてください。';
          b.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;color:#b91c1c;font:700 22px/1.6 sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px';
          document.body.appendChild(b);
        }
        return;
      }
      if (dead || t.lastIndexOf('up/', 0) !== 0) return;
      var id = t.slice(3), r = rem.get(id);
      if (d.t === 'conn') {
        if (!r) {
          r = { seen: new Set(), dn: 0, last: '', at: Date.now(), opened: false }; rem.set(id, r);
          r.s = hub.connect({
            _raw: true,
            _open: function () { r.opened = true; down(id, 'open'); },
            _recv: function (x) {
              if (!rem.has(id)) return;
              if (isState(x)) { var k = x.replace(/"serverNow":\d+,?/, ''); if (k === r.last) return; r.last = k; photos(x); }
              down(id, 'msg', x);
            },
          });
        } else { r.at = Date.now(); if (r.opened) down(id, 'open'); }
        return;
      }
      if (!r) { pub('dn/' + id, { n: 0, t: 'gone', e: epoch }); return; }
      if (r.seen.has(d.n)) return;
      r.seen.add(d.n); r.at = Date.now();
      if (d.t === 'send') r.s.send(d.d);
      else if (d.t === 'close') { rem.delete(id); r.s.close(); }
    };
    setInterval(function () { var now = Date.now(); rem.forEach(function (r, id) { if (now - r.at > 50000) { rem.delete(id); r.s.close(); } }); }, 20000);
    sub('up/+'); sub('host');
    start();
    return;
  }

  // ================= 子機（投影画面・スマホ） =================
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  var ph = new Map(), open = new Set(), hostE = null, replayT = null;
  function rewrite(x) {
    x = x.replace(/\/img\/([^"'?\\)\s]+)(\?v=\d+)?/g, function (s, k) { try { return 'media/' + decodeURIComponent(k); } catch (e) { return s; } });
    return x.replace(/\/photo\/([0-9a-f]{24})(\?v=\d+)?/g, function (s, k) { var c = ph.get(k); sub('ph/' + k); return c ? c.u : BLANK; });
  }
  onMsg = function (t, d) {
    if (!d) return;
    if (t === 'host') {
      if (hostE && d.e !== hostE) { hostE = d.e; Array.from(open).forEach(function (w) { w._fail(); }); }
      else hostE = d.e;
      return;
    }
    if (t.lastIndexOf('ph/', 0) === 0) {
      var k = t.slice(3), o = ph.get(k);
      if (o && o.r === d.r) return;
      ph.set(k, d);
      clearTimeout(replayT);
      replayT = setTimeout(function () { open.forEach(function (w) { if (w.readyState === 1 && w._last && w.onmessage) w.onmessage({ data: rewrite(w._last) }); }); }, 250);
      return;
    }
    if (t.lastIndexOf('dn/', 0) === 0) { var id = t.slice(3); open.forEach(function (w) { if (w._id === id) w._down(d); }); }
  };
  onUp = function () { open.forEach(function (w) { if (w.readyState === 0) pub('up/' + w._id, { n: 0, t: 'conn' }); }); };
  function NetWS() {
    var me = this; me.readyState = 0; me._id = rand() + rand(); me._n = 0; me._seen = new Set(); me._st = -1; me._last = null;
    open.add(me); sub('dn/' + me._id);
    (function retry() { if (me.readyState !== 0) return; pub('up/' + me._id, { n: 0, t: 'conn' }); me._t = setTimeout(retry, 2000); })();
  }
  NetWS.prototype._down = function (d) {
    var me = this;
    if (d.t === 'open') { if (me.readyState === 0) { me.readyState = 1; if (me.onopen) me.onopen(); } return; }
    if (d.t === 'gone') { me._fail(); return; }
    if (me.readyState !== 1 || me._seen.has(d.n)) return;
    me._seen.add(d.n);
    var x = d.d;
    if (isState(x)) { if (d.n < me._st) return; me._st = d.n; me._last = x; x = rewrite(x); }
    else if (x !== 'pong') x = rewrite(x);
    if (me.onmessage) me.onmessage({ data: x });
  };
  NetWS.prototype._end = function () { clearTimeout(this._t); open.delete(this); unsub('dn/' + this._id); };
  NetWS.prototype._fail = function () { if (this.readyState === 3) return; this.readyState = 3; this._end(); if (this.onclose) this.onclose(); };
  NetWS.prototype.send = function (d) { if (this.readyState === 1) pub('up/' + this._id, { n: ++this._n, t: 'send', d: d }); };
  NetWS.prototype.close = function () { if (this.readyState === 3) return; var was = this.readyState; this.readyState = 3; if (was === 1) pub('up/' + this._id, { n: ++this._n, t: 'close' }); this._end(); };
  install(NetWS);
  sub('host');
  start();
})();
