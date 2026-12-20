// Teaches TypeScript that our requests can carry a userId.
// requireAuth sets it after checking the token.
//
// This is called "declaration merging": we add a field to Express's own
// Request type instead of creating a new type.

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

// This line makes the file a "module", which TypeScript needs for "declare global" to work.
export {}
