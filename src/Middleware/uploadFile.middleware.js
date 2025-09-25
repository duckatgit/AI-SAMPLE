import multer from 'multer';
import { constants } from '../Common/constants.js';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = 'upload';
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        console.log(`uploaded File Name: ${uniqueName}`);
        cb(null, uniqueName);
    },
});


const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        // Optionally filter file types
        const allowed = constants.ALLOWED_FILE_UPLOADS;
        if (!allowed.includes(file.mimetype)) {
            console.log(`Blocked upload of file type: ${file.mimetype}`);
            return cb(new Error('Unsupported file type'), false);
        }
        cb(null, true);
    },
});

export default upload;