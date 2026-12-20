// ROUTES: which URL goes to which controller function, and which middleware runs first.
// Mounted in app.ts under /api/auth, so '/register' here means POST /api/auth/register.

import { Router } from 'express'
import { requireAuth } from '../../common/requireAuth'
import { validateBody } from '../../common/validate'
import * as authController from './auth.controller'
import { loginSchema, registerSchema } from './auth.schemas'

export const authRoutes = Router()

// Middleware runs left to right: first check the body, then the controller.
authRoutes.post('/register', validateBody(registerSchema), authController.register)
authRoutes.post('/login', validateBody(loginSchema), authController.login)

// requireAuth first: no valid token, no access.
authRoutes.get('/me', requireAuth, authController.me)
