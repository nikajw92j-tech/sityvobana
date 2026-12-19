import { z } from 'zod';
import { handle, json, readBody } from '@/shared/lib/http';
import { playerIdFrom } from '@/shared/lib/player-id';
import { startGame } from '@/features/game/service/game.service';

const Body = z.object({ mode: z.enum(['daily', 'practice']) });

export const POST = handle(async (req: Request) => {
  const { mode } = await readBody(req, Body);
  return json(await startGame(playerIdFrom(req), mode));
});
