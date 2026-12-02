/** Generates a unique, URL-safe identifier for domain entities. */
export function createId(): string {
  return crypto.randomUUID()
}
