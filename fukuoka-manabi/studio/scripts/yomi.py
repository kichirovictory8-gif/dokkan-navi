"""自然な読み上げのための規則。文 -> (声の記号, 「、。？」の区切りごとの句の番号, 止まる長さ)
記号は VOICEVOX の AquesTalk 風:  ' =声が下がる所  / =句の切れ目  _ =息だけの音
1) 固有名詞は WORDS(表記, 読み, 下がる位置)に足す  2) 数字などは FIX(置き換え)に足す"""
import re
WORDS = [  # 下がる位置: 0=下がらない
    ('西方沖地震', 'セイホウオキジシン', 7), ('玄界灘', 'ゲンカイナダ', 3), ('玄界島', 'ゲンカイジマ', 3),
    ('警固断層帯', 'ケゴダンソウタイ', 0), ('警固断層', 'ケゴダンソウ', 3), ('断層帯', 'ダンソウタイ', 0),
    ('志賀島', 'シカノシマ', 3), ('筑紫野市', 'チクシノシ', 4), ('震度6弱', 'シンドロクジャク', 6), ('震度6強', 'シンドロクキョウ', 6),
    ('耐震診断', 'タイシンシンダン', 5), ('市街地', 'シガイチ', 2), ('揺れやすさマップ', 'ユレヤスサマップ', 6),
]
FIX = [  # 記号どうしの置き換え(正規表現)
    (r"マ'グニチュウド", "マグニチュ'ウド"), (r"/?ナ'ナテン/ゼ'ロ", "/ナナテンゼ'ロ"), (r"/?ナ'ナテン/ニ'", "/ナナテンニ'"), (r"/?ナ'ナテン/ニホド'", "/ナナテンニ'ホド"),
    (r"レ'エテン/サンカラ'/ロ(_?)クパアセ'ント", r"レエテンサ'ンカラ/ロ\1クパアセ'ント"),
    (r"ニヒャク'/ニ'ジュウ/ゴ'ムネ", "ニヒャク'/ニジュウゴ'トオ"), (r"ニ'ジュウ/ゴ'ムネ", "ニジュウゴ'トオ"), (r"ニセン'ムネ", "ニセ'ントオ"), (r"_?ヒト'ムネガ", "イ'ットオガ"),
    (r"サ'ンネンモ|サン'ネンモ", "サンネンモ'"), (r"イッ'ポ", "イ'ッポ"), (r"ニセ'ン/ゴ'ネン", "ニセンゴ'ネン"),
    (r"ゴジュウ'/サンプンゴ'ロ", "ゴジュウサンプンゴ'ロ"), (r"キュ'ウヒャ(_?)ク/ハチジュウ'/イチ'ネン", r"キュ'ウヒャ\1ク/ハチジュウイチ'ネン"),
    (r"セ'ン/ニ'ジュウ/ヨンカ'ショ", "セ'ン/ニジュウヨ'ンカショ"), (r"ゴヒャク'/ロクジュウ'/キュウカ'ショ", "ゴヒャクロクジュウキュ'ウカショ"),
    (r"ニマ'ン/ゴセンニ'ン", "ニマンゴセンニ'ン"),
]
_O = 'オコソトノホモヨロゴゾドボポョ'; _E = 'エケセテネヘメレゲゼデベペ'
WORDS = [(a, re.sub(f'(?<=[{_E}])イ', 'エ', re.sub(f'(?<=[{_O}])ウ', 'オ', b)), c) for a, b, c in WORDS]  # のばす音は「ソウ」でなく「ソオ」と書く
SUP = re.compile(r"_?(イマ'_?ス|イマ'_?シタ|シマ'_?ス|シマ'_?シタ|ノデ'_?ス|ノデ'ショオカ|サレテ'|サレタ'|_?シテ'|ナ'ルト|ミ'ラレテ|オク'|シレマセ'ン)[？]?$")  # 前の語にくっつけて読む語
V = {}
for v, r in zip('アイウエオ', ['アカサタナハマヤラワガザダバパャァ', 'イキシチニヒミリギジビピィ', 'ウクスツヌフムユルグズブプュゥ', 'エケセテネヘメレゲゼデベペェ', 'オコソトノホモヨロヲゴゾドボポョォ']):
    for c in r: V[c] = v
MORA = re.compile(r"_?[ァ-ヴ][ァィゥェォャュョ]?")


def parse(p):
    """句 -> (モーラの列, 下がる位置)"""
    i = p.index("'")
    return MORA.findall(p), len(MORA.findall(p[:i]))


def show(m, a): return ''.join(m[:a]) + "'" + ''.join(m[a:])


def shift(m, a):
    """「ん・っ・のばす音」の後では声が下がらないので、1つ前へ"""
    while 1 < a < len(m) and (m[a - 1] in ('ン', 'ッ') or (m[a - 1] in 'アイウエオ' and V.get(m[a - 2][-1]) == m[a - 1]) or (m[a - 1] == 'オ' and m[a - 2][-1] in 'ョォ') or (m[a - 1] == 'ウ' and m[a - 2][-1] == 'ュ')): a -= 1
    return a


def natural(kana, text, limit=13):
    for a, b in FIX: kana = re.sub(a, b, kana)
    kana = kana.replace('？', '')
    marks = re.findall('[、。？]', text); segs = [x.strip('/') for x in re.split('、', kana.strip('、'))]
    assert len(marks) == len(segs), (text, kana)
    out, first, n = [], [], 0
    for s in segs:
        first.append(n); ph = []
        for p in s.split('/'):
            m, a = parse(p); a = shift(m, a)
            if ph:
                M, A = ph[-1]; flat = A == len(M)
                if SUP.match(p) or (flat and len(M) + len(m) <= limit):
                    if flat and re.match("ノデ'_?ス", p): a = 1
                    elif flat and p.startswith("ノデ'ショ"): a = 3
                    ph[-1] = (M + m, len(M) + a if flat else A); continue
            ph.append((m, a))
        out.append(ph); n += len(ph)
    # 短い「、」では止まらずに続ける
    L = [sum(len(m) for m, _ in s) for s in out]; k, pause, run = '', [], 0
    for i, s in enumerate(out):
        k += '/'.join(show(*p) for p in s); run += L[i]
        if i == len(out) - 1: break
        if marks[i] != '、': k += '、'; pause.append(.55); run = 0
        elif run + L[i + 1] > 24 and run > 6: k += '、'; pause.append(.20); run = 0
        else: k += '/'
    return k, first, pause
