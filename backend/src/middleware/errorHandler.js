class AppError extends Error {
  constructor(message, status = 500, code = 'INTERNAL_ERROR') {
    super(message)
    this.status = status
    this.code = code
    this.isOperational = true
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND')
  }
}

class UnauthorizedError extends AppError {
  constructor(msg = 'Unauthorized') {
    super(msg, 401, 'UNAUTHORIZED')
  }
}

class ForbiddenError extends AppError {
  constructor(msg = 'Access denied') {
    super(msg, 403, 'FORBIDDEN')
  }
}

class ValidationError extends AppError {
  constructor(msg = 'Validation failed', details = []) {
    super(msg, 400, 'VALIDATION_ERROR')
    this.details = details
  }
}

class BlockchainError extends AppError {
  constructor(msg = 'Blockchain operation failed') {
    super(msg, 502, 'BLOCKCHAIN_ERROR')
  }
}

// Express global error handler — register as last middleware in app.js
function globalErrorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV !== 'production'

  if (err.isOperational) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
      ...(err.details && { details: err.details }),
    })
  }

  // Unexpected errors
  console.error('[Unhandled Error]', err)
  res.status(500).json({
    error: isDev ? err.message : 'Something went wrong',
    code: 'INTERNAL_ERROR',
    ...(isDev && { stack: err.stack }),
  })
}

module.exports = {
  AppError, NotFoundError, UnauthorizedError,
  ForbiddenError, ValidationError, BlockchainError,
  globalErrorHandler,
}
