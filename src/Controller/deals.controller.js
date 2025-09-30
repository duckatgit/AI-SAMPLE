import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import dealsManager from '../Manager/dealsManager.js';


const getDealData = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await dealsManager.getDealData(req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const getDealsList = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        const resObj = await dealsManager.fetchDealsList(req.body, res);

        return resObj;
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const getCashFlow = async (req, res) => {
    // try {
    //     console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

    //     if (!req) {
    //         return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
    //     }

    //     const resObj = await dealsManager.fetchCashFlow(req.body, res);

    //     return resObj;
    // } catch (error) {
    //     console.error(error);
    //     return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    // }
};





export default {getDealData, getDealsList, getCashFlow};