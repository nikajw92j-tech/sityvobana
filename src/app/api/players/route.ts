import { z } from 'zod';
import { handle, json, readBody } from '@/shared/lib/http';
import { registerPlayer } from '@/features/game/service/game.service';

const Body = z.object({
  nickname: z.string().trim().min(2, 'სახელი მინიმუმ 2 სიმბოლო').max(20, 'სახელი მაქსიმუმ 20 სიმბოლო'),
});

export const POST = handle(async (req: Request) => {
  const { nickname } = await readBody(req, Body);
  return json(await registerPlayer(nickname), 201);
});
