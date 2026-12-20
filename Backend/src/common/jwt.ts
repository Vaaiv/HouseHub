// Creating and checking login tokens (JWTs).
//
// A JWT is a signed piece of text the server gives you after you log in.
// It contains your user id. You send it back with every request in the header:
//   Authorization: Bearer <token>
// Because it's signed with JWT_SECRET, nobody can change the user id inside it
// without the signature breaking. The server doesn't need to store sessions.

import jwt from 'jsonwebtoken'
import type { SignOptions } from 'jsonwebtoken'
import { config } from '../config'

// What we put inside the token. "sub" (subject) is the standard name for "who this is about".
type TokenPayload = {
  sub: string // the user id
}

export function signToken(userId: string): string {
  const payload: TokenPayload = { sub: userId }
  const options: SignOptions = {
    // jsonwebtoken expects a specific text format like "7d", so we tell TypeScript it matches.
    expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  }
  return jwt.sign(payload, config.JWT_SECRET, options)
}

// Returns the user id if the token is valid, or null if it's fake, broken or expired.
export function verifyToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET)
    if (typeof decoded === 'object' && typeof decoded.sub === 'string') {
      return decoded.sub
    }
    return null
  } catch {
    return null
  }
}
