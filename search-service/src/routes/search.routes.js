import express from "express";
import { searchPost } from '../controllers/search.controller.js';
import {authMiddleware} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/posts", searchPost);

export default router;