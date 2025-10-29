import logger from '../utils/logger.js';
import { uploadMediaToS3 } from '../utils/media.actions.js';
import Media from '../models/Media.model.js';

export const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      logger.warn("No file uploaded");
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }
    const { originalname, mimetype } = req.file;
    const userId = req.user.userId;
    logger.info(`User ${userId} is uploading a media file: ${originalname}`);
    const result = await uploadMediaToS3(req.file);
    const newMedia = new Media({
      userId,
      publicId: result.key,
      originalName: originalname,
      mimeType: mimetype,
      url: result.url
    });
    await newMedia.save();
    logger.info(`Media metadata saved for user ${userId}: ${newMedia._id}`);
    return res.status(200).json({ success: true, mediaId: newMedia._id, url: newMedia.url, message: "Media uploaded successfully" });
  } catch (error) {
    logger.error("Error uploading media:", error);
    return res.status(500).json({ success: false, message: "Error uploading media" });
  }
};

export const getAllMedia = async (req, res) => {
  try {
    const result = await Media.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    logger.info(`Fetched ${result.length} media files for user ${req.user.userId}`);
    return res.status(200).json({ success: true, media: result });
  } catch (error) {
    logger.error("Error fetching media:", error);
    return res.status(500).json({ success: false, message: "Error fetching media" });
  }
}