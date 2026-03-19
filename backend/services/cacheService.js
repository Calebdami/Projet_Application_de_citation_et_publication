import Redis from 'ioredis';
import { logger } from '../utils/logger.js';
import { CacheError } from '../utils/errors.js';
import config from '../config/index.js';

class CacheService {
  constructor() {
    this.redis = null;
    this.isConnected = false;
    this.initRedis();
  }

  async initRedis() {
    try {
      this.redis = new Redis(config.redis.url, {
        keyPrefix: config.redis.keyPrefix,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
        lazyConnect: true
      });

      this.redis.on('connect', () => {
        this.isConnected = true;
        logger.info('Redis connected successfully');
      });

      this.redis.on('error', (error) => {
        this.isConnected = false;
        logger.error('Redis connection error', { error: error.message });
      });

      this.redis.on('close', () => {
        this.isConnected = false;
        logger.warn('Redis connection closed');
      });

      await this.redis.connect();
    } catch (error) {
      logger.error('Failed to initialize Redis', { error: error.message });
      this.isConnected = false;
    }
  }

  async get(key) {
    if (!this.isConnected) {
      return null;
    }

    try {
      const value = await this.redis.get(key);
      if (value) {
        return JSON.parse(value);
      }
      return null;
    } catch (error) {
      logger.error('Cache get error', { key, error: error.message });
      throw new CacheError(`Failed to get cache key: ${key}`);
    }
  }

  async set(key, value, ttl = null) {
    if (!this.isConnected) {
      return false;
    }

    try {
      const serialized = JSON.stringify(value);
      
      if (ttl) {
        await this.redis.setex(key, ttl, serialized);
      } else {
        await this.redis.set(key, serialized);
      }
      
      return true;
    } catch (error) {
      logger.error('Cache set error', { key, error: error.message });
      throw new CacheError(`Failed to set cache key: ${key}`);
    }
  }

  async delete(key) {
    if (!this.isConnected) {
      return false;
    }

    try {
      const result = await this.redis.del(key);
      return result > 0;
    } catch (error) {
      logger.error('Cache delete error', { key, error: error.message });
      throw new CacheError(`Failed to delete cache key: ${key}`);
    }
  }

  async deletePattern(pattern) {
    if (!this.isConnected) {
      return 0;
    }

    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length === 0) {
        return 0;
      }

      const result = await this.redis.del(...keys);
      return result;
    } catch (error) {
      logger.error('Cache pattern delete error', { pattern, error: error.message });
      throw new CacheError(`Failed to delete cache pattern: ${pattern}`);
    }
  }

  async healthCheck() {
    try {
      if (!this.isConnected) {
        return { status: 'unhealthy', message: 'Redis not connected' };
      }

      const start = Date.now();
      await this.redis.ping();
      const latency = Date.now() - start;

      return {
        status: 'healthy',
        latency: `${latency}ms`,
        connected: this.isConnected
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message,
        connected: this.isConnected
      };
    }
  }

  async disconnect() {
    if (this.redis) {
      await this.redis.quit();
      this.isConnected = false;
      logger.info('Redis disconnected gracefully');
    }
  }
}

export default new CacheService();