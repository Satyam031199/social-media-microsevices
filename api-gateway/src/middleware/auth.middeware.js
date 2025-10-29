import logger from "../utils/logger.js";
import jwt from "jsonwebtoken";

const validateToken = (req,res,next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        logger.warn('Authorization header missing');
        return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            logger.warn('Invalid token');
            return res.status(403).json({ success: false, message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

export default validateToken;