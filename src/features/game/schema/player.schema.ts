import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const playerSchema = new Schema(
  {
    nickname: { type: String, required: true, trim: true, minlength: 2, maxlength: 20 },
    totalScore: { type: Number, default: 0 },
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    // distribution[i] = რამდენჯერ გამოიცნო i+1 ცდაში
    distribution: { type: [Number], default: () => [0, 0, 0, 0, 0, 0] },
  },
  { timestamps: true },
);

playerSchema.index({ totalScore: -1 });

export type PlayerDoc = InferSchemaType<typeof playerSchema>;
export const Player: Model<PlayerDoc> =
  (models.Player as Model<PlayerDoc>) || model<PlayerDoc>('Player', playerSchema);
