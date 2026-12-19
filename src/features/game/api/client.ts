import type { PublicGame, PublicPlayer, GameMode } from '../service/game.service';

const PLAYER_KEY = 'sityvobana:player';

export function getStoredPlayerId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(PLAYER_KEY);
}

export function storePlayerId(id: string | null) {
  if (id) localStorage.setItem(PLAYER_KEY, id);
  else localStorage.removeItem(PLAYER_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const playerId = getStoredPlayerId();
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(playerId ? { 'x-player-id': playerId } : {}),
      ...init.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'დაფიქსირდა შეცდომა');
  return data as T;
}

export const api = {
  register: (nickname: string) =>
    request<PublicPlayer>('/api/players', { method: 'POST', body: JSON.stringify({ nickname }) }),
  me: () => request<PublicPlayer>('/api/players/me'),
  start: (mode: GameMode) =>
    request<PublicGame>('/api/games', { method: 'POST', body: JSON.stringify({ mode }) }),
  guess: (id: string, guess: string) =>
    request<{ game: PublicGame; player: PublicPlayer | null }>(`/api/games/${id}/guess`, {
      method: 'POST',
      body: JSON.stringify({ guess }),
    }),
  hint: (id: string) => request<PublicGame>(`/api/games/${id}/hint`, { method: 'POST' }),
};
