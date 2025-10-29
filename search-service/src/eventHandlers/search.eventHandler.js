import Search from "../models/Search.model.js";
import logger from "../utils/logger.js";

export const handlePostCreated = async (event) => {
    try {
        const { postId, content, userId } = event;
        const newSearchPost = Search({
            postId,
            userId,
            content
        });
        await newSearchPost.save();
        logger.info(`Search Post created: ${newSearchPost._id.toString()} for Post: ${postId}`);
    } catch (error) {
        logger.error("Error creating post in search DB:", error);
        throw new Error('Error creating post in search DB'); 
    }
}

export const handlePostDeleted = async (event) => {
    try {
        const { postId } = event;
        const res = await Search.findOneAndDelete({postId});
        logger.info(`Search Post deleted: ${res._id.toString()} for Post: ${postId}`);
    } catch (error) {
        logger.error("Error deleting post in search DB:", error);
        throw new Error('Error deleting post in search DB'); 
    }
}