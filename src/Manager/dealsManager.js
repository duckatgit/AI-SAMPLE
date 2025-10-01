import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import cashFlowHelper from '../Helper/cashFlow.helper.js';
import dealsHelper from '../Helper/deals.helper.js';
import dealsRepository from '../Repository/deals.repository.js';
import userRepository from '../Repository/user.repository.js';

const getDealData = async (body, res) => {
    
    const  {userId, dealsId} = body;

    try {

        const existingUser = await userRepository.getUserById(userId);
        
        if (!existingUser) {
            return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
        }

        const existingDeal = await dealsRepository.getByCondition({id:dealsId, userId});

        if (!existingDeal) {
            return utils.sendFailedResponse(res,  responseCode.NOT_FOUND, responseMsg.DEAL_NOT_FOUND);
        }

        const dealsItemsDBList = await dealsRepository.getDealsItems(dealsId);

        const dealsItemsList = dealsHelper.formatDealsItemsList(dealsItemsDBList);

        const chatHistory = await dealsHelper.getChatHistory(dealsId);

        const result = { dealHeader: existingDeal.toJSON(), dealsItemsList, chatHistory};

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, result);

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }


};

const fetchDealsList = async (body, res) => {
    const {userId} = body;
    
    try {
        const existingUser = await userRepository.getUserById(userId);
        
        if (!existingUser) {
            return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
        }

        const dealsList = await dealsRepository.getAllDeals(userId);

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, dealsList);
    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const fetchCashFlow = async (body, res) => {
    const {dealsId, userId, period}  = body;

    try {

        const existingUser = await userRepository.getUserById(userId);
        
        if (!existingUser) {
            return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
        }

        const result = await cashFlowHelper.generateCashFlow(dealsId,period);

        return utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, result);

    } catch (error) {
        console.error(error.message);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, error.message);
    }
};



export default {getDealData, fetchDealsList, fetchCashFlow};