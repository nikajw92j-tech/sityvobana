'use client';

import { useState, type FormEvent } from 'react';
import type { PublicPlayer } from '../service/game.service';
import { api } from '../api/client';

export function NicknameForm({ onDone, onHelp }: { onDone: (p: PublicPlayer) => void; onHelp: () => void }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onDone(await api.register(nickname));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'შეცდომა');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-sm px-4">
      <div className="mb-8 flex justify-center gap-1.5">
        {[...'სიტყვ'].map((ch, i) => (
          <span
            key={i}
            style={{ animationDelay: `${i * 150}ms` }}
            className={`animate-flip flex h-12 w-12 items-center justify-center rounded-md text-2xl font-bold text-white ${
              ['bg-emerald-600', 'bg-amber-500', 'bg-slate-600', 'bg-emerald-600', 'bg-amber-500'][i]
            }`}
          >
            {ch}
          </span>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900/60 p-6">
        <h2 className="text-center text-lg font-bold text-white">მოგესალმებით სიტყვობანაში!</h2>
        <p className="text-center text-sm text-slate-400">შეიყვანეთ სახელი, რომლითაც ლიდერბორდზე გამოჩნდებით</p>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="მაგ. ნიკა"
          maxLength={20}
          autoFocus
          className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
        />
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <button
          disabled={busy || nickname.trim().length < 2}
          className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {busy ? 'იტვირთება...' : 'თამაშის დაწყება'}
        </button>
        <button type="button" onClick={onHelp} className="w-full text-sm text-slate-400 hover:text-white">
          ❔ როგორ ვითამაშოთ?
        </button>
      </form>
    </div>
  );
}
