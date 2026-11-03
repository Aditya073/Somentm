const COPY: Record<string, string> = {
  NO_CONSUMER: 'Please sign in again.',
  NOT_AUTHENTICATED: 'Please sign in again.',
};

export function toUserMessage(err: unknown): string {
  const code = (err as { details?: string } | null)?.details;

  return (
    (code && COPY[code]) ||
    'Something went wrong. Try again, or call 112.'
  );
}