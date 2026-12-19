import { HttpError } from './http';

export function playerIdFrom(req: Request): string {
  const id = req.headers.get('x-player-id');
  if (!id) throw new HttpError(401, 'ჯერ დარეგისტრირდით');
  return id;
}
