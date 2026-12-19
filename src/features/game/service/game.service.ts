import { isValidObjectId, type HydratedDocument, type Types } from 'mongoose';
import { mongo } from '@/shared/lib/mongo';
import { HttpError } from '@/shared/lib/http';
import { Game, type GameDoc } from '../schema/game.schema';
import { Player, type PlayerDoc } from '../schema/player.schema';
import { Word, type WordDoc } from '../schema/word.schema';
import {
  MAX_GUESSES,
  computeScore,
  dailyIndex,
  evaluateGuess,
  isValidGuess,
  todayKey,
  type LetterState,
} from '../lib/rules';

export type GameMode = 'daily' | 'practice';

export type PublicGame = {
  id: string;
  mode: GameMode;
  date: string;
  category: string;
  guesses: { word: string; pattern: LetterState[] }[];
  status: 'playing' | 'won' | 'lost';
  hintUsed: boolean;
  hint: string | null;
  score: number;
  // მხოლოდ თამაშის დასრულების შემდეგ
  answer: string | null;
  fact: string | null;
};

export type PublicPlayer = {
  id: string;
  nickname: string;
  totalScore: number;
  played: number;
  won: number;
  currentStreak: number;
  bestStreak: number;
  distribution: number[];
};

function toPublicPlayer(p: HydratedDocument<PlayerDoc>): PublicPlayer {
  return {
    id: p.id,
    nickname: p.nickname,
    totalScore: p.totalScore,
    played: p.played,
    won: p.won,
    currentStreak: p.currentStreak,
    bestStreak: p.bestStreak,
    distribution: p.distribution,
  };
}

function toPublicGame(g: HydratedDocument<GameDoc>, w: WordDoc): PublicGame {
  const finished = g.status !== 'playing';
  return {
    id: g.id,
    mode: g.mode,
    date: g.date,
    category: w.category,
    guesses: g.guesses.map((x) => ({ word: x.word, pattern: x.pattern as LetterState[] })),
    status: g.status,
    hintUsed: g.hintUsed,
    hint: g.hintUsed || finished ? w.hint : null,
    score: g.score,
    answer: finished ? w.word : null,
    fact: finished ? w.fact : null,
  };
}

async function requirePlayer(playerId: string) {
  if (!isValidObjectId(playerId)) throw new HttpError(401, 'მოთამაშე ვერ მოიძებნა');
  const player = await Player.findById(playerId);
  if (!player) throw new HttpError(401, 'მოთამაშე ვერ მოიძებნა');
  return player;
}

async function requireGame(gameId: string, playerId: string) {
  if (!isValidObjectId(gameId)) throw new HttpError(404, 'თამაში ვერ მოიძებნა');
  const game = await Game.findOne({ _id: gameId, player: playerId });
  if (!game) throw new HttpError(404, 'თამაში ვერ მოიძებნა');
  const word = await Word.findById(game.word).lean();
  if (!word) throw new HttpError(500, 'სიტყვა ვერ მოიძებნა');
  return { game, word };
}

export async function registerPlayer(nickname: string): Promise<PublicPlayer> {
  await mongo.connect();
  const player = await Player.create({ nickname });
  return toPublicPlayer(player);
}

export async function getPlayer(playerId: string): Promise<PublicPlayer> {
  await mongo.connect();
  return toPublicPlayer(await requirePlayer(playerId));
}

export async function startGame(playerId: string, mode: GameMode): Promise<PublicGame> {
  await mongo.connect();
  const player = await requirePlayer(playerId);
  const date = todayKey();

  if (mode === 'daily') {
    const existing = await Game.findOne({ player: player._id, mode: 'daily', date });
    if (existing) {
      const word = await Word.findById(existing.word).lean();
      return toPublicGame(existing, word!);
    }
    const words = await Word.find().sort({ word: 1 }).select('_id').lean();
    const wordId = words[dailyIndex(date, words.length)]._id;
    try {
      const game = await Game.create({ player: player._id, word: wordId, mode, date });
      const word = await Word.findById(wordId).lean();
      return toPublicGame(game, word!);
    } catch (err) {
      // პარალელური მოთხოვნა — უკვე შეიქმნა
      if ((err as { code?: number }).code === 11000) return startGame(playerId, mode);
      throw err;
    }
  }

  // ვარჯიში: შემთხვევითი სიტყვა, რომელიც მოთამაშეს ბოლო 30 თამაშში არ შეხვედრია
  const recent = await Game.find({ player: player._id }).sort({ createdAt: -1 }).limit(30).select('word').lean();
  const exclude = recent.map((g) => g.word);
  let [picked] = await Word.aggregate<WordDoc & { _id: Types.ObjectId }>([
    { $match: { _id: { $nin: exclude } } },
    { $sample: { size: 1 } },
  ]);
  if (!picked) [picked] = await Word.aggregate([{ $sample: { size: 1 } }]);
  const game = await Game.create({ player: player._id, word: picked._id, mode, date });
  return toPublicGame(game, picked);
}

export async function getGame(gameId: string, playerId: string): Promise<PublicGame> {
  await mongo.connect();
  const { game, word } = await requireGame(gameId, playerId);
  return toPublicGame(game, word);
}

export async function submitGuess(
  gameId: string,
  playerId: string,
  rawGuess: string,
): Promise<{ game: PublicGame; player: PublicPlayer | null }> {
  await mongo.connect();
  const guess = rawGuess.trim();
  if (!isValidGuess(guess)) throw new HttpError(400, 'შეიყვანეთ 5 ქართული ასო');

  const { game, word } = await requireGame(gameId, playerId);
  if (game.status !== 'playing') throw new HttpError(409, 'თამაში უკვე დასრულებულია');

  const n = game.guesses.length;
  const pattern = evaluateGuess(guess, word.word);
  const won = guess === word.word;
  const attempts = n + 1;
  const status = won ? 'won' : attempts >= MAX_GUESSES ? 'lost' : 'playing';
  const finished = status !== 'playing';
  const score = finished ? computeScore(won, attempts, game.hintUsed) : 0;

  // guard: თუ ორი მოთხოვნა ერთდროულად მოვიდა, მხოლოდ ერთი ჩაიწერება
  const updated = await Game.findOneAndUpdate(
    { _id: game._id, status: 'playing', [`guesses.${n}`]: { $exists: false } },
    {
      $push: { guesses: { word: guess, pattern } },
      $set: { status, score, ...(finished ? { finishedAt: new Date() } : {}) },
    },
    { new: true },
  );
  if (!updated) throw new HttpError(409, 'ცდა უკვე დამუშავდა, განაახლეთ გვერდი');

  let player: PublicPlayer | null = null;
  if (finished) {
    const p = await requirePlayer(playerId);
    p.played += 1;
    if (won) {
      p.won += 1;
      p.totalScore += score;
      p.currentStreak += 1;
      p.bestStreak = Math.max(p.bestStreak, p.currentStreak);
      const dist = [...p.distribution];
      dist[attempts - 1] = (dist[attempts - 1] ?? 0) + 1;
      p.distribution = dist;
    } else {
      p.currentStreak = 0;
    }
    await p.save();
    player = toPublicPlayer(p);
  }

  return { game: toPublicGame(updated, word), player };
}

export async function revealHint(gameId: string, playerId: string): Promise<PublicGame> {
  await mongo.connect();
  const { game, word } = await requireGame(gameId, playerId);
  if (game.status !== 'playing') throw new HttpError(409, 'თამაში უკვე დასრულებულია');
  if (!game.hintUsed) {
    game.hintUsed = true;
    await game.save();
  }
  return toPublicGame(game, word);
}

export type LeaderboardRow = { id: string; nickname: string; totalScore: number; won: number; played: number; bestStreak: number };
export type DailyRow = { id: string; nickname: string; score: number; attempts: number; hintUsed: boolean };

export async function getLeaderboard(): Promise<{ allTime: LeaderboardRow[]; today: DailyRow[]; date: string }> {
  await mongo.connect();
  const date = todayKey();
  const [top, daily] = await Promise.all([
    Player.find({ played: { $gt: 0 } }).sort({ totalScore: -1, won: -1 }).limit(20).lean(),
    Game.find({ mode: 'daily', date, status: 'won' })
      .sort({ score: -1, finishedAt: 1 })
      .limit(20)
      .populate<{ player: PlayerDoc & { _id: unknown } }>('player', 'nickname')
      .lean(),
  ]);
  return {
    date,
    allTime: top.map((p) => ({
      id: String(p._id),
      nickname: p.nickname,
      totalScore: p.totalScore,
      won: p.won,
      played: p.played,
      bestStreak: p.bestStreak,
    })),
    today: daily
      .filter((g) => g.player)
      .map((g) => ({
        id: String(g._id),
        nickname: g.player.nickname,
        score: g.score,
        attempts: g.guesses.length,
        hintUsed: g.hintUsed,
      })),
  };
}
