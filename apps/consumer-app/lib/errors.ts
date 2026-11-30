const COPY: Record<string, string> = {
  NO_CONSUMER: 'Please sign in again.',
  NOT_AUTHENTICATED: 'Please sign in again.',
  ROLE_CONFLICT: 'This account is used for SomenTm Fleet. Use a different number/email.',
  INVALID_NAME: 'Enter your full name (2 to 80 characters).',
  INVALID_PHONE: 'Enter a valid 10-digit Indian mobile number.',
  INVALID_EMAIL: 'Enter a valid email address.',
};

export const roleConflictMessage = COPY.ROLE_CONFLICT;

export function toUserMessage(err: unknown): string {
  const code = (err as { details?: string } | null)?.details;

  return (
    (code && COPY[code]) ||
    'Something went wrong. Try again, or call 112.'
  );
}