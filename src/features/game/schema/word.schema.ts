import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const wordSchema = new Schema(
  {
    word: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    hint: { type: String, required: true },
    fact: { type: String, required: true },
  },
  { timestamps: true },
);

export type WordDoc = InferSchemaType<typeof wordSchema>;
export const Word: Model<WordDoc> = (models.Word as Model<WordDoc>) || model<WordDoc>('Word', wordSchema);
