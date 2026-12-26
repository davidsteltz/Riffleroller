import { lazy, type ComponentType } from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'riffleroller:chunk-reload-ts';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /loading chunk [\d\w-]+ failed/i,
  /chunkloaderror/i,
  /unable to preload css/i,
  /unexpected token\s*['"]?</i,
];

/**
 * Returns true when an error indicates a stale or failed code-split JS/CSS chunk fetch
 * (typically after a redeploy or dev-server restart while a tab is still open).
 */
export function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const name = err instanceof Error ? err.name : '';
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : String(err);
  if (name === 'ChunkLoadError') return true;
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

function canAttemptChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    const lastTs = raw ? Number(raw) : 0;
    if (Number.isFinite(lastTs) && Date.now() - lastTs < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

function clearChunkReloadFlag(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Wraps React.lazy with automatic short-backoff retries plus a one-time
 * cooldown-guarded reload when a stale dynamic import chunk is encountered.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  retries = 2,
  delayMs = 350
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const mod = await loader();
        clearChunkReloadFlag();
        return mod;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
        }
      }
    }

    if (isChunkLoadError(lastError) && canAttemptChunkReload()) {
      window.location.reload();
      // Keep Suspense settled softly while the browser reloads the fresh bundle
      return new Promise<{ default: T }>(() => {});
    }

    throw lastError;
  });
}
