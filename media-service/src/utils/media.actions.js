import s3Client from '../config/s3.js';
import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

export const uploadMediaToS3 = async (file) => {
    try {
        const fileExtension = file.originalname.split('.').pop();
        const fileName = file.originalname.replace(`.${fileExtension}`, '');
        const key = `uploads/${fileName}-${Date.now()}.${fileExtension}`;
        const command = new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });
        await s3Client.send(command);
        logger.info(`File uploaded successfully to S3: `, { key });
        return {
            url: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
            key: key
        };
    } catch (error) {
        logger.error('Error uploading file to S3:', error);
        throw new Error('Failed to upload file to S3');
    }
}

export const deleteMediaFromS3 = async (publicId) => {
    try {
        const command = new DeleteObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET,
            Key: publicId
        });
        await s3Client.send(command);
        logger.info(`File deleted successfully from S3: `, { publicId });
    } catch (error) {
        logger.error('Error deleting file from S3:', error);
        throw new Error('Failed to delete file from S3');
    }
}
