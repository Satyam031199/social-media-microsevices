import { RateLimiterRedis} from 'rate-limiter-flexible';
import logger from '../utils/logger.js';
import redisClient from '../config/redis.js';

const redisRateLimiter = (req, res, next) => {
    new RateLimiterRedis({
        storeClient: redisClient,
        keyPrefix: 'rateLimiter',
        points: 10,
        duration: 1
    }).consume(req.ip)
    .then(() => {
        next();
    })
    .catch(() => {
        logger.warn(`Rate limit exceeded for: `, { ip: req.ip });
        res.status(429).send({success: false, message: 'Too Many Requests'});
    });
};

export default redisRateLimiter;
