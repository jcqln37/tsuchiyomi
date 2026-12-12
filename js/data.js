// 作物ごとの基準値。根拠は research/kijunchi.md
// EC の単位は mS/cm（土1：水5の抽出）。出典側の測定方法は未確認。畑の土の基準を参考にした目安
// ec: null は「基準未確認」（判定しない）
// advice の source: null は、判定をそのまま言い換えただけの文、または確認中であることを示す文
const SRC_TOKYO = '東京都 土壌診断基準 p.14';
const SRC_KEN = '農林水産省サイト掲載の県の土づくり資料（県名未確認）p.106';

// 作物に advice がないときの共通文（ブドウ・イチゴ）。施用量は書かない
const ADVICE = {
  ph: {
    low: { text: '土が酸性に傾いています。苦土石灰などの石灰資材で上げる方向です。一度に多く入れず、測り直しながら調整してください。', source: SRC_TOKYO },
    ok: { text: '適正の範囲です。今の管理を続けてください。', source: null },
    high: { text: '土がアルカリ性に傾いています。石灰資材は控えてください。下げるには、成分無調製のピートモスや硫黄華を使う方法があります。硫黄華は効くまでに日数がかかります。', source: SRC_TOKYO },
  },
  ec: {
    low: { text: '肥料分は少なめです。基準どおりの施肥でよい範囲です。', source: SRC_TOKYO },
    ok: { text: '肥料分は適正の範囲です。', source: null },
    high: { text: '肥料分が多めです。肥料を減らす方向です。1.5 mS/cm 以上は肥やけの原因になります。', source: SRC_TOKYO },
  },
};

const CROPS = {
  blueberry: {
    name: 'ブルーベリー（サザンハイブッシュ）',
    ph: { min: 4.3, max: 4.8, source: '東京農総研研報3（2008）ハイブッシュの値' },
    ec: null,
    // ブルーベリーは pH の対応を共通文（石灰をすすめる）に頼らず、3つとも必ずここに書く
    advice: {
      ph: {
        low: { text: '石灰は使わないでください。pH が低すぎるときの扱いは確認中です。気になる場合は、JA や農業改良普及センターに相談してください。', source: null },
        ok: { text: 'ブルーベリーに合った酸性の土です。今の管理を続けてください。', source: null },
        high: { text: '酸性が足りません。ピートモスやイオウ粉末で下げる方向です。ピートモスは、石灰で中和されていない「無調整」のものを選んでください。pH が高いと鉄欠乏が起きやすくなります。', source: SRC_KEN },
      },
      ec: {
        unknown: { text: 'ブルーベリーの EC の基準は、まだ確認できていません。この値での判定はしていません。', source: null },
      },
    },
  },
  grape: {
    name: 'ブドウ',
    ph: { min: 6.5, max: 7.0, source: '東京都 土壌診断基準' },
    ec: { min: 0.1, max: 0.5, source: '東京都 土壌診断基準' },
  },
  strawberry: {
    name: 'イチゴ',
    ph: { min: 5.5, max: 6.5, source: '栃木農総研報 No.90（県施肥基準2017の引用）' },
    ec: { min: 0.2, max: 0.5, source: '栃木農総研報 No.90（県施肥基準2017の引用）' },
  },
};
if (typeof module !== 'undefined') module.exports = { CROPS, ADVICE };
