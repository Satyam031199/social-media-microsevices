import logger from "../utils/logger.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const userId = req.headers['x-user-id'];
    if (!userId) {
      logger.warn("User ID header missing");
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    req.user = { userId };
    next();
  } catch (error) {
    logger.error("Error in auth middleware:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};