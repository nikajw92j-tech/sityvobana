export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const HINT_PENALTY = 50;

export type LetterState = 'correct' | 'present' | 'absent';

const GEORGIAN_WORD = new RegExp(`^[\\u10D0-\\u10F0]{${WORD_LENGTH}}$`);

export function isValidGuess(guess: string): boolean {
  return GEORGIAN_WORD.test(guess);
}

/** Wordle-ის შეფასება: გამეორებული ასოები სწორად ითვლება. */
export function evaluateGuess(guess: string, answer: string): LetterState[] {
  const g = [...guess];
  const a = [...answer];
  const result: LetterState[] = Array(g.length).fill('absent');
  const remaining = new Map<string, number>();

  g.forEach((ch, i) => {
    if (ch === a[i]) result[i] = 'correct';
    else remaining.set(a[i], (remaining.get(a[i]) ?? 0) + 1);
  });
  g.forEach((ch, i) => {
    if (result[i] === 'correct') return;
    const left = remaining.get(ch) ?? 0;
    if (left > 0) {
      result[i] = 'present';
      remaining.set(ch, left - 1);
    }
  });
  return result;
}

/** ქულა: რაც ნაკლებ ცდაში გამოიცნობ, მით მეტი. მინიშნება -50. */
export function computeScore(won: boolean, attempts: number, hintUsed: boolean): number {
  if (!won) return 0;
  const base = (MAX_GUESSES + 1 - attempts) * 100;
  return Math.max(10, base - (hintUsed ? HINT_PENALTY : 0));
}

/** დღევანდელი თარიღი თბილისის დროით (YYYY-MM-DD). */
export function todayKey(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tbilisi' }).format(now);
}

/** თარიღიდან დეტერმინისტული ინდექსი — ყველას ერთი და იგივე დღის სიტყვა აქვს. */
export function dailyIndex(date: string, total: number): number {
  let h = 2166136261;
  for (const ch of `sityvobana:${date}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % total;
}
