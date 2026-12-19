import { z } from 'zod';
import { handle, json, readBody } from '@/shared/lib/http';
import { playerIdFrom } from '@/shared/lib/player-id';
import { submitGuess } from '@/features/game/service/game.service';

const Body = z.object({ guess: z.string().max(20) });

export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  const { guess } = await readBody(req, Body);
  return json(await submitGuess(id, playerIdFrom(req), guess));
});
