import { NextResponse } from 'next/server';
import { z } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** route handler-ის შეცდომების ერთიანი დამუშავება */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      if (err instanceof z.ZodError) {
        return json({ error: err.issues[0]?.message ?? 'არასწორი მონაცემები' }, 400);
      }
      console.error(err);
      return json({ error: 'სერვერის შეცდომა' }, 500);
    }
  };
}

export async function readBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  const body = await req.json().catch(() => {
    throw new HttpError(400, 'არასწორი JSON');
  });
  return schema.parse(body);
}
