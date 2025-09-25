import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import environment from '../../config/environment.js';

// eslint-disable-next-line no-undef
const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_BUCKET_NAME } = environment;

if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_BUCKET_NAME) {
    throw new Error('Missing required AWS S3 environment variables');
}

export const s3 = new S3Client({
    region: AWS_REGION,
    credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
});

export const BUCKET = AWS_BUCKET_NAME;

export const S3_BASE = `https://${AWS_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com`;

export { PutObjectCommand };

