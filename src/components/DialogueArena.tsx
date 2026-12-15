import React, { useEffect, useRef } from 'react';
import type { Scenario, TacticalCard } from '../game/scenarios';
import {
  STANCE_LABELS,
  type StanceId,
  type TurnMessage,
} from '../game/engine';

interface DialogueArenaProps {
  scenario: Scenario;
  turn: number;
  messages: TurnMessage[];
  stance: StanceId;
  onChangeStance: (s: StanceId) => void;
  draftText: string;
  onChangeDraft: (text: string) => void;
  onApplyCard: (card: TacticalCard) => void;
  onSubmitArgument: () => void;
  isSubmitting: boolean;
  errorMsg: string | null;
  onDismissError: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenCases: () => void;
  onRestart: () => void;
  onPause: () => void;
  isStaticMode?: boolean;
}

const STANCES: StanceId[] = ['logic', 'empathy', 'bluff', 'flatter'];

export const DialogueArena: React.FC<DialogueArenaProps> = ({
  scenario,
  turn,
  messages,
  stance,
  onChangeStance,
  draftText,
  onChangeDraft,
  onApplyCard,
  onSubmitArgument,
  isSubmitting,
  errorMsg,
  onDismissError,
  muted,
  onToggleMute,
  onOpenCases,
  onRestart,
  onPause,
  isStaticMode = false,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isSubmitting]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isSubmitting) {
        onSubmitArgument();
      }
    }
  };

  return (
    <section
      aria-label="交渉アリーナ"
      className="flex flex-1 flex-col min-w-0 min-h-0 rounded-xl border border-white/10 bg-[#131B2E] overflow-hidden"
    >
      {/* Compact Courtroom HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0F1627] px-4 py-3 sm:px-5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold text-[#F4EFE6] truncate">
              {scenario.title}
            </h1>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span className="font-mono-tabular text-amber-300 font-bold" data-testid="turn-counter">
                ターン {turn} / {scenario.maxTurns}
              </span>
              <span aria-hidden="true">·</span>
              <span>目標 納得度 100</span>
              {isStaticMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400">静的ホスティングモード</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCases();
            }}
            className="rounded-lg border border-white/15 bg-[#162038] px-3 py-2 text-xs font-medium text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            案件変更
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? '効果音をオンにする' : '効果音をミュートする'}
            title="効果音切替 [M]"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#162038] text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={1.9}>
              {muted ? (
                <>
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M22 9l-6 6M16 9l6 6" />
                </>
              ) : (
                <>
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 010 7.07" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="最初からやり直す"
            title="やり直す [R]"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#162038] text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={1.9}>
              <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="一時停止する"
            title="一時停止 [Esc]"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#162038] text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={2}>
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable Negotiation Transcript */}
      <div
        ref={scrollRef}
        data-testid="dialogue-log"
        className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4 min-h-[260px]"
      >
        {messages.map((msg) => {
          if (msg.speaker === 'player') {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="mb-1 text-[11px] text-slate-400">
                  あなた · {msg.stance ? STANCE_LABELS[msg.stance].label : '主張'}
                </div>
                <div className="max-w-[85%] rounded-xl rounded-tr-sm border border-amber-400/30 bg-[#1D2842] px-4 py-3 text-sm leading-relaxed text-[#F4EFE6]">
                  {msg.text}
                </div>
              </div>
            );
          }

          const hasDelta = typeof msg.delta === 'number';
          const deltaVal = msg.delta ?? 0;

          return (
            <div key={msg.id} className="flex flex-col items-start">
              <div className="mb-1 text-[11px] text-slate-400">
                {scenario.opponentName}
              </div>
              <div className="max-w-[90%] rounded-xl rounded-tl-sm border border-white/10 bg-[#0B101B]/80 px-4 py-3.5 text-sm leading-relaxed text-slate-100">
                <p>{msg.text}</p>

                {hasDelta && (
                  <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span
                      className={`font-mono-tabular font-bold ${
                        deltaVal >= 20
                          ? 'text-amber-300'
                          : deltaVal > 0
                          ? 'text-emerald-400'
                          : deltaVal < 0
                          ? 'text-rose-400'
                          : 'text-slate-300'
                      }`}
                    >
                      納得度 {deltaVal > 0 ? `+${deltaVal}` : deltaVal}
                      {deltaVal >= 20 ? '（核心を突いた！）' : deltaVal < 0 ? '（逆効果）' : ''}
                    </span>
                    {msg.judgeComment && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-slate-300">{msg.judgeComment}</span>
                      </>
                    )}
                    {msg.discoveredWeakness && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-emerald-300 font-medium">
                          弱点解明: {msg.discoveredWeakness}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSubmitting && (
          <div className="flex flex-col items-start">
            <div className="mb-1 text-[11px] text-slate-400">{scenario.opponentName}</div>
            <div className="rounded-xl rounded-tl-sm border border-white/10 bg-[#0B101B]/70 px-4 py-3 text-sm text-slate-300">
              発言を吟味している…
            </div>
          </div>
        )}
      </div>

      {/* Bottom Argument Composer */}
      <div className="border-t border-white/10 bg-[#0F1627] p-4 sm:px-5 space-y-3 shrink-0">
        {/* Stance Selector + Tactical Quick Cards */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-400">交渉スタンス</span>
            <div
              role="group"
              aria-label="交渉スタンス選択"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B101B] p-1 border border-white/10"
            >
              {STANCES.map((s) => {
                const active = stance === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeStance(s)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      active
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {STANCE_LABELS[s].short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Clickable Argument Starter Cards */}
          <div>
            <div className="mb-1.5 text-xs text-slate-400">
              切り札のヒント（クリックで入力欄に引用・編集可能）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {scenario.tactics.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    onApplyCard(card);
                    textareaRef.current?.focus();
                  }}
                  className="text-left rounded-lg border border-white/10 bg-[#151F35] px-3 py-2 hover:border-amber-400/50 hover:bg-[#192642] disabled:opacity-50 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold text-amber-200 truncate">
                    <span className="truncate">{card.label}</span>
                    <span className="text-[11px] font-normal text-slate-400 shrink-0">
                      {STANCE_LABELS[card.stance].short}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 line-clamp-1">
                    {card.summary}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Inline Validation or API Error Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3.5 py-2 text-xs text-rose-200"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={onDismissError}
              className="text-rose-100 underline hover:text-white shrink-0"
            >
              閉じる
            </button>
          </div>
        )}

        {/* Textarea & Submit */}
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
          <div className="relative flex-1">
            <label htmlFor="argument-input" className="sr-only">
              説得する主張を入力
            </label>
            <textarea
              ref={textareaRef}
              id="argument-input"
              rows={2}
              maxLength={400}
              disabled={isSubmitting}
              value={draftText}
              onChange={(e) => onChangeDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="自由な言葉で相手を論破・説得しよう…（Ctrl+Enter で発言）"
              className="w-full resize-none rounded-lg border border-white/15 bg-[#0B101B] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-60"
            />
            <span className="pointer-events-none absolute bottom-2 right-2.5 font-mono-tabular text-[11px] text-slate-500">
              {draftText.length}/400
            </span>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSubmitArgument}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            <span>{isSubmitting ? '判定中…' : '発言する'}</span>
            {!isSubmitting && (
              <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={2.2}>
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
