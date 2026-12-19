import mongoose from 'mongoose';
import { mongo } from '@/shared/lib/mongo';
import { json } from '@/shared/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await mongo.connect();
    return json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
  } catch {
    return json({ status: 'error', db: 'unreachable' }, 503);
  }
}
