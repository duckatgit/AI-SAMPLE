import express from 'express';
import verifyToken from '../Middleware/verifyToken.middleware.js';
import upload from '../Middleware/uploadFile.middleware.js';
import uploadController from '../Controller/uploadFile.controller.js';

const uploadRoutes = express.Router();

uploadRoutes.post('/uploadDocument', upload.fields([
    { name: 'file', maxCount: 1 },    // single file
    { name: 'file', maxCount: 10 },    // up to 5 files
]), uploadController.fileUpload);

uploadRoutes.post('/saveDocument', uploadController.parseAndSaveData);

uploadRoutes.post('/getDocumentData', uploadController.getDocumentData);





export default uploadRoutes;

