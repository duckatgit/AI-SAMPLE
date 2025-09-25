import nodemailer from 'nodemailer';
import environment from './environment.js';

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: environment.SMTP_USER,
        pass: environment.SMTP_PASS,
    },
});

export default transporter;