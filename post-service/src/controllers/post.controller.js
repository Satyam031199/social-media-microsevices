import logger from "../utils/logger.js";
import { validatePostCreation } from "../utils/validation.js";
import Post from "../models/Post.model.js";
import redisClient from "../config/redis.js";
import { invalidatePostCache } from "../utils/invalidateCache.js";
import { sendMessage } from "../config/rabbitmq.js";

export const createPost = async (req, res) => {
  try {
    const { error } = validatePostCreation(req.body);
    if (error) {
      logger.warn("Validation error during post creation: ", {
        error: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }
    const newPost = new Post({
        user: req.user.userId,
        content: req.body.content,
        mediaIds: req.body.mediaIds || [],
    });
    await newPost.save();
    await sendMessage('post.created', {
      postId: newPost._id.toString(),
      userId: newPost.user.toString(),
      content: newPost.content      
    });
    await invalidatePostCache();
    logger.info("New post created", { postId: newPost._id.toString() });
    return res.status(201).json({
      success: true,
      message: "Post created successfully.",
      post: newPost,
    });
  } catch (error) {
    logger.error("Error creating post:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getAllPosts = async (req, res) => { 
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const cacheKey = `posts:${page}:${limit}`;
    const cachedPosts = await redisClient.get(cacheKey);
    if (cachedPosts) {
      logger.info("Serving posts from cache", { cacheKey });
      return res.status(200).json({ success: true, posts: JSON.parse(cachedPosts) });
    }
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await Post.countDocuments();
    logger.info("Fetched posts from database", { page, limit, total });
    const result = {
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    };
    await redisClient.set(cacheKey, JSON.stringify(result), "EX", 300);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    logger.error("Error fetching posts:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `post:${id}`;
    const cachedPost = await redisClient.get(cacheKey);
    if (cachedPost) {
      logger.info("Serving post from cache", { cacheKey });
      return res.status(200).json({ success: true, post: JSON.parse(cachedPost) });
    }
    const post = await Post.findById(id);
    if (!post) {
      logger.warn("Post not found", { postId: id });
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    logger.info("Fetched post from database", { postId: id });
    await redisClient.set(cacheKey, JSON.stringify(post), "EX", 300);
    return res.status(200).json({ success: true, post });
  } catch (error) {
    logger.error("Error fetching post:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findByIdAndDelete(id);
    if (!post) {
      logger.warn("Post not found", { postId: id });
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    await invalidatePostCache();
    await sendMessage('post.deleted', {
      postId: post._id.toString(),
      userId: req.user.userId,
      mediaIds: post.mediaIds,
    });
    logger.info("Post deleted", { postId: id });
    return res.status(200).json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    logger.error("Error deleting post:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
