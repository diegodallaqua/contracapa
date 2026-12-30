const STORAGE_KEY = 'contracapa-signed-in';

/**
 * Remembers in this browser that someone was signed in, so that a returning reader waits for the
 * shelf instead of seeing the first page for a moment. Only the server knows if the session is valid.
 */
export function rememberSession(isSignedIn: boolean): void {
  try {
    if (isSignedIn) localStorage.setItem(STORAGE_KEY, 'true');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // The browser is blocking the storage: the first page may appear before the shelf.
  }
}

export function wasSignedIn(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}
