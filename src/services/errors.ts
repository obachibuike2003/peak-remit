/** A problem the person can fix. `message` is shown on the screen as it is. */
export class UserError extends Error {}

export const errorMessage = (error: unknown) =>
  error instanceof UserError
    ? error.message
    : 'Something went wrong. Check your connection and try again.';
