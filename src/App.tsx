/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SCENARIOS, getScenarioById, type TacticalCard } from './game/scenarios';
import {
  applyTurnOutcome,
  calculateRank,
  mergeBestRecord,
  validateArgumentInput,
  type EmotionState,
  type GameState,
  type NegotiationRecord,
  type PersuasionRank,
  type StanceId,
  type TurnMessage,
} from './game/engine';
import { TitleScreen } from './components/TitleScreen';
import { OpponentStage } from './components/OpponentStage';
import { DialogueArena } from './components/DialogueArena';
import { CaseSelectModal, PauseModal, VerdictModal } from './components/GameModals';
import { evaluateOfflineTurn } from './game/offlineResponder';
import { soundFX } from './utils/sound';

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '');
const RECORDS_STORAGE_KEY = 'persuasion_court_records_v1';
const MUTE_STORAGE_KEY = 'persuasion_court_muted_v1';

function loadRecords(): Record<string, NegotiationRecord> {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, NegotiationRecord>;
  } catch {
    return {};
  }
}

function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

interface VerdictSnapshot {
  victory: boolean;
  rank: PersuasionRank;
  finalPersuasion: number;
  turnsUsed: number;
  bestDelta: number;
  closingVerdict: string;
}

export default function App() {
  const initialQuery = useMemo(() => {
    if (typeof window === 'undefined') {
      return { autostart: false, scenarioId: SCENARIOS[0].id };
    }
    const params = new URLSearchParams(window.location.search);
    const requestedCase = params.get('case') ?? '';
    const matched = getScenarioById(requestedCase);
    return {
      autostart: params.get('autostart') === '1',
      scenarioId: matched ? matched.id : SCENARIOS[0].id,
    };
  }, []);

  const [gameState, setGameState] = useState<GameState>(
    initialQuery.autostart ? 'playing' : 'title'
  );
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    initialQuery.scenarioId
  );
  const scenario = useMemo(
    () => getScenarioById(selectedScenarioId) ?? SCENARIOS[0],
    [selectedScenarioId]
  );

  const [persuasion, setPersuasion] = useState<number>(scenario.startingPersuasion);
  const [turn, setTurn] = useState<number>(1);
  const [emotion, setEmotion] = useState<EmotionState>('calm');
  const [discoveredWeaknesses, setDiscoveredWeaknesses] = useState<string[]>([]);
  const [messages, setMessages] = useState<TurnMessage[]>([
    { id: 'opening', speaker: 'opponent', text: scenario.openingLine },
  ]);

  const [stance, setStance] = useState<StanceId>('logic');
  const [draftText, setDraftText] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [deltaKey, setDeltaKey] = useState<number>(0);
  const [bestDeltaInRun, setBestDeltaInRun] = useState<number>(0);
  const [impactEffect, setImpactEffect] = useState<'critical' | 'penalty' | 'positive' | null>(
    null
  );

  const [verdict, setVerdict] = useState<VerdictSnapshot | null>(null);
  const [showCaseModal, setShowCaseModal] = useState<boolean>(false);
  const [backendMode, setBackendMode] = useState<'unknown' | 'server' | 'static'>('unknown');
  const [records, setRecords] = useState<Record<string, NegotiationRecord>>(() =>
    loadRecords()
  );
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    soundFX.setMuted(m);
    return m;
  });

  // Detect whether Express/AI backend exists or app is served statically (e.g. GitHub Pages)
  useEffect(() => {
    let active = true;
    const isKnownStaticHost =
      typeof window !== 'undefined' &&
      !API_BASE &&
      (window.location.hostname.endsWith('.github.io') ||
        window.location.protocol === 'file:');

    if (isKnownStaticHost) {
      setBackendMode('static');
      return;
    }

    const probe = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/health`, { method: 'GET' });
        const ct = res.headers.get('content-type') ?? '';
        if (res.ok && ct.includes('application/json')) {
          const data = (await res.json()) as { ok?: boolean };
          if (active && data.ok) {
            setBackendMode('server');
            return;
          }
        }
        if (active) setBackendMode('static');
      } catch {
        if (active) setBackendMode('static');
      }
    };
    void probe();
    return () => {
      active = false;
    };
  }, []);

  // Sync body dataset state for deterministic state machine inspection
  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  const initScenarioRun = useCallback((targetId: string) => {
    const sc = getScenarioById(targetId) ?? SCENARIOS[0];
    setSelectedScenarioId(sc.id);
    setPersuasion(sc.startingPersuasion);
    setTurn(1);
    setEmotion('calm');
    setDiscoveredWeaknesses([]);
    setMessages([{ id: `opening_${sc.id}`, speaker: 'opponent', text: sc.openingLine }]);
    setStance('logic');
    setDraftText('');
    setIsSubmitting(false);
    setErrorMsg(null);
    setLastDelta(null);
    setBestDeltaInRun(0);
    setImpactEffect(null);
    setVerdict(null);
    setShowCaseModal(false);
    setGameState('playing');
  }, []);

  const handleStartFromTitle = useCallback(
    (e?: React.SyntheticEvent<HTMLButtonElement>) => {
      e?.currentTarget?.blur();
      soundFX.playGavelStart();
      initScenarioRun(selectedScenarioId);
    },
    [initScenarioRun, selectedScenarioId]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.setMuted(next);
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage failure
      }
      if (!next) {
        soundFX.playClick();
      }
      return next;
    });
  }, []);

  // Keyboard shortcuts across game states
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'INPUT' ||
        target?.isContentEditable;

      if (gameState === 'title') {
        if ((e.key === 'Enter' || e.key === ' ') && !isTyping) {
          // Only trigger when focus isn't already on a radio/button (which handles its own click)
          if (target?.tagName !== 'BUTTON') {
            e.preventDefault();
            soundFX.playGavelStart();
            initScenarioRun(selectedScenarioId);
          }
        } else if ((e.key === 'm' || e.key === 'M') && !isTyping) {
          e.preventDefault();
          handleToggleMute();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (showCaseModal) {
          setShowCaseModal(false);
        } else if (gameState === 'playing') {
          setGameState('paused');
        } else if (gameState === 'paused') {
          setGameState('playing');
        }
        return;
      }

      if (isTyping) return;

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
      } else if ((e.key === 'p' || e.key === 'P') && (gameState === 'playing' || gameState === 'paused')) {
        e.preventDefault();
        setGameState((prev) => (prev === 'playing' ? 'paused' : 'playing'));
      } else if ((e.key === 'r' || e.key === 'R') && gameState === 'playing' && !isSubmitting) {
        e.preventDefault();
        soundFX.playGavelStart();
        initScenarioRun(selectedScenarioId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    handleToggleMute,
    initScenarioRun,
    isSubmitting,
    selectedScenarioId,
    showCaseModal,
  ]);

  const handleApplyCard = useCallback((card: TacticalCard) => {
    soundFX.playClick();
    setStance(card.stance);
    setDraftText(card.starterText);
    setErrorMsg(null);
  }, []);

  const handleSubmitArgument = useCallback(async () => {
    if (isSubmitting || gameState !== 'playing') return;

    const validation = validateArgumentInput(draftText);
    if (!validation.valid) {
      setErrorMsg(validation.error ?? '入力を確認してください。');
      soundFX.playPenaltyBuzz();
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    soundFX.playClick();

    const playerMsg: TurnMessage = {
      id: `player_${Date.now()}`,
      speaker: 'player',
      text: validation.cleaned,
      stance,
    };

    const nextHistory = [...messages, playerMsg];
    setMessages(nextHistory);
    setDraftText('');

    try {
      let data: {
        error?: string;
        reply?: string;
        delta?: number;
        emotion?: EmotionState;
        judgeComment?: string;
        discoveredWeaknessTag?: string | null;
        closingVerdict?: string;
      };

      const runOffline = async () => {
        await new Promise((r) => setTimeout(r, 420));
        return evaluateOfflineTurn({
          scenarioId: scenario.id,
          playerMessage: validation.cleaned,
          stance,
          turn,
          currentPersuasion: persuasion,
          discoveredWeaknesses,
          previousPlayerMessages: messages
            .filter((m) => m.speaker === 'player')
            .map((m) => m.text),
        });
      };

      if (backendMode === 'static') {
        data = await runOffline();
      } else {
        const response = await fetch(`${API_BASE}/api/negotiate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenarioId: scenario.id,
            playerMessage: validation.cleaned,
            stance,
            turn,
            currentPersuasion: persuasion,
            discoveredWeaknesses,
            history: nextHistory.map((m) => ({ speaker: m.speaker, text: m.text })),
          }),
        });

        const contentType = response.headers.get('content-type') ?? '';
        const isStaticMissingEndpoint =
          !contentType.includes('application/json') &&
          (response.status === 404 || response.status === 405 || !API_BASE);

        if (isStaticMissingEndpoint) {
          setBackendMode('static');
          data = await runOffline();
        } else {
          data = (await response.json()) as typeof data;
          if (!response.ok) {
            // Restore draft text on real API error so user doesn't lose their written argument
            setMessages(messages);
            setDraftText(validation.cleaned);
            setErrorMsg(data.error ?? '通信エラーが発生しました。もう一度お試しください。');
            soundFX.playPenaltyBuzz();
            setIsSubmitting(false);
            return;
          }
        }
      }

      const delta = Number(data.delta ?? 0);
      const nextEmotion: EmotionState = data.emotion ?? 'calm';
      const outcome = applyTurnOutcome({
        currentPersuasion: persuasion,
        currentTurn: turn,
        maxTurns: scenario.maxTurns,
        delta,
        discoveredWeaknesses,
        newlyDiscovered: data.discoveredWeaknessTag ?? null,
      });

      const opponentMsg: TurnMessage = {
        id: `opp_${Date.now()}`,
        speaker: 'opponent',
        text: data.reply ?? '「……ほう。」',
        delta,
        judgeComment: data.judgeComment,
        discoveredWeakness: data.discoveredWeaknessTag ?? null,
      };

      setMessages([...nextHistory, opponentMsg]);
      setPersuasion(outcome.nextPersuasion);
      setEmotion(outcome.status === 'victory' ? 'convinced' : nextEmotion);
      setDiscoveredWeaknesses(outcome.nextWeaknesses);
      setLastDelta(delta);
      setDeltaKey((k) => k + 1);

      const updatedBestDelta = Math.max(bestDeltaInRun, delta);
      setBestDeltaInRun(updatedBestDelta);

      if (outcome.hitType === 'critical') {
        soundFX.playCriticalHit();
        setImpactEffect('critical');
      } else if (outcome.hitType === 'positive') {
        soundFX.playPositiveHit();
        setImpactEffect('positive');
      } else if (outcome.hitType === 'penalty') {
        soundFX.playPenaltyBuzz();
        setImpactEffect('penalty');
      } else {
        setImpactEffect(null);
      }

      window.setTimeout(() => setImpactEffect(null), 500);

      if (outcome.status === 'victory' || outcome.status === 'defeat') {
        const isVictory = outcome.status === 'victory';
        const rank = calculateRank({
          victory: isVictory,
          finalPersuasion: outcome.nextPersuasion,
          turnsUsed: turn,
          maxTurns: scenario.maxTurns,
        });

        const updatedRecords = mergeBestRecord(
          records,
          scenario.id,
          rank,
          outcome.nextPersuasion,
          turn,
          updatedBestDelta
        );
        setRecords(updatedRecords);
        try {
          localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(updatedRecords));
        } catch {
          // ignore storage failure
        }

        window.setTimeout(() => {
          if (isVictory) soundFX.playVictoryFanfare();
          else soundFX.playDefeatSting();

          setVerdict({
            victory: isVictory,
            rank,
            finalPersuasion: outcome.nextPersuasion,
            turnsUsed: turn,
            bestDelta: updatedBestDelta,
            closingVerdict: data.closingVerdict ?? '',
          });
          setGameState('gameover');
        }, 550);
      } else {
        setTurn(outcome.nextTurn);
      }
    } catch {
      setMessages(messages);
      setDraftText(validation.cleaned);
      setErrorMsg('サーバーに接続できませんでした。少し待ってから再度送信してください。');
      soundFX.playPenaltyBuzz();
    } finally {
      setIsSubmitting(false);
    }
  }, [
    bestDeltaInRun,
    discoveredWeaknesses,
    draftText,
    gameState,
    isSubmitting,
    messages,
    persuasion,
    records,
    scenario,
    stance,
    turn,
  ]);

  if (gameState === 'title') {
    return (
      <TitleScreen
        selectedScenarioId={selectedScenarioId}
        onSelectScenario={(id) => {
          soundFX.playClick();
          setSelectedScenarioId(id);
        }}
        onStart={handleStartFromTitle}
        records={records}
        muted={muted}
        onToggleMute={handleToggleMute}
      />
    );
  }

  const currentIdx = SCENARIOS.findIndex((s) => s.id === scenario.id);
  const nextScenario =
    currentIdx >= 0 && currentIdx + 1 < SCENARIOS.length ? SCENARIOS[currentIdx + 1] : null;

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#0B101B] text-[#F4EFE6] p-3 sm:p-4 lg:p-5 flex flex-col lg:overflow-hidden">
      <main className="mx-auto w-full max-w-[1360px] flex-1 min-h-0 flex flex-col lg:flex-row gap-4">
        <div className="lg:w-[390px] xl:w-[420px] shrink-0 lg:min-h-0">
          <OpponentStage
            scenario={scenario}
            persuasion={persuasion}
            emotion={emotion}
            lastDelta={lastDelta}
            deltaKey={deltaKey}
            discoveredWeaknesses={discoveredWeaknesses}
            impactEffect={impactEffect}
          />
        </div>

        <DialogueArena
          scenario={scenario}
          turn={turn}
          messages={messages}
          stance={stance}
          onChangeStance={(s) => {
            soundFX.playClick();
            setStance(s);
          }}
          draftText={draftText}
          onChangeDraft={setDraftText}
          onApplyCard={handleApplyCard}
          onSubmitArgument={() => void handleSubmitArgument()}
          isSubmitting={isSubmitting}
          errorMsg={errorMsg}
          onDismissError={() => setErrorMsg(null)}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenCases={() => setShowCaseModal(true)}
          onRestart={() => {
            soundFX.playGavelStart();
            initScenarioRun(scenario.id);
          }}
          onPause={() => setGameState('paused')}
          isStaticMode={backendMode === 'static'}
        />
      </main>

      {gameState === 'paused' && !showCaseModal && (
        <PauseModal
          scenario={scenario}
          onResume={() => setGameState('playing')}
          onRestart={() => {
            soundFX.playGavelStart();
            initScenarioRun(scenario.id);
          }}
          onOpenCases={() => setShowCaseModal(true)}
          onReturnTitle={() => {
            setShowCaseModal(false);
            setGameState('title');
          }}
        />
      )}

      {showCaseModal && (
        <CaseSelectModal
          currentScenarioId={scenario.id}
          records={records}
          onSelect={(id) => {
            soundFX.playGavelStart();
            initScenarioRun(id);
          }}
          onClose={() => setShowCaseModal(false)}
        />
      )}

      {gameState === 'gameover' && verdict && !showCaseModal && (
        <VerdictModal
          victory={verdict.victory}
          scenario={scenario}
          rank={verdict.rank}
          finalPersuasion={verdict.finalPersuasion}
          turnsUsed={verdict.turnsUsed}
          bestDelta={verdict.bestDelta}
          closingVerdict={verdict.closingVerdict}
          hasNextCase={Boolean(nextScenario)}
          onRetry={(e) => {
            e?.currentTarget?.blur();
            soundFX.playGavelStart();
            initScenarioRun(scenario.id);
          }}
          onNextCase={(e) => {
            e?.currentTarget?.blur();
            if (nextScenario) {
              soundFX.playGavelStart();
              initScenarioRun(nextScenario.id);
            }
          }}
          onOpenCases={() => setShowCaseModal(true)}
          onReturnTitle={() => {
            setVerdict(null);
            setGameState('title');
          }}
        />
      )}
    </div>
  );
}
