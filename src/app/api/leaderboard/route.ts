import { handle, json } from '@/shared/lib/http';
import { getLeaderboard } from '@/features/game/service/game.service';

export const dynamic = 'force-dynamic';

export const GET = handle(async () => json(await getLeaderboard()));
