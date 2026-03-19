import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Custom format for logs
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: config.logging.level,
  format: customFormat,
  defaultMeta: { service: 'quote-sharing-api' },
  transports: [
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true
    }),
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true
    })
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/exceptions.log')
    })
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/rejections.log')
    })
  ]
});

// Add console transport in development
if (config.server.environment === 'development') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Performance monitoring
export const performanceLogger = {
  logRequest: (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info('Request completed', {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
    });
    
    next();
  },
  
  logSlowQuery: (query, duration) => {
    if (duration > 100) { // Log queries taking more than 100ms
      logger.warn('Slow database query detected', {
        query: query.getQuery(),
        collection: query.model.collection.name,
        duration: `${duration}ms`
      });
    }
  }
};

// Security logging
export const securityLogger = {
  logAuthAttempt: (email, success, ip) => {
    logger.info('Authentication attempt', {
      email,
      success,
      ip,
      timestamp: new Date().toISOString()
    });
  },
  
  logSuspiciousActivity: (activity, details) => {
    logger.warn('Suspicious activity detected', {
      activity,
      ...details,
      timestamp: new Date().toISOString()
    });
  },
  
  logRateLimit: (ip, limit) => {
    logger.warn('Rate limit exceeded', {
      ip,
      limit,
      timestamp: new Date().toISOString()
    });
  }
};

export default logger;
