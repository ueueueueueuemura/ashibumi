var QuizHub = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // entry.js
  var entry_exports = {};
  __export(entry_exports, {
    createHub: () => createHub
  });

  // shim.js
  var DurableObject = class {
    constructor(ctx, env) {
      this.ctx = ctx;
      this.env = env;
    }
  };

  // ../quiz-tool/questions.csv
  var questions_default = '\u554F\u984C,A,B,C,D,\u6B63\u89E3,\u4F5C\u6210\u8005,\u30B3\u30E1\u30F3\u30C8,\u89E3\u8AAC\u753B\u50CF,AI\u306E\u56DE\u7B54\n\u65E5\u672C\u3067\u4E00\u756A\u9AD8\u3044\u5C71\u306F\uFF1F,\u5BCC\u58EB\u5C71,\u5317\u5CB3,\u5965\u7A42\u9AD8\u5CB3,\u9593\u30CE\u5CB3,A,\u5C71\u7530,\u767B\u5C71\u304C\u8DA3\u5473\u306A\u306E\u3067\u51FA\u3057\u3066\u307F\u307E\u3057\u305F\uFF012\u4F4D\u306E\u5317\u5CB3\u3082\u899A\u3048\u3066\u5E30\u3063\u3066\u304F\u3060\u3055\u3044,,C\n\u300C1,000\u5186\u300D\u3068\u300C\u5343\u5186\u300D\u3001\u6587\u5B57\u6570\u304C\u591A\u3044\u306E\u306F\uFF1F,"1,000\u5186",\u5343\u5186,\u540C\u3058,\u6570\u3048\u65B9\u306B\u3088\u308B,A,\u4F50\u85E4,"\u30AB\u30F3\u30DE\u30821\u6587\u5B57\u3067\u3059\u3002""1,000\u5186""\u306F6\u6587\u5B57\uFF01",,C\n\u6E0B\u8C37\u99C5\u306E\u30CF\u30C1\u516C\u50CF\u304C\u5411\u3044\u3066\u3044\u308B\u65B9\u89D2\u306F\uFF1F,\u5317,\u5357,\u6771,\u897F,A,\u9234\u6728,\u6BCE\u671D\u901A\u308B\u306E\u306B\u77E5\u3089\u306A\u304B\u3063\u305F\u4EBA\u3001\u591A\u3044\u306E\u3067\u306F\uFF1F,,C\n\u30DA\u30F3\u30AE\u30F3\u306F\u9CE5\u985E\u3067\u3042\u308B,\u25CB,\xD7,\u9CE5\u985E\u3068\u54FA\u4E73\u985E\u306E\u4E2D\u9593,\u9B5A\u985E\u306B\u8FD1\u3044,A,\u9AD8\u6A4B,\u98DB\u3079\u306A\u304F\u3066\u3082\u9CE5\u3067\u3059,,C\n"\u30AB\u30EC\u30FC\u30E9\u30A4\u30B9\u306E\u767A\u7965\u306E\u56FD\u306F\uFF1F",\u30A4\u30F3\u30C9,\u30A4\u30AE\u30EA\u30B9,\u30DD\u30EB\u30C8\u30AC\u30EB,\u30D5\u30E9\u30F3\u30B9,B,\u7530\u4E2D,"\u65E5\u672C\u306E\u30AB\u30EC\u30FC\u306F\u30A4\u30AE\u30EA\u30B9\u7D4C\u7531\u3067\u4F1D\u308F\u3063\u305F\u300C\u6B27\u98A8\u30AB\u30EC\u30FC\u300D\u304C\u30EB\u30FC\u30C4\u3002\n\u30A4\u30F3\u30C9\u3060\u3068\u601D\u3063\u305F\u4EBA\u3001\u3054\u3081\u3093\u306A\u3055\u3044\uFF01",,C\n';

  // ../quiz-tool/src/index.js
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else field += c;
    }
    if (field !== "" || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }
  var normKey = (s) => String(s || "").trim().normalize("NFKC").toUpperCase();
  function findCol(header, names, fallback) {
    const h = header.map((x) => normKey(x).replace(/\s/g, ""));
    for (const n of names) {
      const i = h.indexOf(normKey(n));
      if (i >= 0) return i;
    }
    return fallback;
  }
  var imgKey = (n) => String(n || "").split(/[\\/]/).pop().trim().normalize("NFKC").toLowerCase();
  var APP_VERSION = "2026-12-12-d";
  var DEMO_NAMES = ["\u4F50\u85E4", "\u9234\u6728", "\u9AD8\u6A4B", "\u7530\u4E2D", "\u4F0A\u85E4", "\u6E21\u8FBA", "\u5C71\u672C", "\u4E2D\u6751", "\u5C0F\u6797", "\u52A0\u85E4", "\u5409\u7530", "\u5C71\u7530", "\u4F50\u3005\u6728", "\u5C71\u53E3", "\u677E\u672C", "\u4E95\u4E0A", "\u6728\u6751", "\u6797", "\u658E\u85E4", "\u6E05\u6C34", "\u5C71\u5D0E", "\u68EE", "\u6C60\u7530", "\u6A4B\u672C", "\u963F\u90E8", "\u77F3\u5DDD", "\u5C71\u4E0B", "\u4E2D\u5CF6", "\u77F3\u4E95", "\u5C0F\u5DDD", "\u524D\u7530", "\u5CA1\u7530", "\u9577\u8C37\u5DDD", "\u85E4\u7530", "\u5F8C\u85E4", "\u8FD1\u85E4", "\u6751\u4E0A", "\u9060\u85E4", "\u9752\u6728", "\u5742\u672C", "\u6589\u85E4", "\u798F\u7530", "\u592A\u7530", "\u897F\u6751", "\u85E4\u4E95", "\u91D1\u5B50", "\u5CA1\u672C", "\u85E4\u539F", "\u4E2D\u91CE", "\u4E09\u6D66", "\u539F\u7530", "\u4E2D\u5DDD", "\u677E\u7530", "\u7AF9\u5185", "\u5C0F\u91CE", "\u7530\u6751", "\u4E2D\u5C71", "\u548C\u7530", "\u77F3\u7530", "\u68EE\u7530"];
  function demoFace(i) {
    const h = i * 47 % 360, skin = ["#f6d3b3", "#eec39a", "#e0ac69", "#f1c27d"][i % 4], hair = ["#2b1d14", "#4a3123", "#6b4226", "#1f1f1f", "#8d5524"][i % 5];
    const mouth = ["M38 66 Q50 76 62 66", "M40 68 Q50 72 60 68", "M40 66 Q50 80 60 66"][i % 3];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="hsl(${h},60%,62%)"/><circle cx="50" cy="112" r="40" fill="hsl(${(h + 180) % 360},45%,40%)"/><circle cx="50" cy="52" r="26" fill="${skin}"/><path d="M24 50 Q26 22 50 22 Q74 22 76 50 Q70 34 50 34 Q30 34 24 50Z" fill="${hair}"/><circle cx="41" cy="54" r="3" fill="#222"/><circle cx="59" cy="54" r="3" fill="#222"/><path d="${mouth}" stroke="#7a2e2e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  }
  var fromItem = (item) => ({ text: item.q, a: item.a, b: item.b, c: item.c || "", d: item.d || "", key: item.correct, author: item.author, img: item.img, comment: item.comment, eimg: item.eimg || "", qimg: item.qimg || "", ai: item.ai || null });
  var optsOf = (q) => q ? ["A", "B", ...q.c ? ["C"] : [], ...q.c && q.d ? ["D"] : []] : ["A", "B"];
  var optText = (q, c) => q ? q[c.toLowerCase()] || "" : "";
  function buildBank(text, file, source) {
    const b = { items: [], warnings: [], file, source, error: null };
    text = String(text || "").replace(/^﻿/, "");
    if (text.includes("\uFFFD")) b.warnings.push("\u6587\u5B57\u5316\u3051\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF08CSV\u306F UTF-8 \u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\uFF09");
    const rows = parseCSV(text).filter((r) => r.some((x) => x.trim() !== ""));
    if (!rows.length) {
      b.error = `${file} \u304C\u7A7A\u3067\u3059`;
      return b;
    }
    const header = rows[0];
    const col = {
      q: findCol(header, ["\u554F\u984C", "\u554F\u984C\u6587", "\u8A2D\u554F", "QUESTION"], 0),
      a: findCol(header, ["A", "\u9078\u629E\u80A2A", "\u9078\u629E\u80A21", "CHOICEA", "CHOICE1"], 1),
      b: findCol(header, ["B", "\u9078\u629E\u80A2B", "\u9078\u629E\u80A22", "CHOICEB", "CHOICE2"], 2),
      c: findCol(header, ["C", "\u9078\u629E\u80A2C", "\u9078\u629E\u80A23", "CHOICEC", "CHOICE3"], -1),
      d: findCol(header, ["D", "\u9078\u629E\u80A2D", "\u9078\u629E\u80A24", "CHOICED", "CHOICE4"], -1),
      ans: findCol(header, ["\u6B63\u89E3", "\u6B63\u7B54", "\u7B54\u3048", "ANSWER"], 3),
      author: findCol(header, ["\u4F5C\u6210\u8005", "\u51FA\u984C\u8005", "\u4F5C\u8005", "AUTHOR"], -1),
      comment: findCol(header, ["\u30B3\u30E1\u30F3\u30C8", "\u4F5C\u6210\u8005\u30B3\u30E1\u30F3\u30C8", "\u51FA\u984C\u8005\u30B3\u30E1\u30F3\u30C8", "\u89E3\u8AAC", "\u89E3\u8AAC\u6587", "\u88DC\u8DB3", "COMMENT", "NOTE"], -1),
      ai: findCol(header, ["AI\u306E\u56DE\u7B54", "AI\u56DE\u7B54", "AI\u30C0\u30DF\u30FC", "AI\u306E\u9078\u629E\u80A2", "AI\u30D5\u30E9\u30B0", "\u30C0\u30DF\u30FC", "AI"], -1),
      qimg: findCol(header, ["\u554F\u984C\u753B\u50CF", "\u554F\u984C\u52D5\u753B", "\u554F\u984C\u5199\u771F", "\u51FA\u984C\u753B\u50CF", "\u51FA\u984C\u52D5\u753B", "\u554F\u984C\u306E\u753B\u50CF", "\u554F\u984C\u30E1\u30C7\u30A3\u30A2"], -1),
      eimg: findCol(header, ["\u89E3\u8AAC\u753B\u50CF", "\u89E3\u8AAC\u52D5\u753B", "\u89E3\u8AAC\u30E1\u30C7\u30A3\u30A2", "\u89E3\u8AAC\u5199\u771F", "\u88DC\u8DB3\u753B\u50CF", "\u88DC\u8DB3\u5199\u771F", "\u30B3\u30E1\u30F3\u30C8\u753B\u50CF", "\u7B54\u3048\u306E\u753B\u50CF", "\u753B\u50CF", "\u52D5\u753B"], -1)
    };
    rows.slice(1).forEach((r, i) => {
      const line = i + 2;
      const get = (k) => col[k] < 0 ? "" : String(r[col[k]] ?? "").trim();
      const item = {
        q: get("q"),
        a: get("a"),
        b: get("b"),
        c: get("c"),
        d: get("d"),
        correct: normKey(get("ans")),
        author: get("author"),
        img: "",
        comment: get("comment"),
        eimg: imgKey(get("eimg")),
        qimg: imgKey(get("qimg")),
        ai: normKey(get("ai"))
      };
      const errs = [];
      if (!item.q) errs.push("\u554F\u984C\u304C\u7A7A");
      if (!item.a) errs.push("A\u304C\u7A7A");
      if (!item.b) errs.push("B\u304C\u7A7A");
      if (!item.c && item.d) {
        b.warnings.push(`${line}\u884C\u76EE\uFF1AC\u304C\u7A7A\u306A\u306E\u3067D\u306F\u4F7F\u3044\u307E\u305B\u3093`);
        item.d = "";
      }
      const opts = optsOf(item), olist = opts.join("\u30FB");
      if (!opts.includes(item.correct)) errs.push(`\u6B63\u89E3\u300C${get("ans")}\u300D\u306F${olist}\u306E\u3069\u308C\u304B\u3067\u6307\u5B9A`);
      if (item.ai && !opts.includes(item.ai)) {
        b.warnings.push(`${line}\u884C\u76EE\uFF1AAI\u306E\u56DE\u7B54\u300C${get("ai")}\u300D\u306F${olist}\u306E\u3069\u308C\u304B\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\uFF08AI\u30C0\u30DF\u30FC\u306A\u3057\u3068\u3057\u3066\u6271\u3044\u307E\u3059\uFF09`);
        item.ai = "";
      }
      if (item.ai && item.ai === item.correct) {
        b.warnings.push(`${line}\u884C\u76EE\uFF1AAI\u306E\u56DE\u7B54\u304C\u6B63\u89E3\u3068\u540C\u3058\u3067\u3059\uFF08AI\u30C0\u30DF\u30FC\u306A\u3057\u3068\u3057\u3066\u6271\u3044\u307E\u3059\uFF09`);
        item.ai = "";
      }
      if (errs.length) b.warnings.push(`${line}\u884C\u76EE\u3092\u30B9\u30AD\u30C3\u30D7\uFF1A${errs.join("\u3001")}`);
      else b.items.push(item);
    });
    if (!b.items.length && !b.error) b.error = "\u6709\u52B9\u306A\u554F\u984C\u304C1\u554F\u3082\u3042\u308A\u307E\u305B\u3093";
    return b;
  }
  function freshState() {
    return {
      players: {},
      // deviceId -> { name, joinedAt, code }
      questions: [],
      // [{ answers:{deviceId:'A'〜'D'}, correct, text, a, b, c, d, key, ai, author, img, comment, shown }]
      current: -1,
      pre: 0,
      phase: "lobby",
      restore: {},
      // 引き継ぎ申請 newDeviceId -> { name, targetId, at }
      codeFails: {},
      // 復帰コードの失敗回数 deviceId -> 回数
      screenQR: false,
      // 投影画面にQRを重ねて表示するか（再案内用）
      timeLimit: 0,
      // 1問の制限時間（秒）。0 = 制限なし
      revealRank: null,
      // 最終結果：この順位以下（数字が大きい側）まで発表済み
      pendingReveal: null,
      // 最終結果：ドラムロール中の次の順位（数秒後に発表）
      sound: { on: true, volume: 0.6 },
      // 投影画面のBGM・効果音
      allowNoPhoto: false,
      // 写真なしでの参加登録を許可するか（主催者が管理画面で切り替え）
      finalPaused: false,
      // 最終結果の自動発表を一時停止中か
      authorLinks: {}
      // 作成者名 -> 参加者の端末ID（管理画面で紐づけ）。'-' は「紐づけない」
    };
  }
  var MAX_CODE_FAILS = 5;
  var NO_RANK = 9999;
  var FINAL_START_MS = 900;
  var finalGap = (rank) => rank > 5 ? 750 : rank === 1 ? 4200 : 3000;
  var POST = ["revealed", "explain"];
  var newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e4).padStart(4, "0");
  var cleanName = (n) => String(n || "").replace(/\s+/g, " ").trim().slice(0, 12);
  var validId = (id) => typeof id === "string" && id.length >= 8 && id.length <= 64;
  var randKey = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
  var PHOTO_RE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
  var PHOTO_MAX = 3e5;
  var wrongOpts = (q, key) => optsOf(q).filter((c) => c !== key && c !== q.ai);
  function partsOf(q) {
    if (!q) return [];
    const key = q.correct || q.key;
    const parts = [];
    if (!key || wrongOpts(q, key).length) parts.push("wrong");
    if (q.ai) parts.push("ai");
    parts.push("correct");
    return parts;
  }
  var shownOf = (q) => q && q.shown || { wrong: false, ai: false, correct: !!(q && q.correct) };
  var QuizRoom = class extends DurableObject {
    constructor(ctx, env) {
      super(ctx, env);
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
      ctx.blockConcurrencyWhile(async () => {
        this.state = Object.assign(freshState(), await ctx.storage.get("state") || {});
        this.uploaded = await ctx.storage.get("csv") || null;
        this.images = await ctx.storage.get("imgIndex") || {};
        if (["interim", "final"].includes(this.state.phase) && !this.state.finalPaused && this.nextRevealRank() !== null) ctx.storage.setAlarm(Date.now() + 800);
        this.loadBank();
      });
    }
    loadBank() {
      this.bank = this.uploaded ? buildBank(this.uploaded.text, this.uploaded.name, "upload") : buildBank(questions_default, "questions.csv", "bundled");
      if (this.uploaded) this.bank.uploadedAt = this.uploaded.at;
      // 管理画面で並べ替えた出題順を反映（qorder＝元のCSVの行番号を、出題する順に並べたもの）
      const o = this.state && this.state.qorder, its = this.bank.items;
      if (Array.isArray(o) && o.length === its.length && new Set(o).size === o.length && o.every((i) => its[i])) this.bank.items = o.map((i) => its[i]);
      else if (this.state) this.state.qorder = null;
    }
    async save() {
      await this.ctx.storage.put("state", this.state);
    }
    // ---------- 制限時間 ----------
    // 回答受付の開始時に締切時刻を決め、Durable Object のアラームで時間切れにする
    // 時間切れになっても回答一覧（締切画面）には自動で移らない。移るタイミングは管理画面の「回答一覧を表示」で
    startTimer(q) {
      const sec = 0; // 制限時間なし（カウントダウンは使わない）
      q.timeUp = false;
      q.deadline = sec > 0 ? Date.now() + sec * 1e3 : null;
      if (q.deadline) this.ctx.storage.setAlarm(q.deadline);
      else this.ctx.storage.deleteAlarm();
      if (this.env.DEMO) this.demoAnswers();
    }
    // ---------- デザイン確認モード（ローカル専用。本番では動かない） ----------
    // ダミー参加者を追加する。写真はイラストを自動で作り、受付が始まると数秒かけてランダムに回答する
    async demoPlayers(d) {
      const st = this.state;
      const want = Math.max(0, Math.min(60, Number(d.count) || 30) - Object.values(st.players).filter((p) => p.bot).length);
      const have = new Set(Object.values(st.players).map((p) => p.name));
      let added = 0;
      for (let i = 0; i < DEMO_NAMES.length && added < want; i++) {
        const name = DEMO_NAMES[i];
        if (have.has(name)) continue;
        const id = "demo-bot-" + String(i).padStart(3, "0");
        const p = { name, joinedAt: Date.now(), code: newCode(), bot: true };
        const key = randKey();
        await this.ctx.storage.put("ph:" + key, { type: "image/svg+xml", data: btoa(demoFace(i)) });
        p.photo = { key, at: Date.now() };
        st.players[id] = p;
        added++;
      }
      await this.changed();
      return { ok: true, added };
    }
    async demoClear() {
      const st = this.state;
      for (const [id, p] of Object.entries(st.players)) {
        if (!p.bot) continue;
        await this.deletePhoto(p);
        delete st.players[id];
        for (const qq of st.questions) delete qq.answers[id];
        for (const [k, v] of Object.entries(st.authorLinks || {})) if (v === id) delete st.authorLinks[k];
      }
      await this.changed();
      return { ok: true };
    }
    // 受付開始から数秒かけて、ダミー参加者が1人ずつ回答する（7割ほどが回答）
    demoAnswers() {
      const st = this.state;
      const idx = st.current;
      const sec = Number(st.timeLimit) || 20;
      const span = Math.max(3, Math.min(sec * 0.6, 12)) * 1e3;
      for (const [id, p] of Object.entries(st.players)) {
        if (!p.bot || Math.random() < 0.15) continue;
        setTimeout(async () => {
          const q = this.state.questions[idx];
          if (this.state.current !== idx || this.state.phase !== "open" || !q || q.timeUp || q.answers[id] || !this.state.players[id]) return;
          const opts = optsOf(q);
          q.answers[id] = opts[Math.floor(Math.random() * opts.length)];
          await this.changed();
        }, 500 + Math.random() * span);
      }
    }
    stopTimer(q) {
      if (q) {
        q.deadline = null;
        q.timeUp = false;
      }
      this.ctx.storage.deleteAlarm();
    }
    async alarm() {
      if (["interim", "final"].includes(this.state.phase)) return this.finalStep();
      const q = this.curQ();
      if (this.state.phase !== "open" || !q || !q.deadline || q.timeUp) return;
      if (Date.now() < q.deadline - 30) {
        await this.ctx.storage.setAlarm(q.deadline);
        return;
      }
      q.timeUp = true;
      await this.changed();
    }
    // ---------- 途中結果・最終結果の自動発表（ドラムロールなしでスムーズに最下位→1位） ----------
    async finalStep() {
      const st = this.state;
      if (!["interim", "final"].includes(st.phase) || st.finalPaused) return;
      st.pendingReveal = null;
      const nr = this.nextRevealRank();
      if (nr === null) return;
      if (st.phase === "final" && nr <= 5) { st.finalPaused = true; return this.changed(); } // 5位からはボタンで1人ずつ
      st.revealRank = nr;
      const nx = this.nextRevealRank();
      if (nx !== null && nx > 5) await this.ctx.storage.setAlarm(Date.now() + finalGap(nx));
      else st.finalPaused = true;
      return this.changed();
    }
    // ---------- WebSocket ----------
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/img/")) return this.serveImage(decodeURIComponent(url.pathname.slice(5)));
      if (url.pathname.startsWith("/photo/")) return this.servePhoto(url.pathname.slice(7));
      if (url.pathname === "/admin/export") return this.httpExport(request, url);
      if (url.pathname === "/admin/import") return this.httpImport(request, url);
      if (url.pathname.startsWith("/admin/")) return new Response("Not found", { status: 404 });
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ role: null });
      return new Response(null, { status: 101, webSocket: client });
    }
    // 解説画像・動画の配信（投影画面・管理画面用。大きな動画は分割保存から結合して配信）
    async serveImage(name) {
      const key = imgKey(name);
      const meta = this.images[key];
      if (!meta) return new Response("Not found", { status: 404 });
      let b64 = "";
      if (meta.chunks && meta.chunks > 0) {
        for (let i = 0; i < meta.chunks; i++) {
          const part = await this.ctx.storage.get(`img:${key}:${i}`);
          if (!part) return new Response("Not found", { status: 404 });
          b64 += part;
        }
      } else {
        const img = await this.ctx.storage.get("img:" + key);
        if (!img) return new Response("Not found", { status: 404 });
        b64 = img.data;
      }
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { "Content-Type": meta.type || "application/octet-stream", "Cache-Control": "private, max-age=86400" } });
    }
    // 参加者の写真（投影画面・管理画面用）。URLには端末IDではなく写真ごとのランダムなキーを使う
    async servePhoto(key) {
      if (!/^[0-9a-f]{24}$/.test(key)) return new Response("Not found", { status: 404 });
      const img = await this.ctx.storage.get("ph:" + key);
      if (!img) return new Response("Not found", { status: 404 });
      const bin = Uint8Array.from(atob(img.data), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { "Content-Type": img.type, "Cache-Control": "private, max-age=86400" } });
    }
    photoUrl(p) {
      return p && p.photo ? `/photo/${p.photo.key}?v=${p.photo.at}` : null;
    }
    async setPhoto(p, dataUrl) {
      const m = PHOTO_RE.exec(String(dataUrl || ""));
      if (!m) return "\u5199\u771F\u3068\u3057\u3066\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F";
      if (m[2].length > PHOTO_MAX) return "\u5199\u771F\u304C\u5927\u304D\u3059\u304E\u307E\u3059";
      const key = p.photo ? p.photo.key : randKey();
      await this.ctx.storage.put("ph:" + key, { type: m[1], data: m[2] });
      p.photo = { key, at: Date.now() };
      return null;
    }
    async deletePhoto(p) {
      if (p && p.photo) {
        await this.ctx.storage.delete("ph:" + p.photo.key);
        delete p.photo;
      }
    }
    // ---------- 状態ファイル（写真を含むので WebSocket ではなく HTTP でやり取り） ----------
    adminOk(request, url) {
      const k = request.headers.get("X-Admin-Key") || url.searchParams.get("key") || "";
      return !!this.env.ADMIN_KEY && k === this.env.ADMIN_KEY;
    }
    async httpExport(request, url) {
      if (!this.adminOk(request, url)) return new Response("\u7BA1\u7406\u30AD\u30FC\u304C\u9055\u3044\u307E\u3059", { status: 403 });
      const photos = {};
      for (const p of Object.values(this.state.players)) {
        if (!p.photo) continue;
        const img = await this.ctx.storage.get("ph:" + p.photo.key);
        if (img) photos[p.photo.key] = img;
      }
      const body = JSON.stringify({ app: "quiz-tool", version: 2, exportedAt: Date.now(), state: this.state, photos });
      return new Response(body, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    }
    async httpImport(request, url) {
      if (request.method !== "POST") return new Response("POST \u3067\u9001\u3063\u3066\u304F\u3060\u3055\u3044", { status: 405 });
      if (!this.adminOk(request, url)) return Response.json({ error: "\u7BA1\u7406\u30AD\u30FC\u304C\u9055\u3044\u307E\u3059" }, { status: 403 });
      let data;
      try {
        data = await request.json();
      } catch {
        return Response.json({ error: "\u72B6\u614B\u30D5\u30A1\u30A4\u30EB\u3068\u3057\u3066\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F" });
      }
      const st = data && data.app === "quiz-tool" && data.state;
      if (!st || typeof st.players !== "object" || !Array.isArray(st.questions)) return Response.json({ error: "\u72B6\u614B\u30D5\u30A1\u30A4\u30EB\u3068\u3057\u3066\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F" });
      const old = await this.ctx.storage.list({ prefix: "ph:" });
      for (const k of old.keys()) await this.ctx.storage.delete(k);
      const photos = data.photos && typeof data.photos === "object" ? data.photos : {};
      let n = 0;
      for (const p of Object.values(st.players)) {
        const img = p && p.photo && photos[p.photo.key];
        if (img && /^image\//.test(img.type) && typeof img.data === "string") {
          await this.ctx.storage.put("ph:" + p.photo.key, { type: img.type, data: img.data });
          n++;
        } else if (p) delete p.photo;
      }
      this.state = Object.assign(freshState(), st, { restore: {}, codeFails: {}, screenQR: true });
      await this.changed();
      return Response.json({ ok: true, players: Object.keys(this.state.players).length, questions: this.state.questions.length, photos: n });
    }
    // 作成者と同じ名前の参加者（名字だけで登録している場合は、作成者名がその名字で始まる人が1人だけなら）
    authorPlayer(q) {
      return this.playerForAuthor(q && q.author);
    }
    // 管理画面で紐づけた参加者を優先。紐づけがなければ名前で自動判定
    playerForAuthor(author, auto = false) {
      const nk = (x) => String(x || "").normalize("NFKC").replace(/\s+/g, "");
      const a = nk(author);
      if (!a) return null;
      const link = !auto && (this.state.authorLinks || {})[a];
      if (link === "-") return null;
      if (link && this.state.players[link]) return this.state.players[link];
      const ps = Object.values(this.state.players).filter((p) => p.photo);
      const exact = ps.filter((p) => nk(p.name) === a);
      if (exact.length) return exact[0];
      const pre = ps.filter((p) => nk(p.name) && a.startsWith(nk(p.name)));
      return pre.length === 1 ? pre[0] : null;
    }
    authorImg(q) {
      const p = this.authorPlayer(q);
      if (p && this.photoUrl(p)) return this.photoUrl(p);
      // 当日欠席の出題者はSlackのアイコンを使う
      const a = String(q && q.author || "").normalize("NFKC").replace(/\s+/g, "");
      const fb = [["鶴見", "a_tsurumi.jpg"], ["川窪", "a_kawakubo.jpg"], ["枝", "a_eda.jpg"]].find(([n]) => a.startsWith(n));
      return fb && this.imgUrl(fb[1]) || null;
    }
    // 作成者の一覧と、紐づいている参加者（管理画面用）
    authorList() {
      const nk = (x) => String(x || "").normalize("NFKC").replace(/\s+/g, "");
      const names = [...new Set([...this.bank.items.map((it) => it.author), ...this.state.questions.map((q) => q.author)].filter(Boolean))];
      const idOf = (p) => p && Object.keys(this.state.players).find((id) => this.state.players[id] === p);
      return names.map((name) => {
        const link = (this.state.authorLinks || {})[nk(name)] || null;
        const auto = idOf(this.playerForAuthor(name, true));
        return { name, link, auto: auto || null, used: link === "-" ? null : link && this.state.players[link] ? link : auto || null };
      });
    }
    imgUrl(key) {
      const m = key && this.images[key];
      return m ? `/img/${encodeURIComponent(key)}?v=${m.at}` : null;
    }
    imgIsVideo(key) {
      const m = key && this.images[key];
      return !!(m && (m.type && m.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(key)));
    }
    async webSocketMessage(ws, raw) {
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (!msg || typeof msg.t !== "string") return;
      let res;
      try {
        res = await this.handle(ws, msg.t, msg.d || {});
      } catch (e) {
        console.error(e);
        res = { error: "\u30B5\u30FC\u30D0\u30FC\u3067\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F" };
      }
      if (msg.id) this.send(ws, { t: "ack", id: msg.id, d: res || { ok: true } });
    }
    async webSocketClose(ws, code, reason) {
      try {
        ws.close(code, reason);
      } catch {
      }
      this.broadcast();
    }
    async webSocketError() {
      this.broadcast();
    }
    send(ws, obj) {
      try {
        ws.send(JSON.stringify(obj));
      } catch {
      }
    }
    sockets() {
      return this.ctx.getWebSockets().filter((w) => w.readyState === 1);
    }
    isOnline(id) {
      return this.sockets().some((w) => (w.deserializeAttachment() || {}).deviceId === id);
    }
    // 30人が同時に押しても1回にまとめて配信
    broadcast() {
      if (this.bTimer) return;
      this.bTimer = setTimeout(() => {
        this.bTimer = null;
        const screen = this.screenView();
        const admin = this.adminView();
        for (const w of this.sockets()) {
          const a = w.deserializeAttachment() || {};
          if (a.role === "player") this.send(w, { t: "state", d: this.playerView(a.deviceId) });
          else if (a.role === "screen") this.send(w, { t: "state", d: screen });
          else if (a.role === "admin") this.send(w, { t: "state", d: admin });
        }
      }, 60);
    }
    async changed() {
      await this.save();
      this.broadcast();
    }
    // ---------- 集計 ----------
    curQ() {
      return this.state.questions[this.state.current] || null;
    }
    scores() {
      const s = {};
      for (const id of Object.keys(this.state.players)) s[id] = 0;
      for (const q of this.state.questions) {
        if (!q.correct) continue;
        for (const [id, c] of Object.entries(q.answers)) {
          if (!(id in s)) continue;
          if (c === q.correct) s[id]++;
          else if (q.ai && c === q.ai) s[id]--;
        }
      }
      return s;
    }
    ranking() {
      const s = this.scores();
      const list = Object.entries(this.state.players).map(([id, p]) => ({ id, name: p.name, score: s[id] || 0, joinedAt: p.joinedAt }));
      list.sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);
      list.forEach((p) => {
        p.rank = 1 + list.filter((x) => x.score > p.score).length;
      });
      return list;
    }
    counts(q) {
      const c = {};
      for (const k of optsOf(q)) c[k] = 0;
      if (q) {
        for (const [id, v] of Object.entries(q.answers)) if (this.state.players[id] && v in c) c[v]++;
      }
      return c;
    }
    answeredCount(q) {
      return q ? Object.keys(q.answers).filter((id) => this.state.players[id]).length : 0;
    }
    findByName(name) {
      return Object.entries(this.state.players).find(([, p]) => p.name === name);
    }
    mergePlayer(oldId, newId) {
      const st = this.state;
      if (!st.players[oldId] || oldId === newId) return;
      st.players[newId] = st.players[oldId];
      delete st.players[oldId];
      for (const q of st.questions) {
        if (q.answers[oldId]) q.answers[newId] = q.answers[oldId];
        delete q.answers[oldId];
      }
      delete st.restore[newId];
      delete st.codeFails[newId];
      for (const [k, v] of Object.entries(st.authorLinks || {})) if (v === oldId) st.authorLinks[k] = newId;
    }
    // ---------- 端末ごとの表示データ ----------
    baseView() {
      const st = this.state;
      return {
        phase: st.phase,
        pre: st.pre || 0,
        cover: st.cover == null ? null : st.cover,
        qNo: st.current + 1,
        total: Math.max(this.bank.items.length, st.questions.length),
        totalRevealed: st.questions.filter((q) => q.correct).length,
        playerCount: Object.keys(st.players).length,
        deadline: st.phase === "open" && this.curQ() ? this.curQ().deadline || null : null,
        timeUp: st.phase === "open" && !!(this.curQ() && this.curQ().timeUp),
        // 時間切れ（出題画面のまま、回答は受け付けない）
        serverNow: Date.now(),
        // 端末の時計のずれを補正するため
        appVersion: APP_VERSION
      };
    }
    playerView(deviceId) {
      const st = this.state;
      const v = this.baseView();
      const p = st.players[deviceId];
      v.registered = !!p;
      v.allowNoPhoto = !!st.allowNoPhoto;
      if (!p) {
        if (st.restore[deviceId]) v.restorePending = st.restore[deviceId].name;
        return v;
      }
      v.name = p.name;
      v.code = p.code;
      const q = this.curQ();
      v.photo = this.photoUrl(p);
      v.myChoice = q ? q.answers[deviceId] || null : null;
      v.opts = optsOf(q);
      const sh = shownOf(q);
      v.correct = q && POST.includes(st.phase) && sh.correct ? q.correct : null;
      v.aiPenalty = 1;
      v.result = null;
      if (q && POST.includes(st.phase)) {
        const c = v.myChoice, key = q.correct || q.key;
        if (!c) v.result = sh.correct ? "none" : null;
        else if (c === key) v.result = sh.correct ? "correct" : null;
        else if (c === q.ai) v.result = sh.ai ? "ai" : sh.correct ? "wrong" : null;
        else v.result = sh.wrong || sh.correct ? "wrong" : null;
      }
      const r = this.ranking();
      const me = r.find((x) => x.id === deviceId);
      v.score = me.score;
      v.totalPlayers = r.length;
      if (["interim", "final"].includes(st.phase)) {
        const rrMe = st.revealRank ?? NO_RANK, heldMe = this.heldRank();
        if (me.rank >= rrMe && !(heldMe !== null && rrMe > 1 && me.rank === heldMe)) v.rank = me.rank;
        else v.rankPending = true;
      }
      return v;
    }
    screenView() {
      const st = this.state;
      const v = this.baseView();
      const q = this.curQ();
      const showChoice = st.phase === "closed" || POST.includes(st.phase);
      const s = this.scores();
      v.players = Object.entries(st.players).sort((a, b) => a[1].joinedAt - b[1].joinedAt).map(([id, p]) => ({
        id,
        name: p.name,
        score: s[id] || 0,
        photo: this.photoUrl(p),
        answered: !!(q && q.answers[id]),
        choice: showChoice && q ? q.answers[id] || null : null
      }));
      v.counts = showChoice ? this.counts(q) : null;
      v.answeredCount = this.answeredCount(q);
      const sh = shownOf(q);
      const rev = POST.includes(st.phase) && q;
      v.shown = rev ? { wrong: !!sh.wrong, ai: !!sh.ai, correct: !!sh.correct } : { wrong: false, ai: false, correct: false };
      v.correct = rev && sh.correct ? q.correct : null;
      const key = q && (q.correct || q.key);
      v.wrongChoices = rev && sh.wrong && key ? wrongOpts(q, key) : [];
      v.aiChoice = rev && sh.ai ? q.ai : null;
      v.ranking = null;
      if (["interim", "final"].includes(st.phase)) {
        const r = this.ranking(), rr = st.revealRank ?? NO_RANK;
        const held = this.heldRank();
        v.ranking = r.filter((p) => p.rank >= rr && !(held !== null && rr > 1 && p.rank === held));
        v.lastRank = held;
        v.hiddenRanks = [...new Set(r.filter((p) => p.rank < rr).map((p) => p.rank))];
        v.revealRank = rr;
        v.pendingRank = null;
        v.totalPlayers = r.length;
        const ph = Object.fromEntries(Object.entries(st.players).map(([id, p]) => [id, this.photoUrl(p)]));
        const doneQ = st.questions.filter((qq) => qq.correct);
        const rate = (id) => doneQ.length ? Math.round(doneQ.filter((qq) => qq.answers[id] === qq.correct).length / doneQ.length * 100) : 0;
        const ok = (id) => doneQ.filter((qq) => qq.answers[id] === qq.correct).length;
        v.ranking = v.ranking.map((p) => ({ ...p, photo: ph[p.id] || null, rate: rate(p.id), ok: ok(p.id), of: doneQ.length }));
        v.nextRevealRank = this.nextRevealRank();
        v.finalPaused = !!st.finalPaused;
      }
      if (q) {
        const intro = st.phase === "intro";
        v.question = {
          // 作成者発表中は問題文・選択肢を隠す
          text: intro ? "" : q.text || "",
          a: intro ? "" : q.a || "",
          b: intro ? "" : q.b || "",
          c: intro ? "" : q.c || "",
          d: intro ? "" : q.d || "",
          opts: optsOf(q),
          author: q.author || "",
          authorImg: this.authorImg(q),
          comment: rev && sh.correct ? q.comment || "" : "",
          // 出題画像は作成者発表中は伏せる
          qImg: intro ? null : this.imgUrl(q.qimg),
          qIsVideo: intro ? false : this.imgIsVideo(q.qimg),
          explainImg: rev && sh.correct ? this.imgUrl(q.eimg) : null,
          explainIsVideo: rev && sh.correct ? this.imgIsVideo(q.eimg) : false,
          answerText: rev && sh.correct && q.correct ? optText(q, q.correct) : ""
        };
      } else v.question = null;
      v.showQR = st.screenQR;
      v.sound = st.sound;
      return v;
    }
    adminView() {
      const st = this.state;
      const v = this.baseView();
      const q = this.curQ();
      v.players = this.ranking().map((p) => ({
        ...p,
        online: this.isOnline(p.id),
        code: st.players[p.id].code,
        photo: this.photoUrl(st.players[p.id]),
        answered: !!(q && q.answers[p.id]),
        choice: q ? q.answers[p.id] || null : null
      }));
      v.onlineCount = v.players.filter((p) => p.online).length;
      v.counts = this.counts(q);
      v.answeredCount = this.answeredCount(q);
      v.correct = q ? q.correct : null;
      v.parts = partsOf(q);
      v.shown = shownOf(q);
      v.history = st.questions.map((qq, i) => ({ no: i + 1, text: qq.text || "", correct: qq.correct, ai: qq.ai || null, ...this.counts(qq) }));
      v.question = q ? {
        text: q.text || "",
        a: q.a || "",
        b: q.b || "",
        c: q.c || "",
        d: q.d || "",
        opts: optsOf(q),
        key: q.key || null,
        ai: q.ai || null,
        author: q.author || "",
        authorImg: this.authorImg(q),
        authorFromPlayer: !!this.authorPlayer(q),
        img: q.img || "",
        comment: q.comment || "",
        eimg: q.eimg || "",
        explainImg: this.imgUrl(q.eimg),
        explainIsVideo: this.imgIsVideo(q.eimg),
        qimg: q.qimg || "",
        qImg: this.imgUrl(q.qimg),
        qIsVideo: this.imgIsVideo(q.qimg)
      } : null;
      const nx = this.bank.items[st.questions.length];
      v.bankList = this.bank.items.map((it, i) => ({ no: i + 1, text: it.q || "", author: it.author || "", correct: it.correct || "" }));
      v.nextQuestion = nx ? { no: st.questions.length + 1, text: nx.q, author: nx.author } : null;
      v.bank = {
        file: this.bank.file,
        source: this.bank.source,
        uploadedAt: this.bank.uploadedAt || null,
        count: this.bank.items.length,
        error: this.bank.error,
        warnings: [
          ...this.bank.warnings,
          // CSVに書かれているのにアップロードされていない画像
          ...[...new Set(this.bank.items.filter((it) => it.qimg && !this.images[it.qimg]).map((it) => it.qimg))].map((n) => `\u554F\u984C\u753B\u50CF\u300C${n}\u300D\u304C\u307E\u3060\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3055\u308C\u3066\u3044\u307E\u305B\u3093`),
          ...[...new Set(this.bank.items.filter((it) => it.eimg && !this.images[it.eimg]).map((it) => it.eimg))].map((n) => `\u89E3\u8AAC\u753B\u50CF\u300C${n}\u300D\u304C\u307E\u3060\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3055\u308C\u3066\u3044\u307E\u305B\u3093`)
        ]
      };
      v.images = Object.entries(this.images).map(([k, m]) => ({ key: k, name: m.name, size: m.size, url: this.imgUrl(k), isVideo: this.imgIsVideo(k) }));
      v.requests = Object.entries(st.restore).map(([id, r]) => ({ id, ...r }));
      v.showQR = st.screenQR;
      v.adminKeyMissing = !this.env.ADMIN_KEY;
      v.instance = this.env.INSTANCE_LABEL || "";
      v.demo = !!this.env.DEMO;
      v.demoCount = Object.values(st.players).filter((p) => p.bot).length;
      v.timeLimit = st.timeLimit;
      v.half = Math.floor(v.total / 2);
      if (["interim", "final"].includes(st.phase)) {
        v.revealRank = st.revealRank ?? NO_RANK;
        v.nextRevealRank = this.nextRevealRank();
        v.pendingRank = null;
        v.finalPaused = !!st.finalPaused;
      }
      v.sound = st.sound;
      v.allowNoPhoto = !!st.allowNoPhoto;
      v.authors = this.authorList();
      const screens = this.sockets().map((w) => w.deserializeAttachment() || {}).filter((a) => a.role === "screen");
      v.screenCount = screens.length;
      v.screenAudio = screens.filter((a) => a.audio).length;
      v.photoCount = Object.values(st.players).filter((p) => p.photo).length;
      return v;
    }
    // 最終結果：最初に一度に出すのは6位以下。5位以上は1つずつ手動で
    initialRevealRank() {
      const ranks = [...new Set(this.ranking().map((p) => p.rank))];
      const low = ranks.filter((r) => r > 5);
      return low.length ? Math.min(...low) : NO_RANK;
    }
    // 最終結果では最下位を最後（1位と同時）まで伏せる。伏せる順位（なければ null）
    heldRank() {
      if (this.state.phase !== "final" || true) return null;
      const ranks = [...new Set(this.ranking().map((p) => p.rank))];
      return ranks.length >= 3 ? Math.max(...ranks) : null;
    }
    nextRevealRank() {
      const rr = this.state.revealRank ?? NO_RANK, held = this.heldRank();
      const ranks = [...new Set(this.ranking().map((p) => p.rank))].filter((r) => r < rr && r !== held);
      return ranks.length ? Math.max(...ranks) : null;
    }
    // 未発表の現在の問題に、読み込み直したCSVの内容を反映
    applyBankToCurrent() {
      const q = this.curQ();
      if (q && ["intro", "open", "closed"].includes(this.state.phase)) {
        const item = this.bank.items[this.state.current];
        if (item) Object.assign(q, fromItem(item));
      }
    }
    // ---------- メッセージ処理 ----------
    async handle(ws, t, d) {
      const st = this.state;
      const att = ws.deserializeAttachment() || {};
      if (t === "player:hello") {
        if (!validId(d.deviceId)) return { error: "\u4E0D\u6B63\u306A\u7AEF\u672BID\u3067\u3059" };
        ws.serializeAttachment({ role: "player", deviceId: d.deviceId });
        this.broadcast();
        return this.playerView(d.deviceId);
      }
      if (t.startsWith("player:")) {
        const id = att.role === "player" ? att.deviceId : null;
        if (!id) return { error: "\u63A5\u7D9A\u3057\u76F4\u3057\u3066\u304F\u3060\u3055\u3044" };
        if (t === "player:register") {
          const name = cleanName(d.name);
          if (!name) return { error: "\u540D\u5B57\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044" };
          const hit = this.findByName(name);
          if (hit && hit[0] !== id) {
            if (this.isOnline(hit[0]) || st.players[id]) return { error: "\u305D\u306E\u540D\u5B57\u306F\u3059\u3067\u306B\u4F7F\u308F\u308C\u3066\u3044\u307E\u3059\u3002\u4E0B\u306E\u540D\u524D\u306E1\u6587\u5B57\u76EE\u3092\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044\uFF08\u4F8B\uFF1A\u7530\u4E2D\u3072\uFF09" };
            return { needRestore: true, name };
          }
          const isNew = !st.players[id];
          if (isNew && !d.photo && !st.allowNoPhoto) return { error: "\u5199\u771F\u3092\u64AE\u308B\u304B\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
          const p = isNew ? { name, joinedAt: Date.now(), code: newCode() } : st.players[id];
          if (d.photo) {
            const e = await this.setPhoto(p, d.photo);
            if (e) return { error: e };
          }
          p.name = name;
          st.players[id] = p;
          delete st.restore[id];
          await this.changed();
          return { ok: true };
        }
        if (t === "player:photo") {
          const p = st.players[id];
          if (!p) return { error: "\u672A\u767B\u9332\u3067\u3059" };
          const e = await this.setPhoto(p, d.photo);
          if (e) return { error: e };
          await this.changed();
          return { ok: true };
        }
        if (t === "player:restore") {
          const name = cleanName(d.name);
          if ((st.codeFails[id] || 0) >= MAX_CODE_FAILS) return { error: "\u5165\u529B\u56DE\u6570\u306E\u4E0A\u9650\u3067\u3059\u3002\u4E3B\u50AC\u8005\u306B\u5F15\u304D\u7D99\u304E\u3092\u4F9D\u983C\u3057\u3066\u304F\u3060\u3055\u3044", locked: true };
          const hit = this.findByName(name);
          if (!hit) return { error: "\u305D\u306E\u540D\u524D\u306E\u8A18\u9332\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093" };
          if (this.isOnline(hit[0])) return { error: "\u5143\u306E\u7AEF\u672B\u304C\u63A5\u7D9A\u4E2D\u306E\u305F\u3081\u5F15\u304D\u7D99\u3052\u307E\u305B\u3093" };
          if (String(d.code || "").trim() !== hit[1].code) {
            st.codeFails[id] = (st.codeFails[id] || 0) + 1;
            await this.save();
            return { error: "\u5FA9\u5E30\u30B3\u30FC\u30C9\u304C\u9055\u3044\u307E\u3059" };
          }
          this.mergePlayer(hit[0], id);
          await this.changed();
          return { ok: true };
        }
        if (t === "player:requestRestore") {
          const name = cleanName(d.name);
          const hit = name && this.findByName(name);
          if (!hit) return { error: "\u305D\u306E\u540D\u524D\u306E\u8A18\u9332\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093" };
          st.restore[id] = { name, targetId: hit[0], at: Date.now() };
          await this.changed();
          return { ok: true };
        }
        if (t === "player:cancelRestore") {
          delete st.restore[id];
          await this.changed();
          return { ok: true };
        }
        if (t === "player:answer") {
          const q = this.curQ();
          if (!st.players[id]) return { error: "\u672A\u767B\u9332\u3067\u3059" };
          if (d.qNo && d.qNo !== st.current + 1) return { error: "\u305D\u306E\u554F\u984C\u306E\u56DE\u7B54\u53D7\u4ED8\u306F\u7D42\u308F\u3063\u3066\u3044\u307E\u3059" };
          if (st.phase !== "open" || !q) return { error: "\u56DE\u7B54\u53D7\u4ED8\u6642\u9593\u5916\u3067\u3059" };
          if (q.timeUp || q.deadline && Date.now() > q.deadline + 500) return { error: "\u6642\u9593\u5207\u308C\u3067\u3059" };
          if (!optsOf(q).includes(d.choice)) return { error: "\u4E0D\u6B63\u306A\u56DE\u7B54\u3067\u3059" };
          q.answers[id] = d.choice;
          await this.changed();
          return { ok: true };
        }
        return { error: "\u4E0D\u660E\u306A\u64CD\u4F5C\u3067\u3059" };
      }
      if (t === "screen:hello") {
        ws.serializeAttachment({ role: "screen", audio: !!d.audio });
        this.broadcast();
        return this.screenView();
      }
      if (t === "screen:audio") {
        if (att.role !== "screen") return { error: "\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093" };
        ws.serializeAttachment({ ...att, audio: !!d.on });
        this.broadcast();
        return { ok: true };
      }
      if (t === "admin:hello") {
        if (!this.env.ADMIN_KEY) return { error: "\u7BA1\u7406\u30AD\u30FC\uFF08ADMIN_KEY\uFF09\u304C\u672A\u8A2D\u5B9A\u3067\u3059\u3002README \u306E\u624B\u9806\u3067\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044" };
        if (d.key !== this.env.ADMIN_KEY) return { error: "\u7BA1\u7406\u30AD\u30FC\u304C\u9055\u3044\u307E\u3059" };
        ws.serializeAttachment({ role: "admin" });
        return this.adminView();
      }
      if (!t.startsWith("admin:")) return { error: "\u4E0D\u660E\u306A\u64CD\u4F5C\u3067\u3059" };
      if (att.role !== "admin") return { error: "\u6A29\u9650\u304C\u3042\u308A\u307E\u305B\u3093" };
      if (t === "admin:uploadImage") return this.uploadImage(d);
      if (t === "admin:demoPlayers") return this.env.DEMO ? this.demoPlayers(d) : { error: "\u30C7\u30B6\u30A4\u30F3\u78BA\u8A8D\u30E2\u30FC\u30C9\u3067\u306F\u3042\u308A\u307E\u305B\u3093" };
      if (t === "admin:demoClear") return this.env.DEMO ? this.demoClear() : { error: "\u30C7\u30B6\u30A4\u30F3\u78BA\u8A8D\u30E2\u30FC\u30C9\u3067\u306F\u3042\u308A\u307E\u305B\u3093" };
      if (t === "admin:exportResults") return { ok: true, csv: this.resultsCsv() };
      if (t === "admin:kick") {
        const p = st.players[d.id];
        if (!p) return { error: "\u8A72\u5F53\u8005\u304C\u3044\u307E\u305B\u3093" };
        await this.deletePhoto(p);
        delete st.players[d.id];
        for (const [k, v] of Object.entries(st.authorLinks || {})) if (v === d.id) delete st.authorLinks[k];
        for (const qq of st.questions) delete qq.answers[d.id];
        await this.changed();
        return { ok: true };
      }
      if (t === "admin:removePhoto") {
        const p = st.players[d.id];
        if (!p || !p.photo) return { error: "\u5199\u771F\u304C\u3042\u308A\u307E\u305B\u3093" };
        await this.deletePhoto(p);
        await this.changed();
        return { ok: true };
      }
      if (t === "admin:resetAll") {
        this.stopTimer(this.curQ());
        const old = await this.ctx.storage.list({ prefix: "ph:" });
        for (const k of old.keys()) await this.ctx.storage.delete(k);
        this.state = { ...freshState(), timeLimit: st.timeLimit, sound: st.sound, allowNoPhoto: st.allowNoPhoto, qorder: st.qorder || null };
        await this.changed();
        return { ok: true };
      }
      if (t === "admin:deleteQuestionData") {
        for (const [k, m] of Object.entries(this.images)) {
          await this.ctx.storage.delete("img:" + k);
          if (m && m.chunks) for (let i = 0; i < m.chunks; i++) await this.ctx.storage.delete(`img:${k}:${i}`);
        }
        this.images = {};
        await this.ctx.storage.delete("imgIndex");
        this.uploaded = null;
        await this.ctx.storage.delete("csv");
        this.loadBank();
        await this.changed();
        return { ok: true };
      }
      const err = this.adminAction(t, d);
      if (err) return { error: err };
      await this.changed();
      return { ok: true };
    }
    // 途中結果のCSV（Excelでも文字化けしないようBOM付き）
    resultsCsv() {
      const st = this.state;
      const cell = (v) => {
        const t = String(v ?? "");
        return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
      };
      const qs = st.questions;
      const rows = [];
      rows.push(["\u9806\u4F4D", "\u540D\u524D", "\u5F97\u70B9", "正解数", ...qs.map((_, i) => `\u7B2C${i + 1}\u554F`)]);
      rows.push(["", "\uFF08\u554F\u984C\uFF09", "", "", ...qs.map((q) => q.text || "")]);
      rows.push(["", "\uFF08\u6B63\u89E3\uFF09", "", "", ...qs.map((q) => q.correct || "\u672A\u767A\u8868")]);
      for (const p of this.ranking()) {
        rows.push([p.rank, p.name, p.score, `${qs.filter((q) => q.correct && q.answers[p.id] === q.correct).length}/${qs.filter((q) => q.correct).length}`, ...qs.map((q) => {
          const a = q.answers[p.id];
          if (!a) return "";
          return q.correct ? `${a}${a === q.correct ? "\u25CB" : q.ai && a === q.ai ? "\xD7AI(-1)" : "\xD7"}` : a;
        })]);
      }
      return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
    }
    // 解説画像・動画の保存（大きな動画は1.5MBずつ分割してDurable Objectに保存）
    async uploadImage(d) {
      const key = imgKey(d.name);
      const m = /^data:((?:image\/(?:jpeg|png|webp|gif)|video\/(?:mp4|webm|quicktime|x-m4v)));base64,([A-Za-z0-9+/=]+)$/.exec(String(d.dataUrl || ""));
      if (!key) return { error: "\u30D5\u30A1\u30A4\u30EB\u540D\u304C\u3042\u308A\u307E\u305B\u3093" };
      if (!m) return { error: `${d.name}\uFF1A\u5BFE\u5FDC\u3057\u3066\u3044\u306A\u3044\u30D5\u30A1\u30A4\u30EB\u5F62\u5F0F\u3067\u3059\uFF08\u753B\u50CF\u307E\u305F\u306FMP4/WebM\u52D5\u753B\uFF09` };
      if (m[2].length > 16e6) return { error: `${d.name}\uFF1A\u30D5\u30A1\u30A4\u30EB\u304C\u5927\u304D\u3059\u304E\u307E\u3059\uFF0812MB\u4EE5\u4E0B\u306B\u3057\u3066\u304F\u3060\u3055\u3044\uFF09` };
      const oldMeta = this.images[key];
      await this.ctx.storage.delete("img:" + key);
      if (oldMeta && oldMeta.chunks) {
        for (let i = 0; i < oldMeta.chunks; i++) await this.ctx.storage.delete(`img:${key}:${i}`);
      }
      const at = Date.now();
      const CHUNK = 14e5;
      const chunks = Math.ceil(m[2].length / CHUNK);
      for (let i = 0; i < chunks; i++) {
        await this.ctx.storage.put(`img:${key}:${i}`, m[2].slice(i * CHUNK, (i + 1) * CHUNK));
      }
      this.images[key] = { name: String(d.name).slice(0, 100), at, size: Math.round(m[2].length * 0.75), type: m[1], chunks };
      await this.ctx.storage.put("imgIndex", this.images);
      this.broadcast();
      return { ok: true };
    }
    // 管理操作（エラー時はメッセージを返す）
    adminAction(t, d) {
      const st = this.state;
      const q = this.curQ();
      switch (t) {
        case "admin:next": {
          if (["intro", "open", "closed"].includes(st.phase) || st.phase === "revealed" && q && !q.correct) return "\u5148\u306B\u6B63\u89E3\u3092\u767A\u8868\u3057\u3066\u304F\u3060\u3055\u3044";
          const item = this.bank.items[st.questions.length];
          if (!item && !d.blank) return "CSV\u306E\u554F\u984C\u3092\u3059\u3079\u3066\u51FA\u984C\u3057\u307E\u3057\u305F";
          st.questions.push({ answers: {}, correct: null, shown: { wrong: false, ai: false, correct: false }, ...item ? fromItem(item) : fromItem({ q: "", a: "", b: "", correct: null }) });
          st.current = st.questions.length - 1;
          st.phase = item ? "intro" : "open";
          if (st.phase === "open") this.startTimer(this.curQ());
          return;
        }
        case "admin:startAnswer":
          if (st.phase !== "intro") return "\u4F5C\u6210\u8005\u767A\u8868\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          st.phase = "open";
          this.startTimer(q);
          return;
        case "admin:backIntro":
          if (!["open", "closed"].includes(st.phase) || !q) return "\u51FA\u984C\u4E2D\u30FB\u7DE0\u5207\u4E2D\u306E\u307F\u4F5C\u6210\u8005\u767A\u8868\u306B\u623B\u305B\u307E\u3059";
          this.stopTimer(q);
          st.phase = "intro";
          return;
        case "admin:close":
          if (st.phase !== "open") return "\u53D7\u4ED8\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          st.phase = "closed";
          this.stopTimer(q);
          return;
        case "admin:reopen":
          if (st.phase !== "closed") return "\u7DE0\u5207\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          st.phase = "open";
          this.startTimer(q);
          return;
        case "admin:unreveal":
          if (st.phase !== "revealed" || !q) return "\u6B63\u89E3\u767A\u8868\u4E2D\u306E\u307F\u7DE0\u5207\u72B6\u614B\u306B\u623B\u305B\u307E\u3059";
          q.correct = null;
          q.shown = { wrong: false, ai: false, correct: false };
          st.phase = "closed";
          return;
        case "admin:setTimeLimit": {
          const sec = Math.round(Number(d.sec));
          if (!Number.isFinite(sec) || sec < 0 || sec > 600) return "\u5236\u9650\u6642\u9593\u306F0\u301C600\u79D2\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
          st.timeLimit = sec;
          return;
        }
        case "admin:addTime":
          if (st.phase !== "open" || !q || !q.deadline) return "\u5236\u9650\u6642\u9593\u306E\u30AB\u30A6\u30F3\u30C8\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          q.deadline = Math.max(q.deadline, Date.now()) + 1e4;
          q.timeUp = false;
          this.ctx.storage.setAlarm(q.deadline);
          return;
        case "admin:stopTimer":
          if (st.phase !== "open" || !q || !q.deadline) return "\u5236\u9650\u6642\u9593\u306E\u30AB\u30A6\u30F3\u30C8\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          this.stopTimer(q);
          return;
        // 正解発表：正解・不正解・AIの選択肢を一斉に発表（それぞれの演出も同時に）
        case "admin:answer": {
          if (!q) return "\u554F\u984C\u304C\u3042\u308A\u307E\u305B\u3093";
          if (!["open", "closed"].includes(st.phase)) return "\u3053\u306E\u72B6\u614B\u3067\u306F\u767A\u8868\u3067\u304D\u307E\u305B\u3093";
          const correct = d.correct || q.key;
          if (!optsOf(q).includes(correct)) return "\u6B63\u89E3\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
          q.correct = correct;
          q.shown = { wrong: true, ai: true, correct: true };
          st.phase = "revealed";
          this.stopTimer(q);
          return;
        }
        // 解説画面（作成者・解説画像・解説文）
        case "admin:explain":
          if (st.phase !== "revealed" || !q || !q.correct) return "\u6B63\u89E3\u767A\u8868\u306E\u5F8C\u306B\u8868\u793A\u3067\u304D\u307E\u3059";
          st.phase = "explain";
          return;
        case "admin:unexplain":
          if (st.phase !== "explain") return "\u89E3\u8AAC\u306E\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          st.phase = "revealed";
          return;
        case "admin:interim":
          if (!POST.includes(st.phase) || q && !q.correct) return "\u6B63\u89E3\u767A\u8868\u306E\u5F8C\u306B\u8868\u793A\u3067\u304D\u307E\u3059";
          st.phase = "interim";
          st.revealRank = NO_RANK;
          st.pendingReveal = null;
          
          this.ctx.storage.deleteAlarm(); st.finalPaused = true;
          return;
        case "admin:uninterim":
          if (st.phase !== "interim") return "\u9014\u4E2D\u7D50\u679C\u306E\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          this.ctx.storage.deleteAlarm();
          st.phase = "revealed";
          st.revealRank = null;
          st.pendingReveal = null;
          st.finalPaused = false;
          return;
        // 途中結果・最終結果の自動発表の一時停止・再開
        case "admin:finalPause":
          if (!["interim", "final"].includes(st.phase)) return "\u7D50\u679C\u306E\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          st.finalPaused = !!d.on;
          if (st.finalPaused) this.ctx.storage.deleteAlarm();
          else this.ctx.storage.setAlarm(Date.now() + 400);
          return;
        // 順位の発表（ボタンで手動）：one＝次の順位、five＝5人ぶん（6位まで）、to20＝20位まで
        case "admin:revealStep": {
          if (!["interim", "final"].includes(st.phase)) return "\u7D50\u679C\u306E\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          this.ctx.storage.deleteAlarm();
          st.finalPaused = true;
          st.pendingReveal = null;
          const R = this.ranking(), cnt = (r) => R.filter((p) => p.rank === r).length;
          let nr = this.nextRevealRank();
          if (nr === null) return;
          if (d.mode === "auto") {
            if (nr <= 5) { st.revealRank = nr; return; }
            st.revealRank = nr;
            const nx2 = this.nextRevealRank();
            if (nx2 !== null && nx2 > 5) { st.finalPaused = false; this.ctx.storage.setAlarm(Date.now() + finalGap(nx2)); }
            return;
          }
          if (d.mode === "to20") {
            while (nr !== null && nr >= 20) { st.revealRank = nr; nr = this.nextRevealRank(); }
            return;
          }
          if (d.mode === "five") {
            let c = 0;
            while (nr !== null && nr > 5 && c < 5) { st.revealRank = nr; c += cnt(nr); nr = this.nextRevealRank(); }
            if (!c) st.revealRank = nr;
            return;
          }
          st.revealRank = nr;
          return;
        }
        case "admin:revealAll":
          if (!["interim", "final"].includes(st.phase)) return "\u7D50\u679C\u306E\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          this.ctx.storage.deleteAlarm();
          st.pendingReveal = null;
          st.revealRank = 1;
          return;
        case "admin:setSound": {
          const snd = { ...st.sound };
          if (typeof d.on === "boolean") snd.on = d.on;
          if (typeof d.volume === "number" && d.volume >= 0 && d.volume <= 1) snd.volume = d.volume;
          st.sound = snd;
          return;
        }
        // 作成者と参加者の紐づけ（id：参加者の端末ID／'-'：紐づけない／''：名前で自動判定に戻す）
        case "admin:linkAuthor": {
          const k = String(d.author || "").normalize("NFKC").replace(/\s+/g, "");
          if (!k) return "\u4F5C\u6210\u8005\u540D\u304C\u3042\u308A\u307E\u305B\u3093";
          st.authorLinks = st.authorLinks || {};
          if (!d.id) delete st.authorLinks[k];
          else if (d.id === "-" || st.players[d.id]) st.authorLinks[k] = d.id;
          else return "\u305D\u306E\u53C2\u52A0\u8005\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093";
          return;
        }
        case "admin:allowNoPhoto":
          st.allowNoPhoto = !!d.on;
          return;
        // 締切後の発表：正解 / 不正解 / AIの選択肢 を、管理画面で好きな順に1つずつ
        case "admin:show": {
          if (!q) return "\u554F\u984C\u304C\u3042\u308A\u307E\u305B\u3093";
          if (!["open", "closed", "revealed"].includes(st.phase)) return "\u3053\u306E\u72B6\u614B\u3067\u306F\u767A\u8868\u3067\u304D\u307E\u305B\u3093";
          const part = d.part;
          if (!partsOf(q).includes(part)) return "\u3053\u306E\u554F\u984C\u306B\u306F\u305D\u306E\u767A\u8868\u306F\u3042\u308A\u307E\u305B\u3093";
          const sh = q.shown || (q.shown = { wrong: false, ai: false, correct: !!q.correct });
          if (part === "correct") {
            const correct = d.correct || q.correct || q.key;
            if (!optsOf(q).includes(correct)) return "\u6B63\u89E3\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
            q.correct = correct;
          } else if (!(q.correct || q.key)) return "\u5148\u306B\u6B63\u89E3\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\uFF08CSV\u306B\u6B63\u89E3\u304C\u306A\u3044\u554F\u984C\u3067\u3059\uFF09";
          sh[part] = true;
          st.phase = "revealed";
          this.stopTimer(q);
          return;
        }
        // 正解の訂正（発表済みの正解を変える）
        case "admin:reveal": {
          if (!q) return "\u554F\u984C\u304C\u3042\u308A\u307E\u305B\u3093";
          const correct = d.correct || q.key;
          if (!optsOf(q).includes(correct)) return "\u6B63\u89E3\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
          if (!["open", "closed", ...POST].includes(st.phase)) return "\u3053\u306E\u72B6\u614B\u3067\u306F\u767A\u8868\u3067\u304D\u307E\u305B\u3093";
          q.correct = correct;
          q.shown = { wrong: true, ai: true, correct: true };
          if (!POST.includes(st.phase)) st.phase = "revealed";
          this.stopTimer(q);
          return;
        }
        case "admin:final":
          if (["intro", "open", "closed"].includes(st.phase) || st.phase === "revealed" && q && !q.correct) return "\u5148\u306B\u6B63\u89E3\u3092\u767A\u8868\u3057\u3066\u304F\u3060\u3055\u3044";
          st.phase = "final";
          st.revealRank = NO_RANK;
          st.pendingReveal = null;
          
          this.ctx.storage.deleteAlarm(); st.finalPaused = true;
          return;
        case "admin:unfinal":
          if (st.phase !== "final") return "\u6700\u7D42\u7D50\u679C\u8868\u793A\u4E2D\u3067\u306F\u3042\u308A\u307E\u305B\u3093";
          this.ctx.storage.deleteAlarm();
          st.phase = q ? "revealed" : "lobby";
          st.revealRank = null;
          st.pendingReveal = null;
          st.finalPaused = false;
          return;
        case "admin:undoQuestion":
          if (!["intro", "open", "closed"].includes(st.phase)) return "\u767A\u8868\u524D\u306E\u554F\u984C\u306E\u307F\u53D6\u308A\u6D88\u305B\u307E\u3059";
          this.stopTimer(q);
          st.questions.pop();
          st.current = st.questions.length - 1;
          st.phase = st.current >= 0 ? "revealed" : "lobby";
          return;
        case "admin:rename": {
          const name = cleanName(d.name);
          if (!st.players[d.id] || !name) return "\u540D\u524D\u304C\u4E0D\u6B63\u3067\u3059";
          const hit = this.findByName(name);
          if (hit && hit[0] !== d.id) return "\u305D\u306E\u540D\u524D\u306F\u4F7F\u308F\u308C\u3066\u3044\u307E\u3059";
          st.players[d.id].name = name;
          return;
        }
        case "admin:approveRestore": {
          const r = st.restore[d.id];
          if (!r) return "\u7533\u8ACB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093";
          if (!st.players[r.targetId]) {
            delete st.restore[d.id];
            return "\u5F15\u304D\u7D99\u304E\u5143\u306E\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093";
          }
          if (this.isOnline(r.targetId)) return "\u5F15\u304D\u7D99\u304E\u5143\u306E\u7AEF\u672B\u304C\u307E\u3060\u63A5\u7D9A\u4E2D\u3067\u3059\uFF08\u5225\u4EBA\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF09";
          this.mergePlayer(r.targetId, d.id);
          return;
        }
        case "admin:approveAllRestore": {
          let n = 0;
          for (const [id, r] of Object.entries(st.restore)) {
            if (st.players[r.targetId] && !this.isOnline(r.targetId)) {
              this.mergePlayer(r.targetId, id);
              n++;
            }
          }
          if (!n) return "\u627F\u8A8D\u3067\u304D\u308B\u7533\u8ACB\u304C\u3042\u308A\u307E\u305B\u3093";
          return;
        }
        case "admin:rejectRestore":
          if (!st.restore[d.id]) return "\u7533\u8ACB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093";
          delete st.restore[d.id];
          return;
        case "admin:uploadCSV": {
          const text = String(d.text || "");
          if (!text.trim()) return "\u30D5\u30A1\u30A4\u30EB\u304C\u7A7A\u3067\u3059";
          if (text.length > 5e5) return "\u30D5\u30A1\u30A4\u30EB\u304C\u5927\u304D\u3059\u304E\u307E\u3059\uFF08500KB\u307E\u3067\uFF09";
          const name = String(d.name || "uploaded.csv").slice(0, 100);
          const b = buildBank(text, name, "upload");
          if (b.error) return `\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\uFF1A${b.error}`;
          this.uploaded = { name, text, at: Date.now() };
          this.ctx.storage.put("csv", this.uploaded);
          this.state.qorder = null;
          this.loadBank();
          this.applyBankToCurrent();
          return;
        }
        case "admin:useBundledCSV":
          this.uploaded = null;
          this.ctx.storage.delete("csv");
          this.loadBank();
          this.applyBankToCurrent();
          return;
        case "admin:moveQ": {
          const its = this.bank.items, from = Number(d.from), to = Number(d.to), min = st.questions.length;
          if (!(from >= min && to >= min && from < its.length && to < its.length) || from === to) return;
          const ord = Array.isArray(st.qorder) && st.qorder.length === its.length ? st.qorder.slice() : its.map((_, i) => i);
          ord.splice(to, 0, ord.splice(from, 1)[0]);
          its.splice(to, 0, its.splice(from, 1)[0]);
          st.qorder = ord;
          return;
        }
        case "admin:goto": {
          const to = String(d.to || "");
          const PRE = ["title", "rules", "qr"].indexOf(to);
          if (PRE >= 0) {
            if (st.phase === "lobby") { st.pre = PRE; st.cover = null; }
            else st.cover = PRE;
            return;
          }
          const leave = () => {
            const c = this.curQ();
            if (c) { c.deadline = null; c.timeUp = false; }
            this.ctx.storage.deleteAlarm();
            st.revealRank = null; st.pendingReveal = null; st.finalPaused = false;
          };
          const push = () => {
            const item = this.bank.items[st.questions.length];
            if (!item) return false;
            st.questions.push({ answers: {}, correct: null, shown: { wrong: false, ai: false, correct: false }, ...fromItem(item) });
            st.current = st.questions.length - 1;
            return true;
          };
          if (to === "q" || to === "next") {
            const its = this.bank.items;
            if (to === "next" && d.n != null && Number(d.n) !== st.questions.length) return;
            let i = to === "next" ? st.questions.length : Number(d.i);
            if (!(i >= 0 && i < its.length)) return "\u554F\u984C\u304C\u3042\u308A\u307E\u305B\u3093";
            leave();
            st.cover = null;
            if (i >= st.questions.length) {
              const at = st.questions.length;
              if (i !== at) {
                const ord = Array.isArray(st.qorder) && st.qorder.length === its.length ? st.qorder.slice() : its.map((_, k) => k);
                ord.splice(at, 0, ord.splice(i, 1)[0]);
                its.splice(at, 0, its.splice(i, 1)[0]);
                st.qorder = ord;
              }
              push();
              st.phase = "intro";
            } else {
              st.current = i;
              st.phase = st.questions[i].correct ? "revealed" : "intro";
            }
            return;
          }
          if (["intro", "open", "closed", "revealed", "explain"].includes(to)) {
            const was = st.phase;
            if (st.cover == null && was === to) return;
            leave();
            st.cover = null;
            if (!this.curQ() && !push()) return "\u554F\u984C\u304C\u3042\u308A\u307E\u305B\u3093";
            const c = this.curQ();
            if (to === "revealed" || to === "explain") {
              const correct = c.correct || c.key;
              if (!optsOf(c).includes(correct)) return "\u6B63\u89E3\u304C\u6C7A\u307E\u3063\u3066\u3044\u307E\u305B\u3093";
              c.correct = correct;
              c.shown = { wrong: true, ai: true, correct: true };
            } else {
              c.correct = null;
              c.shown = { wrong: false, ai: false, correct: false };
            }
            st.phase = to;
            if (to === "open") this.startTimer(c);
            return;
          }
          if (to === "interim" || to === "final") {
            if (st.cover == null && st.phase === to) return;
            leave();
            st.cover = null;
            st.phase = to;
            st.revealRank = NO_RANK;
            this.ctx.storage.deleteAlarm(); st.finalPaused = true;
            return;
          }
          return;
        }
        case "admin:pre":
          st.pre = Math.max(0, Math.min(2, Number(d.n) || 0));
          return;
        case "admin:toggleQR":
          st.screenQR = !st.screenQR;
          return;
        case "admin:resetGame":
          this.stopTimer(q);
          this.ctx.storage.deleteAlarm();
          st.questions = [];
          st.current = -1;
          st.phase = "lobby";
          st.pre = 0;
          st.cover = null;
          st.revealRank = null;
          st.pendingReveal = null;
          st.finalPaused = false;
          return;
        default:
          return "\u4E0D\u660E\u306A\u64CD\u4F5C\u3067\u3059";
      }
    }
  };

  // entry.js
  globalThis.WebSocketRequestResponsePair = class {
    constructor(a, b) {
      this.a = a;
      this.b = b;
    }
  };
  var LSP = "aqk26:";
  var Storage = class {
    constructor(room) {
      this.m = /* @__PURE__ */ new Map();
      this.alarmT = null;
      this.getRoom = room;
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(LSP)) this.m.set(k.slice(LSP.length), JSON.parse(localStorage.getItem(k))); } } catch (e) {}
    }
    _save(k) {
      if (k.startsWith("img:")) return;
      try { if (this.m.has(k)) localStorage.setItem(LSP + k, JSON.stringify(this.m.get(k))); else localStorage.removeItem(LSP + k); } catch (e) {}
    }
    async get(k) {
      const v = this.m.get(k);
      return v === void 0 ? void 0 : structuredClone(v);
    }
    async put(k, v) {
      if (typeof k === "object") {
        for (const [a, b] of Object.entries(k)) { this.m.set(a, structuredClone(b)); this._save(a); }
        return;
      }
      this.m.set(k, structuredClone(v));
      this._save(k);
    }
    async delete(k) {
      const r = this.m.delete(k);
      this._save(k);
      return r;
    }
    async list({ prefix = "" } = {}) {
      const r = /* @__PURE__ */ new Map();
      for (const [k, v] of this.m) if (k.startsWith(prefix)) r.set(k, v);
      return r;
    }
    async setAlarm(t) {
      clearTimeout(this.alarmT);
      this.alarmT = setTimeout(() => {
        this.alarmT = null;
        this.getRoom().alarm();
      }, Math.max(0, t - Date.now()));
    }
    async deleteAlarm() {
      clearTimeout(this.alarmT);
      this.alarmT = null;
    }
    async getAlarm() {
      return null;
    }
  };
  function createHub(env) {
    const sockets = [];
    let room;
    const storage = new Storage(() => room);
    const ctx = {
      storage,
      setWebSocketAutoResponse() {
      },
      blockConcurrencyWhile(fn) {
        ctx._ready = fn();
        return ctx._ready;
      },
      acceptWebSocket(ws) {
        sockets.push(ws);
      },
      getWebSockets() {
        return sockets.filter((s) => s.readyState === 1);
      }
    };
    room = new QuizRoom(ctx, env);
    const urlMemo = /* @__PURE__ */ new Map();
    async function resolveUrls(text) {
      const re = /\/(photo|img)\/([^"'?\\)\s]+)(\?v=\d+)?/g;
      const found = [...new Set([...text.matchAll(re)].map((m) => m[0]))];
      for (const full of found) {
        if (urlMemo.has(full)) continue;
        const m = /\/(photo|img)\/([^"'?\\)\s]+)/.exec(full);
        const res = m[1] === "photo" ? await room.servePhoto(m[2]) : await room.serveImage(decodeURIComponent(m[2]));
        if (!res || res.status !== 200) {
          urlMemo.set(full, full);
          continue;
        }
        const b = await res.blob();
        urlMemo.set(full, URL.createObjectURL(b));
      }
      return text.replace(re, (s) => urlMemo.get(s) || s);
    }
    function connect(client) {
      const att = { v: { role: null } };
      const server = {
        readyState: 1,
        send(msg) {
          if (server.readyState !== 1) return;
          if (client._raw) client._recv(String(msg)); else resolveUrls(String(msg)).then((t) => client._recv(t));
        },
        close() {
          server.readyState = 3;
        },
        serializeAttachment(v) {
          att.v = structuredClone(v);
        },
        deserializeAttachment() {
          return structuredClone(att.v);
        }
      };
      Promise.resolve(ctx._ready).then(() => {
        ctx.acceptWebSocket(server);
        client._open();
      });
      return {
        send(raw) {
          if (raw === "ping") {
            client._recv("pong");
            return;
          }
          Promise.resolve(ctx._ready).then(() => room.webSocketMessage(server, raw));
        },
        close() {
          server.readyState = 3;
          room.webSocketClose(server, 1e3, "");
        }
      };
    }
    function adminClient() {
      let seq = 0;
      const pend = /* @__PURE__ */ new Map();
      let openRes;
      const opened = new Promise((r) => openRes = r);
      const c = { _open() {
        openRes();
      }, _recv(t) {
        if (t === "pong") return;
        const m = JSON.parse(t);
        if (m.t === "ack" && pend.has(m.id)) {
          pend.get(m.id)(m.d);
          pend.delete(m.id);
        }
      } };
      const s = connect(c);
      const emit = async (t, d = {}) => {
        await opened;
        return new Promise((r) => {
          const id = ++seq;
          pend.set(id, r);
          s.send(JSON.stringify({ t, id, d }));
        });
      };
      return { emit };
    }
    return { connect, adminClient, room, storage };
  }
  return __toCommonJS(entry_exports);
})();
