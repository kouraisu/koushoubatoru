import React from 'react';
import { SCENARIOS, type Scenario } from '../game/scenarios';
import type { NegotiationRecord, PersuasionRank } from '../game/engine';

interface PauseModalProps {
  scenario: Scenario;
  onResume: () => void;
  onRestart: () => void;
  onOpenCases: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  scenario,
  onResume,
  onRestart,
  onOpenCases,
  onReturnTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#131B2E] p-6 shadow-2xl">
        <div className="text-xs text-amber-300/90 font-mono-tabular">
          {scenario.caseNumber} · {scenario.opponentName}
        </div>
        <h2 id="pause-title" className="mt-1 font-display text-2xl font-bold text-[#F4EFE6]">
          休廷中
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          交渉を一時中断しています。作戦を練り直すか、別の案件を選択できます。
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            交渉を再開する
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-lg border border-white/15 bg-[#18223A] px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-white/30 transition-colors"
          >
            この案件を最初からやり直す
          </button>
          <button
            type="button"
            onClick={onOpenCases}
            className="w-full rounded-lg border border-white/15 bg-[#18223A] px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-white/30 transition-colors"
          >
            別の案件を選ぶ
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full rounded-lg border border-white/10 bg-transparent px-4 py-2.5 text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            タイトルへ戻る
          </button>
        </div>
      </div>
    </div>
  );
};

interface CaseSelectModalProps {
  currentScenarioId: string;
  records: Record<string, NegotiationRecord>;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export const CaseSelectModal: React.FC<CaseSelectModalProps> = ({
  currentScenarioId,
  records,
  onSelect,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-select-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-2xl rounded-xl border border-white/15 bg-[#131B2E] p-6 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="case-select-title" className="font-display text-2xl font-bold text-[#F4EFE6]">
              交渉案件リスト
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              挑戦する相手を選ぶと、その案件の最初から交渉が始まります。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="案件リストを閉じる"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white hover:border-white/30"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={2}>
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {SCENARIOS.map((sc) => {
            const active = sc.id === currentScenarioId;
            const rec = records[sc.id];
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelect(sc.id)}
                className={`flex flex-col text-left rounded-lg border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  active
                    ? 'border-amber-400 bg-[#1B2642]'
                    : 'border-white/10 bg-[#0B101B]/65 hover:border-white/30 hover:bg-[#17213A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400 font-mono-tabular">
                  <span>
                    {sc.caseNumber} · 難易度 {'★'.repeat(sc.difficulty)}
                  </span>
                  {rec && (
                    <span
                      className={`font-bold ${
                        rec.rank === 'F' ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {rec.rank === 'F' ? '未突破' : `Rank ${rec.rank}`}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 font-display text-lg font-bold text-[#F4EFE6]">
                  {sc.opponentName}
                </div>
                <div className="text-xs text-amber-300/90 font-medium">{sc.title}</div>
                <p className="mt-2 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  「{sc.demandQuote}」
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface VerdictModalProps {
  victory: boolean;
  scenario: Scenario;
  rank: PersuasionRank;
  finalPersuasion: number;
  turnsUsed: number;
  bestDelta: number;
  closingVerdict: string;
  hasNextCase: boolean;
  onRetry: (e?: React.SyntheticEvent<HTMLButtonElement>) => void;
  onNextCase: (e?: React.SyntheticEvent<HTMLButtonElement>) => void;
  onOpenCases: () => void;
  onReturnTitle: () => void;
}

export const VerdictModal: React.FC<VerdictModalProps> = ({
  victory,
  scenario,
  rank,
  finalPersuasion,
  turnsUsed,
  bestDelta,
  closingVerdict,
  hasNextCase,
  onRetry,
  onNextCase,
  onOpenCases,
  onReturnTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verdict-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#131B2E] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div
              className={`text-xs font-bold tracking-wider ${
                victory ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {victory ? '完全論破 · 交渉成立' : '時間切れ · 交渉決裂'}
            </div>
            <h2 id="verdict-title" className="mt-1 font-display text-3xl font-bold text-[#F4EFE6]">
              {victory ? '相手を完全に説得した！' : '無茶振りを覆せなかった…'}
            </h2>
          </div>

          <div
            className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border font-mono-tabular ${
              victory
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
            }`}
          >
            <span className="text-[10px] text-slate-300">評価</span>
            <span className="text-2xl font-bold leading-none mt-0.5">{rank}</span>
          </div>
        </div>

        {/* 3 Tabular Stat Tiles */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-white/10 bg-[#0B101B]/70 p-3 text-center">
            <div className="text-[11px] text-slate-400">最終納得度</div>
            <div className="mt-1 font-mono-tabular text-xl font-bold text-[#F4EFE6]">
              {finalPersuasion}%
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#0B101B]/70 p-3 text-center">
            <div className="text-[11px] text-slate-400">経過ターン</div>
            <div className="mt-1 font-mono-tabular text-xl font-bold text-[#F4EFE6]">
              {turnsUsed} / {scenario.maxTurns}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#0B101B]/70 p-3 text-center">
            <div className="text-[11px] text-slate-400">最大一撃</div>
            <div className="mt-1 font-mono-tabular text-xl font-bold text-amber-300">
              +{bestDelta}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-white/10 bg-[#0B101B]/60 p-4">
          <div className="text-xs text-slate-400">{scenario.opponentName} の最終講評</div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
            {closingVerdict ||
              (victory
                ? '「見事な弁舌だ。今回はお前の言い分を認めざるを得ないな。」'
                : '「議論はここまでだ。残念ながら納得するだけの根拠には至らなかったな。」')}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {victory && hasNextCase ? (
            <button
              type="button"
              data-start="true"
              onClick={onNextCase}
              className="flex-1 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              次の案件へ挑む
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRetry}
              className="flex-1 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              もう一度挑戦する
            </button>
          )}

          {victory && hasNextCase && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-white/15 bg-[#18223A] px-4 py-3 text-sm font-medium text-slate-100 hover:border-white/30 transition-colors whitespace-nowrap"
            >
              再挑戦
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCases}
            className="rounded-lg border border-white/15 bg-[#18223A] px-4 py-3 text-sm font-medium text-slate-100 hover:border-white/30 transition-colors whitespace-nowrap"
          >
            案件選択
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="rounded-lg border border-white/10 bg-transparent px-4 py-3 text-sm text-slate-400 hover:text-slate-100 transition-colors whitespace-nowrap"
          >
            タイトル
          </button>
        </div>
      </div>
    </div>
  );
};
