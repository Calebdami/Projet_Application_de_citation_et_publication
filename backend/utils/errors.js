import { logger } from './logger.js';

// Base Error Class
export class AppError extends Error {
  constructor(message, statusCode, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }

    logger.error('Application Error', {
      message: this.message,
      statusCode: this.statusCode,
      stack: this.stack,
      isOperational: this.isOperational
    });
  }
}

// Validation Error
export class ValidationError extends AppError {
  constructor(message, field = null, value = null) {
    super(message, 400);
    this.name = 'ValidationError';
    this.field = field;
    this.value = value;
  }
}

// Authentication Errors
export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

// Resource Errors
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

// Database Errors
export class DatabaseError extends AppError {
  constructor(message = 'Database operation failed') {
    super(message, 500);
    this.name = 'DatabaseError';
  }
}

// Rate Limit Error
export class RateLimitError extends AppError {
  constructor(message = 'Rate limit exceeded') {
    super(message, 429);
    this.name = 'RateLimitError';
  }
}

// File Upload Errors
export class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, 400);
    this.name = 'FileUploadError';
  }
}

// Cache Errors
export class CacheError extends AppError {
  constructor(message = 'Cache operation failed') {
    super(message, 500);
    this.name = 'CacheError';
  }
}

// Error Handler Factory
export const createError = (type, message, details = {}) => {
  const errorMap = {
    validation: ValidationError,
    auth: AuthenticationError,
    authorization: AuthorizationError,
    notFound: NotFoundError,
    conflict: ConflictError,
    database: DatabaseError,
    rateLimit: RateLimitError,
    fileUpload: FileUploadError,
    cache: CacheError
  };

  const ErrorClass = errorMap[type] || AppError;
  
  if (type === 'validation' && details.field) {
    return new ErrorClass(message, details.field, details.value);
  }
  
  if (type === 'notFound' && details.resource) {
    return new ErrorClass(details.resource);
  }
  
  return new ErrorClass(message);
};

// Async Error Wrapper
export const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Validation Error Helper
export const handleValidationError = (errors) => {
  const formattedErrors = errors.array().map(error => ({
    field: error.param,
    message: error.msg,
    value: error.value
  }));
  
  return new ValidationError(
    'Validation failed',
    formattedErrors[0]?.field,
    formattedErrors
  );
};
