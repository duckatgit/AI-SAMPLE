import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import chatManager from '../Manager/chatManager.js';

const startNewChat = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        await chatManager.startNewChat(req.body, res);

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const sendMessage = async (req, res) => {
    try {
        console.log(`request received from ${req.originalUrl}, METHOD: ${req.method}: ${JSON.stringify(req.body)}`);

        if (!req) {
            return utils.sendFailedResponse(res, responseCode.BAD_REQUEST, responseMsg.BAD_REQUEST);
        }

        await chatManager.handleSendMessage(req.body, res);

    } catch (error) {
        console.error(error);
        return utils.sendFailedResponse(res, responseCode.INTERNAL_SERVER_ERROR, responseMsg.INTERNAL_SERVER_ERROR);
    }
};

const getChatHistory = async (req, res) => {};

export default {
    startNewChat,
    getChatHistory,
    sendMessage,
};