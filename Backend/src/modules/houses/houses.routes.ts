// ROUTES: which URL goes to which controller function, and which middleware runs first.
// Mounted in app.ts under /api/houses, so '/join' here means POST /api/houses/join.

import { Router } from 'express'
import { requireAuth } from '../../common/requireAuth'
import { validateBody } from '../../common/validate'
import * as housesController from './houses.controller'
import { createHouseSchema, joinHouseSchema, renameHouseSchema } from './houses.schemas'

export const housesRoutes = Router()

// Every house route needs you to be logged in, so we apply requireAuth once
// to the whole router instead of repeating it on each line.
housesRoutes.use(requireAuth)

housesRoutes.post('/', validateBody(createHouseSchema), housesController.create)
housesRoutes.get('/me', housesController.getMine)
housesRoutes.patch('/me', validateBody(renameHouseSchema), housesController.rename)
housesRoutes.post('/join', validateBody(joinHouseSchema), housesController.join)
