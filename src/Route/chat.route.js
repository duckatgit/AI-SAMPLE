import express from 'express';
import verifyToken from '../Middleware/verifyToken.middleware.js';
import chatController from '../Controller/chat.controller.js';

const chatRoute = express.Router();

chatRoute.post('/startNewChat', verifyToken, chatController.startNewChat);

// chatRoute.post('/getChat', verifyToken, chatController.getChatHistory);

chatRoute.post('/sendMessage', verifyToken, chatController.sendMessage);


export default chatRoute;

