import express from 'express';
import authRoutes from './auth.route.js';
import uploadRoutes from './upload.route.js';
import dealsRoute from './deals.route.js';
import chatRoute from './chat.route.js';

const router = express.Router();


router.use('/v1/auth',authRoutes);
router.use('/v1/upload',uploadRoutes);
router.use('/v1/deals',dealsRoute);
router.use('/v1/chats',chatRoute);




export const AllRoutes = router;
