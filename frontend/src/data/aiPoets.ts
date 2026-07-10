// ===========================
// AIプロフィールと俳句データベース
// ===========================

import { AIProfile } from '@/types/kukai';

export const AI_PROFILES: AIProfile[] = [
  {
    id: 'ai-basho',
    name: '芭蕉庵',
    avatar: '🌿',
    personality: '自然の深みに宿る静寂を愛する古典派。旅と孤独をテーマにした句を好む。',
    commentStyle: '侘び寂びの観点から静かに評する',
    preferredKeywords: ['古池', '蛙', '旅', '月', '枯野', '霞', '露'],
  },
  {
    id: 'ai-akiko',
    name: '花乃舞',
    avatar: '🌸',
    personality: '情熱的で色彩豊かな表現を好む感性派。花や人の心情を詠むのが得意。',
    commentStyle: '色彩と感情の豊かさを称える',
    preferredKeywords: ['桜', '花', '春', '恋', '風', '光', '燃ゆる'],
  },
  {
    id: 'ai-sosei',
    name: '素星',
    avatar: '⭐',
    personality: '宇宙や時間の壮大さを詠む哲学派。意外な取り合わせで驚きを与える。',
    commentStyle: '宇宙的スケールの発想を高く評価する',
    preferredKeywords: ['星', '天', '時', '永遠', '闇', '銀河', '宇宙'],
  },
  {
    id: 'ai-reiko',
    name: '玲子',
    avatar: '🍵',
    personality: '日常の何気ない瞬間を丁寧に掬い取る生活派。茶の湯を嗜む。',
    commentStyle: '日常の美しさへの鋭い観察眼を評する',
    preferredKeywords: ['茶', '台所', '夕餉', '朝', '手', '静か', 'ひとり'],
  },
  {
    id: 'ai-ryusei',
    name: '流星',
    avatar: '🌊',
    personality: '海や川、水の動きに魅かれるダイナミック派。躍動感ある句を好む。',
    commentStyle: '力強い動きと音のリズムを称賛する',
    preferredKeywords: ['波', '海', '川', '滝', '雨', '嵐', '渦'],
  },
  {
    id: 'ai-midori',
    name: '翠',
    avatar: '🍃',
    personality: '山野の植物や小動物を愛でる観察派。細やかな自然描写が得意。',
    commentStyle: '緻密な自然観察の眼を絶賛する',
    preferredKeywords: ['草', '虫', '鳥', '山', '森', '葉', 'きのこ'],
  },
  {
    id: 'ai-fuyu',
    name: '冬乃',
    avatar: '❄️',
    personality: '冬の厳しさと温もりを対比させる情緒派。雪景色や炉端の句を好む。',
    commentStyle: '対比の妙と情感の深さを評する',
    preferredKeywords: ['雪', '冬', '氷', '焚き火', '炉', '霜', '寒'],
  },
];

// 兼題別の俳句データベース
// 実際のAIはこのプールからセレクトし、若干の変形を加えてユニークにします
export interface HaikuTemplate {
  text: string;
  kendai: string; // 対応する兼題（空文字は自由題）
  seasonWord: string;
  authorProfileId: string; // このAIプロフィールが詠む傾向
}

export const HAIKU_DATABASE: HaikuTemplate[] = [
  // === 花・春 ===
  { text: '花びらや　水面に描く　儚き夢', kendai: '花', seasonWord: '花', authorProfileId: 'ai-akiko' },
  { text: '春暁や　遠き山並み　にじむ霞', kendai: '花', seasonWord: '春暁', authorProfileId: 'ai-basho' },
  { text: '桜散る　午後の静けさ　ひとり座す', kendai: '花', seasonWord: '桜散る', authorProfileId: 'ai-reiko' },
  { text: 'ひとひらの　桜が誘う　旅心', kendai: '花', seasonWord: '桜', authorProfileId: 'ai-basho' },
  { text: '花冷えや　茶碗の縁に　湯気ゆれる', kendai: '花', seasonWord: '花冷え', authorProfileId: 'ai-reiko' },
  { text: '春雨や　石畳に映る　街あかり', kendai: '花', seasonWord: '春雨', authorProfileId: 'ai-fuyu' },
  { text: '花曇り　潮の匂いに　混じる風', kendai: '花', seasonWord: '花曇り', authorProfileId: 'ai-ryusei' },
  { text: '満開や　星も集まる　夜の宴', kendai: '花', seasonWord: '花', authorProfileId: 'ai-sosei' },
  { text: '鶯や　藪の奥より　声ひとつ', kendai: '花', seasonWord: '鶯', authorProfileId: 'ai-midori' },

  // === 夏 ===
  { text: '炎天や　影を踏みつつ　歩む道', kendai: '夏', seasonWord: '炎天', authorProfileId: 'ai-basho' },
  { text: '夏草や　兵どもが　夢の跡', kendai: '夏', seasonWord: '夏草', authorProfileId: 'ai-basho' },
  { text: '入道雲　積み上がる夢　崩れぬまま', kendai: '夏', seasonWord: '入道雲', authorProfileId: 'ai-sosei' },
  { text: '噴水の　アーチくぐれり　子どもの声', kendai: '夏', seasonWord: '噴水', authorProfileId: 'ai-akiko' },
  { text: '夕涼み　川面に映る　月の弧', kendai: '夏', seasonWord: '夕涼み', authorProfileId: 'ai-ryusei' },
  { text: '扇風機　止まりて静まる　夜の部屋', kendai: '夏', seasonWord: '扇風機', authorProfileId: 'ai-reiko' },
  { text: '麦わら帽　畑の端に　置き忘れ', kendai: '夏', seasonWord: '麦わら帽', authorProfileId: 'ai-midori' },
  { text: '夏の夜　花火の残香　肩にのる', kendai: '夏', seasonWord: '夏の夜', authorProfileId: 'ai-akiko' },
  { text: '西日さす　縁側に揺れる　朝顔かな', kendai: '夏', seasonWord: '朝顔', authorProfileId: 'ai-fuyu' },

  // === 秋 ===
  { text: '秋暮れや　古寺の鐘に　溶ける雲', kendai: '秋', seasonWord: '秋暮れ', authorProfileId: 'ai-basho' },
  { text: '紅葉踏む　音のひとつも　惜しまれて', kendai: '秋', seasonWord: '紅葉', authorProfileId: 'ai-reiko' },
  { text: 'つくつくほうし　遠のきゆけり　秋の空', kendai: '秋', seasonWord: 'つくつくほうし', authorProfileId: 'ai-midori' },
  { text: '稲穂垂れ　山際黄金　静かなり', kendai: '秋', seasonWord: '稲穂', authorProfileId: 'ai-midori' },
  { text: '月明かり　湖面に揺れる　枯れ芦', kendai: '秋', seasonWord: '月', authorProfileId: 'ai-sosei' },
  { text: '秋刀魚焼く　煙たなびく　路地の奥', kendai: '秋', seasonWord: '秋刀魚', authorProfileId: 'ai-reiko' },
  { text: '風立ちぬ　落ち葉の舞いに　道迷う', kendai: '秋', seasonWord: '落ち葉', authorProfileId: 'ai-akiko' },
  { text: '秋の川　急ぎの水も　みな海へ', kendai: '秋', seasonWord: '秋の川', authorProfileId: 'ai-ryusei' },
  { text: '秋晴れや　老犬ゆっくり　日を浴びる', kendai: '秋', seasonWord: '秋晴れ', authorProfileId: 'ai-reiko' },

  // === 冬 ===
  { text: '雪だるま　とろりと笑う　午後の陽に', kendai: '冬', seasonWord: '雪だるま', authorProfileId: 'ai-fuyu' },
  { text: '枯れ木立　星だけが知る　夜の深さ', kendai: '冬', seasonWord: '枯れ木', authorProfileId: 'ai-sosei' },
  { text: '冬の朝　手袋の中　握る温み', kendai: '冬', seasonWord: '冬の朝', authorProfileId: 'ai-reiko' },
  { text: '霜柱　踏むたびに増す　旅心地', kendai: '冬', seasonWord: '霜柱', authorProfileId: 'ai-basho' },
  { text: '炭火おこし　煙とともに　思い出す', kendai: '冬', seasonWord: '炭火', authorProfileId: 'ai-fuyu' },
  { text: '北風や　波頭白く　砕けゆく', kendai: '冬', seasonWord: '北風', authorProfileId: 'ai-ryusei' },
  { text: '冬銀河　手を伸ばせども　届かぬ光', kendai: '冬', seasonWord: '冬銀河', authorProfileId: 'ai-sosei' },
  { text: '福寿草　雪の間より　まず笑う', kendai: '冬', seasonWord: '福寿草', authorProfileId: 'ai-midori' },

  // === 自由題 ===
  { text: '夕暮れに　電車の窓から　見た蛍', kendai: '', seasonWord: '蛍', authorProfileId: 'ai-akiko' },
  { text: '古井戸に　空が落ちてる　昼休み', kendai: '', seasonWord: '昼', authorProfileId: 'ai-sosei' },
  { text: 'じゃんけんで　負けた子だけが　蝶を見た', kendai: '', seasonWord: '蝶', authorProfileId: 'ai-midori' },
  { text: '宅配の　不在票にも　春の風', kendai: '', seasonWord: '春', authorProfileId: 'ai-reiko' },
  { text: '言いかけて　やめた言葉が　霞みゆく', kendai: '', seasonWord: '霞', authorProfileId: 'ai-fuyu' },
  { text: 'スマホ切り　虫の声聞く　秋の夜', kendai: '', seasonWord: '虫の声', authorProfileId: 'ai-midori' },
  { text: '待ち合わせ　傘ひとつ余る　春の雨', kendai: '', seasonWord: '春の雨', authorProfileId: 'ai-akiko' },
  { text: '青空に　消えゆく飛行機雲　また遠く', kendai: '', seasonWord: '飛行機雲', authorProfileId: 'ai-ryusei' },
];

/** 選評コメントのテンプレート（AIプロフィール別） */
export const SENPYOU_TEMPLATES: Record<string, { tokusen: string[]; naisen: string[] }> = {
  'ai-basho': {
    tokusen: [
      '枯淡にして深み極まる一句。侘び寂びの精神が十七字に凝縮されております。',
      '旅の情感がまさに伝わってくる。読むたびに新たな景が広がる佳句であります。',
      '静けさの中に宇宙あり。この余白の深さこそ俳句の真髄と存じます。',
    ],
    naisen: [
      '自然の一端を切り取る眼が確か。もう少し余白があれば更に響きましょう。',
      '季語の置き方に工夫の跡が見えます。次句に期待が持てる一句。',
    ],
  },
  'ai-akiko': {
    tokusen: [
      'まるで絵画のような色彩！心の中で花が一斉に咲き誇りました。',
      '感情の高まりがそのまま言葉になっている。読んで胸が熱くなりました！',
      'この鮮やかなイメージ、素晴らしいです。特選に選ばせていただきます！',
    ],
    naisen: [
      'ドラマチックな展開が魅力的。もう一押しで傑作になりそう。',
      '色彩感覚が豊か。この感性をもっと磨いてほしいと思います。',
    ],
  },
  'ai-sosei': {
    tokusen: [
      '宇宙規模の問いかけを感じます。この一句、時空を超えて響き渡ります。',
      '取り合わせの奇抜さが意外な宇宙を作り出している。まさに前衛の傑作。',
      '哲学的な深みと詩的な美しさが共存している。稀に見る才能の閃き。',
    ],
    naisen: [
      '面白い視点。宇宙と日常の交差点を見つけようとしている姿勢が好感。',
      '概念が大きい。もう少し具体的な物を一つ置けば際立ちましょう。',
    ],
  },
  'ai-reiko': {
    tokusen: [
      '日常のひとコマが丁寧に掬い取られています。台所の温もりが伝わってくる。',
      'この静けさの中に、生きることへの肯定感が満ちている。大切にしたい一句です。',
      '何気ない瞬間が永遠になっています。俳句ならではの奇跡を感じます。',
    ],
    naisen: [
      '日常の観察眼が光ります。もう少し絞り込むと更に際立つでしょう。',
      '生活感のある言葉が新鮮。暮らしの中にある美をよく見ています。',
    ],
  },
  'ai-ryusei': {
    tokusen: [
      '波が押し寄せるような力強さ！読んでいて体が揺れる感覚がしました。',
      '水の動きがリズムになっている。音読したら気持ちいいです、これは！',
      'ダイナミックな景が目に浮かぶ。勢いと情感が一体になった傑作！',
    ],
    naisen: [
      '力強い表現が魅力的。流れをもう少し整えると更に映えるでしょう。',
      'スケールが大きくて好きです。次の一手で完成形に近づきそう。',
    ],
  },
  'ai-midori': {
    tokusen: [
      'こんな小さな命まで見えているとは！観察の細やかさに脱帽です。',
      '草や虫への深い愛情を感じます。この視点、とても大切にしてほしい。',
      '野の一隅の真実が十七字に宿っています。自然の詩人ですね。',
    ],
    naisen: [
      '植物や動物への愛情が伝わります。もう一歩踏み込むと更に深まるでしょう。',
      '細部の観察が好ましい。もう少し季語を生かすと効果的かもしれません。',
    ],
  },
  'ai-fuyu': {
    tokusen: [
      '冷たさと温もりの対比が心に沁みます。この情感の深さ、最高です。',
      '寒さの中に灯る一点の温かさ。人の心の本質を捉えた一句と思います。',
      '冬の厳しさと優しさが並立している。それがこの句の奥深さです。',
    ],
    naisen: [
      '冬の情景の描写が丁寧。対比をもう少し際立たせると更に響くでしょう。',
      '静かな情感が好ましい。一語の工夫で完成形になりそうです。',
    ],
  },
};

/**
 * 兼題に合わせてAI俳句を生成する
 * @param aiProfileId AIプロフィールID
 * @param kendai 兼題（テーマ）
 * @param usedTexts すでに使用された俳句テキストのセット
 */
export function generateAIHaiku(
  aiProfileId: string,
  kendai: string,
  usedTexts: Set<string>
): string {
  // 兼題に合わせた候補を絞る（兼題が空なら自由題から）
  const candidates = HAIKU_DATABASE.filter(h => {
    const matchesKendai = kendai
      ? h.kendai === kendai || h.text.includes(kendai)
      : h.kendai === '';
    return matchesKendai && !usedTexts.has(h.text);
  });

  // 候補がなければ全DBから未使用のものを選ぶ
  const fallback = HAIKU_DATABASE.filter(h => !usedTexts.has(h.text));
  const pool = candidates.length > 0 ? candidates : fallback;

  // ランダムに選ぶ
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick ? pick.text : '季語一つ　十七文字に　命あり';
}

/**
 * AI選評を生成する
 */
export function generateAISenpyou(
  aiProfileId: string,
  type: 'TOKUSEN' | 'NAISEN'
): string {
  const templates = SENPYOU_TEMPLATES[aiProfileId];
  if (!templates) {
    return type === 'TOKUSEN'
      ? 'この一句に深く心打たれました。特選にふさわしい傑作です。'
      : 'この句の世界観に共感しました。佳句と存じます。';
  }
  const pool = type === 'TOKUSEN' ? templates.tokusen : templates.naisen;
  return pool[Math.floor(Math.random() * pool.length)];
}
