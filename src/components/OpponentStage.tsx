import React, { useEffect, useState } from 'react';
import type { Scenario } from '../game/scenarios';
import { getPortraitUrl } from '../game/portraits';
import {
  getEmotionMeta,
  getPersuasionStage,
  type EmotionState,
} from '../game/engine';

interface OpponentStageProps {
  scenario: Scenario;
  persuasion: number;
  emotion: EmotionState;
  lastDelta: number | null;
  deltaKey: number;
  discoveredWeaknesses: string[];
  impactEffect: 'critical' | 'penalty' | 'positive' | null;
}

export const OpponentStage: React.FC<OpponentStageProps> = ({
  scenario,
  persuasion,
  emotion,
  lastDelta,
  deltaKey,
  discoveredWeaknesses,
  impactEffect,
}) => {
  const [imgError, setImgError] = useState(false);
  const portraitSrc = getPortraitUrl(scenario.id, scenario.portraitUrl);

  useEffect(() => {
    setImgError(false);
  }, [scenario.id]);

  const emotionMeta = getEmotionMeta(emotion);
  const stage = getPersuasionStage(persuasion);

  const gaugeColor =
    stage.tone === 'convinced'
      ? 'bg-emerald-500'
      : stage.tone === 'leaning'
      ? 'bg-amber-400'
      : stage.tone === 'wavering'
      ? 'bg-amber-500'
      : stage.tone === 'skeptical'
      ? 'bg-sky-500'
      : 'bg-rose-500';

  return (
    <aside
      aria-label="交渉相手の情報と納得度"
      className={`flex flex-col gap-4 rounded-xl border border-white/10 bg-[#131B2E] p-4 sm:p-5 lg:h-full lg:overflow-y-auto ${
        impactEffect === 'penalty' || impactEffect === 'critical' ? 'animate-court-shake' : ''
      }`}
    >
      {/* Opponent Portrait + Emotion Status */}
      <div className="flex items-start gap-4 lg:flex-col lg:gap-3">
        <div
          className={`relative w-24 h-24 sm:w-28 sm:h-28 lg:w-full lg:h-auto lg:aspect-[16/10] lg:max-h-[230px] shrink-0 overflow-hidden rounded-lg bg-[#0B101B] transition-all duration-200 ${emotionMeta.ringClass}`}
        >
          {!imgError ? (
            <img
              key={portraitSrc}
              src={portraitSrc}
              alt={`${scenario.opponentName}の肖像`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-[50%_18%]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-3 text-center">
              <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-amber-400 fill-none" strokeWidth={1.6}>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
              </svg>
              <span className="mt-1 text-xs font-medium text-slate-300">
                {scenario.opponentName}
              </span>
            </div>
          )}

          {/* Subtle bottom scrim for portrait clarity */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B101B]/90 via-[#0B101B]/35 to-transparent" />

          {/* Hit flash overlay on critical or penalty */}
          {impactEffect === 'critical' && (
            <div className="pointer-events-none absolute inset-0 bg-amber-400/20 transition-opacity duration-200" />
          )}
          {impactEffect === 'penalty' && (
            <div className="pointer-events-none absolute inset-0 bg-rose-500/25 transition-opacity duration-200" />
          )}

          {/* Floating Delta Indicator */}
          {lastDelta !== null && (
            <div
              key={deltaKey}
              className={`animate-float-delta pointer-events-none absolute right-3 top-3 rounded-md px-2.5 py-1 font-mono-tabular text-sm font-bold shadow-lg ${
                lastDelta >= 20
                  ? 'bg-amber-400 text-slate-950'
                  : lastDelta > 0
                  ? 'bg-emerald-500 text-slate-950'
                  : lastDelta < 0
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-700 text-slate-100'
              }`}
            >
              {lastDelta > 0 ? `+${lastDelta}` : lastDelta}
            </div>
          )}
        </div>

        {/* Name & Emotion Readout */}
        <div className="min-w-0 flex-1 lg:w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-400 font-mono-tabular">
              {scenario.caseNumber} · {scenario.opponentRole}
            </span>
          </div>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#F4EFE6] truncate">
            {scenario.opponentName}
          </h2>

          {/* Explicit Emotion Banner (not hue-only) */}
          <div
            className={`mt-2.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${emotionMeta.accentClass}`}
          >
            <div className="flex items-center gap-2 font-bold">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 stroke-current fill-none" strokeWidth={2}>
                {emotion === 'furious' || emotion === 'annoyed' ? (
                  <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                ) : emotion === 'shaken' || emotion === 'convinced' ? (
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                ) : (
                  <circle cx="12" cy="12" r="9" />
                )}
              </svg>
              <span>状態: {emotionMeta.label}</span>
            </div>
            <span className="text-[11px] opacity-85 truncate hidden sm:inline">
              {emotionMeta.description}
            </span>
          </div>
        </div>
      </div>

      {/* Conviction Gauge */}
      <div className="rounded-lg border border-white/10 bg-[#0B101B]/70 p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-slate-300">
            納得度ゲージ · <strong className="text-amber-300">{stage.label}</strong>
          </span>
          <div className="font-mono-tabular text-2xl font-bold text-[#F4EFE6]">
            <span data-testid="persuasion-value">{persuasion}</span>
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="相手の納得度"
          aria-valuenow={persuasion}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative mt-2.5 h-3.5 w-full overflow-hidden rounded bg-slate-800/90"
        >
          <div
            className={`h-full transition-all duration-300 ease-out ${gaugeColor}`}
            style={{ width: `${persuasion}%` }}
          />
          {/* Threshold ticks at 25, 50, 75 */}
          <div className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-black/40" />
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/40" />
          <div className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-black/40" />
        </div>
      </div>

      {/* Impossible Demand Plaque */}
      <div className="rounded-lg border border-white/10 bg-[#0B101B]/50 p-3.5">
        <div className="text-xs font-medium text-amber-300/90">突きつけられた無茶振り</div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
          「{scenario.demandQuote}」
        </p>
      </div>

      {/* Discovered Weaknesses Tracker */}
      <div className="mt-auto">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>相手の急所（見抜いた弱点）</span>
          <span className="font-mono-tabular">
            {discoveredWeaknesses.length} / {scenario.weaknesses.length}
          </span>
        </div>
        <div className="space-y-1.5">
          {scenario.weaknesses.map((w) => {
            const isFound = discoveredWeaknesses.includes(w.tag);
            return (
              <div
                key={w.tag}
                className={`rounded-md border px-3 py-2 text-xs transition-colors ${
                  isFound
                    ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                    : 'border-white/8 bg-[#0B101B]/40 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-medium">
                  <span>{isFound ? w.tag : '未解明の弱点'}</span>
                  <span className="font-mono-tabular text-[11px]">
                    {isFound ? '開示済' : '未発見'}
                  </span>
                </div>
                {isFound && (
                  <p className="mt-0.5 text-[11px] text-emerald-300/80">{w.hint}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
