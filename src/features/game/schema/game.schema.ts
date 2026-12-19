import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const guessSchema = new Schema(
  {
    word: { type: String, required: true },
    pattern: { type: [String], required: true }, // 'correct' | 'present' | 'absent'
  },
  { _id: false },
);

const gameSchema = new Schema(
  {
    player: { type: Schema.Types.ObjectId, ref: 'Player', required: true, index: true },
    word: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
    mode: { type: String, enum: ['daily', 'practice'], required: true },
    date: { type: String, required: true }, // YYYY-MM-DD (თბილისის დროით)
    guesses: { type: [guessSchema], default: [] },
    status: { type: String, enum: ['playing', 'won', 'lost'], default: 'playing' },
    hintUsed: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    finishedAt: { type: Date },
  },
  { timestamps: true },
);

// ერთ მოთამაშეს დღეში მხოლოდ ერთი "დღის სიტყვა"
gameSchema.index(
  { player: 1, mode: 1, date: 1 },
  { unique: true, partialFilterExpression: { mode: 'daily' } },
);
gameSchema.index({ mode: 1, date: 1, status: 1, score: -1 });

export type GameDoc = InferSchemaType<typeof gameSchema>;
export const Game: Model<GameDoc> = (models.Game as Model<GameDoc>) || model<GameDoc>('Game', gameSchema);
