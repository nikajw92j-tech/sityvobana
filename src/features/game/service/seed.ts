import { WORDS } from '../data/words';
import { Word } from '../schema/word.schema';

/** სიტყვების ბაზის შევსება/განახლება. უსაფრთხოა მრავალჯერ გაშვება. */
export async function seedWords(): Promise<void> {
  const count = await Word.estimatedDocumentCount();
  if (count === WORDS.length) return;
  await Word.bulkWrite(
    WORDS.map((w) => ({
      updateOne: { filter: { word: w.word }, update: { $set: w }, upsert: true },
    })),
  );
  console.log(`Seeded ${WORDS.length} words`);
}
