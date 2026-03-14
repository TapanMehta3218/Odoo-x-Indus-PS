const Redis = require('ioredis');
const redisOptions = require('./redis-options');

const redis = new Redis({
  ...redisOptions,
  lazyConnect: false,
  maxRetriesPerRequest: null,
});

redis.on('connect', () => console.log('Redis connected'));
redis.on('error', (err) => console.error('Redis error:', err.message));

module.exports = redis;
