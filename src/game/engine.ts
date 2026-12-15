export type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export type EmotionState =
  | 'calm'
  | 'annoyed'
  | 'furious'
  | 'intrigued'
  | 'shaken'
  | 'convinced';

export type StanceId = 'logic' | 'empathy' | 'bluff' | 'flatter';

export type PersuasionRank = 'S' | 'A' | 'B' | 'C' | 'F';

export interface TurnMessage {
  id: string;
  speaker: 'opponent' | 'player' | 'system';
  text: string;
  stance?: StanceId;
  delta?: number;
  judgeComment?: string;
  discoveredWeakness?: string | null;
}

export interface NegotiationRecord {
  scenarioId: string;
  rank: PersuasionRank;
  bestPersuasion: number;
  fewestTurns: number;
  bestDelta: number;
  clearedAt: string;
}

export interface TurnOutcomeInput {
  currentPersuasion: number;
  currentTurn: number;
  maxTurns: number;
  delta: number;
  discoveredWeaknesses: string[];
  newlyDiscovered?: string | null;
}

export interface TurnOutcomeResult {
  nextPersuasion: number;
  nextTurn: number;
  status: 'playing' | 'victory' | 'defeat';
  nextWeaknesses: string[];
  hitType: 'critical' | 'positive' | 'neutral' | 'penalty';
}

export const STANCE_LABELS: Record<StanceId, { label: string; short: string; desc: string }> = {
  logic: { label: '論理で攻める', short: '論理', desc: 'データ・矛盾・損得で詰める' },
  empathy: { label: '情理・体験に訴える', short: '情理', desc: '感情やリアルな情景を描く' },
  bluff: { label: '逆転の発想・ハッタリ', short: '逆転', desc: '定義の抜け穴や奇抜な視点' },
  flatter: { label: 'プライドを刺激する', short: '称賛', desc: '相手の名誉欲や見栄をくすぐる' },
};

export function clampPersuasion(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function clampDelta(delta: number): number {
  if (!Number.isFinite(delta)) return 0;
  return Math.max(-25, Math.min(35, Math.round(delta)));
}

export function getPersuasionStage(persuasion: number): {
  label: string;
  tone: 'cold' | 'skeptical' | 'wavering' | 'leaning' | 'convinced';
} {
  const p = clampPersuasion(persuasion);
  if (p >= 100) return { label: '完全陥落', tone: 'convinced' };
  if (p >= 75) return { label: 'あと一歩', tone: 'leaning' };
  if (p >= 50) return { label: '動揺中', tone: 'wavering' };
  if (p >= 25) return { label: '懐疑的', tone: 'skeptical' };
  return { label: '門前払い', tone: 'cold' };
}

export function getEmotionMeta(emotion: EmotionState): {
  label: string;
  description: string;
  accentClass: string;
  ringClass: string;
} {
  switch (emotion) {
    case 'convinced':
      return {
        label: '完全納得',
        description: '完全に言い負かされ、反論の余地なし',
        accentClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
        ringClass: 'ring-2 ring-emerald-400/70',
      };
    case 'shaken':
      return {
        label: '激しく動揺',
        description: '核心を突かれ、論理が崩れ始めている',
        accentClass: 'text-amber-200 border-amber-400/50 bg-amber-950/60',
        ringClass: 'ring-2 ring-amber-400/70',
      };
    case 'intrigued':
      return {
        label: '興味津々',
        description: '意外な切り口に思わず耳を傾けている',
        accentClass: 'text-sky-200 border-sky-400/40 bg-sky-950/60',
        ringClass: 'ring-1 ring-sky-400/50',
      };
    case 'annoyed':
      return {
        label: '不機嫌',
        description: '退屈な言い訳にイラつき始めている',
        accentClass: 'text-orange-200 border-orange-500/40 bg-orange-950/60',
        ringClass: 'ring-1 ring-orange-500/50',
      };
    case 'furious':
      return {
        label: '逆鱗・激怒',
        description: '地雷を踏み、態度が硬化してしまった',
        accentClass: 'text-rose-200 border-rose-500/60 bg-rose-950/70',
        ringClass: 'ring-2 ring-rose-500/80',
      };
    case 'calm':
    default:
      return {
        label: '余裕・冷徹',
        description: '腕を組んで品定めしている状態',
        accentClass: 'text-slate-200 border-slate-500/40 bg-slate-900/80',
        ringClass: 'ring-1 ring-white/15',
      };
  }
}

export function applyTurnOutcome(input: TurnOutcomeInput): TurnOutcomeResult {
  const safeDelta = clampDelta(input.delta);
  const nextPersuasion = clampPersuasion(input.currentPersuasion + safeDelta);

  const nextWeaknesses = [...input.discoveredWeaknesses];
  if (
    input.newlyDiscovered &&
    input.newlyDiscovered.trim().length > 0 &&
    !nextWeaknesses.includes(input.newlyDiscovered)
  ) {
    nextWeaknesses.push(input.newlyDiscovered);
  }

  let hitType: TurnOutcomeResult['hitType'] = 'neutral';
  if (safeDelta >= 20) hitType = 'critical';
  else if (safeDelta > 0) hitType = 'positive';
  else if (safeDelta < 0) hitType = 'penalty';

  if (nextPersuasion >= 100) {
    return {
      nextPersuasion: 100,
      nextTurn: input.currentTurn,
      status: 'victory',
      nextWeaknesses,
      hitType,
    };
  }

  if (input.currentTurn >= input.maxTurns) {
    return {
      nextPersuasion,
      nextTurn: input.currentTurn,
      status: 'defeat',
      nextWeaknesses,
      hitType,
    };
  }

  return {
    nextPersuasion,
    nextTurn: input.currentTurn + 1,
    status: 'playing',
    nextWeaknesses,
    hitType,
  };
}

export function calculateRank(params: {
  victory: boolean;
  finalPersuasion: number;
  turnsUsed: number;
  maxTurns: number;
}): PersuasionRank {
  if (!params.victory || params.finalPersuasion < 100) {
    return 'F';
  }
  const ratio = params.turnsUsed / Math.max(1, params.maxTurns);
  if (params.turnsUsed <= Math.max(2, Math.floor(params.maxTurns * 0.5))) {
    return 'S';
  }
  if (ratio <= 0.75) {
    return 'A';
  }
  if (params.turnsUsed < params.maxTurns) {
    return 'B';
  }
  return 'C';
}

export function validateArgumentInput(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = raw.replace(/\r\n/g, '\n').trim();
  if (cleaned.length < 2) {
    return {
      valid: false,
      cleaned,
      error: '説得の言葉が短すぎます。2文字以上で相手を論破する主張を入力してください。',
    };
  }
  if (cleaned.length > 400) {
    return {
      valid: false,
      cleaned,
      error: '主張は400文字以内で簡潔にまとめてください。',
    };
  }
  return { valid: true, cleaned };
}

const RANK_ORDER: Record<PersuasionRank, number> = {
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  F: 1,
};

export function mergeBestRecord(
  records: Record<string, NegotiationRecord>,
  scenarioId: string,
  rank: PersuasionRank,
  finalPersuasion: number,
  turnsUsed: number,
  bestDelta: number
): Record<string, NegotiationRecord> {
  const existing = records[scenarioId];
  const nextRank =
    existing && RANK_ORDER[existing.rank] > RANK_ORDER[rank] ? existing.rank : rank;
  const nextFewest =
    rank !== 'F'
      ? existing && existing.rank !== 'F'
        ? Math.min(existing.fewestTurns, turnsUsed)
        : turnsUsed
      : existing?.fewestTurns ?? turnsUsed;

  return {
    ...records,
    [scenarioId]: {
      scenarioId,
      rank: nextRank,
      bestPersuasion: Math.max(existing?.bestPersuasion ?? 0, finalPersuasion),
      fewestTurns: nextFewest,
      bestDelta: Math.max(existing?.bestDelta ?? 0, bestDelta),
      clearedAt: new Date().toISOString(),
    },
  };
}
