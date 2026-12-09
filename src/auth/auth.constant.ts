export const JWT_SECRET =
  process.env.JWT_SECRET ?? 'dev-secret-ganti-di-produksi';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '15m';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/auth',
};
