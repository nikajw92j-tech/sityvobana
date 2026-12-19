'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GameMode, PublicGame, PublicPlayer } from '../service/game.service';
import { api, ApiError, getStoredPlayerId, storePlayerId } from '../api/client';
import { MAX_GUESSES, WORD_LENGTH, HINT_PENALTY, type LetterState } from '../lib/rules';
import { KEY_ROWS, mapPhysicalKey } from '../lib/keyboard';
import { NicknameForm } from './NicknameForm';
import { HelpModal } from './HelpModal';
import { ResultModal } from './ResultModal';

const STATE_RANK: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 };

const TILE_COLORS: Record<LetterState, string> = {
  correct: 'bg-emerald-600 border-emerald-600 text-white',
  present: 'bg-amber-500 border-amber-500 text-white',
  absent: 'bg-slate-600 border-slate-600 text-white',
};

export function Game() {
  const [player, setPlayer] = useState<PublicPlayer | null>(null);
  const [booting, setBooting] = useState(true);
  const [mode, setMode] = useState<GameMode>('daily');
  const [game, setGame] = useState<PublicGame | null>(null);
  const [current, setCurrent] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [revealRow, setRevealRow] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const loadGame = useCallback(
    async (m: GameMode) => {
      setBusy(true);
      setCurrent('');
      setRevealRow(null);
      setShowResult(false);
      try {
        const g = await api.start(m);
        setGame(g);
        if (g.status !== 'playing') setShowResult(true);
      } catch (err) {
        flash(err instanceof Error ? err.message : 'შეცდომა');
      } finally {
        setBusy(false);
      }
    },
    [flash],
  );

  // მოთამაშის აღდგენა localStorage-დან და დღის სიტყვის ჩატვირთვა
  useEffect(() => {
    const id = getStoredPlayerId();
    const boot = id ? api.me() : Promise.reject(new ApiError(401, 'no player'));
    boot
      .then((p) => {
        setPlayer(p);
        void loadGame('daily');
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          storePlayerId(null);
          if (!id) setShowHelp(true);
        }
      })
      .finally(() => setBooting(false));
  }, [loadGame]);

  const switchMode = (m: GameMode) => {
    setMode(m);
    void loadGame(m);
  };

  const submit = useCallback(async () => {
    if (!game || game.status !== 'playing' || busy) return;
    if ([...current].length !== WORD_LENGTH) {
      setShake(true);
      window.setTimeout(() => setShake(false), 500);
      flash('საჭიროა 5 ასო');
      return;
    }
    setBusy(true);
    try {
      const res = await api.guess(game.id, current);
      setRevealRow(res.game.guesses.length - 1);
      setGame(res.game);
      setCurrent('');
      if (res.player) setPlayer(res.player);
      if (res.game.status !== 'playing') {
        window.setTimeout(() => setShowResult(true), WORD_LENGTH * 150 + 600);
      }
    } catch (err) {
      setShake(true);
      window.setTimeout(() => setShake(false), 500);
      flash(err instanceof Error ? err.message : 'შეცდომა');
    } finally {
      setBusy(false);
    }
  }, [game, current, busy, flash]);

  const press = useCallback(
    (key: string) => {
      if (!game || game.status !== 'playing') return;
      if (key === 'ENTER') return void submit();
      if (key === 'BACK') return setCurrent((c) => [...c].slice(0, -1).join(''));
      setCurrent((c) => ([...c].length < WORD_LENGTH ? c + key : c));
    },
    [game, submit],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'Enter') return press('ENTER');
      if (e.key === 'Backspace') return press('BACK');
      const letter = mapPhysicalKey(e.key);
      if (letter) press(letter);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  const keyStates = useMemo(() => {
    const map = new Map<string, LetterState>();
    game?.guesses.forEach((g) =>
      [...g.word].forEach((ch, i) => {
        const s = g.pattern[i];
        const prev = map.get(ch);
        if (!prev || STATE_RANK[s] > STATE_RANK[prev]) map.set(ch, s);
      }),
    );
    return map;
  }, [game]);

  const takeHint = async () => {
    if (!game || game.hintUsed || game.status !== 'playing') return;
    try {
      setGame(await api.hint(game.id));
    } catch (err) {
      flash(err instanceof Error ? err.message : 'შეცდომა');
    }
  };

  const logout = () => {
    storePlayerId(null);
    setPlayer(null);
    setGame(null);
  };

  if (booting) {
    return <div className="py-24 text-center text-slate-400">იტვირთება...</div>;
  }

  if (!player) {
    return (
      <>
        <NicknameForm
          onDone={(p) => {
            storePlayerId(p.id);
            setPlayer(p);
            switchMode('daily');
          }}
          onHelp={() => setShowHelp(true)}
        />
        {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      </>
    );
  }

  const rows = Array.from({ length: MAX_GUESSES }, (_, r) => {
    const g = game?.guesses[r];
    if (g) return { letters: [...g.word], pattern: g.pattern, kind: 'done' as const };
    if (game && r === game.guesses.length && game.status === 'playing') {
      return { letters: [...current], pattern: null, kind: 'active' as const };
    }
    return { letters: [], pattern: null, kind: 'empty' as const };
  });

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 px-3 pb-6">
      {/* მოთამაშე და რეჟიმი */}
      <div className="flex w-full items-center justify-between text-sm text-slate-300">
        <span>
          👤 <b className="text-white">{player.nickname}</b> · ⭐ {player.totalScore} · 🔥 {player.currentStreak}
        </span>
        <div className="flex gap-3">
          <button onClick={() => setShowHelp(true)} className="hover:text-white" aria-label="წესები">
            ❔ წესები
          </button>
          <button onClick={logout} className="hover:text-white">
            გასვლა
          </button>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 rounded-xl bg-slate-800 p-1 text-sm font-semibold">
        {(['daily', 'practice'] as const).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`rounded-lg py-2 transition ${mode === m ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            {m === 'daily' ? '📅 დღის სიტყვა' : '🎯 ვარჯიში'}
          </button>
        ))}
      </div>

      {game && (
        <div className="flex w-full items-center justify-between gap-2 text-sm">
          <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-200">
            კატეგორია: <b className="text-indigo-300">{game.category}</b>
          </span>
          {game.status === 'playing' && !game.hintUsed && (
            <button
              onClick={takeHint}
              className="rounded-full border border-amber-500/60 px-3 py-1 text-amber-300 hover:bg-amber-500/10"
            >
              💡 მინიშნება (−{HINT_PENALTY})
            </button>
          )}
        </div>
      )}
      {game?.hint && game.status === 'playing' && (
        <p className="w-full rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-200">💡 {game.hint}</p>
      )}

      {/* დაფა */}
      <div className="relative grid gap-1.5" aria-label="სათამაშო დაფა">
        {toast && (
          <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg">
            {toast}
          </div>
        )}
        {rows.map((row, r) => (
          <div
            key={r}
            className={`grid grid-cols-5 gap-1.5 ${shake && row.kind === 'active' ? 'animate-shake' : ''}`}
          >
            {Array.from({ length: WORD_LENGTH }, (_, i) => {
              const ch = row.letters[i] ?? '';
              const state = row.pattern?.[i];
              const reveal = r === revealRow;
              return (
                <div
                  key={i}
                  style={reveal ? { animationDelay: `${i * 150}ms` } : undefined}
                  className={`flex h-14 w-14 items-center justify-center rounded-md border-2 text-2xl font-bold select-none sm:h-16 sm:w-16 sm:text-3xl ${
                    state
                      ? `${TILE_COLORS[state]} ${reveal ? 'animate-flip' : ''}`
                      : ch
                        ? 'animate-pop border-slate-400 text-white'
                        : 'border-slate-700 text-white'
                  }`}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {game && game.status !== 'playing' && !showResult && (
        <button onClick={() => setShowResult(true)} className="text-sm text-indigo-300 underline">
          შედეგის ნახვა
        </button>
      )}

      {/* კლავიატურა */}
      <div className="mt-1 flex w-full flex-col gap-1.5" aria-label="კლავიატურა">
        {KEY_ROWS.map((row, r) => (
          <div key={r} className="flex justify-center gap-1">
            {row.map((k) => {
              const s = keyStates.get(k);
              const wide = k === 'ENTER' || k === 'BACK';
              return (
                <button
                  key={k}
                  onClick={() => press(k)}
                  disabled={busy && k === 'ENTER'}
                  className={`h-12 rounded-md text-base font-semibold transition active:scale-95 sm:h-14 ${
                    wide ? 'min-w-0 flex-[1.6] px-1 text-xs sm:text-sm' : 'min-w-0 flex-1'
                  } ${s ? TILE_COLORS[s] : 'bg-slate-500/70 text-white hover:bg-slate-500'}`}
                >
                  {k === 'ENTER' ? 'შეყვანა' : k === 'BACK' ? '⌫' : k}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {showResult && game && game.status !== 'playing' && (
        <ResultModal
          game={game}
          player={player}
          onClose={() => setShowResult(false)}
          onPlayAgain={() => switchMode('practice')}
        />
      )}
    </div>
  );
}
