import express from 'express';
import verifyToken from '../Middleware/verifyToken.middleware.js';
import dealsController from '../Controller/deals.controller.js';

const dealsRoute = express.Router();

dealsRoute.post('/getDealsList', verifyToken, dealsController.getDealsList);

dealsRoute.post('/getDealDetails', verifyToken, dealsController.getDealData);


export default dealsRoute;

