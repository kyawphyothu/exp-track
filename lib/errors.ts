/** An expected failure whose message is safe to show the user as-is. */
export class UserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserError";
  }
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Try again."): string {
  if (error instanceof UserError) return error.message;
  if (error instanceof Error && /UNIQUE constraint failed/i.test(error.message)) {
    return "That name is already used.";
  }
  if (error instanceof Error && /FOREIGN KEY constraint failed/i.test(error.message)) {
    return "This item is still used elsewhere.";
  }
  return fallback;
}
