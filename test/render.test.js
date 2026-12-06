/* 検算と描画のテスト。使い方: NODE_PATH=<jsdomの場所>/node_modules node test/render.test.js */
'use strict';
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/g, '');
let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log('NG', msg); } else console.log('ok', msg); };
const eq = (a, b, msg) => ok(Math.abs(a - b) <= 1, msg + ' (' + a + ' / 期待 ' + b + ')');

const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'http://localhost/', pretendToBeVisual: true });
const w = dom.window, errors = [];
w.addEventListener('error', e => errors.push(e.message));
w.confirm = () => true; w.scrollTo = () => {};
w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
w.eval(fs.readFileSync(path.join(root, 'data.js'), 'utf8'));
w.eval(fs.readFileSync(path.join(root, 'app.js'), 'utf8'));
const C = w.DokkanCore, d = w.document;
const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const change = (el, v) => { if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dispatchEvent(new w.Event('change', { bubbles: true })); };

/* --- 検算 --- */
C.state = C.defaultState();
let S = C.state, b = S.battle, U = S.team.map(m => m.uid);
ok(JSON.stringify(C.predict(S, 1)) === JSON.stringify([U[0], U[1], U[2]]), 'ローテ T1 = 1,2,3');
ok(JSON.stringify(C.predict(S, 2)) === JSON.stringify([U[3], U[4], U[5]]), 'ローテ T2 = 4,5,6');
ok(JSON.stringify(C.predict(S, 3)) === JSON.stringify([U[0], U[1], U[6]]), 'ローテ T3 = 1,2,7');
ok(JSON.stringify(C.predict(S, 4)) === JSON.stringify([U[3], U[4], U[2]]), 'ローテ T4 = 4,5,3');
// 検算1: 宿命V 行動なし 1戦目
let r = C.calcDef(S, S.team[0]);
eq(r.def, 184800, '検算1 DEF 12000×4.4×3.5');
eq(C.dmgOf(125, r).dmg, 216600, '検算1 必殺125万 被ダメ');
// 検算2: 宿命V 攻撃2 被弾3 気玉2 超必殺1、16戦目
Object.assign(b.mem[U[0]].turn, { atk: 2, hit: 3, orb: 2, ult: 1 });
r = C.calcDef(S, S.team[0]);
eq(r.def, 586872, '検算2 DEF 12000×4.4×3.9×1.9×1.5');
eq(C.dmgOf(2500, r).dmg, 4341564, '検算2 必殺2500万 被ダメ');
b.mem[U[0]].turn = { atk: 0, hit: 0, orb: 0, rb: 0, sp: 0, ult: 0 };
// 検算3: Z元気スタンバイ 9戦目 敵HP40% 必殺1回
const z = S.team[5]; z.form = 'S';
b.stage = 9; b.ehp = 40; b.field = [z.uid, U[2], U[4]];
b.mem[z.uid].turn.sp = 1;
r = C.calcDef(S, z);
eq(r.def, 225720, '検算3 DEF 12000×4.4×4.5×1.9×0.5');
eq(C.dmgOf(1000, r).dmg, 1123140, '検算3 必殺1000万 被ダメ');
// 実測補正: 被ダメから逆算すると元のDEFに戻る(乱数1.015)
const A = 1000 * 1e4 * 1.015 * (1 - r.red / 100) * 0.8, dmg = (A - r.def) * 0.5;
eq(C.calibrate(1000, r.def, dmg, r.red, true).cal * 1000, 1000, '実測補正の逆算');

/* --- 描画 --- */
d.dispatchEvent(new w.Event('DOMContentLoaded'));
ok(d.querySelector('#tab-battle .card'), 'バトル描画');
click(d.querySelector('[data-tab="team"]'));
ok(!d.querySelector('#tab-team').hidden && d.querySelectorAll('#tab-team .tile').length === 7, '編成タブ(7タイル)');
click(d.querySelectorAll('#tab-team .tile')[0]); // タップ入れ替えは pointer で行うのでキーボードで代用
d.querySelectorAll('#tab-team .tile')[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
S = C.state;
ok(S.team[1].id === 'shukumei', '矢印キーで並べ替え');
click(d.querySelector('[data-tab="data"]'));
ok(!d.querySelector('#tab-data').hidden, 'データタブ');
click(d.querySelector('[data-act="newChar"]'));
change(d.querySelector('[data-ed="name"]'), 'テストキャラ');
change(d.querySelector('[data-ed="cats"]'), '魔人ブウ編、テスト');
click(d.querySelector('[data-act="edAdd"][data-tpl="eff"]'));
change(d.querySelector('[data-ed="forms.0.eff.0.2"]'), '120');
click(d.querySelector('[data-act="edSave"]'));
const tc = Object.values(C.state.lib.chars).find(c => c.name === 'テストキャラ');
ok(tc && tc.cats.length === 2 && tc.forms[0].eff[0][2] === 120, 'キャラ保存');
click(d.querySelector('[data-act="editStage"][data-k="17"]'));
click(d.querySelector('[data-act="edSave"]'));
ok(C.state.lib.events.meteo.stages[17].enemies.length === 2, 'ステージ保存');
click(d.querySelector('[data-act="export"]'));
const txt = d.querySelector('#ioText').value;
ok(JSON.parse(txt).v === 2, '書き出し(v:2)');
click(d.querySelector('[data-tab="battle"]'));
click(d.querySelector('[data-act="step"][data-k$=".sp"]'));
click(d.querySelector('[data-act="nextTurn"]'));
ok(C.state.battle.T === 2, '次のターン');
click(d.querySelector('[data-act="undo"]'));
ok(C.state.battle.T === 1, '元に戻す');
click(d.querySelector('[data-act="nextStage"]'));
ok(C.state.battle.stage === 2, '次のステージ');
{ const st = C.state, b = st.battle;
  ok(JSON.stringify(b.field) === JSON.stringify(C.predict(st, b.T)) && d.querySelectorAll('#tab-battle .tile.on').length === 3, '場の3体が並び順から自動で出る');
  const sk = st.team.find(m => m.id === 'shukumei');
  change(d.querySelector('[data-bind="cum.' + sk.uid + '.sup"]'), '4');
  ok(C.calcDef(C.state, sk).permNow === 200, '途中から:必殺4回で積み上げ+200%');
  change(d.querySelector('[data-bind="cum.' + sk.uid + '.hit"]'), '5');
  ok(C.state.battle.mem[sk.uid].cumHit === 5, '途中から:被弾の累計');
  const zg = st.team.find(m => m.id === 'z_genki');
  ok(!d.querySelector('[data-k="t.' + zg.uid + '.hit"]') && d.querySelector('[data-k="t.' + zg.uid + '.orb"]'), 'Z元気玉(通常)には被弾の入力を出さず気玉は出す');
}
for (let k = 1; k <= 20; k++) { change(d.querySelector('[data-bind="b.stage"]'), String(k)); }
ok(d.querySelector('.tac li'), '全20ステージ描画');
d.querySelector('#ioText') || click(d.querySelector('[data-tab="data"]'));
d.querySelector('#ioText').value = txt; click(d.querySelector('[data-act="importText"]'));
ok(C.state.lib.chars && Object.values(C.state.lib.chars).some(c => c.name === 'テストキャラ'), '読み込み');
ok(w.localStorage.getItem('dokkanNav2'), 'localStorage保存');
ok(errors.length === 0, '例外なし ' + errors.join(' | '));
console.log(fails ? fails + '件失敗' : 'すべて成功');
process.exit(fails ? 1 : 0);
