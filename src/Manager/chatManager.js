import { responseCode, responseMsg } from '../Common/response.js';
import utils from '../Common/utils.js';
import dealsRepository from '../Repository/deals.repository.js';
import userRepository from '../Repository/user.repository.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import { constants } from '../Common/constants.js';
import vactorOperations from '../Model/Weaviate/vactorOperations.js';
import aiOperationsHelper from '../Helper/aiOperations.helper.js';
import { ChatModel, MessageModel } from '../Model/index.js';
import dbOperation from '../Common/dbOperation.js';
import chatRepository from '../Repository/chat.repository.js';
import chatHelper from '../Helper/chat.helper.js';


const startNewChat = async (body, res) => {
    const {userId, dealsId, currentMessage } = body;

    const existingUser = await userRepository.getUserById(userId);
        
    if (!existingUser) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
    }

    const existingDeal = await dealsRepository.getByCondition({id:dealsId, userId});

    if (!existingDeal) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.DEAL_NOT_FOUND);
    }

    const chatId = generateUniqueId('Chat'); 

    const newChatObj = {
        id: chatId,
        userId,
        dealsId,
        lastMessageAt: Date(),
        isDeleted: constants.FALSE,
    };

    utils.updateTimeInObject(constants.FALSE, newChatObj);

    const chatDBObj =  {
        data: newChatObj,
        model:ChatModel,
        type: constants.INSERT,
    };

    const chunks = await vactorOperations.fetchAllChunks(dealsId);

    const formattedString = await aiOperationsHelper.getFormattedString(chunks);

    const currentReply = await aiOperationsHelper.processChatMessage(currentMessage, formattedString, []);

    const [result] = await dbOperation.saveOrUpdateOne(chatDBObj); 

    console.log(result);
    
    const dBArray = [];

    const messageIdUser = generateUniqueId('Message');

    dBArray.push({
        data: {
            id: messageIdUser,
            chatId,
            role: constants.USER,
            text: currentMessage,
            ...utils.updateTimeInObject(constants.FALSE, {}), 
        },
        model: MessageModel,
        type: constants.INSERT,
    });

    const messageIdAssistant = generateUniqueId('Message');

    dBArray.push({
        data: {
            id: messageIdAssistant,
            chatId,
            role: constants.ASSISTANT,
            text: currentReply,
            ...utils.updateTimeInObject(constants.FALSE, {}), 
        },
        model: MessageModel,
        type: constants.INSERT,
    });

    await dbOperation.saveOrUpdateMany(dBArray);

    utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, {currentReply, chat: result});


};

const handleSendMessage = async (body, res) => {
    const {userId, chatId, currentMessage} = body;

    const existingUser = await userRepository.getUserById(userId);
        
    if (!existingUser) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.USER_NOT_FOUND);
    }

    const existingChat = await chatRepository.getChatById(chatId);

    if (!existingChat) {
        return utils.sendFailedResponse(res, responseCode.NOT_FOUND, responseMsg.CHAT_NOT_FOUND);
    }

    const messageHistory = await chatHelper.getMessageHistory(existingChat.id);

    const chunks = await vactorOperations.fetchAllChunks(existingChat.dealsId);

    const formattedString = await aiOperationsHelper.getFormattedString(chunks);

    const currentReply = await aiOperationsHelper.processChatMessage(currentMessage, formattedString, messageHistory);

    existingChat.lastMessageAt = Date.now();
    existingChat.modifiedOn = Date.now();

    const dBArray = [];

    const dbObject = {
        data: existingChat.toJSON(),
        record: existingChat,
        type: constants.UPDATE,
    };

    dBArray.push(dbObject);

    const messageIdUser = generateUniqueId('Message');

    dBArray.push({
        data: {
            id: messageIdUser,
            chatId,
            role: constants.USER,
            text: currentMessage,
            ...utils.updateTimeInObject(constants.FALSE, {}), 
        },
        model: MessageModel,
        type: constants.INSERT,
    });

    const messageIdAssistant = generateUniqueId('Message');

    dBArray.push({
        data: {
            id: messageIdAssistant,
            chatId,
            role: constants.ASSISTANT,
            text: currentReply,
            ...utils.updateTimeInObject(constants.FALSE, {}), 
        },
        model: MessageModel,
        type: constants.INSERT,
    });

    await dbOperation.saveOrUpdateMany(dBArray);

    utils.sendSuccssResponse(res, responseCode.SUCCESS, responseMsg.SUCCESS, currentReply);
};

const getChatHistory = async (chatId, userId) => {
    const existingUser = await userRepository.getUserById(userId);
        
    if (!existingUser) {
        throw new Error(responseMsg.USER_NOT_FOUND);
        
    }

    const existingChat = await chatRepository.getChatById(chatId);

    if (!existingChat) {
        throw new Error(responseMsg.CHAT_NOT_FOUND);
    }

    const messageHistory = await chatHelper.getMessageHistory(existingChat.id);

    return messageHistory;
};

export default {
    startNewChat,
    handleSendMessage,
    getChatHistory,
};