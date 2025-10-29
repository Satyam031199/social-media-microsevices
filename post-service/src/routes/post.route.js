import express from "express";
import { createPost, getAllPosts, getPostById, deletePost } from "../controllers/post.controller.js";
import {authMiddleware} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/create-post", createPost);
router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.delete("/:id", deletePost);

export default router;