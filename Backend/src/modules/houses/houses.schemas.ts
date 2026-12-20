// What a valid request body looks like for the house routes.
// validateBody() checks requests against these before the controller runs.

import { z } from 'zod'

// Used for both creating and renaming a house.
const houseNameField = z
  .string({ error: 'Please give your house a name.' })
  .trim()
  .min(1, 'Please give your house a name.')
  .max(50, 'House name is too long.')

export const createHouseSchema = z.object({
  name: houseNameField,
})

export const renameHouseSchema = z.object({
  name: houseNameField,
})

export const joinHouseSchema = z.object({
  // Forgive small typing mistakes: " k7p2qx " becomes "K7P2QX".
  joinCode: z
    .string({ error: 'Please enter a house code.' })
    .trim()
    .toUpperCase()
    .pipe(z.string().regex(/^[A-Z0-9]{6}$/, 'A house code has 6 letters or numbers.')),
})

export type CreateHouseInput = z.infer<typeof createHouseSchema>
export type RenameHouseInput = z.infer<typeof renameHouseSchema>
export type JoinHouseInput = z.infer<typeof joinHouseSchema>
