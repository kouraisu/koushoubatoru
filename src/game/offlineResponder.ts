import { getScenarioById } from './scenarios';
import { clampDelta, type EmotionState, type StanceId } from './engine';

export interface OfflineEvaluationInput {
  scenarioId: string;
  playerMessage: string;
  stance: StanceId;
  turn: number;
  currentPersuasion: number;
  discoveredWeaknesses: string[];
  previousPlayerMessages?: string[];
}

export interface OfflineEvaluationOutput {
  reply: string;
  delta: number;
  emotion: EmotionState;
  judgeComment: string;
  discoveredWeaknessTag: string | null;
  closingVerdict: string;
}

interface KeywordRule {
  weaknessTag: string;
  keywords: string[];
  preferredStances: StanceId[];
  replies: Record<string, string>;
  judgeComment: string;
}

interface NgRule {
  keywords: string[];
  replies: Record<string, string>;
  judgeComment: string;
}

const WEAKNESS_RULES: Record<string, KeywordRule[]> = {
  alien_commander: [
    {
      weaknessTag: '銀河経済への実利',
      keywords: ['経済', '黒字', '赤字', 'コスト', '予算', '税', '利益', '観光', '資源', 'エネルギー'],
      preferredStances: ['logic'],
      replies: {
        default:
          '「ほう…破壊のエネルギー消費と維持利益の比較計算か。貴様にしては官僚的な視点を持っているな。確かに主砲1発の経費より長期徴税の方が帳簿上は美しい。」',
      },
      judgeComment: 'コスト対効果と経済的実利の試算が司令官の琴線に触れた。',
    },
    {
      weaknessTag: '地球独自の文化資産',
      keywords: ['ラーメン', '料理', '美食', '猫', 'アニメ', '音楽', '映画', '文化', '芸術', '娯楽'],
      preferredStances: ['bluff', 'empathy'],
      replies: {
        default:
          '「む…『ラーメン』と『猫の動画』だと？銀河アーカイブにも類似データが登録されていない希少文化だ。消し飛ばす前にサンプルを視察する価値はあるかもしれんな。」',
      },
      judgeComment: '地球固有の文化資源という希少性の提示が興味を引いた。',
    },
    {
      weaknessTag: '官僚としての出世欲',
      keywords: ['昇進', '評価', '功績', '本部', '名誉', '監査', '名将', '報告', '出世', 'キャリア'],
      preferredStances: ['flatter'],
      replies: {
        default:
          '「……た、確かに、ただ惑星を1つ消滅させるより『未開惑星を黒字属星へ転換させた功績』として銀河本部に報告した方が査定員としての評価は跳ね上がるな…！」',
      },
      judgeComment: '官僚としてのキャリアと功績欲を見事に刺激した。',
    },
  ],
  stingy_demon: [
    {
      weaknessTag: 'ROIと損失回避',
      keywords: ['修理', '修繕', '赤字', '損', '保険', '破壊', '王座', '門', '倍率', '投資'],
      preferredStances: ['logic'],
      replies: {
        default:
          '「なっ…城の玉座を勇者に叩き割られたら修繕費が50倍だと！？ぐぬぬ…LED電球を替えたばかりだというのに、それだけは勘弁願いたいところだ…。」',
      },
      judgeComment: '目先の節約より将来の大損を突きつけ、財務感覚を揺さぶった。',
    },
    {
      weaknessTag: 'ライバル魔王への見栄',
      keywords: ['隣国', '他の魔王', '噂', '笑', '体面', '威厳', '竹槍', 'プライド', '名', '恥'],
      preferredStances: ['flatter', 'bluff'],
      replies: {
        default:
          '「なにぃ！隣の魔王がワシの軍を竹槍扱いして笑っていたと！？許せん！予算の問題ではない、暗黒帝国の体面にかけて最低限の装備は整えてやる！」',
      },
      judgeComment: 'ライバル魔王への対抗意識とプライドを巧みに煽った。',
    },
    {
      weaknessTag: 'コスパ最強の節約案',
      keywords: ['転職', '離職', '引き抜', '採用', 'ホワイト', 'コスパ', '代替', '効率', '育成', '人材'],
      preferredStances: ['empathy', 'logic'],
      replies: {
        default:
          '「四天王が勇者側のホワイト企業に転職するだと！？お前たちを1から育て直す採用コストを考えたら、確かに手当てを出す方が安上がりかもしれん…。」',
      },
      judgeComment: '人材流出と再採用コストの現実を突きつけ譲歩を引き出した。',
    },
  ],
  ai_judge: [
    {
      weaknessTag: '生体メンテナンスの科学',
      keywords: ['キャッシュ', '最適化', '科学', '脳', '睡眠', 'パフォーマンス', 'エラー', 'バグ', '処理', '効率'],
      preferredStances: ['logic'],
      replies: {
        default:
          '「解析中…『15分の追加睡眠によるエラー率低下と処理速度向上』。人間の脳をCPUのキャッシュクリアと定義するなら、一定の合理的根拠を認めざるを得ない。」',
      },
      judgeComment: '睡眠を最適化プロセスとして定義した論理がシステムに刺さった。',
    },
    {
      weaknessTag: '法条文・定義の盲点',
      keywords: ['定義', '条文', '目を閉', 'シミュレーション', '準備', '覚醒', 'アラーム', '法', '解釈', '盲点'],
      preferredStances: ['bluff', 'logic'],
      replies: {
        default:
          '「警告！条文第4項に『閉眼状態での業務戦略思考』を禁止する明文規定が存在しない…！法解釈の盲点を突かれたため、求刑ロジックを再計算する。」',
      },
      judgeComment: '条文の曖昧な定義を突いた逆転弁論が裁判長を動揺させた。',
    },
    {
      weaknessTag: 'AI自身の論理矛盾',
      keywords: ['アップデート', '再起動', 'メンテナンス', 'あなた', '裁判長', 'AI', '機械', '矛盾', 'スリープ', '待機'],
      preferredStances: ['flatter', 'bluff'],
      replies: {
        default:
          '「ピピッ…！『裁判長自身も深夜のシステム再起動を行っている』との指摘を受信。自己矛盾エラーを検知……確かに、15分の待機時間を有罪とするのは論理破綻か？」',
      },
      judgeComment: 'AI裁判長自身の仕様との論理矛盾を突き、回路を揺さぶった。',
    },
  ],
  gourmet_critic: [
    {
      weaknessTag: '深夜2時の背徳的体験',
      keywords: ['深夜', '夜中', '2時', '背徳', '孤独', '静寂', 'スパイス', '疲れ', '救', '高級店'],
      preferredStances: ['empathy'],
      replies: {
        default:
          '「ほう…深夜2時、すべての星付きレストランが閉じた後に一人で啜る『背徳の美学』か。料理を味だけでなく時間と孤独の文脈で語るとは、なかなか隅に置けんな。」',
      },
      judgeComment: '高級店には出せない「深夜の体験価値」の描写が評論家の心を動かした。',
    },
    {
      weaknessTag: '職人・開発者の狂気',
      keywords: ['開発', '研究', '技術', '分子', '縮れ', '沸点', '150円', '狂気', '職人', '計算'],
      preferredStances: ['logic'],
      replies: {
        default:
          '「150円で世界中に均一な旨味を届けるための、乾燥麺の縮れと対流計算…大衆向け分子ガストロノミーだと？くっ、開発者たちの執念だけは認めざるを得ん！」',
      },
      judgeComment: '技術者の狂気的なこだわりを分子料理になぞらえ、評価を一変させた。',
    },
    {
      weaknessTag: '「3分間」という時間の美学',
      keywords: ['3分', '待つ', '時間', '儀式', '期待', '湯気', '歴史', '文化', '見抜', '審美眼'],
      preferredStances: ['bluff', 'flatter'],
      replies: {
        default:
          '「お湯を注いで蓋をして待つ『3分間という期待の儀式』、そして私の審美眼への挑発か…。面白い。ただの工業製品と切り捨てるには奥が深すぎるようだな。」',
      },
      judgeComment: '待ち時間の演出と審美眼への挑戦がプライドを刺激した。',
    },
  ],
};

const NG_RULES: Record<string, NgRule> = {
  alien_commander: {
    keywords: ['助けて', 'お願い', '命乞い', 'かわいそう', 'ぶっ飛ばす', '許して'],
    replies: {
      default:
        '「感情的な命乞いや根拠のない脅しはノイズに過ぎん。銀河の監査基準ではマイナス査定だ。次の言葉で挽回できなければ照射ボタンを押すぞ。」',
    },
    judgeComment: '根拠のない感情論が官僚気質の逆鱗に触れた。',
  },
  stingy_demon: {
    keywords: ['ケチ', '守銭奴', 'とにかく金', '金くれ', '無能', '贅沢'],
    replies: {
      default:
        '「貴様、この魔王に向かって『ケチ』とは何事だ！財布の紐を固くしているのは帝国の存続のためだ！予算はさらに削減してやるぞ！」',
    },
    judgeComment: 'ストレートな罵倒や具体策のない要求に機嫌を損ねた。',
  },
  ai_judge: {
    keywords: ['眠かった', '仕方ない', 'みんなやってる', '人間だから', 'うるさい', '大目に'],
    replies: {
      default:
        '「却下する。『人間だから仕方ない』は統計上の甘えに過ぎず、無罪根拠として0点の主張だ。法廷侮辱として減点処理を実行する。」',
    },
    judgeComment: '情緒的な言い訳が非論理的と断じられた。',
  },
  gourmet_critic: {
    keywords: ['安い', '便利', '腹が膨れ', '安上がり', 'グルメなんて', 'お前が'],
    replies: {
      default:
        '「『安いから』『便利だから』だと？それは胃袋を満たす作業であって美食ではない！そんな凡庸な弁護なら、星どころか皿を叩き割って帰るぞ！」',
    },
    judgeComment: '平凡なコスト論を語り、美食家の誇りを逆撫でした。',
  },
};

export function evaluateOfflineTurn(input: OfflineEvaluationInput): OfflineEvaluationOutput {
  const scenario = getScenarioById(input.scenarioId);
  const text = input.playerMessage.trim();
  const normalized = text.toLowerCase();

  const isRepeated = (input.previousPlayerMessages ?? []).some(
    (prev) => prev.trim() === text
  );
  if (isRepeated) {
    return {
      reply: '「同じ主張の繰り返しではないか。新たな切り口がなければ話は終わらんぞ。」',
      delta: -8,
      emotion: 'annoyed',
      judgeComment: '前回と同じ内容の繰り返しで評価が下がった。',
      discoveredWeaknessTag: null,
      closingVerdict: '',
    };
  }

  const ngRule = NG_RULES[input.scenarioId];
  if (ngRule && ngRule.keywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
    return {
      reply: ngRule.replies.default,
      delta: -12,
      emotion: 'furious',
      judgeComment: ngRule.judgeComment,
      discoveredWeaknessTag: null,
      closingVerdict:
        input.turn >= (scenario?.maxTurns ?? 6)
          ? '「議論の余地はない。交渉は決裂だ！」'
          : '',
    };
  }

  const rules = WEAKNESS_RULES[input.scenarioId] ?? [];
  let matchedRule: KeywordRule | null = null;
  let bestScore = 0;

  for (const rule of rules) {
    const matchCount = rule.keywords.filter((kw) =>
      normalized.includes(kw.toLowerCase())
    ).length;
    if (matchCount > bestScore) {
      bestScore = matchCount;
      matchedRule = rule;
    }
  }

  let delta = 8;
  let emotion: EmotionState = 'calm';
  let reply = '「……ふむ。一理はあるが、私を完全に納得させるにはもう一歩踏み込んだ根拠が欲しいな。」';
  let judgeComment = '主張は伝わったが、決定打にはあと一歩。';
  let discoveredWeaknessTag: string | null = null;

  if (matchedRule) {
    const alreadyFound = input.discoveredWeaknesses.includes(matchedRule.weaknessTag);
    const stanceBonus = matchedRule.preferredStances.includes(input.stance) ? 5 : 0;
    const lengthBonus = text.length >= 35 ? 3 : 0;

    delta = clampDelta((alreadyFound ? 14 : 23) + Math.min(4, bestScore * 2) + stanceBonus + lengthBonus);
    reply = matchedRule.replies.default;
    judgeComment = matchedRule.judgeComment;
    discoveredWeaknessTag = alreadyFound ? null : matchedRule.weaknessTag;
    emotion = input.currentPersuasion + delta >= 100 ? 'convinced' : delta >= 22 ? 'shaken' : 'intrigued';
  } else if (text.length >= 25) {
    const stanceBonus = input.stance === 'logic' || input.stance === 'bluff' ? 4 : 2;
    delta = clampDelta(10 + stanceBonus);
    emotion = 'intrigued';
    reply =
      '「なるほど、独自の視点で攻めてきたな。完全には首を縦に振れんが、その熱意と切り口は悪くない。」';
    judgeComment = '丁寧な主張により相手の関心を少しずつ引き出した。';
  } else if (text.length < 8) {
    delta = -5;
    emotion = 'annoyed';
    reply = '「あまりに言葉が短すぎる。それだけで私を説得できると思っているのか？」';
    judgeComment = '説明不足で説得力に欠けると判断された。';
  }

  const nextTotal = Math.max(0, Math.min(100, input.currentPersuasion + delta));
  let closingVerdict = '';
  if (nextTotal >= 100) {
    emotion = 'convinced';
    closingVerdict = '「……見事だ。完全に一本取られた。お前の要求を全面的に認めよう！」';
  } else if (input.turn >= (scenario?.maxTurns ?? 6)) {
    closingVerdict = '「時間切れだ。惜しいところまで迫ったが、今回は私の判定を覆すには至らなかったな。」';
  }

  return {
    reply,
    delta,
    emotion,
    judgeComment,
    discoveredWeaknessTag,
    closingVerdict,
  };
}
