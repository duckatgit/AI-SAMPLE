import fs from 'fs/promises';
import fileSystem from 'fs';
import path from 'path';
import {BUCKET, PutObjectCommand, s3, S3_BASE} from '../Common/s3.js';
import xlsx from 'xlsx';
import pdfParser from 'pdf-parse/lib/pdf-parse.js';
import axios from 'axios';
import { constants } from '../Common/constants.js';
import aiOperationsHelper from './aiOperations.helper.js';
import aiOperationsHelper from './aiOperations.helper.js';


const fetchFileContents = async (file) => {
    
    if (!file) {throw new Error('No file uploaded');}

    const filePath = path.resolve(file.path);
    const fileName = file.filename;
    const contentType = file.mimetype;
    let text = '';
    let textJson = null;
    let purpose = '';

    try {
        if (contentType === 'application/pdf') {
            text = await fetchContantsFromPDF(filePath);

            const aiResponse = await aiOperationsHelper.getFileDetails(text, fileName);

            purpose = JSON.parse(aiResponse.replace(/```json/i, '').replace(/```/g, '').trim());


        }else if(contentType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
            contentType === 'application/vnd.ms-excel' || 
            contentType === 'application/csv' || 
            contentType === 'text/csv'
        ){
            const textObj = fetchContantsFromExcel(filePath);
            text = textObj.text;
            textJson = textObj.sheetData;

            const aiResponse = await aiOperationsHelper.getFileDetails(textObj.text, fileName);

            purpose = JSON.parse(aiResponse.replace(/```json/i, '').replace(/```/g, '').trim());
        }else {
            console.warn('Unsupported content type:', contentType);
            text = '';
        }
        
    } catch (error) {
        console.error('Error extracting text from document:', error);
        throw error;
    }

    return {
        filePath,
        fileName,
        fileType: contentType,
        text,
        textJson,
        purpose,
    };

};

const fetchContantsFromExcel = (filePath) => {
    try {
        const workbook = xlsx.readFile(filePath);
        let text = constants.BLANK;
        let sheetData = constants.BLANK;
        
        workbook.SheetNames.forEach((sheetName) => {
            const sheet = workbook.Sheets[sheetName];
            sheetData = xlsx.utils.sheet_to_json(sheet, { header: 1 });
            sheetData.forEach((row) => {
                text += row.join(' ') + '\n';
            });
        });

        return {text, sheetData};
    } catch (error) {
        console.error('Error extracting text from document:', error);
        throw error;  
    }
};

const fetchContantsFromPDF = async (filePath) => {
    try {
        const fileBuffer = await fs.readFile(filePath);
        const pdfData = await pdfParser(fileBuffer);
        return `${pdfData.text}`;
    } catch (error) {
        console.error('Error extracting text from document:', error);
        throw error;   
    }
};

const saveFilesToS3 = async(file) => {
    const filePath = path.resolve(file.path);
    const fileName = path.basename(file.filename);
    const contentType = file.mimetype;

    try {
        // Read local file
        const fileContent = await fs.readFile(filePath);

        // Upload to S3
        const uploadParams = {
            Bucket: BUCKET,
            Key: fileName,
            Body: fileContent,
            ContentType: contentType,
            ACL: 'public-read',
        };

        const response = await s3.send(new PutObjectCommand(uploadParams));

        const s3Url = `${S3_BASE}/${fileName}`;

        return s3Url;

    } catch (error) {
        console.error(`Error processing file ${filePath}:`, error);
    }
};

/**
 * Downloads a file from a public S3 URL
 * @param {string} fileUrl - Full S3 URL
 * @param {string} localPath - Where to save the file locally
 */
const downloadFromS3Url = async (fileUrl, localPath) => {
    const urlParts = fileUrl.split('/');
    const fileName = decodeURIComponent(urlParts[urlParts.length - 1]);

    await fs.mkdir(localPath, { recursive: true });

    const fullPath = path.join(localPath, fileName);

    const response = await axios.get(fileUrl, { responseType: 'stream' });
    return new Promise((resolve, reject) => {
        const writeStream = fileSystem.createWriteStream(fullPath);
        response.data.pipe(writeStream);
        response.data.on('error', reject);
        writeStream.on('finish', () => resolve(fullPath));
    });
};

const deleteFileIfExists = async () => {
    const folderPath = './upload';

    try {
        const fullPath = path.resolve(folderPath);

        // Check if folder exists
        await fs.access(fullPath);

        // Read all entries in the folder
        const files = await fs.readdir(fullPath);

        // Remove all files/directories inside
        for (const file of files) {
            const currentPath = path.join(fullPath, file);
            const stat = await fs.lstat(currentPath);

            if (stat.isDirectory()) {
                // Recursively remove subfolder
                await fs.rm(currentPath, { recursive: true, force: true });
            } else {
                // Remove file
                await fs.unlink(currentPath);
            }
        }

        console.log(`Emptied folder: ${fullPath}`);
    } catch (err) {
        if (err.code === 'ENOENT') {
            // Folder doesn’t exist → no action needed
            console.log(`Folder not found: ${folderPath}`);
        } else {
            console.error(`Error while emptying folder: ${err}`);
            throw err;
        }
    }
};




export default {saveFilesToS3, deleteFileIfExists, fetchFileContents, downloadFromS3Url};