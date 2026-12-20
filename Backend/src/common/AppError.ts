// One error type for every "expected" problem: bad input, not logged in,
// not found, and so on. It carries the HTTP status code to send back.
//
// Services throw it, for example:  throw new AppError(404, 'House not found')
// The error handler turns it into a JSON response.

export class AppError extends Error {
  statusCode: number
  details?: unknown // extra info, like which form fields were invalid

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.details = details
  }
}
