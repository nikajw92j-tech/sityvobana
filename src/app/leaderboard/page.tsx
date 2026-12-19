import Link from 'next/link';
import { getLeaderboard } from '@/features/game/service/game.service';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ლიდერბორდი — სიტყვობანა' };

const MEDALS = ['🥇', '🥈', '🥉'];

export default async function LeaderboardPage() {
  let data: Awaited<ReturnType<typeof getLeaderboard>> | null = null;
  try {
    data = await getLeaderboard();
  } catch (err) {
    console.error(err);
  }

  if (!data) {
    return <p className="py-24 text-center text-rose-400">ბაზასთან კავშირი ვერ დამყარდა. სცადეთ მოგვიანებით.</p>;
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 md:grid-cols-2">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="mb-1 text-lg font-bold text-white">📅 დღის სიტყვა</h2>
        <p className="mb-4 text-xs text-slate-400">{data.date} · გამომცნობები</p>
        {data.today.length === 0 ? (
          <p className="text-sm text-slate-400">
            დღეს ჯერ არავის გამოუცნია.{' '}
            <Link href="/" className="text-indigo-300 underline">
              იყავი პირველი!
            </Link>
          </p>
        ) : (
          <ol className="space-y-2">
            {data.today.map((r, i) => (
              <li key={r.id} className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2 text-sm">
                <span>
                  <span className="inline-block w-7">{MEDALS[i] ?? `${i + 1}.`}</span>
                  {r.nickname} {r.hintUsed && <span title="მინიშნებით">💡</span>}
                </span>
                <span className="text-slate-300">
                  {r.attempts}/6 · <b className="text-amber-300">{r.score}</b>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="mb-1 text-lg font-bold text-white">🏆 საერთო რეიტინგი</h2>
        <p className="mb-4 text-xs text-slate-400">ჯამური ქულა ყველა თამაშიდან</p>
        {data.allTime.length === 0 ? (
          <p className="text-sm text-slate-400">ჯერ არავის უთამაშია.</p>
        ) : (
          <ol className="space-y-2">
            {data.allTime.map((r, i) => (
              <li key={r.id} className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2 text-sm">
                <span>
                  <span className="inline-block w-7">{MEDALS[i] ?? `${i + 1}.`}</span>
                  {r.nickname}
                </span>
                <span className="text-slate-300">
                  {r.won}/{r.played} · 🔥{r.bestStreak} · <b className="text-amber-300">{r.totalScore}</b>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
