import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { getScenarioById } from './src/game/scenarios.ts';
import {
  clampDelta,
  STANCE_LABELS,
  validateArgumentInput,
  type EmotionState,
  type StanceId,
} from './src/game/engine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const VALID_EMOTIONS: EmotionState[] = [
  'calm',
  'annoyed',
  'furious',
  'intrigued',
  'shaken',
  'convinced',
];

const VALID_STANCES: StanceId[] = ['logic', 'empathy', 'bluff', 'flatter'];

interface HistoryEntry {
  speaker: 'opponent' | 'player' | 'system';
  text: string;
}

interface NegotiateBody {
  scenarioId?: string;
  playerMessage?: string;
  stance?: StanceId;
  turn?: number;
  currentPersuasion?: number;
  discoveredWeaknesses?: string[];
  history?: HistoryEntry[];
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (attempt < maxRetries && (status === 429 || status === 500 || status === 503 || !status)) {
        await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', (_req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (_req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/negotiate', async (req, res) => {
    try {
      const body = (req.body ?? {}) as NegotiateBody;
      const scenario = getScenarioById(String(body.scenarioId ?? ''));
      if (!scenario) {
        return res.status(400).json({ error: '指定された対戦相手が見つかりません。' });
      }

      const validation = validateArgumentInput(String(body.playerMessage ?? ''));
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error ?? '入力が不正です。' });
      }

      const stance: StanceId = VALID_STANCES.includes(body.stance as StanceId)
        ? (body.stance as StanceId)
        : 'logic';
      const turn = Math.max(1, Math.min(scenario.maxTurns, Number(body.turn) || 1));
      const currentPersuasion = Math.max(
        0,
        Math.min(100, Number(body.currentPersuasion) || scenario.startingPersuasion)
      );
      const discovered = Array.isArray(body.discoveredWeaknesses)
        ? body.discoveredWeaknesses.map(String)
        : [];
      const history = Array.isArray(body.history)
        ? body.history
            .filter((h) => h && (h.speaker === 'opponent' || h.speaker === 'player'))
            .slice(-10)
        : [];

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'GEMINI_API_KEY が設定されていないため、AIの応答を取得できません。Settings > Secrets から設定してください。',
        });
      }

      const weaknessListText = scenario.weaknesses
        .map((w) => `- ${w.tag}（内容: ${w.hint}）`)
        .join('\n');

      const transcriptText = history
        .map((h) => `${h.speaker === 'player' ? 'プレイヤー' : scenario.opponentName}: ${h.text}`)
        .join('\n');

      const prompt = `
【案件】${scenario.title}
【あなたの無茶振り】${scenario.demandQuote}
【現在の状況】
- 現在ターン: ${turn} / ${scenario.maxTurns}
- 現在の納得度: ${currentPersuasion} / 100（100到達でプレイヤーの完全勝利）
- すでにプレイヤーに見抜かれた弱点: ${discovered.length > 0 ? discovered.join('、') : 'なし'}

【あなたの隠された弱点タグ一覧（突かれた場合のみ該当タグ名を1つ返す）】
${weaknessListText}

【あなたが嫌うNG行動】
${scenario.ngTriggers.join('、')}

【これまでのやり取り】
${transcriptText || '（まだ発言なし）'}

【今回のプレイヤーの主張】
- 選択スタンス: ${STANCE_LABELS[stance].label}（${STANCE_LABELS[stance].desc}）
- 発言内容: 「${validation.cleaned}」

【審査・返答ルール】
1. あなたはキャラクターになりきり、プレイヤーの発言に反応して2〜4文程度でセリフ（reply）を返すこと。日本語で演じること。
2. 納得度の変化量（delta）は -20 〜 +35 の整数で厳格かつ公平に判定すること:
   - 弱点の核心を鋭く突いた／機転が効いていて思わず唸る／ユーモアと説得力が両立: +20 〜 +35
   - 筋が通っている／面白い視点／スタンスと主張が噛み合っている: +10 〜 +19
   - 悪くはないが決め手に欠ける／既出の焼き直し: +2 〜 +9
   - 中身が薄い／支離滅裂／NG行動に触れた／暴言や丸投げ: -15 〜 -5
   - 完全に無意味な文字の羅列や極端に手抜きな1語返答: -20
3. すでに納得度が高まっていて今回の合算（${currentPersuasion} + delta）が100以上になりそうなら、潔く降参・納得するセリフと「convinced」を返し、closingVerdictに決着コメントを入れること。
4. もし今回が最終ターン（${turn} === ${scenario.maxTurns}）で100に届かない場合も、closingVerdictに惜敗または決裂の総評を入れること。
5. discoveredWeaknessTag には、プレイヤーが今回の主張で【隠された弱点タグ一覧】のいずれかの核心を突いた場合のみ、その正確なタグ文字列（例: "${scenario.weaknesses[0].tag}"）を返すこと。該当しないか既に開示済みの場合は空文字 "" を返すこと。
`;

      const response = await generateWithRetry(
        () =>
          ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: prompt,
            config: {
              systemInstruction: scenario.systemPersona,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  reply: {
                    type: Type.STRING,
                    description: 'キャラクターになりきった返答セリフ（日本語、2〜4文）',
                  },
                  delta: {
                    type: Type.INTEGER,
                    description: '納得度の増減値（-20から35の整数）',
                  },
                  emotion: {
                    type: Type.STRING,
                    description:
                      '感情状態: calm, annoyed, furious, intrigued, shaken, convinced のいずれか',
                  },
                  judgeComment: {
                    type: Type.STRING,
                    description: '審判による短い評価メモ（15〜35文字程度の日本語）',
                  },
                  discoveredWeaknessTag: {
                    type: Type.STRING,
                    description:
                      '新たに突かれた弱点タグ名（完全一致）。該当なしの場合は空文字',
                  },
                  closingVerdict: {
                    type: Type.STRING,
                    description: '勝負決着時の最終講評（未決着時は空文字）',
                  },
                },
                required: [
                  'reply',
                  'delta',
                  'emotion',
                  'judgeComment',
                  'discoveredWeaknessTag',
                  'closingVerdict',
                ],
              },
            },
          }),
        1
      );

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        delta?: number;
        emotion?: string;
        judgeComment?: string;
        discoveredWeaknessTag?: string;
        closingVerdict?: string;
      };

      const validEmotion: EmotionState = VALID_EMOTIONS.includes(parsed.emotion as EmotionState)
        ? (parsed.emotion as EmotionState)
        : 'calm';

      const validWeaknessTags = scenario.weaknesses.map((w) => w.tag);
      const matchedWeakness = validWeaknessTags.includes(parsed.discoveredWeaknessTag ?? '')
        ? parsed.discoveredWeaknessTag!
        : null;

      return res.json({
        reply: String(parsed.reply ?? '').trim() || '「……なるほど、続けてみろ。」',
        delta: clampDelta(Number(parsed.delta ?? 0)),
        emotion: validEmotion,
        judgeComment: String(parsed.judgeComment ?? '主張を受け止めた。').trim(),
        discoveredWeaknessTag: matchedWeakness,
        closingVerdict: String(parsed.closingVerdict ?? '').trim(),
      });
    } catch (error) {
      console.error('Negotiation API error:', error);
      const errStatus = (error as { status?: number })?.status;
      if (errStatus === 403 || errStatus === 400) {
        return res.status(errStatus).json({
          error:
            'AI APIキーの認証に失敗しました。Settings > Secrets パネルで GEMINI_API_KEY を確認してください。',
        });
      }
      if (errStatus === 429) {
        return res.status(429).json({
          error: 'リクエストが混み合っています。数秒待ってからもう一度発言してください。',
        });
      }
      return res.status(500).json({
        error: '相手からの応答取得中にエラーが発生しました。もう一度送信してください。',
      });
    }
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
