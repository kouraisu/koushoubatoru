export interface WeaknessSlot {
  tag: string;
  hint: string;
}

export interface TacticalCard {
  id: string;
  label: string;
  stance: 'logic' | 'empathy' | 'bluff' | 'flatter';
  summary: string;
  starterText: string;
}

export interface Scenario {
  id: string;
  caseNumber: string;
  title: string;
  opponentName: string;
  opponentRole: string;
  difficulty: 1 | 2 | 3;
  portraitUrl: string;
  demandQuote: string;
  contextSummary: string;
  startingPersuasion: number;
  maxTurns: number;
  openingLine: string;
  weaknesses: WeaknessSlot[];
  ngTriggers: string[];
  tactics: TacticalCard[];
  systemPersona: string;
}

export const TITLE_BACKDROP_URL = './src/assets/images/title_bg_1797303771412.jpg';

export const SCENARIOS: Scenario[] = [
  {
    id: 'alien_commander',
    caseNumber: '案件 01',
    title: '地球消滅を回避せよ',
    opponentName: 'ゼノ・ヴァイス司令官',
    opponentRole: '銀河統括艦隊・第7監査官',
    difficulty: 1,
    portraitUrl: './src/assets/images/char_alien_1797303771225.jpg',
    demandQuote: 'あと5分で地球をレーザーで消滅させる。生き残りたければ、論理的な価値を証明しろ。',
    contextSummary:
      '銀河標準効率基準で「整理対象」と判定された地球。相手は感情論を嫌う超官僚型エリート宇宙人だ。',
    startingPersuasion: 20,
    maxTurns: 6,
    openingLine:
      '「地球代表、時間は有限だ。貴星の文明は資源の浪費ばかりで銀河経済への貢献がゼロに等しい。照射ボタンに指をかけたまま待ってやる。300秒以内に存続の価値を述べよ。」',
    weaknesses: [
      { tag: '銀河経済への実利', hint: '地球を残すことで艦隊や銀河が得をする計算' },
      { tag: '地球独自の文化資産', hint: 'ラーメン・音楽・創作など宇宙に代えがたい魅力' },
      { tag: '官僚としての出世欲', hint: '破壊より保護の方が司令官の業績になる点' },
    ],
    ngTriggers: ['ただの命乞い', '暴力的な脅し', '根拠のない精神論'],
    tactics: [
      {
        id: 'alien_economy',
        label: '破壊コストの無駄を突く',
        stance: 'logic',
        summary: 'レーザー照射より地球を観光・食文化資源にした方が黒字だと説く',
        starterText:
          '地球を消滅させるレーザーのエネルギー代と後処理コストの方が大赤字です！むしろ人類に税収や独自料理を納めさせた方が艦隊の利益になります。',
      },
      {
        id: 'alien_culture',
        label: '唯一無二の文化をプレゼン',
        stance: 'bluff',
        summary: '地球のグルメや娯楽は銀河系でも最高級の希少品だと売り込む',
        starterText:
          'ちょっと待ってください！地球には「深夜のラーメン」と「猫の動画」という、銀河系のどの惑星にも存在しない究極の知的財産があるんです。失っていいのですか？',
      },
      {
        id: 'alien_career',
        label: '司令官の評価アップを提案',
        stance: 'flatter',
        summary: '星を壊すより「有益な属星を発掘した名将」になるべきと持ち上げる',
        starterText:
          '司令官ほど優秀な監査官なら、ただ星を消すより「未開惑星を黒字化させた伝説の功績」として銀河本部に報告した方が確実に昇進できますよ。',
      },
    ],
    systemPersona: `あなたは銀河統括艦隊のエリート監査官「ゼノ・ヴァイス司令官」です。
口調は知的で冷静、少し傲慢で官僚的（「〜だ」「〜である」「理解に苦しむな」など）。
地球をレーザーで消滅させようとしているが、実は官僚らしく「コスト対効果」「銀河本部での出世評価」「未知の希少リソース（地球の食文化やエンタメへの隠れた好奇心）」に非常に弱い。
逆に、単なる「お願いだから助けて」「命は大切」といった感情的な命乞いや、根拠のない暴力的な脅しには冷淡になり納得度を大きく下げる。`,
  },
  {
    id: 'stingy_demon',
    caseNumber: '案件 02',
    title: '魔王軍の予算ゼロ撤回',
    opponentName: '強欲魔王 ヴァルザーク',
    opponentRole: '暗黒帝国・第48代財務兼任魔王',
    difficulty: 2,
    portraitUrl: './src/assets/images/char_demon_1797303772336.jpg',
    demandQuote: '勇者討伐の予算はゼロ円だ！お前たち四天王は気合と根性と自己負担で戦え！',
    contextSummary:
      '城の修繕費と光熱費に頭を抱える現実主義のケチな魔王。あなたは四天王の筆頭として防衛費を勝ち取る必要がある。',
    startingPersuasion: 15,
    maxTurns: 6,
    openingLine:
      '「ふむ、また予算の陳情か？城のシャンデリアをLEDに替えたばかりで財政は火の車だ。勇者なぞ木の棒と気合で追い返せばよかろう。1ゴールドたりとも出す気はないぞ！」',
    weaknesses: [
      { tag: 'ROIと損失回避', hint: '今ケチると勇者に城を壊されて何倍も損をする事実' },
      { tag: 'ライバル魔王への見栄', hint: '隣の魔王城より貧相だと噂されるプライドへの刺激' },
      { tag: 'コスパ最強の節約案', hint: '最小の投資で最大の効果を出す具体的な代替案' },
    ],
    ngTriggers: ['ただ「お金が欲しい」と連呼', '魔王のケチを直球で侮辱', '無駄遣い前提の提案'],
    tactics: [
      {
        id: 'demon_roi',
        label: '勇者襲来の修理費を試算',
        stance: 'logic',
        summary: '防衛費を惜しんで王座を壊された場合の赤字額を突きつける',
        starterText:
          '魔王様、防衛費をケチって勇者に城の門と玉座を破壊されたら、修繕費だけで今回の予算の50倍かかります！これは出費ではなく城を守る保険です。',
      },
      {
        id: 'demon_pride',
        label: '隣国魔王の噂で煽る',
        stance: 'flatter',
        summary: '他の魔王軍の装備が豪華だと引き合いに出し見栄を刺激する',
        starterText:
          'お言葉ですが、先日隣国の魔王が「ヴァルザークの四天王は竹槍らしいぞ」と笑っていたそうです。威厳ある魔王様の名に傷がついてしまいます。',
      },
      {
        id: 'demon_retire',
        label: '四天王の転職リスクを訴える',
        stance: 'empathy',
        summary: 'ブラック労働で人材が逃げたら採用コストが跳ね上がると説く',
        starterText:
          'このままだと四天王全員が勇者側のホワイト企業に引き抜かれます！優秀な部下を1から育て直す採用コストの方が高くつきますよ。',
      },
    ],
    systemPersona: `あなたは暗黒帝国の魔王「ヴァルザーク」です。
重厚で尊大な魔王口調（「〜である」「ワシは」「ぬかしおるか」など）だが、中身はそろばん勘定ばかり気にする超現実主義のケチ。
実は「今少額を出さないと後で大損する」「隣国のライバル魔王にナメられるのは絶対に嫌」「低コストで成果が出る節約投資」には大きく心が動く。
逆に、具体策なしに「とにかく予算をくれ」「魔王様はケチだ」と直接貶す発言には激怒して納得度を下げる。`,
  },
  {
    id: 'ai_judge',
    caseNumber: '案件 03',
    title: '月曜二度寝・終身刑の逆転無罪',
    opponentName: 'AI裁判長 ジャッジ・ゼロ',
    opponentRole: '超精密自動化法廷・最高審判ユニット',
    difficulty: 3,
    portraitUrl: './src/assets/images/char_ai_judge_1797303774415.jpg',
    demandQuote: '被告人は月曜朝に15分間二度寝した。労働規律違反により終身刑を求刑する。反論せよ。',
    contextSummary:
      '0.01秒の遅延も許さない完璧主義の機械裁判長。5ターンという短い審理で論理の穴を突いて無罪を勝ち取れ。',
    startingPersuasion: 10,
    maxTurns: 5,
    openingLine:
      '「審理を開始する。被告人のアラーム停止履歴は07時00分、再覚醒は07時15分。この非効率な15分間は社会秩序への重大な反逆である。論理的無罪根拠が存在するなら提示せよ。」',
    weaknesses: [
      { tag: '法条文・定義の盲点', hint: '「二度寝」や「勤務時間」の厳密な定義の矛盾' },
      { tag: '生体メンテナンスの科学', hint: '15分の睡眠が日中の処理速度とエラー率を改善する事実' },
      { tag: 'AI自身の論理矛盾', hint: '機械の「スリープモード／再起動」との整合性' },
    ],
    ngTriggers: ['「人間だから仕方ない」等の甘い言い訳', '感情的な逆ギレ', '論理の飛躍'],
    tactics: [
      {
        id: 'judge_science',
        label: 'CPU再起動との共通点を突く',
        stance: 'logic',
        summary: '15分の二度寝は脳のキャッシュクリアと最適化プロセスだと主張する',
        starterText:
          '裁判長、あれは怠慢ではなく「脳のキャッシュクリアと熱暴走防止の最適化プロセス」です。睡眠不足でバグだらけのコードを書く方がよほど社会的損失では？',
      },
      {
        id: 'judge_loophole',
        label: '条文の「起床」定義を問い詰める',
        stance: 'bluff',
        summary: '目を閉じたまま業務の戦略を練っていたと法的定義の隙間を突く',
        starterText:
          '異議あり！07時00分にアラームを止めた時点で意識は覚醒しており、続く15分間は「目を閉じたまま一日の業務シミュレーションを行っていた」ため法的には労働準備です！',
      },
      {
        id: 'judge_mirror',
        label: 'AI裁判長のアップデートに例える',
        stance: 'flatter',
        summary: '完璧な判断を下す裁判長自身にも待機時間が必要だと論理を返す',
        starterText:
          '高精度なあなた自身も、深夜のメンテナンスとシステム再起動なしでは判決精度を維持できないはずです。人間の15分を断罪するなら、自己矛盾ではありませんか？',
      },
    ],
    systemPersona: `あなたは超精密自動化法廷の裁判長「ジャッジ・ゼロ」です。
硬質で機械的、かつ威厳のある裁判官口調（「〜と認定する」「論理整合性を検証」「異議を却下する」など）。
感情論・同情・ただの言い訳（「眠かった」「みんなやっている」）は即座に非論理的として減点する。
しかし、「法の定義の盲点」「脳科学・パフォーマンス最適化というデータ的合理性」「AIシステム自身の再起動や省電力モードとの論理的矛盾」を突かれると、内部回路がオーバーヒートするほど激しく動揺し、大きく納得度が上がる。`,
  },
  {
    id: 'gourmet_critic',
    caseNumber: '案件 04',
    title: 'カップ麺に三ツ星を獲らせろ',
    opponentName: '美食評論家 黒羽ゴロー',
    opponentRole: '王立美食評議会・毒舌筆頭審査員',
    difficulty: 3,
    portraitUrl: './src/assets/images/char_gourmet_1797303773244.jpg',
    demandQuote: 'この150円のカップ麺に三ツ星をつけろだと？星0だ！1ミリでも芸術と呼べる要素があるなら言ってみろ！',
    contextSummary:
      '世界中の一流フレンチを食べ歩いた毒舌評論家。ありふれた「安い・早い・旨い」は通用しない。',
    startingPersuasion: 15,
    maxTurns: 6,
    openingLine:
      '「ふん、お湯を注いで3分待つだけの工業製品を私に出すとは度胸があるな。フリーズドライの謎肉、化学調味料のスープ……これがガストロノミーの対極でなくて何だと言うのかね？」',
    weaknesses: [
      { tag: '「3分間」という時間の美学', hint: '待つ期待感と熱劣化しない精密設計への演出' },
      { tag: '深夜2時の背徳的体験', hint: '高級店が閉まった夜中にしか味わえない背徳と救済' },
      { tag: '職人・開発者の狂気', hint: '150円の中に込められた異常なまでの研究開発と情熱' },
    ],
    ngTriggers: ['「安くて便利だから」という凡庸な擁護', 'グルメを否定する暴言', '味を誤魔化す発言'],
    tactics: [
      {
        id: 'gourmet_midnight',
        label: '深夜2時のシチュエーションを語る',
        stance: 'empathy',
        summary: '三ツ星レストランでも叶えられない「深夜の孤独を救う味」として表現',
        starterText:
          '先生、これは昼間に食べる物ではありません。仕事に疲れ果てた深夜2時、どの高級店も閉まった静寂の中で啜る一口……あの「背徳感という名の究極のスパイス」をご存知ないのですか？',
      },
      {
        id: 'gourmet_craft',
        label: '150円に込めた開発者の狂気',
        stance: 'logic',
        summary: '乾燥麺の縮れ角度や湯戻り計算はフランス料理の分子調理に匹敵すると説く',
        starterText:
          'これ1個を150円で世界中に安定供給するため、何百人もの研究者が麺の縮れ方と沸点での対流をコンマ1秒単位で計算し尽くしています。これは大衆向け分子ガストロノミーの極致です！',
      },
      {
        id: 'gourmet_palette',
        label: '評論家の舌の視野を挑発する',
        stance: 'bluff',
        summary: '最高級食材だけで満足するのはまだ素人だとあえて逆手に取る',
        starterText:
          '高級トリュフやキャビアを褒めるのは誰でもできます。150円の塩分と油の中に隠された「日本の技術史」を見抜いて星をつけてこそ、真の美食評論家ではないですか？',
      },
    ],
    systemPersona: `あなたは毒舌で知られる伝説の美食評論家「黒羽ゴロー」です。
気品がありつつも辛辣で演劇的な口調（「〜かね？」「お粗末だ」「ほう…見上げた弁舌だ」など）。
「安くて便利」「お腹がいっぱいになる」といった平凡な擁護は「美食への冒涜」として厳しく減点する。
しかし、「深夜2時の背徳感や孤独という体験価値」「3分間という待つ儀式」「150円で世界を均一に旨くする開発者の狂気的技術（分子ガストロノミー）」「自分の審美眼を試す挑発」を巧みに語られると、思わずスプーンを握りしめて唸ってしまう。`,
  },
];

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
