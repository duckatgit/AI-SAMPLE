import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import weaviateClient from '../../config/weaviate.js';
import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import { responseCode, responseMsg } from '../Common/response.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import utils from '../Common/utils.js';
import uploadHelper from '../Helper/upload.helper.js';
import { DealsHeaderModel, DocumentModel } from '../Model/index.js';
import createWeaviateClasses from '../Model/Weaviate/createClass.js';
import vactorOperations from '../Model/Weaviate/vactorOperations.js';
import documentRepository from '../Repository/document.repository.js';
import userRepository from '../Repository/user.repository.js';
import cashFlowHelper from '../Helper/cashFlow.helper.js';
import aiOperationsHelper from '../Helper/aiOperations.helper.js';
import dealsHelper from '../Helper/deals.helper.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);




const handleChatUploadshandParsingData = async (files, body, res) => {
    const userId = body.userId;
    
    try {

        if(utils.isBlank(userId) === true) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, 'Please Provide userId.');
        }

        const existingUser = await userRepository.getUserById(userId);
        
        if (!existingUser) {
            return utils.sendFailedResponse(res, responseCode.NOT_ALLOWED, responseMsg.USER_NOT_FOUND);
        }

        if (!files || files.length === 0) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, 'No files uploaded. Use field name \'files\'.');
        }

        
        const results = [];
        const vactorClassName = generateUniqueId('Deals');
        let textContent = '';

        await createWeaviateClasses(weaviateClient, vactorClassName);

        for (const file of files) {

            const s3URL = await uploadHelper.saveFilesToS3(file);

            const fileContentObj = await uploadHelper.fetchFileContents(file);

            fileContentObj.url = s3URL;

            await vactorOperations.saveDataIntoClass(fileContentObj, userId, vactorClassName);

            if(fileContentObj.purpose.nature === constants.FINANCIAL_STATEMENT) {
                await cashFlowHelper.saveFinancialStatement(fileContentObj.textJson, vactorClassName);
            }
            
            textContent+=fileContentObj.text;

            results.push({cloudUrl: s3URL, vactorClassName});
        }

        if(utils.isBlank(textContent) === false) {

            const dealsData = {
                id: vactorClassName,
                userId,
                dealsName: 'Unknown',
            };
            utils.updateTimeInObject(constants.FALSE,dealsData);

            console.log('Send formattedChunks to OpenAI...');

            const aiResponse = await aiOperationsHelper.getDealsReport(textContent);

            console.log('Response Received From OpenAI...');
                
            const aiObjectStr = aiResponse.replace(/```json/i, '').replace(/```/g, '').trim();

            const parsedObject = JSON.parse(aiObjectStr);

            if( dealsData && utils.isBlank(parsedObject.PropertyDetails.propertyName) === false) {
                dealsData.dealsName = parsedObject.PropertyDetails.propertyName;
            }


            const dealsDBObject = {
                data: dealsData,
                model:DealsHeaderModel,
                type: constants.INSERT,
            };

            // SaveDeals
            console.log('Saving new Deal...');
            await dbOperation.saveOrUpdateOne(dealsDBObject);
            console.log('Saving new Deal completed.');

            const dealsId = dealsData.id;

            console.log('Setting Up Deals Items...');
            const dealsItemsList = dealsHelper.createDealsItemObject(parsedObject, dealsId);
            
            console.log('Saving Deals Items...');
            await dbOperation.saveOrUpdateMany(dealsItemsList);
            console.log('Saving Deals Items Completed');
            
        }

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.DOCUMENT_UPLOAD_SUCCESS, results);


        
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    } finally {
        uploadHelper.deleteFileIfExists();
    }
};


const handleSavingData = async (body, res) => {
    const {userId, files} = body;

    try {
        const dbObjectArray = []; 

        for(const file of files) {

            const {cloudUrl, vactorClassName} = file;

            // Get the file name from URL
            const fileName = cloudUrl.substring(cloudUrl.lastIndexOf('/') + 1);

            // Get the file extension
            const fileExt = fileName.substring(fileName.lastIndexOf('.'));
            const id = generateUniqueId('Docs');

            const document = {
                id,
                userId,
                dealsId: vactorClassName,
                fileName,
                contantType: fileExt,
                cloudUrl,
                vactorClassName,
            };

            utils.updateTimeInObject(constants.FALSE, document);

            const dbObject = {
                data: document,
                model:DocumentModel,
                type: constants.INSERT,
            };

            dbObjectArray.push(dbObject);

        }
        
        const result = await dbOperation.saveOrUpdateMany(dbObjectArray);

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, result);

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const fetchParsedData = async (body, res) => {
    const {userId, fileIds, vactorClassName} = body;

    const results = {};

    try {

        const fileDetails = [];

        for(const documentId of fileIds) {
            
            const documentData = await documentRepository.getDocumentById(documentId);
            
            const cloudUrl = documentData.cloudUrl;            

            const contantObject = {
                documentId,
                vactorClassName: documentData.vactorClassName,
                cloudUrl,
                fileName: documentData.fileName,
            };

            fileDetails.push(contantObject);
        }


        const chunks = await vactorOperations.fetchAllChunks(vactorClassName);

        results.fileDetails = fileDetails;
        results.chunks = chunks;

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.DOCUMENT_UPLOAD_SUCCESS, results);
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }

} ;

const sendTasktoWorkers = async (dealsId, parsedObject) => {
       

    const url = resolve(__dirname, '../Helper/saveDealsWroker.helper.js');

    const worker = new Worker( url, {
        workerData: { dealsId,  parsedObject},
    });

    worker.on('message', (msg) => console.log(msg));
    worker.on('error', (err) => console.error(err));
    worker.on('exit', (code) => {
        if (code !== 0) {console.error(`Worker stopped with exit code ${code}`);}
    });
};



export default {handleChatUploadshandParsingData, handleSavingData, fetchParsedData};