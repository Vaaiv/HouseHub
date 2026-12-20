// CONTROLLER: turns HTTP requests into service calls, and results into HTTP responses.
// No rules and no SQL here. Each function is: read the request → call the service → send the response.
//
// If the service throws an AppError, Express 5 sends it to errorHandler automatically.

import type { Request, Response } from 'express'
import { getUserId } from '../../common/requireAuth'
import type { LoginInput, RegisterInput } from './auth.schemas'
import * as authService from './auth.service'

// POST /api/auth/register
export async function register(req: Request, res: Response) {
  const input: RegisterInput = req.body // already checked by validateBody(registerSchema)
  const result = await authService.register(input)
  res.status(201).json(result) // 201 = Created
}

// POST /api/auth/login
export async function login(req: Request, res: Response) {
  const input: LoginInput = req.body
  const result = await authService.login(input)
  res.status(200).json(result)
}

// GET /api/auth/me
export async function me(req: Request, res: Response) {
  const user = await authService.getMe(getUserId(req))
  res.status(200).json({ user: user })
}
