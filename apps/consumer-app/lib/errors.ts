const COPY: Record<string, string> = {
  NO_CONSUMER: 'Please sign in again.',
  NOT_AUTHENTICATED: 'Please sign in again.',
  ROLE_CONFLICT: 'This account is already used for another role. Sign in with a different email.',
  INVALID_NAME: 'Enter your full name (2 to 80 characters).',
  INVALID_PHONE: 'Enter a valid 10-digit Indian mobile number.',
};

export function toUserMessage(err: unknown): string {
  const code = (err as { details?: string } | null)?.details;

  return (
    (code && COPY[code]) ||
    'Something went wrong. Try again, or call 112.'
  );
}