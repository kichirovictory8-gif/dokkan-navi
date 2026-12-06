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
Object.assign(b.mem[U[0]].turn, { atk: 2, hit: 3, orb: 2 }); b.mem[U[0]].mode = 'ult';
r = C.calcDef(S, S.team[0]);
eq(r.def, 586872, '検算2 DEF 12000×4.4×3.9×1.9×1.5');
eq(C.dmgOf(2500, r).dmg, 4341564, '検算2 必殺2500万 被ダメ');
b.mem[U[0]].turn = { atk: 0, hit: 0, orb: 0, rb: 0, sp: 0, ult: 0 }; b.mem[U[0]].mode = 'none';
// 検算3: Z元気スタンバイ 9戦目 敵HP40% 必殺1回
const z = S.team[5]; z.form = 'S';
b.stage = 9; b.ehp = 40; b.field = [z.uid, U[2], U[4]];
b.mem[z.uid].mode = 'sp';
r = C.calcDef(S, z);
eq(r.def, 225720, '検算3 DEF 12000×4.4×4.5×1.9×0.5');
eq(C.dmgOf(1000, r).dmg, 1123140, '検算3 必殺1000万 被ダメ');
// 実測補正: 被ダメから逆算すると元のDEFに戻る(乱数1.015)
const A = 1000 * 1e4 * 1.015 * (1 - r.red / 100) * 0.8, dmg = (A - r.def) * 0.5;
eq(C.calibrate(1000, r.def, dmg, r.red, true).cal * 1000, 1000, '実測補正の逆算');

/* --- 読み取り --- */
{
  const r = C.parsePassive(`ATKとDEF200%UP
受けるダメージを40%軽減
攻撃を受けるたびにDEF30%UP(最大150%)、受けるダメージを5%軽減(最大20%)
気玉1個につきATKとDEF20%UP
HP70%以下で高確率で必殺技を見極める
登場から1ターンの間
・全属性の攻撃をガード`);
  const got = JSON.stringify(r.rows.map(x => x.e));
  const want = JSON.stringify([['add','always',200,null,null],['red','always',40,null,null],['mul','perHit',30,150,null],['red','perHit',5,20,null],['add','perOrb',20,null,null],['evade','hp70le',50,null,'必殺見極め'],['guard','early',null,null,1]]);
  ok(got === want, 'パッシブの読み取り ' + (got === want ? '' : got));
  const sp = C.parseSuper('1ターンATKとDEFが大幅上昇し、敵に超特大ダメージ').v, ul = C.parseSuper('ATKとDEFが超大幅上昇し、味方全員のDEFが上昇').v;
  ok(sp.turn === 50 && sp.perm === 0 && ul.perm === 100 && ul.ally === 30, '必殺技の読み取り');
  const ld = C.parseLeader('「純粋サイヤ人」または「心身の侵食」または「天才戦士」カテゴリの気力+3、HPとATKとDEF170%UP、さらに「魔人ブウ編」または「制御不能の力」カテゴリならHPとATKとDEF50%UP');
  ok(ld.length === 1 && ld[0].cats.length === 3 && ld[0].def === 170 && ld[0].bonus.def === 50 && ld[0].bonus.cats[1] === '制御不能の力', 'リーダースキルの読み取り');
}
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
click(d.querySelector('[data-act="newChar"]'));
change(d.querySelector('[data-ed="name"]'), '読み取りキャラ');
{ const ta = d.querySelector('[data-rd="passive"]'); ta.value = `ATKとDEF150%UP
攻撃するたびにDEF20%UP(最大100%)`; ta.dispatchEvent(new w.Event('input', { bubbles: true })); }
click(d.querySelector('[data-act="readPassive"]'));
click(d.querySelector('[data-act="edSave"]'));
{ const rc = Object.values(C.state.lib.chars).find(c => c.name === '読み取りキャラ');
  ok(rc && rc.forms[0].eff.length === 2 && rc.forms[0].eff[1][1] === 'perAttack', 'データバンク:貼り付けから読み取って保存');
  ok(JSON.stringify(C.inputsOf(rc.forms[0])) === JSON.stringify({ keys: ['atk'], sup: false }), '入力欄は効果から自動(攻撃だけ)'); }
click(d.querySelector('[data-act="editStage"][data-k="17"]'));
click(d.querySelector('[data-act="edSave"]'));
ok(C.state.lib.events.meteo.stages[17].enemies.length === 2, 'ステージ保存');
click(d.querySelector('[data-act="export"]'));
const txt = d.querySelector('#ioText').value;
ok(JSON.parse(txt).v === 2, '書き出し(v:2)');
click(d.querySelector('[data-tab="battle"]'));
click(d.querySelector('[data-act="mode"][data-v="ult"]'));
click(d.querySelector('[data-act="nextTurn"]'));
ok(C.state.battle.T === 2, '次のターン');
click(d.querySelector('[data-act="undo"]'));
ok(C.state.battle.T === 1, '元に戻す');
click(d.querySelector('[data-act="nextStage"]'));
ok(C.state.battle.stage === 2, '次のステージ');
{ const st = C.state, b = st.battle;
  ok(JSON.stringify(b.field) === JSON.stringify(C.predict(st, b.T)) && d.querySelectorAll('#tab-battle .tile.on').length === 3, '場の3体が並び順から自動で出る');
  const sk = st.team.find(m => m.id === 'shukumei');
  change(d.querySelector('[data-bind="cum.' + sk.uid + '.perm"]'), '200');
  ok(C.calcDef(C.state, sk).permNow === 200, '途中から:積み上げDEF%を直接入力');
  ok(!d.querySelector('[data-act="step"][data-k$=".sp"]') && !d.querySelector('[data-act="step"][data-k$=".ult"]'), '必殺の回数ボタンがない');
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
