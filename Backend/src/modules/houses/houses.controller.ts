// CONTROLLER: turns HTTP requests into service calls, and results into HTTP responses.
// No rules and no SQL here. Each function is: read the request → call the service → send the response.

import type { Request, Response } from 'express'
import { getUserId } from '../../common/requireAuth'
import type { CreateHouseInput, JoinHouseInput, RenameHouseInput } from './houses.schemas'
import * as housesService from './houses.service'

// POST /api/houses
export async function create(req: Request, res: Response) {
  const input: CreateHouseInput = req.body
  const house = await housesService.createHouse(getUserId(req), input.name)
  res.status(201).json({ house: house }) // 201 = Created
}

// GET /api/houses/me
export async function getMine(req: Request, res: Response) {
  const house = await housesService.getMyHouse(getUserId(req))
  res.status(200).json({ house: house })
}

// PATCH /api/houses/me
// PATCH = "change part of something". (PUT would mean "replace the whole thing".)
export async function rename(req: Request, res: Response) {
  const input: RenameHouseInput = req.body
  const house = await housesService.renameMyHouse(getUserId(req), input.name)
  res.status(200).json({ house: house })
}

// POST /api/houses/join
export async function join(req: Request, res: Response) {
  const input: JoinHouseInput = req.body
  const house = await housesService.joinHouse(getUserId(req), input.joinCode)
  res.status(200).json({ house: house })
}
