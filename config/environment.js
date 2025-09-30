/* eslint-disable no-undef */
import dotenv from 'dotenv/config';

const environment = {
    APP_ENV: process.env.APP_ENV,
    DB_SERVER_HOST: process.env.DB_SERVER_HOST,
    DB_SERVER_PORT: process.env.DB_SERVER_PORT,
    DB_USERNAME: process.env.DB_USERNAME,
    DB_PASSWORD: process.env.DB_PASSWORD,
    WEAVIATE_HOST: process.env.WEAVIATE_HOST,
    BACKEND_URL: process.env.BACKEND_URL,
    FRONTEND_URL: process.env.FRONTEND_URL,
    PORT: process.env.PORT,
    SALT_ROUNDS: process.env.SALT_ROUNDS,
    JWT_SECRET: process.env.JWT_SECRET,
    JWC_EXPIRE_TIME: process.env.JWC_EXPIRE_TIME,
    EMAIL_USER: process.env.EMAIL_USER,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    AWS_REGION: process.env.AWS_REGION,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    AWS_BUCKET_NAME: process.env.AWS_BUCKET_NAME,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
};

export default environment;