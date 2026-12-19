import mongoose from 'mongoose';

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 1000;

type Cache = { promise: Promise<typeof mongoose> | null; seeded: Promise<void> | null };

// Next.js-ის hot reload-ისა და serverless ფუნქციებისთვის კავშირს გლობალურად ვინახავთ,
// რომ ყოველ მოთხოვნაზე ახალი კავშირი არ გაიხსნას.
const globalForMongo = globalThis as unknown as { __mongo?: Cache };
const cache: Cache = globalForMongo.__mongo ?? { promise: null, seeded: null };
globalForMongo.__mongo = cache;

async function connectWithRetry(uri: string, retries = MAX_RETRIES): Promise<typeof mongoose> {
  try {
    return await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  } catch (error) {
    if (retries <= 0) throw error;
    console.warn(`MongoDB connection failed, retrying... (${MAX_RETRIES - retries + 1}/${MAX_RETRIES})`);
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    return connectWithRetry(uri, retries - 1);
  }
}

class MongoClientManager {
  async connect(): Promise<void> {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI environment variable is not set');
    if (!cache.promise) {
      cache.promise = connectWithRetry(uri).catch((err) => {
        cache.promise = null;
        throw err;
      });
    }
    await cache.promise;

    // პირველი კავშირისას სიტყვების ბაზას ვავსებთ (idempotent)
    if (!cache.seeded) {
      const { seedWords } = await import('@/features/game/service/seed');
      cache.seeded = seedWords().catch((err) => {
        cache.seeded = null;
        throw err;
      });
    }
    await cache.seeded;
  }

  async disconnect(): Promise<void> {
    if (cache.promise) {
      await mongoose.disconnect();
      cache.promise = null;
      cache.seeded = null;
    }
  }
}

export const mongo = new MongoClientManager();
export { MongoClientManager };
