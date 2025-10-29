import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import express from "express";
import postRoutes from "./routes/post.route.js";
import errorHandler from "./middleware/errorHandler.middleware.js";
import sensitiveEndpointsRateLimiter from "./middleware/ipRateLimiter.middleware.js";
import redisRateLimiter from "./middleware/redisRateLimiter.middleware.js";
import logger from "./utils/logger.js";
import { connectToRabbitMQ } from './config/rabbitmq.js';
import connectToDB from "./config/db.js";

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
app.use("/api/posts/create-post", sensitiveEndpointsRateLimiter);
app.use("/api/posts", postRoutes);
app.use(errorHandler);

async function startServer () {
  try {
    await connectToRabbitMQ();
    app.listen(PORT, () => {
     logger.info(`Post Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Error starting Post Service:', error);
    process.exit(1);
  }
}

startServer();

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});
