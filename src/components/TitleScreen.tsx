import React, { useState } from 'react';
import { SCENARIOS, type Scenario } from '../game/scenarios';
import { getTitleBackdropUrl } from '../game/portraits';
import type { NegotiationRecord } from '../game/engine';

interface TitleScreenProps {
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  onStart: (e?: React.SyntheticEvent<HTMLButtonElement>) => void;
  records: Record<string, NegotiationRecord>;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedScenarioId,
  onSelectScenario,
  onStart,
  records,
  muted,
  onToggleMute,
}) => {
  const [bgBroken, setBgBroken] = useState(false);
  const selectedScenario: Scenario =
    SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0];

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#0B101B] text-[#F4EFE6] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none">
        {!bgBroken ? (
          <img
            src={getTitleBackdropUrl()}
            alt="深夜の交渉法廷"
            referrerPolicy="no-referrer"
            onError={() => setBgBroken(true)}
            className="h-full w-full object-cover object-right opacity-75"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_75%_40%,#2B2118_0%,#0B101B_70%)]" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,16,27,0.97) 0%, rgba(11,16,27,0.88) 44%, rgba(11,16,27,0.45) 75%, rgba(11,16,27,0.75) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,16,27,0.55) 0%, transparent 25%, transparent 72%, rgba(11,16,27,0.96) 100%)',
          }}
        />
      </div>

      {/* Top right quiet audio toggle */}
      <div className="relative z-10 flex items-center justify-end px-6 pt-5 sm:px-10">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? '効果音をオンにする' : '効果音をミュートする'}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#131B2E]/85 px-3 py-2 text-xs font-medium text-slate-200 hover:border-amber-400/50 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={1.8}>
            {muted ? (
              <>
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </>
            ) : (
              <>
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
              </>
            )}
          </svg>
          <span>{muted ? '消音中 [M]' : '効果音 [M]'}</span>
        </button>
      </div>

      {/* Main Negative-Space Left Lockup */}
      <section className="relative z-10 mx-auto w-full max-w-[1280px] px-6 py-6 sm:px-10 lg:py-8">
        <div className="max-w-xl">
          {/* Bespoke SVG Title Emblem */}
          <div className="mb-5 flex items-center gap-3.5">
            <svg
              viewBox="0 0 48 48"
              className="h-12 w-12 shrink-0"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="22"
                fill="#131B2E"
                stroke="#D97706"
                strokeWidth="1.5"
              />
              <path
                d="M24 10v24M14 17h20M14 17l-4 9h8l-4-9zm20 0l-4 9h8l-4-9zM17 36h14"
                stroke="#F59E0B"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            <div className="text-xs tracking-[0.16em] text-amber-300/90 font-medium">
              説得極限法廷 · AI交渉バトル
            </div>
          </div>

          <h1
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F4EFE6] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            無茶振り交渉バトル
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-[38rem]">
            宇宙人の地球消滅宣言から魔王の予算ゼロ通告まで。
            <br className="hidden sm:inline" />
            制限ターン内に言葉と知略で相手の急所を突き、納得度100%を勝ち取れ。
          </p>

          {/* Opponent / Case Selector Strip */}
          <div className="mt-7">
            <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
              <span>挑戦する案件を選択</span>
              <span className="font-mono-tabular">全 {SCENARIOS.length} 案件</span>
            </div>
            <div
              role="radiogroup"
              aria-label="交渉相手の選択"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              {SCENARIOS.map((sc) => {
                const isSelected = sc.id === selectedScenario.id;
                const rec = records[sc.id];
                return (
                  <button
                    key={sc.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectScenario(sc.id)}
                    className={`group text-left rounded-lg border p-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isSelected
                        ? 'border-amber-400/80 bg-[#18223A] shadow-[0_0_0_1px_rgba(251,191,36,0.25)]'
                        : 'border-white/10 bg-[#131B2E]/80 hover:border-white/25 hover:bg-[#162036]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-mono-tabular">
                        {sc.caseNumber} · 難易度 {'★'.repeat(sc.difficulty)}
                      </span>
                      {rec && (
                        <span
                          className={`font-mono-tabular font-bold ${
                            rec.rank === 'F' ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {rec.rank === 'F' ? '未突破' : `最高 ${rec.rank}`}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-medium text-sm text-[#F4EFE6] truncate">
                      {sc.opponentName}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400 truncate">
                      {sc.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Start CTA */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-3 rounded-lg bg-amber-500 px-7 py-3.5 text-base font-bold text-slate-950 shadow-lg hover:bg-amber-400 active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
            >
              <span>説得バトルを始める</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current fill-none" strokeWidth={2.2}>
                <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="text-xs text-slate-400 leading-relaxed">
              選択中: <span className="text-slate-200 font-medium">{selectedScenario.opponentName}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-mono-tabular">制限 {selectedScenario.maxTurns} ターン</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Safe-Margin Flat Control Hint */}
      <footer className="relative z-10 px-6 pb-5 sm:px-10 text-xs text-slate-400">
        <div className="mx-auto max-w-[1280px] flex flex-wrap items-center justify-between gap-2">
          <span>Enter / Space 開始 · M 効果音切替 · Esc 一時停止</span>
          <span>自由入力で相手の弱点を突き、納得度100到達で勝利</span>
        </div>
      </footer>
    </main>
  );
};
