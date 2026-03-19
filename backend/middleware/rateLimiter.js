import rateLimit from 'express-rate-limit';
import config from '../config/index.js';
 
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});
 
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.body?.email || req.ip,
  message: 'Too many authentication attempts, please try again later.'
});

export const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  // standardHeaders: true,
  // legacyHeaders: false,
  keyGenerator: (req) => req.user?._id || req.ip,
  message: 'Too many creations, please try again later.'
});

export const searchLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  // standardHeaders: true,
  // legacyHeaders: false,
  keyGenerator: (req) => req.user?._id || req.ip,
  message: 'Too many search requests, please try again later.'
});

export default {
  generalLimiter,
  authLimiter,
  createLimiter,
  searchLimiter
};