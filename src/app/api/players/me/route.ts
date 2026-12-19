import { handle, json } from '@/shared/lib/http';
import { playerIdFrom } from '@/shared/lib/player-id';
import { getPlayer } from '@/features/game/service/game.service';

export const GET = handle(async (req: Request) => json(await getPlayer(playerIdFrom(req))));
