/* キャラの効果: [種類, 条件, 値(%), 上限(%), パラメータ] */
window.DOKKAN_LIB = {
  chars: {
    pure_buu: { name: '魔人ブウ(純粋)', icon: '純ブ', attr: '知', cats: ['魔人ブウ編'], def: 12000, lead: [], leadNote: 'リーダースキル未登録',
      forms: [{ key: 'base', name: '通常',
        eff: [['add','always',200],['add','hp50',100],['mul','perHit',20,100],['mul','onSuper',100],['red','perAttack',10,30],['nullify','always',50,null,'気弾系の必殺']],
        sp: { perm: 0, turn: 50, ally: 0 }, ult: { perm: 0, turn: 100, ally: 0 },
        notes: ['ターン終了時にHP15%回復', '必殺で敵のATKとDEFを大幅低下'] }] },
    shukumei: { name: '宿命コンビ', icon: '宿命', attr: '体', cats: ['魔人ブウ編'], def: 12000,
      lead: [{ cats: ['純粋サイヤ人', '心身の侵食', '天才戦士'], def: 170, bonus: { cats: ['魔人ブウ編', '制御不能の力'], def: 50 } }], leadNote: '攻略サイトの文から登録(ゲーム内で要確認)',
      forms: [
        { key: 'V', name: '魔人ベジータ',
          eff: [['guard','early',null,null,1],['add','always',200],['red','always',40],['mul','perHit',30,150],['red','perHit',5,20],['add','perOrb',20],['evade','hp70le',100,null,'必殺見極め']],
          sp: { perm: 50, turn: 0, ally: 0 }, ult: { perm: 50, turn: 0, ally: 0 }, notes: ['超必殺で必殺封じ'] },
        { key: 'G', name: '超2悟空(天使)',
          eff: [['add','always',250],['mul','onAct',100],['red','perRainbow',10]],
          sp: { perm: 30, turn: 0, ally: 0 }, ult: { perm: 0, turn: 100, ally: 0 }, notes: [] }] },
    z_genki: { name: 'Z元気玉', icon: 'Z元', attr: '体', cats: ['魔人ブウ編','超サイヤ人3'], def: 12000,
      lead: [{ cats: ['願いの力', '最後の切り札'], def: 170, bonus: { cats: ['つながる希望', '魔人ブウ編'], def: 30 } }], leadNote: '攻略サイトの文から登録(ゲーム内で要確認)',
      forms: [
        { key: 'N', name: '通常',
          eff: [['red','early',40,null,4],['guard','early',null,null,4],['add','always',200],['add','perOrb',20],['mul','perAttack',20,100]],
          sp: { perm: 30, turn: 0, ally: 0 }, ult: { perm: 30, turn: 0, ally: 30 }, notes: ['気力18以上で必殺が追加発動'] },
        { key: 'S', name: 'スタンバイ',
          eff: [['add','always',300],['guard','always'],['red','always',70],['red','perHit',5,20],['allyDef','always',50,null,'*']],
          sp: { perm: 0, turn: 50, ally: 40 }, ult: { perm: 0, turn: 100, ally: 50 }, notes: ['フィニッシュ:超ウルトラ元気玉(チャージ数でATK上昇)'] }] },
    rc_ss4: { name: 'リバチェン4コンビ', icon: '超4', attr: '力', cats: [], def: 12000, lead: [], leadNote: 'リーダースキル未登録',
      forms: [
        { key: 'G', name: '超4悟空',
          eff: [['add','always',220],['red','always',40],['add','perRainbow',40],['red','perRainbow',10],['mul','onSuper',100],['nullify','always',70,null,'必殺']],
          sp: { perm: 0, turn: 50, ally: 0 }, ult: { perm: 30, turn: 0, ally: 0 }, notes: ['超必殺で1ターン敵ATK大幅低下'] },
        { key: 'V', name: '超4ベジータ',
          eff: [['add','always',250]],
          sp: { perm: 30, turn: 0, ally: 0 }, ult: { perm: 0, turn: 50, ally: 0 }, notes: ['気玉4個以上で必殺が追加発動'] }] },
    ss3_goku: { name: '超サイヤ人3孫悟空', icon: '悟3', attr: '知', cats: ['魔人ブウ編','超サイヤ人3'], def: 12000,
      lead: [{ cats: ['魔人ブウ編', '超サイヤ人3'], def: 170 }], leadNote: '仮の値です。リーダースキルの文を登録してください',
      forms: [{ key: 'base', name: '通常',
        eff: [['guard','early',null,null,3],['red','early',50,null,3],['add','always',200],['mul','onSuper',150],['add','allyCat',100,null,'魔人ブウ編|超サイヤ人3'],['red','attacksGE',20,null,5]],
        sp: { perm: 0, turn: 50, ally: 0 }, ult: { perm: 50, turn: 0, ally: 0 }, notes: ['超必殺のDEF大幅上昇は積み上げとして計算(要確認)'] }] },
    tenshinhan: { name: '天津飯', icon: '天', attr: '速', cats: ['魔人ブウ編'], def: 12000, lead: [], leadNote: 'リーダースキル未登録',
      forms: [{ key: 'base', name: '通常',
        eff: [['add','always',150],['allyDef','always',50,null,'魔人ブウ編'],['add','allCat',150,null,'魔人ブウ編'],['evade','allCat',70,null,'魔人ブウ編'],['mul','onSuper',100]],
        sp: { perm: 0, turn: 50, ally: 0 }, ult: { perm: 0, turn: 0, ally: 0 }, notes: ['必殺で必殺封じ'] }] }
  },

  /* ステージ: enemies=[{lb:表示名, n:通常最大(万), s:必殺最大(万), x:必殺回数, turn:'odd'|'even', flag:true(フラグで生存管理), mods}]
     mods  turnUp(v,max)=ステージ内ターンごとにATK+v%  counterUp(v,max)=カウンター1ごとにATK+v%
           hpUp(th,v)=敵HPがth%以下でATK+v%  firstTurns(turns,v)=最初のturnsターンだけATK+v%
     stageMods hpDefDown(th,v)=敵HPがth%以下で味方DEF-v%  flagDefDown(v)=フラグ中は味方DEF-v%
     req=倒すのに必要なダメージ(億)  im=1なら状態異常無効  hit=1なら必中
     tactics=[{w:条件,t:文}] 条件 always/ehpGT/ehpLE/flagOn/flagOff/odd/even  文中 {up}=カウンターによる上昇% {s}=今の必殺 */
  events: {
    meteo: { name: '宇宙まるごと!メテオサバイバル', stages: {
      1: { req: 2.5, enemies: [{ n: 50, s: 125 }], gim: 'なし', tactics: [{ w: 'always', t: '序盤です。受け役に気玉を回してDEFを積みながら進めてください。' }] },
      2: { req: 2.8, enemies: [{ n: 100, s: 250 }], gim: 'なし', tactics: [{ w: 'always', t: '序盤です。受け役に気玉を回してDEFを積みながら進めてください。' }] },
      3: { req: 3.3, enemies: [{ n: 150, s: 380 }], gim: 'なし', tactics: [{ w: 'always', t: '序盤です。受け役に気玉を回してDEFを積みながら進めてください。' }] },
      4: { req: 5.0, im: 1, enemies: [{ n: 230, s: 560, mods: [{ t: 'firstTurns', turns: 2, v: 50 }] }], gim: 'デバフ無効、登場2ターンATK50%UP', tactics: [{ w: 'always', t: '登場2ターンは敵ATKが50%上がっています。この間は守りを固め、3ターン目から攻めてください。' }] },
      5: { name: 'ベジータ(大猿)', req: 5.0, im: 1, enemies: [{ n: 250, s: 630 }], gim: 'デバフ無効、登場2ターンDEF50%UP', tactics: [{ w: 'always', t: '登場2ターンは敵DEFが50%上がっています。この間は受け役に気玉を回し、3ターン目から倒し切ってください。' }] },
      6: { req: 5.3, enemies: [{ n: 360, s: 900 }], gim: 'なし', tactics: [{ w: 'always', t: 'ギミックはありません。受け役のDEFを積みつつ、2〜3ターンで倒してください。' }] },
      7: { req: 5.7, enemies: [{ n: 360, s: 900 }], gim: 'なし', tactics: [{ w: 'always', t: 'ギミックはありません。受け役のDEFを積みつつ、2〜3ターンで倒してください。' }] },
      8: { name: 'ギニュー特戦隊', req: 2.7, enemies: [{ lb: '5体', n: 240, s: 600, mods: [{ t: 'turnUp', v: 5, max: 50 }] }], gim: '5体、ターン経過でATK5%UP(最大50%)', tactics: [{ w: 'always', t: '5体が出ています。ターンが進むほど敵が強くなるので、全体攻撃も使って早めに数を減らしてください。' }] },
      9: { name: 'フリーザ', req: 8.3, im: 1, enemies: [{ n: 400, s: 1000 }], stageMods: [{ t: 'hpDefDown', th: 50, v: 50 }], gim: 'HP50%以下で味方DEF50%DOWN、デバフ無効',
        tactics: [{ w: 'ehpGT', t: '敵HPを50%の少し上(55%前後)で止め、次のターンに一気に倒してください。50%を切ったまま次のターンを迎えると、味方のDEFが半分になります。' }, { w: 'ehpLE', t: '味方のDEFが半分になっています。このターン中に倒し切ってください。' }] },
      10: { name: '超サイヤ人孫悟空', req: 8.3, im: 1, enemies: [{ n: 800, s: 2000, mods: [{ t: 'hpUp', th: 50, v: 100 }] }], gim: 'HP50%以下でATK100%UP、デバフ無効',
        tactics: [{ w: 'ehpGT', t: '敵HPを50%の少し上で止め、次のターンに残り約4.2億以上を一気に削ってください。HPの判定はターン開始時です。' }, { w: 'ehpLE', t: '敵ATKが2倍になっています(必殺{s})。このターン中に必ず倒し、無理ならウイスを使ってください。' }] },
      11: { req: 10, enemies: [{ n: 450, s: 1130 }], gim: 'なし', tactics: [{ w: 'always', t: 'DEFを積むステージです。天津飯の必殺封じを入れ、受け役に被弾と必殺を重ねてから倒してください。' }] },
      12: { req: 5.0, enemies: [{ lb: '3体', n: 360, s: 900 }], gim: '3体、中確率で会心', tactics: [{ w: 'always', t: '3体同時です。HPが一番減っている敵に攻撃を集中させ、1体ずつ減らしてください。会心でDEFが下がるので長居は禁物です。' }] },
      13: { req: 16.7, enemies: [{ n: 480, s: 1200 }], gim: 'なし', tactics: [{ w: 'always', t: '16戦目に向けた最後の安全な積み場です。下の「無限上昇の目標」の回数に届くまで積んでから倒してください。' }] },
      14: { req: 30, im: 1, hit: 1, counter: '敵の被弾回数', enemies: [{ n: 310, s: 780, mods: [{ t: 'counterUp', v: 10 }] }], gim: '被弾ごとATK10%UP、デバフ無効、必中',
        tactics: [{ w: 'always', t: '敵ATKは今{up}%UP(必殺{s})です。殴った回数だけ強くなるので、火力をまとめて短いターンで倒してください。回避と見極めは効きません。' }] },
      15: { req: 33.3, im: 1, hit: 1, counter: '敵が攻撃した回数', enemies: [{ n: 350, s: 880, mods: [{ t: 'counterUp', v: 10 }] }], gim: '攻撃ごとATK10%UP、デバフ無効、必中',
        tactics: [{ w: 'always', t: '敵ATKは今{up}%UP(必殺{s})です。敵が攻撃するたびに強くなるので、早く倒すことを最優先にしてください。' }] },
      16: { name: '魔人ベジータ', req: 36.7, im: 1, enemies: [{ n: 1000, s: 2500 }], gim: 'デバフ無効', tactics: [{ w: 'always', t: '必殺2500万です。完封できない受け役には必殺を撃たせて硬くしてから受けさせてください。' }] },
      17: { name: 'ゴテンクス&ピッコロ/アル飯', req: 40, counter: '悟飯への被弾回数', flag: 'ゴテンクス&ピッコロが生きている',
        enemies: [{ lb: 'ゴテ&ピ', n: 300, s: 750, flag: true }, { lb: 'アル飯', n: 510, s: 1275, mods: [{ t: 'counterUp', v: 20, max: 200 }, { t: 'firstTurns', turns: 1, v: 50 }] }],
        stageMods: [{ t: 'flagDefDown', v: 30 }], gim: 'ゴテ&ピ:味方DEF30%DOWN/悟飯:被弾ごと敵ATK20%UP(最大200%)',
        tactics: [{ w: 'flagOn', t: 'ゴテンクス&ピッコロを必ず先に倒してください。悟飯には絶対に攻撃しないこと。' }, { w: 'flagOff', t: '残りはアルティメット悟飯です。被弾させるほど強くなるので、火力を1〜2ターンにまとめて倒してください。' }] },
      18: { name: '超ベジット', req: 95, im: 1, hit: 1, enemies: [{ n: 1400, s: 3500 }], gim: 'デバフ無効、必中、1〜3番手全員に必殺',
        tactics: [{ w: 'always', t: '1〜3番手全員に3500万の必殺が来ます。完封できないキャラがいるターンはウイスを使ってください(効果は2ターン)。' }] },
      19: { req: 100, im: 1, enemies: [{ n: 1700, s: 4250, x: 2 }], gim: '必殺2回、毎ターン最大HP20%ダメージ、回復、デバフ無効',
        tactics: [{ w: 'always', t: '必殺が2回来て、毎ターン最大HPの20%ダメージもあります。長引くほど不利なので、アイテムとZ元気玉のスタンバイを早めに使ってください。' }] },
      20: { name: '超サイヤ人3孫悟空', req: 105, im: 1, enemies: [{ lb: '奇数T', n: 1950, s: 4875, x: 2, turn: 'odd' }, { lb: '偶数T', n: 0, s: 5850, turn: 'even' }], gim: '奇数T:必殺2回/偶数T:元気玉1回、デバフ無効',
        tactics: [{ w: 'odd', t: '奇数ターン:必殺が2回(約5000万)来ます。DEFの高い2体を並べて受けてください。' }, { w: 'even', t: '偶数ターン:元気玉1回(5850万)だけです。スタンバイ中のZ元気玉か一番硬いキャラ1体で受け、他のキャラは全力で攻めてください。' }] }
    } }
  },

  defaultTeam: ['shukumei', 'tenshinhan', 'pure_buu', 'ss3_goku', 'rc_ss4', 'z_genki', 'ss3_goku'],
  defaultLead: [3, 6]
};
