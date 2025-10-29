import { rateLimit } from 'express-rate-limit'
import logger from '../utils/logger.js';
import RedisStore from 'rate-limit-redis';
import redisClient from '../config/redis.js';

const sensitiveEndpointsRateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 50,
	standardHeaders: true,
	legacyHeaders: false,
    handler: (req,res) => {
        logger.warn(`Sensitive endpoint rate limit exceeded for IP: `, { ip: req.ip });
        res.status(429).json({
            success: false,
            message: "Too many requests from this IP, please try again later."
        });
    },
    store: new RedisStore({
        sendCommand: (...args) => redisClient.call(...args)
    })
});

export default sensitiveEndpointsRateLimiter;