import express from 'express';
import { uploadMedia, getAllMedia } from '../controllers/media.controller.js';
import upload from '../config/multer.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';
import multer from 'multer';

const router = express.Router();

router.post('/upload', authMiddleware, (req, res, next) => {
    upload(req, res, function (err) {
        if(err instanceof multer.MulterError) {
            logger.error(`Multer error occurred: ${err.message}`);
            return res.status(400).json({ success: false, message: err.message, stack: err.stack });
        } else if (err) {
            logger.error(`Unknown error occurred: ${err.message}`);
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
        if(!req.file) {
            logger.warn('No file provided in the request');
            return res.status(400).json({ success: false, message: 'No file provided' });
        }
        next();
    })
}, uploadMedia);

router.get('/', authMiddleware, getAllMedia);

export default router;
