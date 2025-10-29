import logger from "./logger.js";
import redisClient from "../config/redis.js";

export const invalidatePostCache = async () => {
  try {
    const keys = await redisClient.keys("posts:*");
    if (keys.length > 0) {
      await redisClient.del(keys);
      logger.info("Invalidated post cache", { keys });
    }
  } catch (error) {
    logger.error("Error invalidating post cache:", error);
    throw error;
  }
};
