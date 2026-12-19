import { handle, json } from '@/shared/lib/http';
import { playerIdFrom } from '@/shared/lib/player-id';
import { getGame } from '@/features/game/service/game.service';

export const GET = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  return json(await getGame(id, playerIdFrom(req)));
});
