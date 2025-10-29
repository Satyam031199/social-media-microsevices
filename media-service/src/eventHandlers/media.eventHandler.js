import Media from "../models/Media.model.js";
import logger from "../utils/logger.js";
import { deleteMediaFromS3 } from "../utils/media.actions.js";

export const handlePostDeleted = async (event) => {
    try {
        const { postId, mediaIds } = event;
        const mediaToDelete = await Media.find({_id: {$in: mediaIds}});
        for(const media of mediaToDelete){
            await deleteMediaFromS3(media.publicId);
            await Media.findByIdAndDelete(media._id);
            logger.info(`Deleted media: ${media._id} associated with post: ${postId}`);
        }
        logger.info(`Processed deletion of media for Post: ${postId}`);
    } catch (error) {
        logger.error("Error deleting media:", error);
        throw new Error('Error deleing media'); 
    }
}