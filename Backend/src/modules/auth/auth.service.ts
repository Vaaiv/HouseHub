// SERVICE: the rules for signing up and logging in.
// It knows nothing about HTTP (no req/res) and nothing about SQL (that's the repository).

import bcrypt from 'bcryptjs'
import { AppError } from '../../common/AppError'
import { signToken } from '../../common/jwt'
import { isUniqueViolation } from '../../db/errors'
import * as authRepository from './auth.repository'
import type { UserRecord } from './auth.repository'
import type { LoginInput, RegisterInput } from './auth.schemas'

// How much work bcrypt does per hash. Each +1 doubles the time.
// Slow on purpose: it makes guessing passwords very expensive for attackers.
const BCRYPT_ROUNDS = 10

// The user we send to the client. It never includes the password hash.
export type PublicUser = {
  id: string
  name: string
  email: string
  houseId: string | null
}

export type AuthResult = {
  user: PublicUser
  token: string
}

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    houseId: user.houseId,
  }
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  // Never store the real password. bcrypt adds a random "salt" and hashes it,
  // so the same password gives a different hash every time.
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)

  let user: UserRecord
  try {
    user = await authRepository.createUser(input.name, input.email, passwordHash)
  } catch (error) {
    // We let the database's UNIQUE rule catch duplicate emails instead of checking first.
    // Checking first has a gap: two sign-ups at the same moment could both pass the check.
    if (isUniqueViolation(error)) {
      throw new AppError(409, 'An account with that email already exists.')
    }
    throw error
  }

  return { user: toPublicUser(user), token: signToken(user.id) }
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await authRepository.findUserByEmail(input.email)

  // Same message for "no such email" and "wrong password", so attackers
  // can't use the login form to find out which emails have accounts.
  if (!user) {
    throw new AppError(401, 'Invalid email or password.')
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash)
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password.')
  }

  return { user: toPublicUser(user), token: signToken(user.id) }
}

// Who is logged in? Used by GET /api/auth/me, e.g. when the app reloads.
export async function getMe(userId: string): Promise<PublicUser> {
  const user = await authRepository.findUserById(userId)

  // The token was valid, but the account is gone (deleted after the token was made).
  if (!user) {
    throw new AppError(404, 'Account not found.')
  }

  return toPublicUser(user)
}
