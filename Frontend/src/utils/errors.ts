// Gets a readable message out of anything that was thrown.
// In TypeScript a caught error has type "unknown", so we check before using it.
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}
