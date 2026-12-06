/* 立ち回りナビ app.js  (ライブラリ不使用) */
'use strict';
(function () {
  const KEY = 'dokkanNav2', HIST_MAX = 30;
  const LIB = window.DOKKAN_LIB;
  const ATTRS = ['技', '速', '知', '力', '体'];
  const ATTR_COLOR = { 技: '#2e9e4f', 速: '#2f6fd6', 知: '#8a3fc9', 力: '#d23a3a', 体: '#e0882a' };
  const EFF_TYPES = { add: '足し算DEF', mul: '掛け算DEF', red: 'ダメージ軽減', guard: '全属性ガード', allyDef: '味方DEFサポート', evade: '回避', nullify: '必殺無効化(メモ)' };
  const CONDS = { always: '常時', hp50: 'HP50%以上(開始時)', hp70le: 'HP70%以下', perAttack: '攻撃するたび(累計)', perHit: '受けるたび(累計)', perOrb: '気玉1個につき', perRainbow: '虹気玉1個につき', onSuper: '必殺技発動時', onAct: '攻撃時', attacksGE: '攻撃回数がP回以上', early: '登場からPターン', allyCat: '他の味方にカテゴリP', allCat: '全員がカテゴリP' };
  const MOD_TYPES = { turnUp: 'ターンごとATK+v%', counterUp: 'カウンターごとATK+v%', hpUp: '敵HP th%以下でATK+v%', firstTurns: '最初のturnsターンATK+v%' };
  const SMOD_TYPES = { hpDefDown: '敵HP th%以下で味方DEF-v%', flagDefDown: '旗中は味方DEF-v%' };
  const TAC_W = { always: '常に', ehpGT: '敵HPが閾値より上', ehpLE: '敵HPが閾値以下', flagOn: '旗あり', flagOff: '旗なし', odd: '奇数ターン', even: '偶数ターン' };

  /* ---------- 小道具 ---------- */
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('ja-JP');
  const man = n => { const v = n / 1e4; return (v >= 100 ? Math.round(v).toLocaleString('ja-JP') : v.toFixed(1)) + '万'; };
  const num = (v, d = 0) => { const n = Number(v); return isFinite(n) ? n : d; };
  const has = v => v !== undefined && v !== null && v !== '';
  const zeroT = () => ({ atk: 0, hit: 0, orb: 0, rb: 0, sp: 0, ult: 0 });
  let uidc = 0;
  const uid = () => 'm' + Date.now().toString(36) + (uidc++).toString(36);
  const catsHit = (cats, list) => (list || []).some(x => (cats || []).includes(x));
  const splitCats = p => String(p == null ? '' : p).split('|').map(s => s.trim()).filter(Boolean);
  const provNote = c => !!(c && c.leadNote && /仮|要確認|未登録/.test(c.leadNote));

  /* ---------- 状態 ---------- */
  let S = null, HIST = [], ED = null, deferredInstall = null, curTab = 'battle', tapSel = null;

  function patchLib(lib) {
    const m = lib.events && lib.events.meteo;
    if (m && m.stages) {
      if (m.stages[19] && m.stages[19].hpCut == null) m.stages[19].hpCut = 20;   // 毎ターン最大HP20%(安全側)
      if (m.stages[18] && m.stages[18].superAll == null) m.stages[18].superAll = 1; // 1〜3番手全員に必殺
    }
  }
  function newMember(id, lib) {
    const c = lib.chars[id];
    return { uid: uid(), id, def: null, link: 0, cal: 1, leadPct: 0, form: c && c.forms[0] ? c.forms[0].key : '' };
  }
  function newBM() { return { turn: zeroT(), cumAtk: 0, cumHit: 0, perm: {}, mode: 'none' }; }
  // このターンの行動(必殺はモードから)
  function turnOf(x) { const t = Object.assign(zeroT(), x.turn); t.sp = x.mode === 'sp' ? 1 : 0; t.ult = x.mode === 'ult' ? 1 : 0; return t; }
  function firstStage(ev) { const k = Object.keys((ev && ev.stages) || {}).map(Number).sort((a, b) => a - b); return k.length ? k[0] : 1; }
  function newBattle(st, evId) {
    evId = evId && st.lib.events[evId] ? evId : Object.keys(st.lib.events)[0] || '';
    const b = { ev: evId, stage: firstStage(st.lib.events[evId]), sturn: 1, T: 1, hp: 0, hpMax: 0, ehp: 100, target: 0, flag: true, item: true, counter: 0, field: [], mem: {} };
    st.team.forEach(m => { b.mem[m.uid] = newBM(); });
    st.battle = b;
    b.field = predict(st, 1);
    return b;
  }
  function defaultState() {
    const lib = { chars: clone(LIB.chars), events: clone(LIB.events) };
    patchLib(lib);
    const team = LIB.defaultTeam.map(id => newMember(id, lib));
    const st = { v: 2, lib, team, lead: [team[LIB.defaultLead[0]].uid, team[LIB.defaultLead[1]].uid], leadManual: false, memPct: 0, carryCum: true, battle: null };
    newBattle(st);
    return st;
  }
  function normalize(st) {
    if (!st || st.v !== 2 || !st.lib || !Array.isArray(st.team)) throw new Error('形式が違います(v:2 が必要)');
    st.lib.chars = st.lib.chars || {}; st.lib.events = st.lib.events || {};
    st.team.forEach(m => { if (!m.uid) m.uid = uid(); if (m.cal == null) m.cal = 1; });
    if (!Array.isArray(st.lead)) st.lead = [];
    if (st.memPct == null) st.memPct = 0;
    if (st.carryCum == null) st.carryCum = true;
    if (!st.battle) newBattle(st);
    const b = st.battle;
    b.mem = b.mem || {};
    st.team.forEach(m => {
      if (!b.mem[m.uid]) b.mem[m.uid] = newBM();
      const x = b.mem[m.uid], c = st.lib.chars[m.id];
      if (!x.perm) {   // 旧形式(必殺の回数)から積み上げDEF%へ
        x.perm = {};
        Object.entries(x.stacks || {}).forEach(([k, q]) => { const f = c && c.forms.find(z => z.key === k); if (f) { const a = num(f.sp && f.sp.perm), u = num(f.ult && f.ult.perm); x.perm[k] = num(q.sp) * a + num(q.ult) * u + num(q.any) * Math.max(a, u); } });
        delete x.stacks;
      }
      if (!x.mode) x.mode = 'none';
      x.turn = Object.assign(zeroT(), x.turn, { sp: 0, ult: 0 });
    });
    const uids = st.team.map(m => m.uid);
    b.field = predict(st, b.T || 1);
    return st;
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) { console.warn(e); }
    return defaultState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('保存に失敗しました'); } }
  function snap() { return JSON.stringify({ battle: S.battle, forms: S.team.map(m => [m.uid, m.form]), order: S.team.map(m => m.uid) }); }
  function pushHist() { HIST.push(snap()); if (HIST.length > HIST_MAX) HIST.shift(); }
  function undo() {
    if (!HIST.length) return toast('戻せる履歴がありません');
    const o = JSON.parse(HIST.pop());
    S.battle = o.battle;
    if (o.order) S.team.sort((a, z) => o.order.indexOf(a.uid) - o.order.indexOf(z.uid));
    o.forms.forEach(([u, f]) => { const m = memByUid(S, u); if (m) m.form = f; });
    normalize(S); save(); render(); toast('1つ前に戻しました');
  }

  /* ---------- 参照 ---------- */
  const memByUid = (st, u) => st.team.find(m => m.uid === u);
  const chr = (st, m) => (m ? st.lib.chars[m.id] : null);
  function frm(st, m) { const c = chr(st, m); if (!c || !c.forms || !c.forms.length) return null; return c.forms.find(f => f.key === m.form) || c.forms[0]; }
  function bm(st, u) { const b = st.battle; if (!b.mem[u]) b.mem[u] = newBM(); return b.mem[u]; }
  const curEvent = st => st.lib.events[st.battle.ev] || null;
  function stageOf(st, k) { const ev = curEvent(st); return (ev && ev.stages[k]) || null; }
  const curStage = st => stageOf(st, st.battle.stage);
  const stageKeys = st => Object.keys((curEvent(st) || {}).stages || {}).map(Number).sort((a, b) => a - b);
  const hpPct = b => (b.hpMax > 0 ? b.hp / b.hpMax * 100 : null);
  const nameOf = (st, m) => { const c = chr(st, m); return c ? c.name : '(未登録キャラ)'; };

  /* ---------- 計算の中核 ---------- */
  // ローテ予測: 1・2番目と4・5番目がローテ、3・6・7番目が浮き(1体ずつ順番)
  function predict(st, T) {
    const t = st.team.map(m => m.uid);
    const pair = T % 2 === 1 ? [t[0], t[1]] : [t[3], t[4]];
    const fl = [t[2], t[5], t[6]].filter(Boolean);
    const out = pair.filter(Boolean);
    if (fl.length) out.push(fl[(T - 1) % fl.length]);
    return out;
  }
  // 並び順から、そのキャラが初めて場に出た通算ターンを出す
  function firstAppear(st, u, T) { for (let t = 1; t <= T; t++) if (predict(st, t).includes(u)) return t; return null; }
  function ruleMatch(r, c) {
    if (!c || !r) return false;
    if (r.all) return true;
    if ((r.attr || []).includes(c.attr)) return true;
    return catsHit(c.cats, r.cats);
  }
  function leaderPct(st, m) {
    if (st.leadManual) return { pct: num(m.leadPct), parts: [], prov: false };
    const c = chr(st, m); let pct = 0, prov = false; const parts = [];
    st.lead.forEach(u => {
      const lm = memByUid(st, u), lc = chr(st, lm); let best = 0;
      if (lc) {
        if (provNote(lc)) prov = true;
        (lc.lead || []).forEach(r => {
          if (!ruleMatch(r, c)) return;
          let v = num(r.def);
          if (r.bonus && catsHit(c.cats, r.bonus.cats)) v += num(r.bonus.def);
          if (v > best) best = v;
        });
      }
      pct += best; parts.push(best);
    });
    return { pct, parts, prov };
  }
  function ctxFor(st, m, over) {
    over = over || {};
    const b = st.battle, x = bm(st, m.uid);
    const t = Object.assign(zeroT(), over.t || turnOf(x));
    return { st, m, t, cumAtk: x.cumAtk, cumHit: x.cumHit, firstT: firstAppear(st, m.uid, b.T), T: b.T, hp: hpPct(b), field: over.field || b.field || [], future: !!over.future };
  }
  function condCount(e, cx) {
    const P = e[4], t = cx.t;
    switch (e[1]) {
      case 'always': return 1;
      case 'hp50': return cx.hp != null && cx.hp >= 50 ? 1 : 0;
      case 'hp70le': return cx.hp != null && cx.hp <= 70 ? 1 : 0;
      case 'perAttack': return cx.cumAtk + t.atk;
      case 'perHit': return cx.cumHit + t.hit;
      case 'perOrb': return t.orb + t.rb;
      case 'perRainbow': return t.rb;
      case 'onSuper': return t.sp + t.ult > 0 ? 1 : 0;
      case 'onAct': return t.atk + t.sp + t.ult > 0 ? 1 : 0;
      case 'attacksGE': return cx.cumAtk + t.atk >= num(P) ? 1 : 0;
      case 'early': if (cx.future) return 0; return cx.firstT == null || cx.T - cx.firstT < num(P) ? 1 : 0;
      case 'allyCat': {
        const cats = splitCats(P);
        return cx.field.filter(u => u !== cx.m.uid).some(u => { const c = chr(cx.st, memByUid(cx.st, u)); return c && catsHit(c.cats, cats); }) ? 1 : 0;
      }
      case 'allCat': {
        const cats = splitCats(P);
        const f = cx.field.includes(cx.m.uid) ? cx.field : cx.field.concat([cx.m.uid]);
        return f.every(u => { const c = chr(cx.st, memByUid(cx.st, u)); return c && catsHit(c.cats, cats); }) ? 1 : 0;
      }
    }
    return 0;
  }
  function effAmt(e, n) { if (!n) return 0; let v = num(e[2]) * n; if (has(e[3])) v = Math.min(v, num(e[3])); return v; }
  function evalMember(st, m, over) {
    over = over || {};
    const cx = ctxFor(st, m, over), f = frm(st, m), c = chr(st, m);
    const out = { add: 0, mul: 0, red: 0, guard: false, sup: 0, notes: [], cx };
    if (!f) return out;
    (f.eff || []).forEach(e => {
      const n = condCount(e, cx); if (!n) return;
      const a = effAmt(e, n);
      if (e[0] === 'add') out.add += a;
      else if (e[0] === 'mul') out.mul += a;
      else if (e[0] === 'red') out.red += a;
      else if (e[0] === 'guard') out.guard = true;
      else if (e[0] === 'evade') out.notes.push((e[4] || '回避') + ' ' + num(e[2]) + '%');
      else if (e[0] === 'nullify') out.notes.push((e[4] || '必殺') + 'を無効化 ' + num(e[2]) + '%');
    });
    // 場の味方からのサポート(ターン開始時型 → 足し算側)
    cx.field.forEach(u => {
      const o = memByUid(st, u), of = frm(st, o); if (!of) return;
      const ocx = u === m.uid ? cx : ctxFor(st, o, { field: cx.field, future: cx.future });
      (of.eff || []).forEach(e => {
        if (e[0] !== 'allyDef') return;
        const p = String(has(e[4]) ? e[4] : '*');
        if (p !== '*' && !catsHit(c && c.cats, splitCats(p))) return;
        const a = effAmt(e, condCount(e, ocx));
        out.add += a; out.sup += a;
      });
    });
    out.red = Math.min(out.red, 100);
    return out;
  }
  function allyTurn(st, field, selfUid, selfT) {
    let s = 0;
    field.forEach(u => {
      const o = memByUid(st, u), of = frm(st, o); if (!of) return;
      const t = u === selfUid && selfT ? selfT : turnOf(bm(st, u));
      s += num(t.sp) * num(of.sp && of.sp.ally) + num(t.ult) * num(of.ult && of.ult.ally);
    });
    return s;
  }
  function stageDefMul(st, stage) {
    const b = st.battle; let mul = 1; const notes = [];
    ((stage && stage.stageMods) || []).forEach(s => {
      if (s.t === 'hpDefDown' && b.ehp <= num(s.th)) { mul *= 1 - num(s.v) / 100; notes.push('敵HP' + s.th + '%以下:味方DEF-' + s.v + '%'); }
      if (s.t === 'flagDefDown' && b.flag) { mul *= 1 - num(s.v) / 100; notes.push('旗:味方DEF-' + s.v + '%'); }
    });
    return { mul, notes };
  }
  // DEF = 詳細DEF×(1+リーダー)×(1+足し算)×(1+掛け算)×(1+メモリー)×(1+リンク)×補正×(1+積み上げ+1ターン)×ステージ
  function calcDef(st, m, over) {
    over = over || {};
    const c = chr(st, m), f = frm(st, m); if (!c || !f) return null;
    const ev = evalMember(st, m, over), t = ev.cx.t, x = bm(st, m.uid);
    const prov = !has(m.def);
    const base = prov ? num(c.def) : num(m.def);
    const lp = leaderPct(st, m);
    const sp = f.sp || {}, ul = f.ult || {};
    const permNow = num((x.perm || {})[f.key]);
    const perm = (over.noPerm ? 0 : permNow) + t.sp * num(sp.perm) + t.ult * num(ul.perm);
    const turn = t.sp * num(sp.turn) + t.ult * num(ul.turn) + allyTurn(st, ev.cx.field, m.uid, t);
    const sm = over.noStage ? { mul: 1, notes: [] } : stageDefMul(st, curStage(st));
    const cal = over.noCal ? 1 : (num(m.cal, 1) || 1);
    const def = base * (1 + lp.pct / 100) * (1 + ev.add / 100) * (1 + ev.mul / 100) * (1 + num(st.memPct) / 100) * (1 + num(m.link) / 100) * cal * (1 + (perm + turn) / 100) * sm.mul;
    return { def: Math.floor(def + 1e-6), base, prov, L: lp.pct, Lprov: lp.prov, add: ev.add, mul: ev.mul, sup: ev.sup, red: ev.red, guard: ev.guard, perm, permNow, turn, stageMul: sm.mul, stageNotes: sm.notes, cal, notes: ev.notes, form: f };
  }
  // 被ダメ = max(0, 敵ATK×乱数×(1−軽減)[×0.8] − DEF)[×0.5]
  function dmgOf(atkMan, d, rnd) {
    rnd = rnd || 1.03;
    const A = atkMan * 1e4 * rnd * (1 - d.red / 100) * (d.guard ? 0.8 : 1);
    const dmg = Math.max(0, A - d.def) * (d.guard ? 0.5 : 1);
    return { dmg: Math.floor(dmg + 1e-6), need: Math.ceil(A - 1e-6) };
  }
  // 実測補正: DEF = 敵ATK×1.015×(1−軽減)[×0.8] − 被ダメ[÷0.5]
  function calibrate(atkMan, defNoCal, dmg, red, guard) {
    const A = atkMan * 1e4 * 1.015 * (1 - red / 100) * (guard ? 0.8 : 1);
    const real = A - dmg / (guard ? 0.5 : 1);
    return { real, cal: defNoCal > 0 ? real / defNoCal : 1 };
  }
  function activeEnemies(st) {
    const b = st.battle, s = curStage(st); if (!s) return [];
    return (s.enemies || []).map((e, i) => ({ e, i })).filter(({ e }) => {
      if (e.turn === 'odd' && b.sturn % 2 !== 1) return false;
      if (e.turn === 'even' && b.sturn % 2 !== 0) return false;
      if (e.flag && !b.flag) return false;
      return true;
    });
  }
  function enemyUp(e, b) {
    let up = 0, cup = 0;
    (e.mods || []).forEach(md => {
      const v = num(md.v); let a = 0;
      if (md.t === 'turnUp') { a = v * Math.max(0, b.sturn - 1); if (has(md.max)) a = Math.min(a, num(md.max)); }
      else if (md.t === 'counterUp') { a = v * num(b.counter); if (has(md.max)) a = Math.min(a, num(md.max)); cup += a; }
      else if (md.t === 'hpUp') { if (b.ehp <= num(md.th)) a = v; }
      else if (md.t === 'firstTurns') { if (b.sturn <= num(md.turns)) a = v; }
      up += a;
    });
    return { up, cup };
  }
  function enemyAtk(e, b) { const u = enemyUp(e, b); return { n: num(e.n) * (1 + u.up / 100), s: num(e.s) * (1 + u.up / 100), up: u.up, cup: u.cup }; }
  function enemyMaxAtk(e) {
    let up = 0, open = false;
    (e.mods || []).forEach(md => {
      if (md.t === 'turnUp' || md.t === 'counterUp') { if (has(md.max)) up += num(md.max); else open = true; }
      else up += num(md.v);
    });
    return { s: num(e.s) * (1 + up / 100), up, open };
  }
  function stageMaxSuper(st) {
    if (!st) return { s: 0 };
    let best = { s: 0, up: 0, open: false, lb: '' };
    (st.enemies || []).forEach(e => { const a = enemyMaxAtk(e); if (a.s > best.s) best = Object.assign(a, { lb: e.lb || '' }); });
    return best;
  }
  function memberRow(st, m) {
    const b = st.battle, s = curStage(st), d = calcDef(st, m);
    if (!d) return null;
    let worst = 0;
    const rows = activeEnemies(st).map(({ e, i }) => {
      const a = enemyAtk(e, b), x = num(e.x, 1) || 1;
      const dn = a.n > 0 ? dmgOf(a.n, d) : null, ds = a.s > 0 ? dmgOf(a.s, d) : null;
      if (ds) worst = Math.max(worst, ds.dmg * x);
      return { i, lb: e.lb || ('敵' + (i + 1)), a, dn, ds, x };
    });
    const cut = s && s.hpCut && b.hpMax > 0 ? b.hpMax * num(s.hpCut) / 100 : 0;
    const total = worst + cut;
    let lv;
    if (b.hpMax > 0) lv = total >= b.hp ? '危険' : total > b.hpMax * 0.3 ? '注意' : worst === 0 ? '完封' : '安全';
    else lv = worst === 0 ? '完封' : 'HP未入力';
    return { m, d, rows, worst, cut, total, lv };
  }
  function tacticThreshold(s) {
    let th = null;
    (s.stageMods || []).forEach(x => { if (x.t === 'hpDefDown') th = num(x.th); });
    (s.enemies || []).forEach(e => (e.mods || []).forEach(x => { if (x.t === 'hpUp') th = num(x.th); }));
    return th == null ? 50 : th;
  }
  function buildTactics(st, rows) {
    const b = st.battle, s = curStage(st), out = [];
    if (!s) return [{ c: 'wn', t: 'ステージが登録されていません。' }];
    const ens = activeEnemies(st);
    // 旗・狙う敵
    const tgt = (s.enemies || [])[b.target];
    if (s.flag && b.flag && tgt && !tgt.flag && (s.enemies || []).some(e => e.flag)) out.push({ c: 'ng', t: '狙う敵が違います。旗の敵(' + ((s.enemies.find(e => e.flag) || {}).lb || '') + ')を先に倒してください。' });
    // ステージの指示
    const th = tacticThreshold(s);
    let up = 0, sNow = 0;
    ens.forEach(({ e }) => { const a = enemyAtk(e, b); up = Math.max(up, a.cup); });
    const te = ens.find(x => x.i === b.target) || ens.reduce((p, x) => (!p || num(x.e.s) > num(p.e.s) ? x : p), null);
    if (te) sNow = enemyAtk(te.e, b).s * 1e4;
    (s.tactics || []).forEach(tc => {
      const w = tc.w, ok = w === 'always' || (w === 'ehpGT' && b.ehp > th) || (w === 'ehpLE' && b.ehp <= th) || (w === 'flagOn' && b.flag) || (w === 'flagOff' && !b.flag) || (w === 'odd' && b.sturn % 2 === 1) || (w === 'even' && b.sturn % 2 === 0);
      if (ok) out.push({ c: '', t: String(tc.t || '').replace(/\{up\}/g, fmt(up)).replace(/\{s\}/g, man(sNow)) });
    });
    // 危険判定
    const danger = rows.filter(r => r.lv === '危険'), caution = rows.filter(r => r.lv === '注意');
    if (s.superAll && b.hpMax > 0) {
      const sum = rows.reduce((a, r) => a + r.worst, 0) + (rows[0] ? rows[0].cut : 0);
      if (sum >= b.hp) out.push({ c: 'ng', t: '危険:全員が必殺を受けると合計' + man(sum) + 'で、残りHP' + man(b.hp) + 'を超えます。' + (b.item ? 'アイテムを使ってください。' : '') });
      else if (sum > 0) out.push({ c: 'wn', t: '全員への必殺で合計' + man(sum) + '受けます(残りHP' + man(b.hp) + ')。' });
    }
    danger.forEach(r => out.push({ c: 'ng', t: '危険:' + nameOf(st, r.m) + 'が必殺を受けると倒れます。' + (b.item ? 'アイテムを使ってください。' : '') }));
    caution.forEach(r => out.push({ c: 'wn', t: '注意:' + nameOf(st, r.m) + 'は必殺で最大HPの30%以上減ります。' }));
    if (b.hpMax <= 0) out.push({ c: 'wn', t: 'HPを入れると、倒れる危険があるかを判定します。' });
    // 攻撃順(行動でDEFが伸びる倍率が大きい順)
    const ord = rows.map(r => {
      const x = turnOf(bm(st, r.m.uid));
      const acted = x.atk + x.sp + x.ult > 0;
      const t1 = acted ? x : Object.assign(zeroT(), { atk: 1, sp: 1, orb: x.orb, rb: x.rb });
      const d0 = calcDef(st, r.m, { t: Object.assign(zeroT(), { orb: x.orb, rb: x.rb }) }).def;
      const d1 = calcDef(st, r.m, { t: t1 }).def;
      return { r, k: d0 > 0 ? d1 / d0 : 1 };
    }).sort((a, z) => z.k - a.k);
    if (ord.length > 1) out.push({ c: '', t: '攻撃する順:' + ord.map(o => nameOf(st, o.r.m)).join(' → ') });
    // 気玉(1個増やしたときのDEFの伸びが大きい順)
    const orb = rows.map(r => {
      const x = turnOf(bm(st, r.m.uid)), d0 = calcDef(st, r.m).def;
      const g = calcDef(st, r.m, { t: Object.assign({}, x, { orb: x.orb + 1 }) }).def - d0;
      const gr = calcDef(st, r.m, { t: Object.assign({}, x, { rb: x.rb + 1 }) }).def - d0;
      return { r, g, gr };
    }).sort((a, z) => z.g - a.g);
    if (orb.some(o => o.g > 0 || o.gr > 0)) {
      const og = orb.filter(o => o.g > 0);
      if (og.length) out.push({ c: '', t: '気玉は' + nameOf(st, og[0].r.m) + 'を優先' + (og[1] ? '、次に' + nameOf(st, og[1].r.m) : '') + '。' });
      const rbBest = orb.slice().sort((a, z) => z.gr - a.gr)[0];
      if (rbBest && rbBest.gr > rbBest.g) out.push({ c: '', t: '虹気玉は' + nameOf(st, rbBest.r.m) + 'へ。' });
    } else if (rows.length) out.push({ c: '', t: '気玉でDEFが伸びるキャラはいません。気力が必要なキャラに回してください。' });
    // 再現しないギミック
    return out;
  }
  // 無限上昇の目標
  function stackTargets(st) {
    const b = st.battle, keys = stageKeys(st).filter(k => k > b.stage), out = { targets: [], members: [] };
    if (!keys.length) return out;
    const next = keys[0];
    let heavy = next, hv = -1;
    keys.forEach(k => { const v = stageMaxSuper(stageOf(st, k)).s; if (v > hv) { hv = v; heavy = k; } });
    [[next, '次']].concat(heavy !== next ? [[heavy, '最重']] : []).forEach(([k, lb]) => {
      const sg = stageOf(st, k), mx = stageMaxSuper(sg);
      out.targets.push({ k, lb, name: sg.name || '', s: mx.s, up: mx.up, open: mx.open, elb: mx.lb });
    });
    st.team.forEach(m => {
      const f = frm(st, m); if (!f) return;
      const sp = num(f.sp && f.sp.perm), ul = num(f.ult && f.ult.perm), step = Math.max(sp, ul);
      if (step <= 0) return;
      const d = calcDef(st, m, { t: zeroT(), noPerm: true, noStage: true, future: true });
      const permNow = num((bm(st, m.uid).perm || {})[f.key]);
      const res = out.targets.map(tg => {
        const need = Math.ceil(tg.s * 1e4 * 1.03 * (1 - d.red / 100) * (d.guard ? 0.8 : 1));
        const P = d.def > 0 ? Math.max(0, (need / d.def - 1) * 100) : Infinity;
        const total = isFinite(P) ? Math.ceil(P / step - 1e-9) : Infinity;
        const remain = isFinite(P) ? Math.max(0, Math.ceil((P - permNow) / step - 1e-9)) : Infinity;
        return { need, P, total, remain, remainPct: isFinite(P) ? Math.max(0, P - permNow) : Infinity };
      });
      out.members.push({ m, f, step, by: ul >= sp ? '超必殺' : '必殺', permNow, base: d.def, res });
    });
    return out;
  }

  /* ---------- 貼り付けた文の読み取り(スマホの文字認識でコピーした文を効果に変える) ---------- */
  function normText(t) {
    return String(t || '')
      .replace(/[０-９Ａ-Ｚａ-ｚ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/％/g, '%').replace(/（/g, '(').replace(/）/g, ')').replace(/＋/g, '+').replace(/『/g, '「').replace(/』/g, '」')
      .replace(/\r/g, '').replace(/[ \t　]+/g, '');
  }
  const catsIn = s => (String(s).match(/「([^」]+)」/g) || []).map(x => x.slice(1, -1));
  const EFF_WORD = /UP|上昇|軽減|ガード|回避|見極め|無効化/;
  const DEF_WORD = /DEF|軽減|ガード|回避|見極め|無効化/;
  function probOf(s) {
    const m = s.match(/(\d+)%の確率/); if (m) return +m[1];
    if (/超高確率/.test(s)) return 70; if (/高確率/.test(s)) return 50; if (/低確率/.test(s)) return 10;
    return null;
  }
  // 条件の判定。返り値 [条件, パラメータ] / 未対応は ['?', 理由]
  function condOf(s) {
    let m;
    if ((m = s.match(/登場から(\d+)ターン/))) return ['early', +m[1]];
    if (/虹気玉(を)?1個(取得)?につき|虹気玉1個につき/.test(s)) return ['perRainbow'];
    if (/気玉(を)?1個(取得)?につき|気玉1個につき/.test(s)) return ['perOrb'];
    if (/攻撃を受けるたび|被弾するたび/.test(s)) return ['perHit'];
    if ((m = s.match(/(\d+)回以上攻撃/))) return ['attacksGE', +m[1]];
    if (/攻撃するたび/.test(s)) return ['perAttack'];
    if (/必殺技(を)?発動(時|すると|するたび)|必殺技発動時/.test(s)) return ['onSuper'];
    if ((m = s.match(/HP(\d+)%以上/))) return m[1] === '50' ? ['hp50'] : ['?', 'HP' + m[1] + '%以上'];
    if ((m = s.match(/HP(\d+)%以下/))) return m[1] === '70' ? ['hp70le'] : ['?', 'HP' + m[1] + '%以下'];
    if (/場の(味方|キャラ)全員が/.test(s)) return ['allCat', catsIn(s.split(/全員が/)[1] || '').join('|')];
    if (/場に「|場の味方に「|カテゴリの味方がいる/.test(s)) return ['allyCat', catsIn(s.split(/いる/)[0]).join('|')];
    if (/攻撃時|攻撃する(時|際|とき)/.test(s)) return ['onAct'];
    if (/ターン終了時|とどめ|回避すると|ガードすると|チャージ|攻撃を受けると|敵の数|ターン経過/.test(s)) return ['?', '未対応の条件'];
    return null;
  }
  const MUL_CONDS = ['perHit', 'perAttack', 'onSuper', 'onAct'];
  function parsePassive(text) {
    const rows = [], miss = [];
    let ctx = null;
    normText(text).split(/\n|。/).map(s => s.replace(/^[・●■◆◇○\-*]+/, '')).filter(Boolean).forEach(line => {
      if (!EFF_WORD.test(line)) { const c = condOf(line); ctx = c || null; return; }   // 条件だけの見出し行
      if (!DEF_WORD.test(line)) return;                                                  // ATKや気力だけの行は関係ない
      let local = '', lineC = null;
      line.split('、').forEach(p => {
        if (!EFF_WORD.test(p)) { local += p; return; }
        if (!DEF_WORD.test(p)) { local = ''; return; }
        const src = (local ? local + '、' : '') + p;
        const c = condOf(local + p) || lineC || ctx || ['always'];
        lineC = c;
        local = '';
        if (c[0] === '?') { miss.push(src + '(' + c[1] + ')'); return; }
        const capM = p.match(/最大(\d+)%/), cap = capM ? +capM[1] : null, P = c[1] == null ? null : c[1];
        let m;
        if (/ガード/.test(p)) rows.push({ e: ['guard', c[0], null, null, P], src });
        else if ((m = p.match(/(\d+)%軽減/) || p.match(/ダメージを(\d+)%/))) rows.push({ e: ['red', c[0], +m[1], cap, P], src });
        else if (/回避|見極め/.test(p)) { const v = probOf(p); if (v == null) miss.push(src + '(確率が不明)'); else rows.push({ e: ['evade', c[0], v, null, /見極め/.test(p) ? '必殺見極め' : '回避'], src }); }
        else if (/無効化/.test(p)) { const v = probOf(p); if (v == null) miss.push(src + '(確率が不明)'); else rows.push({ e: ['nullify', c[0], v, null, '必殺'], src }); }
        else if ((m = p.match(/DEF(?:が)?(\d+)%(?:UP|上昇)/))) {
          const v = +m[1];
          if (/味方全員|味方の/.test(p) && c[0] !== 'allCat') { const cs = catsIn(p.split('味方')[0]); rows.push({ e: ['allyDef', c[0] === 'always' ? 'always' : c[0], v, cap, cs.length ? cs.join('|') : '*'], src }); }
          else rows.push({ e: [MUL_CONDS.includes(c[0]) ? 'mul' : 'add', c[0], v, cap, P], src });
        } else miss.push(src + '(数値が読めません)');
      });
    });
    return { rows, miss };
  }
  // 必殺技の追加効果: 上昇30・大幅50・超大幅100。ターン指定ありは1ターン、なしは積み上げ、味方全員は味方
  function parseSuper(text) {
    const v = { perm: 0, turn: 0, ally: 0 }, src = [];
    normText(text).split(/、|。|\n/).forEach(p => {
      if (!/DEF/.test(p) || !/上昇|UP/.test(p)) return;
      const nm = p.match(/DEF(\d+)%/);
      const lv = nm ? +nm[1] : /超大幅/.test(p) ? 100 : /大幅/.test(p) ? 50 : 30;
      if (/味方全員|味方の/.test(p)) v.ally += lv;
      else if (/\dターン|そのターン/.test(p) && !/∞|無限/.test(p)) v.turn += lv;
      else v.perm += lv;
      src.push(p);
    });
    return { v, src };
  }
  // リーダースキル:「A」または「B」カテゴリの…DEF170%UP、さらに「C」カテゴリなら…DEF50%UP
  function parseLeader(text) {
    const rules = [];
    normText(text).split(/。|\n/).filter(Boolean).forEach(sent => {
      const parts = sent.split(/、?さらに/), main = parts[0], bonus = parts[1];
      const dm = main.match(/DEF(\d+)%UP/); if (!dm) return;
      const r = { cats: /カテゴリ/.test(main) ? catsIn(main.split('カテゴリ')[0]) : [], def: +dm[1] };
      const am = main.match(/(技|速|知|力|体)属性/g);
      if (am && !/全属性/.test(main)) r.attr = am.map(x => x[0]);
      if (/全属性/.test(main) && !r.cats.length) r.all = 1;
      if (bonus) { const bm2 = bonus.match(/DEF(\d+)%UP/); if (bm2) r.bonus = { cats: catsIn(bonus.split('カテゴリ')[0]), def: +bm2[1] }; }
      rules.push(r);
    });
    return rules;
  }
  const effLabel = e => EFF_TYPES[e[0]] + '・' + CONDS[e[1]] + (has(e[4]) ? '(' + e[4] + ')' : '') + (has(e[2]) ? ' ' + e[2] + '%' : '') + (has(e[3]) ? '(最大' + e[3] + '%)' : '');
  const missHtml = miss => miss.length ? '<p class="note">読み取れなかった文(必要なら下の「効果」に手で入れてください):</p><ul class="miss">' + miss.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';

  /* ---------- アイコンの切り抜き ---------- */
  let CROP = null, cropDrag = null;
  function openCrop(file) {
    const img = new Image();
    img.onload = () => { CROP = { img, z: 1, x: 0, y: 0 }; renderData(); drawCrop(); };
    img.src = URL.createObjectURL(file);
  }
  function drawImgTo(g, size) {
    const im = CROP.img, k = size / 280, sc = Math.max(size / im.width, size / im.height) * CROP.z;
    g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
    g.drawImage(im, size / 2 - im.width * sc / 2 + CROP.x * k, size / 2 - im.height * sc / 2 + CROP.y * k, im.width * sc, im.height * sc);
  }
  function drawCrop() {
    const cv = $('#cropCv'); if (!cv || !CROP) return;
    const g = cv.getContext && cv.getContext('2d'); if (!g) return;
    drawImgTo(g, 280);
    g.save(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.rect(0, 0, 280, 280); g.arc(140, 140, 136, 0, Math.PI * 2, true); g.fill(); g.restore();
    g.strokeStyle = '#e2700a'; g.lineWidth = 3; g.beginPath(); g.arc(140, 140, 136, 0, Math.PI * 2); g.stroke();
  }
  function cropToIcon() {
    const out = document.createElement('canvas'); out.width = out.height = 128;
    const g = out.getContext && out.getContext('2d'); if (!g) return null;
    drawImgTo(g, 128);
    return out.toDataURL('image/jpeg', 0.85);
  }

  /* ---------- 描画 ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1800); }
  const icon = (c, cls) => (c && c.img)
    ? '<span class="ic img ' + (cls || '') + '" style="box-shadow:0 0 0 2px ' + (ATTR_COLOR[c.attr] || '#999') + '"><img src="' + esc(c.img) + '" alt=""></span>'
    : '<span class="ic ' + (cls || '') + '" style="background:' + (ATTR_COLOR[c && c.attr] || '#888') + '">' + esc(c ? c.icon || (c.name || '?').slice(0, 2) : '?') + '</span>';
  const opts = (o, v) => Object.entries(o).map(([k, t]) => '<option value="' + esc(k) + '"' + (String(k) === String(v == null ? '' : v) ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
  const stp = (k, v, label) => '<label class="f">' + esc(label) + '<div class="stp"><button data-act="step" data-k="' + k + '" data-d="-1" aria-label="' + esc(label) + 'を減らす">−</button><span class="v">' + v + '</span><button data-act="step" data-k="' + k + '" data-d="1" aria-label="' + esc(label) + 'を増やす">＋</button></div></label>';
  const lvBadge = lv => '<span class="lv lv-' + lv + '">' + lv + '</span>';

  function render() {
    S.battle.field = predict(S, S.battle.T);
    const b = S.battle, s = curStage(S), ev = curEvent(S);
    $('#hdrInfo').innerHTML = esc(ev ? ev.name : 'イベント未登録') + '<br>' + b.stage + '戦目 ' + (s && s.name ? esc(s.name) : '') + ' / T' + b.T;
    if (curTab === 'battle') renderBattle();
    if (curTab === 'team') renderTeam();
    if (curTab === 'data') renderData();
  }

  const LBL = { atk: '攻撃(必殺含む)', hit: '被弾', orb: '気玉', rb: '虹気玉' };
  // そのキャラの計算に使う入力欄。形態の inputs があればそれを使い、なければ効果から決める
  function inputsOf(f) {
    if (Array.isArray(f.inputs)) return { keys: ['atk', 'hit', 'orb', 'rb'].filter(k => f.inputs.includes(k)), sup: f.inputs.includes('sup') };
    const cs = new Set((f.eff || []).map(e => e[1])), keys = [];
    if (cs.has('perAttack') || cs.has('attacksGE') || cs.has('onAct')) keys.push('atk');
    if (cs.has('perHit')) keys.push('hit');
    if (cs.has('perOrb')) keys.push('orb');
    if (cs.has('perRainbow')) keys.push('rb');
    const sup = ['perm', 'turn', 'ally'].some(q => num(f.sp && f.sp[q]) || num(f.ult && f.ult[q])) || cs.has('onSuper');
    return { keys, sup };
  }
  const permStep = f => Math.max(num(f.sp && f.sp.perm), num(f.ult && f.ult.perm));
  const srow = (k, v, label) => '<div class="srow"><span>' + esc(label) + '</span><button data-act="step" data-k="' + k + '" data-d="-1" aria-label="' + esc(label) + 'を減らす">−</button><b>' + v + '</b><button data-act="step" data-k="' + k + '" data-d="1" aria-label="' + esc(label) + 'を増やす">＋</button></div>';
  function tilesHtml(st, battle) {
    const b = st.battle, now = battle ? predict(st, b.T) : [], nx = battle ? predict(st, b.T + 1) : [];
    return '<div class="tiles">' + st.team.map((m, i) => {
      const c = chr(st, m), role = [0, 1].includes(i) ? 'ローテA' : [3, 4].includes(i) ? 'ローテB' : '浮き';
      const on = now.includes(m.uid), n = !on && nx.includes(m.uid);
      const tag = battle ? (on ? '場' : n ? '次' : '') : role;
      const lf = (st.lead[0] === m.uid ? 'L' : '') + (st.lead[1] === m.uid ? 'F' : '');
      return '<div class="tile' + (on ? ' on' : '') + (n ? ' nx' : '') + (tapSel === i ? ' sel' : '') + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + (i + 1) + '番目 ' + esc(nameOf(st, m)) + (on ? '(場)' : '') + '"><span class="no">' + (i + 1) + (lf ? ' ' + lf : '') + '</span>' + icon(c) + '<span class="tg">' + tag + '</span></div>';
    }).join('') + '</div>';
  }

  function renderBattle() {
    const st = S, b = st.battle, s = curStage(st), el = $('#tab-battle');
    const stOpts = {}; stageKeys(st).forEach(k => { const g = stageOf(st, k); stOpts[k] = k + '戦目' + (g.name ? ' ' + g.name : ''); });
    const ens = (s && s.enemies) || [];
    const enOpts = {}; ens.forEach((e, i) => { enOpts[i] = e.lb || ('敵' + (i + 1)); });
    const hasCounter = s && (s.counter || ens.some(e => (e.mods || []).some(md => md.t === 'counterUp')));
    const rows = b.field.map(u => memByUid(st, u)).filter(Boolean).map(m => memberRow(st, m)).filter(Boolean);
    const prov = st.team.some(m => !has(m.def) || leaderPct(st, m).prov);
    let h = '';

    // いまの状況
    h += '<div class="card"><select data-bind="b.stage" aria-label="ステージ" class="stsel">' + opts(stOpts, b.stage) + '</select>';
    h += '<div class="grid2 mt">' + stp('b.sturn', b.sturn, 'このステージの何ターン目') + stp('b.T', b.T, '通算ターン') + '</div>';
    h += '<div class="grid3 mt"><label class="f">自分のHP<input data-bind="b.hp" inputmode="numeric" value="' + (b.hp || '') + '" placeholder="いま"></label>';
    h += '<label class="f">最大HP<input data-bind="b.hpMax" inputmode="numeric" value="' + (b.hpMax || '') + '" placeholder="最大"></label>';
    h += '<label class="f">敵の残りHP%<input data-bind="b.ehp" inputmode="decimal" value="' + b.ehp + '"></label></div>';
    let ex = '';
    if (s && s.flag) ex += '<button data-act="toggle" data-k="flag" class="' + (b.flag ? 'on' : '') + '">' + (b.flag ? '✓ ' : '× ') + esc(s.flag) + '</button>';
    if (hasCounter) ex += stp('b.counter', b.counter, s.counter || 'カウンター');
    if (ens.length > 1) ex += '<label class="f">いま狙う敵<select data-bind="b.target">' + opts(enOpts, b.target) + '</select></label>';
    ex += '<button data-act="toggle" data-k="item" class="' + (b.item ? '' : 'off') + '">アイテム:' + (b.item ? '残っている' : '使用済み') + '</button>';
    h += '<div class="grid2 mt">' + ex + '</div>';
    if (s) h += '<p class="note">ギミック:' + esc(s.gim || 'なし') + '</p>';
    if (prov) h += '<p class="note"><span class="badge prov">仮</span>DEFやリーダーに仮の値があります(編成タブで入力)</p>';
    h += '</div>';

    // 並び順
    h += '<div class="card"><h2>並び順 <span class="sub">ドラッグで入れ替え</span></h2>' + tilesHtml(st, true);
    if (b.T === 1) h += '<p class="note">戦いの最初に、ゲームと同じ並びにしてください。あとは「次のターン」で、場の3体が自動で入れ替わります。</p>';
    h += '</div>';

    // 立ち回り
    const tac = buildTactics(st, rows);
    h += '<div class="card"><h2>このターンの立ち回り</h2><ul class="tac">' + tac.map(x => '<li class="' + x.c + '">' + esc(x.t) + '</li>').join('') + '</ul></div>';

    // 場の3体
    rows.forEach(r => {
      const m = r.m, c = chr(st, m), d = r.d, x = bm(st, m.uid), io = inputsOf(d.form), keys = io.keys, step = permStep(d.form);
      const fOpts = {}; c.forms.forEach(f => { fOpts[f.key] = f.name; });
      const lf = (st.lead[0] === m.uid ? '<span class="badge">L</span>' : '') + (st.lead[1] === m.uid ? '<span class="badge">F</span>' : '');
      const multi = r.rows.some(e => e.ds && e.x > 1);
      h += '<div class="card mem lvc-' + r.lv + '"><div class="mh">' + icon(c) + '<div class="nm">' + esc(c.name) + lf + '</div>';
      if (c.forms.length > 1) h += '<select data-bind="form.' + m.uid + '" aria-label="形態">' + opts(fOpts, d.form.key) + '</select>';
      h += lvBadge(r.lv) + '</div>';
      h += '<div class="kpi"><div><span class="sub">行動後のDEF</span><b class="big">' + fmt(d.def) + '</b>' + (d.prov || d.Lprov ? '<span class="badge prov">仮</span>' : '') + '</div>';
      h += '<div><span class="sub">必殺を受けると' + (multi ? '(2回分)' : '') + '</span><b class="big dmg-' + r.lv + '">' + (r.worst === 0 ? '0 完封' : man(r.worst)) + '</b></div></div>';
      let inn = keys.map(k => srow('t.' + m.uid + '.' + k, x.turn[k], LBL[k])).join('');
      if (step > 0) inn += '<label class="srow"><span>積み上げDEF%</span><input class="pin" data-bind="cum.' + m.uid + '.perm" inputmode="decimal" value="' + Math.round(d.permNow) + '"></label>';
      if (inn) h += '<div class="steps">' + inn + '</div>';
      if (io.sup) {
        h += '<div class="seg"><span>このターンの必殺</span>' + [['none', 'なし'], ['sp', '必殺'], ['ult', '超必殺']].map(([v, lb]) => '<button data-act="mode" data-u="' + m.uid + '" data-v="' + v + '" class="' + (x.mode === v ? 'on' : '') + '">' + lb + '</button>').join('') + '</div>';
        const add = x.mode === 'sp' ? num(d.form.sp && d.form.sp.perm) : x.mode === 'ult' ? num(d.form.ult && d.form.ult.perm) : 0;
        if (add > 0) h += '<p class="note">このまま次のターンへ進むと、積み上げDEF%に+' + add + '%を足します。</p>';
      }
      if (!inn && !io.sup) h += '<p class="note">このキャラは入力しなくても計算できます。</p>';
      h += '<details class="more"><summary>くわしく</summary><table><tr><th>敵</th><th>通常</th><th>必殺</th><th>完封DEF</th></tr>';
      r.rows.forEach(e => {
        h += '<tr><td>' + esc(e.lb) + (e.a.up ? ' +' + fmt(e.a.up) + '%' : '') + '</td><td>' + (e.dn ? man(e.dn.dmg) : '-') + '</td><td>' + (e.ds ? man(e.ds.dmg) + (e.x > 1 ? '×' + e.x : '') : '-') + '</td><td>' + (e.ds ? fmt(e.ds.need) : '-') + '</td></tr>';
      });
      h += '</table><p class="note">軽減' + fmt(d.red) + '%' + (d.guard ? '・ガード' : '') + ' / 積み上げ+' + fmt(d.perm) + '% / 1ターン+' + fmt(d.turn) + '% / これまで 攻撃' + (x.cumAtk + x.turn.atk) + '・被弾' + (x.cumHit + x.turn.hit) + '</p>';
      const notes = d.stageNotes.concat(d.notes).concat(d.form.notes || []);
      if (r.cut) notes.unshift('HP削り' + man(r.cut) + '込みで判定');
      if (notes.length) h += '<p class="note">' + notes.map(esc).join(' / ') + '</p>';
      h += '<p class="note">詳細DEF ' + fmt(d.base) + ' ×リーダー(1+' + fmt(d.L) + '%) ×足し算(1+' + fmt(d.add) + '%' + (d.sup ? '、うちサポート' + fmt(d.sup) + '%' : '') + ') ×掛け算(1+' + fmt(d.mul) + '%) ×メモリー(1+' + fmt(num(st.memPct)) + '%) ×リンク(1+' + fmt(num(m.link)) + '%) ×補正' + d.cal.toFixed(3) + ' ×必殺(1+' + fmt(d.perm + d.turn) + '%) ×ステージ' + d.stageMul + '</p></details></div>';
    });
    if (!rows.length) h += '<div class="card">場のキャラがいません。編成を確認してください。</div>';

    // 無限上昇の目標
    const tg = stackTargets(st);
    if (tg.targets.length) {
      h += '<div class="card"><h2>無限上昇の目標</h2><p class="note">' + tg.targets.map(t => t.lb + ':' + t.k + '戦目 必殺' + man(t.s * 1e4) + (t.open ? '+α' : '')).join(' / ') + '</p>';
      if (!tg.members.length) h += '<p class="note">いまの形態で積み上げ効果を持つキャラはいません。</p>';
      tg.members.forEach(mm => {
        h += '<div class="goal"><div><b>' + esc(nameOf(st, mm.m)) + '</b> <span class="sub">いま+' + fmt(mm.permNow) + '%(' + mm.by + '1回+' + mm.step + '%)</span></div><div>' + mm.res.map((r, i) => '<span class="gl">' + tg.targets[i].lb + ' ' + (!isFinite(r.total) ? '計算不可' : r.remainPct <= 0 ? '<b class="okc">達成</b>' : 'あと<b class="hl">+' + fmt(Math.ceil(r.remainPct)) + '%</b>') + '</span>').join('') + '</div></div>';
      });
      h += '<p class="note">素のDEFで必殺を完封するのに必要な積み上げDEF%との差です。持続は999ターンの扱い(99ターンという記述もあり未確定)。</p></div>';
    }

    // 途中から始める
    h += '<details class="card"><summary>途中から始める・これまでの値を直す</summary><p class="note">上でステージと通算ターンを合わせてから、各キャラのいまの積み上げDEF%と、これまでの回数を入れてください。</p>';
    st.team.forEach(m => {
      const f = frm(st, m), c = chr(st, m); if (!f) return;
      const x = bm(st, m.uid), step = permStep(f), cs = new Set((f.eff || []).map(e => e[1]));
      const fOpts = {}; c.forms.forEach(q => { fOpts[q.key] = q.name; });
      let inn = '';
      if (step > 0) inn += '<label class="f">積み上げDEF%<input data-bind="cum.' + m.uid + '.perm" inputmode="decimal" value="' + Math.round(num((x.perm || {})[f.key])) + '"></label>';
      if (cs.has('perAttack') || cs.has('attacksGE')) inn += '<label class="f">攻撃の回数<input data-bind="cum.' + m.uid + '.atk" inputmode="numeric" value="' + x.cumAtk + '"></label>';
      if (cs.has('perHit')) inn += '<label class="f">被弾の回数<input data-bind="cum.' + m.uid + '.hit" inputmode="numeric" value="' + x.cumHit + '"></label>';
      h += '<div class="box"><div class="mh">' + icon(c) + '<div class="nm">' + esc(c.name) + '</div>' + (c.forms.length > 1 ? '<select data-bind="form.' + m.uid + '" aria-label="形態">' + opts(fOpts, f.key) + '</select>' : '') + '</div>' + (inn ? '<div class="grid3">' + inn + '</div>' : '<p class="note">入力はいりません。</p>') + '</div>';
    });
    h += '</details>';

    // 実測補正
    const calM = memByUid(st, b.calU) || (rows[0] && rows[0].m);
    h += '<details class="card"><summary>実測補正(受けたダメージから逆算)</summary>';
    if (calM) {
      const eo = {};
      activeEnemies(st).forEach(({ e, i }) => { eo[i + ':n'] = (e.lb || '敵' + (i + 1)) + ' 通常'; eo[i + ':s'] = (e.lb || '敵' + (i + 1)) + ' 必殺'; });
      const fo = {}; rows.forEach(r => { fo[r.m.uid] = nameOf(st, r.m); });
      h += '<div class="grid2"><label class="f">キャラ<select data-bind="b.calU">' + opts(fo, calM.uid) + '</select></label><label class="f">受けた攻撃<select data-bind="b.calA">' + opts(eo, b.calA) + '</select></label></div>';
      h += '<label class="f mt">実際の被ダメージ<input data-bind="b.calD" inputmode="numeric" value="' + (b.calD || '') + '"></label>';
      const res = calcCal(st, calM);
      if (res) h += '<p class="note">逆算DEF ' + fmt(res.real) + ' / 計算DEF ' + fmt(res.d0) + ' → 補正 <b>' + res.cal.toFixed(3) + '</b>' + (res.zero ? '(被ダメ0では逆算できません)' : '') + '</p><button data-act="saveCal" ' + (res.zero ? 'disabled' : '') + '>この補正を保存</button>';
      h += '<p class="note">いま入力している行動の状態で受けたダメージを入れてください。</p>';
    }
    h += '</details>';

    // イベント切り替え
    const evOpts = {}; Object.entries(st.lib.events).forEach(([k, e]) => { evOpts[k] = e.name; });
    h += '<details class="card"><summary>イベントを切り替える</summary><select data-bind="b.ev">' + opts(evOpts, b.ev) + '</select><p class="note">切り替えると、戦いの記録は最初からになります。</p></details>';

    h += '<div class="bar"><button data-act="undo">戻す' + (HIST.length ? '(' + HIST.length + ')' : '') + '</button><button data-act="nextTurn" class="pri">次のターン</button><button data-act="nextStage">次のステージ</button></div>';
    el.innerHTML = h;
  }
  function calcCal(st, m) {
    const b = st.battle, s = curStage(st); if (!s) return null;
    const [ei, kind] = String(b.calA || '0:s').split(':');
    const e = (s.enemies || [])[+ei]; if (!e) return null;
    const a = enemyAtk(e, b), atk = kind === 'n' ? a.n : a.s;
    const d = calcDef(st, m, { noCal: true }); if (!d) return null;
    const dmg = num(b.calD);
    const r = calibrate(atk, d.def, dmg, d.red, d.guard);
    return { real: r.real, cal: r.cal, d0: d.def, zero: dmg <= 0 };
  }

  /* 編成 */
  function renderTeam() {
    const st = S, el = $('#tab-team');
    const cOpts = {}; Object.entries(st.lib.chars).forEach(([k, c]) => { cOpts[k] = c.name; });
    let h = '<div class="card"><h2>並び順 <span class="sub">ドラッグで入れ替え</span></h2>' + tilesHtml(st, false);
    h += '<p class="note">1・2番目と4・5番目がローテ、3・6・7番目が浮き(1体ずつ順番に入る)。実際の並びと違うときはここで直してください。</p></div>';
    h += '<div class="card"><h2>全体</h2><div class="grid2"><label class="f">サポートメモリー+アイテム DEF%<input data-tb="memPct" inputmode="decimal" value="' + num(st.memPct) + '"></label><div></div></div>';
    h += '<label class="sw"><input type="checkbox" data-tb="leadManual"' + (st.leadManual ? ' checked' : '') + '>リーダー倍率を手入力する</label>';
    h += '<label class="sw"><input type="checkbox" data-tb="carryCum"' + (st.carryCum ? ' checked' : '') + '>「攻撃するたび」「受けるたび」の累計をステージをまたいで持ち越す(要確認)</label></div>';
    st.team.forEach((m, i) => {
      const c = chr(st, m), lp = leaderPct(st, m);
      h += '<div class="card"><div class="mh">' + icon(c) + '<div class="nm">' + (i + 1) + '. <select data-tm="id" data-u="' + m.uid + '">' + opts(cOpts, m.id) + '</select></div>';
      h += '<button class="sm ' + (st.lead[0] === m.uid ? 'on' : '') + '" data-act="setLead" data-u="' + m.uid + '" data-r="0">L</button><button class="sm ' + (st.lead[1] === m.uid ? 'on' : '') + '" data-act="setLead" data-u="' + m.uid + '" data-r="1">F</button></div>';
      h += '<div class="grid3"><label class="f">詳細DEF(潜在込み)' + (has(m.def) ? '' : '<span class="badge prov">仮</span>') + '<input data-tm="def" data-u="' + m.uid + '" inputmode="numeric" value="' + (has(m.def) ? m.def : '') + '" placeholder="' + (c ? c.def : '') + '"></label>';
      h += '<label class="f">リンクDEF%<input data-tm="link" data-u="' + m.uid + '" inputmode="decimal" value="' + num(m.link) + '"></label>';
      h += '<label class="f">実測補正<input data-tm="cal" data-u="' + m.uid + '" inputmode="decimal" value="' + num(m.cal, 1) + '"></label></div>';
      if (st.leadManual) h += '<label class="f">リーダー合計DEF%<input data-tm="leadPct" data-u="' + m.uid + '" inputmode="decimal" value="' + num(m.leadPct) + '"></label>';
      else h += '<p class="note">リーダー:L ' + fmt(lp.parts[0] || 0) + '% + F ' + fmt(lp.parts[1] || 0) + '% = <b>' + fmt(lp.pct) + '%</b>' + (lp.prov ? ' <span class="badge prov">仮・要確認</span>' : '') + '</p>';
      if (c) h += '<p class="note">' + esc(c.attr) + '属性 / カテゴリ:' + esc((c.cats || []).join('、') || '未登録') + '</p>';
      h += '</div>';
    });
    el.innerHTML = h;
  }
  function moveMember(i, j) {
    if (i === j || j < 0 || j >= S.team.length) return;
    pushHist();
    const [m] = S.team.splice(i, 1); S.team.splice(j, 0, m);
    S.battle.field = predict(S, S.battle.T);
    save(); render();
  }
  function swapMember(i, j) {
    if (i === j) return;
    pushHist();
    const t = S.team; [t[i], t[j]] = [t[j], t[i]];
    S.battle.field = predict(S, S.battle.T);
    save(); render();
  }
  function initDrag(root) {
    let dr = null;
    const prevent = e => { if (dr && dr.moved) e.preventDefault(); };
    const end = () => {
      if (!dr) return;
      document.removeEventListener('touchmove', prevent, { passive: false });
      root.querySelectorAll('.tile.over').forEach(x => x.classList.remove('over'));
      dr.el.classList.remove('dragging'); dr.el.style.transform = '';
      dr = null;
    };
    root.addEventListener('pointerdown', e => {
      const t = e.target.closest('.tile'); if (!t) return;
      dr = { el: t, i: +t.dataset.i, x: e.clientX, y: e.clientY, moved: false, over: null };
      try { t.setPointerCapture(e.pointerId); } catch (_) { /* jsdom */ }
      document.addEventListener('touchmove', prevent, { passive: false });
    });
    root.addEventListener('pointermove', e => {
      if (!dr) return;
      const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
      if (!dr.moved && Math.hypot(dx, dy) > 8) { dr.moved = true; dr.el.classList.add('dragging'); tapSel = null; }
      if (!dr.moved) return;
      e.preventDefault();
      dr.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      const hit = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const ov = hit && hit.closest ? hit.closest('.tile') : null;
      root.querySelectorAll('.tile.over').forEach(x => { if (x !== ov) x.classList.remove('over'); });
      if (ov && ov !== dr.el) { ov.classList.add('over'); dr.over = +ov.dataset.i; } else dr.over = null;
    });
    root.addEventListener('pointerup', () => {
      if (!dr) return;
      const d = dr;
      end();
      if (d.moved) { if (d.over != null) moveMember(d.i, d.over); else render(); return; }
      if (tapSel == null) { tapSel = d.i; render(); }
      else if (tapSel === d.i) { tapSel = null; render(); }
      else { const a = tapSel; tapSel = null; swapMember(a, d.i); toast('入れ替えました'); }
    });
    root.addEventListener('pointercancel', end);
    root.addEventListener('keydown', e => {
      const t = e.target.closest && e.target.closest('.tile'); if (!t) return;
      const i = +t.dataset.i, j = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : null;
      if (j == null || j < 0 || j >= S.team.length) return;
      e.preventDefault(); moveMember(i, j);
      const n = root.querySelector('.tile[data-i="' + j + '"]'); if (n) n.focus();
    });
  }

  /* データ */
  const edIn = (p, v, type, ph) => '<input data-ed="' + p + '" data-type="' + (type || 'str') + '" value="' + esc(type === 'list' ? (v || []).join('、') : (v == null ? '' : v)) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + (type === 'num' ? ' inputmode="decimal"' : '') + '>';
  const edSel = (p, v, o) => '<select data-ed="' + p + '" data-type="str">' + opts(o, v) + '</select>';
  const edChk = (p, v, lb) => '<label class="chk"><input type="checkbox" data-ed="' + p + '" data-type="bool"' + (v ? ' checked' : '') + '>' + esc(lb) + '</label>';
  const fl = (lb, inner) => '<label class="f">' + esc(lb) + inner + '</label>';
  const delBtn = (p, i) => '<button class="sm dng" data-act="edDel" data-p="' + p + '" data-i="' + i + '">削除</button>';
  const addBtn = (p, tpl, lb) => '<button class="sm" data-act="edAdd" data-p="' + p + '" data-tpl="' + tpl + '">＋' + esc(lb) + '</button>';
  const TPL = {
    lead: () => ({ cats: [], attr: [], all: 0, def: 0, bonus: { cats: [], def: 0 } }),
    form: () => ({ key: 'f' + Date.now().toString(36).slice(-3), name: '新しい形態', eff: [], sp: { perm: 0, turn: 0, ally: 0 }, ult: { perm: 0, turn: 0, ally: 0 }, notes: [] }),
    eff: () => ['add', 'always', 0, null, null],
    enemy: () => ({ lb: '', n: 0, s: 0, x: 1, turn: '', flag: 0, mods: [] }),
    mod: () => ({ t: 'turnUp', v: 0, max: null, th: null, turns: null }),
    smod: () => ({ t: 'hpDefDown', th: 50, v: 0 }),
    tac: () => ({ w: 'always', t: '' })
  };
  function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
  function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
  function parseVal(el) {
    const ty = el.dataset.type, v = el.value;
    if (ty === 'bool') return el.checked ? 1 : 0;
    if (ty === 'num') return v.trim() === '' ? null : num(v);
    if (ty === 'list') return v.split(/[,、，\n]/).map(s => s.trim()).filter(Boolean);
    if (ty === 'lines') return v.split('\n').map(s => s.trim()).filter(Boolean);
    if (ty === 'auto') { const t = v.trim(); return t === '' ? null : (/^-?\d+(\.\d+)?$/.test(t) ? Number(t) : t); }
    return v;
  }
  function normChar(c) {
    c = clone(c);
    c.cats = c.cats || []; c.lead = (c.lead || []).map(r => Object.assign(TPL.lead(), r, { bonus: Object.assign({ cats: [], def: 0 }, r.bonus || {}) }));
    c.forms = (c.forms || []).map(f => Object.assign(TPL.form(), f, { eff: (f.eff || []).map(e => [e[0], e[1], has(e[2]) ? e[2] : null, has(e[3]) ? e[3] : null, has(e[4]) ? e[4] : null]), sp: Object.assign({ perm: 0, turn: 0, ally: 0 }, f.sp), ult: Object.assign({ perm: 0, turn: 0, ally: 0 }, f.ult), notes: f.notes || [] }));
    return c;
  }
  function cleanChar(c) {
    c = clone(c);
    c.lead = c.lead.map(r => {
      const o = { cats: r.cats || [], def: num(r.def) };
      if (r.attr && r.attr.length) o.attr = r.attr;
      if (r.all) o.all = 1;
      if (r.bonus && (r.bonus.cats.length || num(r.bonus.def))) o.bonus = { cats: r.bonus.cats, def: num(r.bonus.def) };
      return o;
    });
    c.forms.forEach(f => {
      f.eff = f.eff.map(e => { const a = e.slice(0, 5); while (a.length > 2 && !has(a[a.length - 1])) a.pop(); return a; });
      ['sp', 'ult'].forEach(k => ['perm', 'turn', 'ally'].forEach(q => { f[k][q] = num(f[k][q]); }));
    });
    c.def = num(c.def);
    return c;
  }
  function normStage(k, s) {
    s = clone(s || {}); s._k = +k;
    s.enemies = (s.enemies || []).map(e => Object.assign(TPL.enemy(), e, { mods: (e.mods || []).map(md => Object.assign(TPL.mod(), md)) }));
    s.stageMods = (s.stageMods || []).map(md => Object.assign(TPL.smod(), md));
    s.tactics = (s.tactics || []).map(t => Object.assign(TPL.tac(), t));
    return s;
  }
  function cleanStage(s) {
    const o = {};
    ['name', 'counter', 'flag', 'gim'].forEach(k => { if (has(s[k])) o[k] = s[k]; });
    ['req', 'hpCut'].forEach(k => { if (has(s[k])) o[k] = num(s[k]); });
    ['im', 'hit', 'superAll'].forEach(k => { if (s[k]) o[k] = 1; });
    o.enemies = s.enemies.map(e => {
      const r = { n: num(e.n), s: num(e.s) };
      if (has(e.lb)) r.lb = e.lb;
      if (num(e.x, 1) > 1) r.x = num(e.x);
      if (e.turn) r.turn = e.turn;
      if (e.flag) r.flag = true;
      const mods = e.mods.map(md => { const q = { t: md.t, v: num(md.v) }; ['max', 'th', 'turns'].forEach(k => { if (has(md[k])) q[k] = num(md[k]); }); return q; });
      if (mods.length) r.mods = mods;
      return r;
    });
    if (s.stageMods.length) o.stageMods = s.stageMods.map(md => { const q = { t: md.t, v: num(md.v) }; if (has(md.th)) q.th = num(md.th); return q; });
    o.tactics = s.tactics.filter(t => has(t.t));
    return o;
  }
  const INP = [['atk', '攻撃の回数'], ['hit', '被弾の回数'], ['orb', '気玉の数'], ['rb', '虹気玉の数'], ['sup', '必殺の種類']];
  function renderCharEditor() {
    const c = ED.obj, tx = ED.txt || (ED.txt = {});
    let h = '<div class="card"><h2>' + (ED.isNew ? 'キャラを作る' : 'キャラを編集') + '</h2>';
    // アイコン
    h += '<div class="mh">' + icon(c, 'lg') + '<div class="nm"><label class="fbtn">画像からアイコンを作る<input type="file" id="iconFile" accept="image/*" hidden></label>' + (c.img ? '<button class="sm" data-act="iconClear">画像を外す</button>' : '') + '</div></div>';
    if (CROP) h += '<div class="crop"><canvas id="cropCv" width="280" height="280"></canvas><label class="f">拡大<input type="range" id="cropZ" min="1" max="8" step="0.05" value="' + CROP.z + '"></label><p class="note">ドラッグで位置を動かし、丸の中に顔が入るようにしてください。</p><div class="row"><button class="pri" data-act="cropOk">この範囲で決定</button><button data-act="cropCancel">やめる</button></div></div>';
    h += '<div class="grid2 mt">' + fl('名前', edIn('name', c.name)) + fl('アイコン文字(画像がないとき)', edIn('icon', c.icon)) + fl('属性', edSel('attr', c.attr, Object.fromEntries(ATTRS.map(a => [a, a])))) + fl('詳細DEF(潜在込み)', edIn('def', c.def, 'num')) + '</div>';
    h += '<div class="mt">' + fl('カテゴリ(、区切り)', edIn('cats', c.cats, 'list')) + '</div>';

    // スクショから読み取る
    h += '<h3>スクショから読み取る</h3><label class="fbtn">スクショを表示する<input type="file" id="shotFile" accept="image/*" hidden></label>';
    if (ED.shot) h += '<div class="shot"><img src="' + ED.shot + '" alt="読み取り用のスクショ"></div><p class="note">iPhone:画像の文字を長押しして範囲を選び「コピー」。Android:画像を長押し →「Googleレンズで検索」→ 文字を選んでコピー。下の欄に貼り付けてください。</p>';
    else h += '<p class="note">パッシブスキルなどの画面のスクショを表示し、スマホの文字認識で文字をコピーして、下の欄に貼り付けます。画像は保存されません。</p>';
    const fi = Math.min(ED.fi || 0, c.forms.length - 1);
    if (c.forms.length > 1) h += '<div class="mt">' + fl('読み取り先の形態', '<select id="rdForm">' + opts(Object.fromEntries(c.forms.map((f, i) => [i, f.name])), fi) + '</select>') + '</div>';
    h += '<div class="mt">' + fl('パッシブスキルの文', '<textarea data-rd="passive">' + esc(tx.passive || '') + '</textarea>') + '</div><button class="mt" data-act="readPassive">パッシブを読み取る</button>';
    h += '<div class="grid2 mt">' + fl('必殺技(気力12〜17)の文', '<textarea data-rd="sp" class="short">' + esc(tx.sp || '') + '</textarea>') + fl('超必殺技(18以上)の文', '<textarea data-rd="ult" class="short">' + esc(tx.ult || '') + '</textarea>') + '</div><button class="mt" data-act="readSuper">必殺技を読み取る</button>';
    h += '<div class="mt">' + fl('リーダースキルの文', '<textarea data-rd="lead" class="short">' + esc(tx.lead || '') + '</textarea>') + '</div><button class="mt" data-act="readLead">リーダースキルを読み取る</button>';
    if (ED.report) h += '<div class="report">' + ED.report + '</div>';

    // 中身(読み取り結果の確認・手直し)
    h += '<details class="more mt"' + (ED.open ? ' open' : '') + '><summary>リーダースキル・効果の中身を確認・手直しする</summary>';
    h += fl('リーダーのメモ(「仮」「要確認」を含むと仮表示)', edIn('leadNote', c.leadNote));
    h += '<h3>リーダースキル(DEF)</h3>';
    c.lead.forEach((r, i) => {
      const p = 'lead.' + i;
      h += '<div class="box"><div class="grid2">' + fl('対象カテゴリ', edIn(p + '.cats', r.cats, 'list')) + fl('対象属性(、区切り)', edIn(p + '.attr', r.attr, 'list')) + fl('DEF%', edIn(p + '.def', r.def, 'num')) + edChk(p + '.all', r.all, '全属性') + fl('追加条件カテゴリ', edIn(p + '.bonus.cats', r.bonus.cats, 'list')) + fl('追加DEF%', edIn(p + '.bonus.def', r.bonus.def, 'num')) + '</div>' + delBtn('lead', i) + '</div>';
    });
    h += addBtn('lead', 'lead', 'ルール');
    h += '<h3>形態</h3>';
    c.forms.forEach((f, fi2) => {
      const p = 'forms.' + fi2, io = inputsOf(f);
      h += '<div class="box"><div class="grid2">' + fl('キー', edIn(p + '.key', f.key)) + fl('形態名', edIn(p + '.name', f.name)) + '</div>';
      h += '<div class="sub mt">バトルで出す入力欄 ' + (Array.isArray(f.inputs) ? '(手で選択中) <button class="sm" data-act="inpAuto" data-fi="' + fi2 + '">効果から自動に戻す</button>' : '(効果から自動)') + '</div><div class="row">' + INP.map(([k, lb]) => '<label class="chk"><input type="checkbox" data-inp="' + fi2 + '.' + k + '"' + ((k === 'sup' ? io.sup : io.keys.includes(k)) ? ' checked' : '') + '>' + lb + '</label>').join('') + '</div>';
      h += '<div class="sub mt">効果 [種類・条件・値%・上限%・パラメータP]</div>';
      f.eff.forEach((e, ei) => {
        const q = p + '.eff.' + ei;
        h += '<div class="box"><div class="grid2">' + edSel(q + '.0', e[0], EFF_TYPES) + edSel(q + '.1', e[1], CONDS) + fl('値%', edIn(q + '.2', e[2], 'num')) + fl('上限%', edIn(q + '.3', e[3], 'num')) + fl('P(ターン・回数・カテゴリ|区切り・メモ)', edIn(q + '.4', e[4], 'auto')) + '<div>' + delBtn(p + '.eff', ei) + '</div></div></div>';
      });
      h += addBtn(p + '.eff', 'eff', '効果');
      h += '<div class="sub mt">必殺のDEF%(目安:上昇30/大幅50/超大幅100)</div>';
      [['sp', '必殺(12〜17)'], ['ult', '超必殺(18+)']].forEach(([k, lb]) => {
        h += '<div class="grid3">' + fl(lb + ' 積み上げ', edIn(p + '.' + k + '.perm', f[k].perm, 'num')) + fl('1ターン', edIn(p + '.' + k + '.turn', f[k].turn, 'num')) + fl('味方全員', edIn(p + '.' + k + '.ally', f[k].ally, 'num')) + '</div>';
      });
      h += '<div class="mt">' + fl('メモ(1行に1つ)', '<textarea data-ed="' + p + '.notes" data-type="lines" class="short">' + esc(f.notes.join('\n')) + '</textarea>') + '</div>';
      h += delBtn('forms', fi2) + '</div>';
    });
    h += addBtn('forms', 'form', '形態(変身・交代など)') + '</details>';
    h += '<div class="row mt"><button class="pri" data-act="edSave">保存</button><button data-act="edCancel">やめる</button></div></div>';
    return h;
  }
  function renderStageEditor() {
    const s = ED.obj; let h = '<div class="card"><h2>' + (ED.isNew ? 'ステージを追加' : 'ステージを編集') + ' <span class="sub">' + esc(S.lib.events[ED.ev].name) + '</span></h2>';
    h += '<div class="grid2">' + fl('何戦目', edIn('_k', s._k, 'num')) + fl('敵の名前', edIn('name', s.name)) + fl('必要ダメージ(億)', edIn('req', s.req, 'num')) + fl('毎ターン最大HP削り%', edIn('hpCut', s.hpCut, 'num')) + fl('カウンターの名前', edIn('counter', s.counter, 'str', '例:敵の被弾回数')) + fl('旗の意味', edIn('flag', s.flag, 'str', '例:〇〇が生きている')) + '</div>';
    h += '<div class="row">' + edChk('im', s.im, '状態異常無効') + edChk('hit', s.hit, '必中') + edChk('superAll', s.superAll, '全員に必殺') + '</div>';
    h += fl('ギミックのメモ', edIn('gim', s.gim));
    h += '<h3>敵</h3>';
    s.enemies.forEach((e, i) => {
      const p = 'enemies.' + i;
      h += '<div class="box"><div class="grid2">' + fl('表示名', edIn(p + '.lb', e.lb)) + fl('必殺回数', edIn(p + '.x', e.x, 'num')) + fl('通常ATK最大(万)', edIn(p + '.n', e.n, 'num')) + fl('必殺ATK最大(万)', edIn(p + '.s', e.s, 'num')) + fl('出るターン', edSel(p + '.turn', e.turn, { '': '毎ターン', odd: '奇数', even: '偶数' })) + edChk(p + '.flag', e.flag, '旗で生存管理') + '</div>';
      e.mods.forEach((md, j) => {
        const q = p + '.mods.' + j;
        h += '<div class="box"><div class="grid2">' + edSel(q + '.t', md.t, MOD_TYPES) + fl('v(%)', edIn(q + '.v', md.v, 'num')) + fl('max(%)', edIn(q + '.max', md.max, 'num')) + fl('th(敵HP%)', edIn(q + '.th', md.th, 'num')) + fl('turns', edIn(q + '.turns', md.turns, 'num')) + '<div style="align-self:end">' + delBtn(p + '.mods', j) + '</div></div></div>';
      });
      h += '<div class="row">' + addBtn(p + '.mods', 'mod', 'ATK変化') + delBtn('enemies', i) + '</div></div>';
    });
    h += addBtn('enemies', 'enemy', '敵');
    h += '<h3>ステージの味方DEF変化</h3>';
    s.stageMods.forEach((md, i) => {
      const p = 'stageMods.' + i;
      h += '<div class="box"><div class="grid2">' + edSel(p + '.t', md.t, SMOD_TYPES) + fl('th(敵HP%)', edIn(p + '.th', md.th, 'num')) + fl('v(%)', edIn(p + '.v', md.v, 'num')) + '<div style="align-self:end">' + delBtn('stageMods', i) + '</div></div></div>';
    });
    h += addBtn('stageMods', 'smod', 'DEF変化');
    h += '<h3>立ち回りの文 <span class="sub">{up}=カウンター上昇% {s}=今の必殺</span></h3>';
    s.tactics.forEach((t, i) => {
      const p = 'tactics.' + i;
      h += '<div class="box">' + fl('表示する条件', edSel(p + '.w', t.w, TAC_W)) + fl('文', '<textarea data-ed="' + p + '.t" data-type="str">' + esc(t.t) + '</textarea>') + delBtn('tactics', i) + '</div>';
    });
    h += addBtn('tactics', 'tac', '文');
    h += '<div class="row" style="margin-top:10px"><button class="pri" data-act="edSave">保存</button><button data-act="edCancel">やめる</button></div></div>';
    return h;
  }
  function renderData() {
    const st = S, el = $('#tab-data'); let h = '';
    if (ED) { el.innerHTML = ED.kind === 'char' ? renderCharEditor() : renderStageEditor(); return; }
    h += '<div class="card"><h2>データバンク(キャラ)</h2><button class="pri" data-act="newChar">＋キャラを作る</button><p class="note">スクショからパッシブ・必殺技・リーダースキルの文を読み取って登録できます。アイコンもスクショから作れます。</p><input id="bankQ" class="mt" placeholder="名前・カテゴリで探す" aria-label="キャラを探す"><div class="list mt" id="bankList">';
    Object.entries(st.lib.chars).forEach(([k, c]) => {
      h += '<div class="li" data-q="' + esc((c.name + ' ' + (c.cats || []).join(' ')).toLowerCase()) + '">' + icon(c) + '<div class="nm">' + esc(c.name) + '<div class="sub">' + esc(c.attr) + ' / ' + esc((c.cats || []).join('、') || 'カテゴリ未登録') + ' / 形態' + (c.forms || []).length + '</div></div><button class="sm" data-act="editChar" data-k="' + esc(k) + '">編集</button><button class="sm dng" data-act="delChar" data-k="' + esc(k) + '">削除</button></div>';
    });
    h += '</div></div>';
    Object.entries(st.lib.events).forEach(([ek, ev]) => {
      h += '<div class="card"><div class="row"><input data-evname="' + esc(ek) + '" value="' + esc(ev.name) + '" aria-label="イベント名"><button class="sm dng auto" data-act="delEvent" data-k="' + esc(ek) + '">イベント削除</button></div><div class="list" style="margin-top:8px">';
      Object.keys(ev.stages).map(Number).sort((a, b) => a - b).forEach(k => {
        const s = ev.stages[k];
        h += '<div class="li"><div class="nm"><b>' + k + '戦目</b> ' + esc(s.name || '') + '<div class="sub">' + esc(s.gim || '') + ' / 必殺' + (s.enemies || []).map(e => e.s + '万').join('・') + '</div></div><button class="sm" data-act="editStage" data-e="' + esc(ek) + '" data-k="' + k + '">編集</button><button class="sm dng" data-act="delStage" data-e="' + esc(ek) + '" data-k="' + k + '">削除</button></div>';
      });
      h += '</div><button style="margin-top:8px" data-act="newStage" data-e="' + esc(ek) + '">＋ステージを追加</button></div>';
    });
    h += '<div class="card"><h2>イベントを追加</h2><div class="row"><input id="newEvName" placeholder="イベント名"><button class="auto" data-act="newEvent">追加</button></div></div>';
    h += '<div class="card"><h2>書き出し・読み込み</h2><p class="note">端末間の移行用です。データはこの端末の中(localStorage)にだけ保存されます。</p><div class="row"><button data-act="export">JSONを書き出す</button><label class="btn auto"><input type="file" id="importFile" accept="application/json,.json" style="display:none"><span class="sm" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff">ファイルから読み込む</span></label></div>';
    h += '<textarea id="ioText" placeholder="ここにJSONを貼り付けて「貼り付けを読み込む」、または書き出したJSONがここに出ます" style="margin-top:8px"></textarea><div class="row"><button data-act="importText">貼り付けを読み込む</button><button data-act="copyText">コピー</button></div></div>';
    h += '<div class="card"><h2>初期化</h2><p class="note">内蔵データと初期編成に戻します(元に戻せません)。先に書き出しておくと安心です。</p><button class="dng" data-act="reset">初期化する</button></div>';
    h += '<div class="card"><h2>ホーム画面に追加</h2>' + (deferredInstall ? '<button class="pri" data-act="install">ホーム画面に追加</button>' : '') + '<p class="note">iPhone(Safari):共有ボタン →「ホーム画面に追加」。<br>Android(Chrome):右上のメニュー →「ホーム画面に追加」または「アプリをインストール」。<br>オフラインでも使えるのは、https で公開したページを一度開いた後です。</p></div>';
    el.innerHTML = h;
  }

  /* ---------- 操作 ---------- */
  function setTab(t) {
    curTab = t;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    document.querySelectorAll('.tab').forEach(s => { s.hidden = s.id !== 'tab-' + t; });
    render();
    window.scrollTo && window.scrollTo(0, 0);
  }
  function commitTurn() {
    const b = S.battle;
    b.field.forEach(u => {
      const x = bm(S, u), f = frm(S, memByUid(S, u)), t = turnOf(x);
      x.cumAtk += t.atk; x.cumHit += t.hit;
      if (f) { x.perm = x.perm || {}; x.perm[f.key] = num(x.perm[f.key]) + t.sp * num(f.sp && f.sp.perm) + t.ult * num(f.ult && f.ult.perm); }
    });
    Object.values(b.mem).forEach(x => { x.turn = zeroT(); });
  }
  function gotoStage(k, keepT) {
    const b = S.battle;
    b.stage = k; b.sturn = 1; b.ehp = 100; b.counter = 0; b.flag = true; b.target = 0; b.calD = '';
    if (!keepT) b.T++;
    if (!S.carryCum) Object.values(b.mem).forEach(x => { x.cumAtk = 0; x.cumHit = 0; });
    b.field = predict(S, b.T);
  }
  function download(name, text) {
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { /* 下のテキスト欄から使える */ }
  }
  function importJSON(text) {
    try {
      const st = normalize(JSON.parse(text));
      S = st; HIST = []; ED = null; save(); render(); toast('読み込みました');
      return true;
    } catch (e) { toast('読み込めません:' + e.message); return false; }
  }
  function onClick(e) {
    const btn = e.target.closest('button[data-act],[data-tab]');
    if (!btn) return;
    if (btn.dataset.tab) return setTab(btn.dataset.tab);
    const a = btn.dataset.act, b = S.battle, d = btn.dataset;
    switch (a) {
      case 'step': {
        pushHist();
        const k = d.k, dv = +d.d;
        if (k.startsWith('b.')) {
          const f = k.slice(2), min = f === 'counter' ? 0 : 1;
          b[f] = Math.max(min, num(b[f]) + dv);
          if (f === 'T') b.field = predict(S, b.T);
        } else if (k.startsWith('t.')) {
          const [, u, f] = k.split('.'); const x = bm(S, u);
          x.turn[f] = Math.max(0, num(x.turn[f]) + dv);
        }
        break;
      }
      case 'toggle': pushHist(); b[d.k] = !b[d.k]; break;
      case 'undo': return undo();
      case 'nextTurn': pushHist(); commitTurn(); b.T++; b.sturn++; b.field = predict(S, b.T); b.calD = ''; toast('T' + b.T + 'へ'); break;
      case 'nextStage': {
        const ks = stageKeys(S).filter(k => k > b.stage);
        if (!ks.length) return toast('最後のステージです');
        pushHist(); commitTurn(); gotoStage(ks[0]); toast(ks[0] + '戦目へ'); break;
      }
      case 'saveCal': {
        const m = memByUid(S, b.calU) || memByUid(S, b.field[0]); const r = m && calcCal(S, m);
        if (r && !r.zero && r.cal > 0) { m.cal = Math.round(r.cal * 1000) / 1000; toast('補正' + m.cal + 'を保存しました'); }
        break;
      }
      case 'setLead': { const r = +d.r; S.lead[r] = d.u; break; }
      case 'editChar': CROP = null; ED = { kind: 'char', key: d.k, obj: normChar(S.lib.chars[d.k]) }; break;
      case 'newChar': CROP = null; ED = { kind: 'char', key: 'c' + Date.now().toString(36), isNew: true, obj: normChar({ name: '', icon: '', img: '', attr: '体', cats: [], def: 12000, lead: [], leadNote: '', forms: [TPL.form()] }) }; ED.obj.forms[0].key = 'base'; ED.obj.forms[0].name = '通常'; break;
      case 'delChar':
        if (S.team.some(m => m.id === d.k)) return toast('編成に入っているキャラは削除できません');
        if (!window.confirm('「' + S.lib.chars[d.k].name + '」を削除しますか?')) return;
        delete S.lib.chars[d.k]; break;
      case 'editStage': ED = { kind: 'stage', ev: d.e, key: +d.k, obj: normStage(d.k, S.lib.events[d.e].stages[d.k]) }; break;
      case 'newStage': { const ks = Object.keys(S.lib.events[d.e].stages).map(Number); const k = ks.length ? Math.max.apply(null, ks) + 1 : 1; ED = { kind: 'stage', ev: d.e, key: k, isNew: true, obj: normStage(k, { enemies: [TPL.enemy()], tactics: [] }) }; break; }
      case 'delStage':
        if (!window.confirm(d.k + '戦目を削除しますか?')) return;
        delete S.lib.events[d.e].stages[d.k];
        if (b.ev === d.e && b.stage === +d.k) { const ks = stageKeys(S); if (ks.length) gotoStage(ks[0], true); }
        break;
      case 'newEvent': {
        const nm = ($('#newEvName').value || '').trim(); if (!nm) return toast('イベント名を入れてください');
        S.lib.events['e' + Date.now().toString(36)] = { name: nm, stages: {} }; break;
      }
      case 'delEvent':
        if (Object.keys(S.lib.events).length <= 1) return toast('イベントは最低1つ必要です');
        if (!window.confirm('イベント「' + S.lib.events[d.k].name + '」を削除しますか?')) return;
        delete S.lib.events[d.k];
        if (b.ev === d.k) { HIST = []; newBattle(S); }
        break;
      case 'edAdd': { const arr = getPath(ED.obj, d.p); arr.push(TPL[d.tpl]()); renderData(); return; }
      case 'edDel': { const arr = getPath(ED.obj, d.p); arr.splice(+d.i, 1); renderData(); return; }
      case 'edCancel': ED = null; CROP = null; break;
      case 'mode': pushHist(); bm(S, d.u).mode = d.v; break;
      case 'iconClear': ED.obj.img = ''; renderData(); return;
      case 'cropCancel': CROP = null; renderData(); return;
      case 'cropOk': { const u = cropToIcon(); if (u) ED.obj.img = u; CROP = null; renderData(); toast('アイコンを設定しました'); return; }
      case 'inpAuto': delete ED.obj.forms[+d.fi].inputs; ED.open = true; renderData(); return;
      case 'readPassive': {
        const f = ED.obj.forms[Math.min(ED.fi || 0, ED.obj.forms.length - 1)], r = parsePassive((ED.txt || {}).passive);
        if (!r.rows.length) ED.report = '<p class="note">DEFに関係する効果が見つかりませんでした。</p>' + missHtml(r.miss);
        else { f.eff = r.rows.map(x => x.e); delete f.inputs; ED.report = '<b>「' + esc(f.name) + '」の効果を' + r.rows.length + '件読み取りました。保存する前に確認してください。</b><ul>' + r.rows.map(x => '<li>' + esc(effLabel(x.e)) + '<br><span class="sub">← ' + esc(x.src) + '</span></li>').join('') + '</ul>' + missHtml(r.miss); }
        renderData(); return;
      }
      case 'readSuper': {
        const f = ED.obj.forms[Math.min(ED.fi || 0, ED.obj.forms.length - 1)], tx = ED.txt || {}, out = [];
        [['sp', '必殺'], ['ult', '超必殺']].forEach(([k, lb]) => { if (!has((tx[k] || '').trim())) return; const r = parseSuper(tx[k]); f[k] = r.v; out.push(lb + ':積み上げ+' + r.v.perm + '% / 1ターン+' + r.v.turn + '% / 味方+' + r.v.ally + '%' + (r.src.length ? '' : '(DEFの効果なし)')); });
        ED.report = out.length ? '<b>必殺技を読み取りました。</b><ul>' + out.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p class="note">目安:上昇30%・大幅50%・超大幅100%。ターン指定がないDEF上昇は積み上げとして扱います。</p>' : '<p class="note">必殺技の文を貼り付けてください。</p>';
        renderData(); return;
      }
      case 'readLead': {
        const rules = parseLeader((ED.txt || {}).lead);
        if (!rules.length) ED.report = '<p class="note">リーダースキルのDEFの倍率が見つかりませんでした。</p>';
        else { ED.obj.lead = rules.map(r => Object.assign(TPL.lead(), r, { bonus: Object.assign({ cats: [], def: 0 }, r.bonus || {}) })); ED.obj.leadNote = 'スクショから読み取り'; ED.report = '<b>リーダースキルを読み取りました。</b><ul>' + rules.map(r => '<li>' + esc((r.all ? '全属性' : (r.cats.join('・') || '') + (r.attr ? ' ' + r.attr.join('・') + '属性' : ''))) + ' DEF' + r.def + '%' + (r.bonus ? '、さらに' + esc(r.bonus.cats.join('・')) + 'なら+' + r.bonus.def + '%' : '') + '</li>').join('') + '</ul>'; }
        renderData(); return;
      }
      case 'edSave': if (!edSave()) return; break;
      case 'export': {
        const txt = JSON.stringify(S, null, 1);
        const ta = $('#ioText'); if (ta) ta.value = txt;
        download('dokkan-navi-' + new Date().toISOString().slice(0, 10) + '.json', txt);
        toast('書き出しました'); return;
      }
      case 'importText': { const ta = $('#ioText'); importJSON(ta ? ta.value : ''); return; }
      case 'copyText': { const ta = $('#ioText'); if (ta) { ta.select(); try { navigator.clipboard.writeText(ta.value); toast('コピーしました'); } catch (_) { document.execCommand && document.execCommand('copy'); } } return; }
      case 'reset':
        if (!window.confirm('初期化します。いまのデータは消えます。よろしいですか?')) return;
        S = defaultState(); HIST = []; ED = null; toast('初期化しました'); break;
      case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } return;
      default: return;
    }
    save(); render();
  }
  function edSave() {
    if (ED.kind === 'char') {
      const c = ED.obj;
      if (!has(c.name)) { toast('名前を入れてください'); return false; }
      if (!c.forms.length) { toast('形態が1つ以上必要です'); return false; }
      const keys = c.forms.map(f => f.key);
      if (keys.some(k => !has(k)) || new Set(keys).size !== keys.length) { toast('形態のキーは空にせず、重ならないようにしてください'); return false; }
      S.lib.chars[ED.key] = cleanChar(c);
      CROP = null;
      S.team.forEach(m => { if (m.id === ED.key && !keys.includes(m.form)) m.form = keys[0]; });
      toast('キャラを保存しました');
    } else {
      const s = ED.obj, k = num(s._k, NaN), ev = S.lib.events[ED.ev];
      if (!(k > 0)) { toast('何戦目かを正しく入れてください'); return false; }
      if (k !== ED.key && ev.stages[k] && !window.confirm(k + '戦目は既にあります。上書きしますか?')) return false;
      if (!ED.isNew && k !== ED.key) delete ev.stages[ED.key];
      ev.stages[k] = cleanStage(s);
      if (S.battle.ev === ED.ev && S.battle.stage === ED.key) S.battle.stage = k;
      toast('ステージを保存しました');
    }
    ED = null;
    return true;
  }
  function onChange(e) {
    const t = e.target, b = S.battle;
    if (t.dataset.bind) {
      const k = t.dataset.bind;
      pushHist();
      if (k === 'b.ev') { HIST = []; newBattle(S, t.value); }
      else if (k === 'b.stage') gotoStage(+t.value, true);
      else if (k.startsWith('cum.')) {
        const [, u, f] = k.split('.'), x = bm(S, u), v = Math.max(0, Math.floor(num(t.value)));
        if (f === 'atk') x.cumAtk = v;
        else if (f === 'hit') x.cumHit = v;
        else if (f === 'perm') { const fm = frm(S, memByUid(S, u)); if (fm) { x.perm = x.perm || {}; x.perm[fm.key] = Math.max(0, num(t.value)); } }
      }
      else if (k.startsWith('form.')) { const m = memByUid(S, k.slice(5)); if (m) m.form = t.value; }
      else if (['b.calU', 'b.calA', 'b.calD'].includes(k)) b[k.slice(2)] = t.value;
      else if (k === 'b.target') b.target = +t.value;
      else b[k.slice(2)] = Math.max(0, num(t.value));
      save(); render(); return;
    }
    if (t.dataset.tb) {
      const k = t.dataset.tb;
      S[k] = t.type === 'checkbox' ? t.checked : num(t.value);
      save(); render(); return;
    }
    if (t.dataset.tm) {
      const m = memByUid(S, t.dataset.u), k = t.dataset.tm; if (!m) return;
      if (k === 'id') { m.id = t.value; const c = S.lib.chars[m.id]; m.form = c && c.forms[0] ? c.forms[0].key : ''; S.battle.mem[m.uid] = newBM(); }
      else if (k === 'def') m.def = t.value.trim() === '' ? null : num(t.value);
      else if (k === 'cal') m.cal = num(t.value, 1) || 1;
      else m[k] = num(t.value);
      save(); render(); return;
    }
    if (t.dataset.ed && ED) { setPath(ED.obj, t.dataset.ed, parseVal(t)); return; }
    if (t.dataset.inp && ED) {
      const [fi, k] = t.dataset.inp.split('.'), f = ED.obj.forms[+fi], io = inputsOf(f);
      let list = io.keys.concat(io.sup ? ['sup'] : []).filter(x => x !== k);
      if (t.checked) list.push(k);
      f.inputs = list; ED.open = true; renderData(); return;
    }
    if (t.id === 'rdForm' && ED) { ED.fi = +t.value; return; }
    if (t.id === 'iconFile' && t.files && t.files[0]) { openCrop(t.files[0]); return; }
    if (t.id === 'shotFile' && t.files && t.files[0]) { if (ED.shot) URL.revokeObjectURL(ED.shot); ED.shot = URL.createObjectURL(t.files[0]); renderData(); return; }
    if (t.dataset.evname) { const v = t.value.trim(); if (v) { S.lib.events[t.dataset.evname].name = v; save(); render(); } return; }
    if (t.id === 'importFile' && t.files && t.files[0]) {
      const r = new FileReader(); r.onload = () => importJSON(String(r.result)); r.readAsText(t.files[0]);
    }
  }

  /* ---------- 起動 ---------- */
  function init() {
    S = load();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'cropZ' && CROP) { CROP.z = num(t.value, 1); drawCrop(); }
      else if (t.dataset && t.dataset.rd && ED) { (ED.txt || (ED.txt = {}))[t.dataset.rd] = t.value; }
      else if (t.id === 'bankQ') { const q = t.value.trim().toLowerCase(); document.querySelectorAll('#bankList .li').forEach(li => { li.hidden = !!q && !li.dataset.q.includes(q); }); }
    });
    document.addEventListener('pointerdown', e => { if (e.target.id === 'cropCv' && CROP) { cropDrag = { x: e.clientX, y: e.clientY }; try { e.target.setPointerCapture(e.pointerId); } catch (_) { /* なし */ } } });
    document.addEventListener('pointermove', e => { if (!cropDrag || !CROP) return; e.preventDefault(); CROP.x += e.clientX - cropDrag.x; CROP.y += e.clientY - cropDrag.y; cropDrag = { x: e.clientX, y: e.clientY }; drawCrop(); });
    document.addEventListener('pointerup', () => { cropDrag = null; });
    initDrag($('#tab-battle')); initDrag($('#tab-team'));
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (curTab === 'data') render(); });
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    render();
  }
  window.DokkanCore = { parsePassive, parseSuper, parseLeader, inputsOf, predict, calcDef, dmgOf, calibrate, leaderPct, stackTargets, buildTactics, memberRow, enemyAtk, defaultState, normalize, get state() { return S; }, set state(v) { S = v; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
