import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import uploadManager from '../Manager/uploadManager.js';


const fileUpload = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await uploadManager.handleChatUploadshandParsingData(req.files.file, req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const parseAndSaveData = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await uploadManager.handleSavingData(req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const getDocumentData = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await uploadManager.fetchParsedData(req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

export default {fileUpload, parseAndSaveData, getDocumentData};