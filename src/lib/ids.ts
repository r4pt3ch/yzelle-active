/**
 * A unique id created on the phone for every record the user saves.
 * The database has a unique constraint on it, so a save that is sent twice
 * (for example on a weak connection) can never create a duplicate.
 */
export function newClientId(): string {
  return crypto.randomUUID();
}
