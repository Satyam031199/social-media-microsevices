import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import express from "express";
import errorHandler from "./middleware/errorHandler.middleware.js";
import searchRoutes from './routes/search.routes.js';
import { handlePostCreated, handlePostDeleted } from './eventHandlers/search.eventHandler.js';
import logger from "./utils/logger.js";
import { connectToRabbitMQ, receiveMessage } from './config/rabbitmq.js';
import connectToDB from "./config/db.js";
import redisRateLimiter from './middleware/redisRateLimiter.middleware.js';

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3002;

connectToDB();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use((req, res, next) => {
  logger.info(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});
app.use(redisRateLimiter);
app.use("/api/search", searchRoutes);
app.use(errorHandler);

async function startServer () {
  try {
    await connectToRabbitMQ();
    await receiveMessage('post.created', handlePostCreated);
    await receiveMessage('post.deleted', handlePostDeleted);
    app.listen(PORT, () => {
     logger.info(`Search Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Error starting Search Service:', error);
    process.exit(1);
  }
}

startServer();

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});
