/**
 * The public site is static: there is no word server behind it, and every
 * request to /api/words/* is a 404 the player waits on. The word lists ship
 * with the app, so the server is only asked in development or when a build
 * says one exists (VITE_WORD_API=1).
 */
export const WORD_API_ENABLED = import.meta.env.DEV || import.meta.env.VITE_WORD_API === '1';
