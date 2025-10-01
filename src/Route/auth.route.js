import express from 'express';
import userController from '../Controller/user.controller.js';
import { constants } from '../Common/constants.js';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const authRoutes = express.Router();

authRoutes.post('/registerAdmin', (req, res) => {
    req.body.userRole = constants.ADMIN;
    userController.registerUser(req, res);
});
authRoutes.post('/register', (req, res) => {
    req.body.userRole = constants.USER;
    userController.registerUser(req, res);
});
authRoutes.post('/signin', userController.signInUser);
authRoutes.post('/resendLink', userController.ResendLink);
authRoutes.get('/verifyEmail/:token', userController.verifyEmail);
authRoutes.post('/forgotPassword', userController.forgotPassword);
authRoutes.post('/resetPassword', userController.resetPassword);


export default authRoutes;
