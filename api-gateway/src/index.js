import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import logger from "./utils/logger.js";
import helmet from 'helmet';
import rateLimiter from './middleware/ipRateLimiter.middleware.js';
import proxy from 'express-http-proxy';
import errorHandler from './middleware/errorHandler.middleware.js';
import validateToken from './middleware/auth.middeware.js'; 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req,res,next) => {
    logger.info(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
app.use(rateLimiter);

const proxyOptions = {
  proxyReqPathResolver: (req) => req.originalUrl.replace(/^\/v1/, '/api'),
  proxyErrorHandler: (err, res, next) => {
    logger.error(`Proxy error: `, { error: err.message });
    res.status(500).json({success: false, message: 'Internal Server Error'});
  }
};
app.use('/v1/auth', proxy(process.env.USER_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts) => {
    proxyReqOpts.headers['Content-Type'] = 'application/json';
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq) => {
    logger.info(`Response from User Service for ${userReq.method} ${userReq.url}: ${proxyRes.statusCode}`);
    return proxyResData;
  }
}));
app.use('/v1/posts', validateToken, proxy(process.env.POST_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['Content-Type'] = 'application/json';
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq) => {
    logger.info(`Response from Post Service for ${userReq.method} ${userReq.url}: ${proxyRes.statusCode}`);
    return proxyResData;
  }
}));
app.use('/v1/media', validateToken, proxy(process.env.MEDIA_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;
    if(!srcReq.headers['content-type'].startsWith('multipart/form-data')) {
      proxyReqOpts.headers['Content-Type'] = 'application/json';
    }
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq) => {
    logger.info(`Response from Media Service for ${userReq.method} ${userReq.url}: ${proxyRes.statusCode}`);
    return proxyResData;
  },
  parseReqBody: false
}));
app.use('/v1/search', validateToken, proxy(process.env.SEARCH_SERVICE_URL, {
  ...proxyOptions,
  proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
    proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;
    proxyReqOpts.headers['Content-Type'] = 'application/json';
    return proxyReqOpts;
  },
  userResDecorator: (proxyRes, proxyResData, userReq) => {
    logger.info(`Response from Search Service for ${userReq.method} ${userReq.url}: ${proxyRes.statusCode}`);
    return proxyResData;
  },
  parseReqBody: false
}));
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`API Gateway is running on port ${PORT}`);
  logger.info(`User service is running on port ${process.env.USER_SERVICE_URL}`);
  logger.info(`Post service is running on port ${process.env.POST_SERVICE_URL}`);
  logger.info(`Media service is running on port ${process.env.MEDIA_SERVICE_URL}`);
  logger.info(`Search service is running on port ${process.env.SEARCH_SERVICE_URL}`);
  logger.info(`Redis URL: ${process.env.REDIS_URL}`);
  logger.info(`RabbitMQ URL: ${process.env.RABBITMQ_URL}`);
});

export default app;