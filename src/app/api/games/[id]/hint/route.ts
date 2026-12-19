import { handle, json } from '@/shared/lib/http';
import { playerIdFrom } from '@/shared/lib/player-id';
import { revealHint } from '@/features/game/service/game.service';

export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  return json(await revealHint(id, playerIdFrom(req)));
});
