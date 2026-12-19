'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PublicGame, PublicPlayer } from '../service/game.service';
import { MAX_GUESSES } from '../lib/rules';
import { Modal } from './Modal';

const EMOJI = { correct: '🟩', present: '🟨', absent: '⬛' } as const;

export function ResultModal({
  game,
  player,
  onClose,
  onPlayAgain,
}: {
  game: PublicGame;
  player: PublicPlayer;
  onClose: () => void;
  onPlayAgain: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const won = game.status === 'won';
  const maxDist = Math.max(1, ...player.distribution);
  const winRate = player.played ? Math.round((player.won / player.played) * 100) : 0;

  const share = async () => {
    const header = `სიტყვობანა ${game.mode === 'daily' ? game.date : '(ვარჯიში)'} ${won ? game.guesses.length : 'X'}/${MAX_GUESSES}${game.hintUsed ? ' 💡' : ''}`;
    const grid = game.guesses.map((g) => g.pattern.map((p) => EMOJI[p]).join('')).join('\n');
    await navigator.clipboard.writeText(`${header}\n\n${grid}\n${window.location.origin}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal title={won ? '🎉 გილოცავთ!' : '😔 ამჯერად ვერ გამოვიდა'} onClose={onClose}>
      <div className="space-y-5">
        <div className="text-center">
          <p className="text-sm text-slate-400">სიტყვა იყო</p>
          <p className="text-4xl font-bold tracking-widest text-emerald-400">{game.answer}</p>
          <p className="mt-1 text-sm text-slate-300">{game.hint}</p>
          {won && <p className="mt-2 font-semibold text-amber-300">+{game.score} ქულა</p>}
        </div>

        {game.fact && (
          <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-4">
            <p className="mb-1 text-xs font-bold tracking-wider text-indigo-300 uppercase">🧠 იცოდით?</p>
            <p className="text-sm leading-relaxed">{game.fact}</p>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            [player.played, 'თამაში'],
            [`${winRate}%`, 'მოგება'],
            [player.currentStreak, 'სერია'],
            [player.bestStreak, 'რეკორდი'],
          ].map(([v, l]) => (
            <div key={l}>
              <div className="text-2xl font-bold text-white">{v}</div>
              <div className="text-xs text-slate-400">{l}</div>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">ცდების განაწილება</p>
          <div className="space-y-1">
            {player.distribution.map((n, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-3">{i + 1}</span>
                <div
                  className={`rounded px-2 py-0.5 text-right font-bold text-white ${
                    won && game.guesses.length === i + 1 ? 'bg-emerald-600' : 'bg-slate-600'
                  }`}
                  style={{ width: `${Math.max(8, (n / maxDist) * 100)}%` }}
                >
                  {n}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={share} className="rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-500">
            {copied ? '✓ დაკოპირდა' : '📋 გაზიარება'}
          </button>
          <button onClick={onPlayAgain} className="rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-500">
            🎯 ახალი სიტყვა
          </button>
        </div>
        <Link href="/leaderboard" className="block text-center text-sm text-indigo-300 underline">
          🏆 ლიდერბორდი
        </Link>
      </div>
    </Modal>
  );
}
