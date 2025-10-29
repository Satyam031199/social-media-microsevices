import express from 'express';
import dotenv from 'dotenv';
import connectToDB from './config/db.js';
import helmet from 'helmet';
import cors from 'cors';
import logger from './utils/logger.js';
import redisRateLimiter from './middleware/redisRateLimiter.middleware.js';
import sensitiveEndpointsRateLimiter from './middleware/ipRateLimiter.middleware.js';
import userRoutes from './routes/user.route.js';
import errorHandler from './middleware/errorHandler.middleware.js';

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3001;

connectToDB();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use((req,res,next) => {
    logger.info(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
app.use(redisRateLimiter);
app.use('/api/auth/register', sensitiveEndpointsRateLimiter);
app.use('/api/auth', userRoutes);
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`User Service running on port ${PORT}`);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
    process.exit(1);
});

