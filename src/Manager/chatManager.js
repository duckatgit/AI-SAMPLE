import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import { responseCode, responseMsg } from '../Common/response.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import utils from '../Common/utils.js';
import aiOperationsHelper from '../Helper/aiOperations.helper.js';
import chatHelper from '../Helper/chat.helper.js';
import { ChatModel } from '../Model/index.js';
import vactorOperations from '../Model/Weaviate/vactorOperations.js';
import chatRepository from '../Repository/chat.repository.js';
import dealsRepository from '../Repository/deals.repository.js';
import userRepository from '../Repository/user.repository.js';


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

    const chunks = await vactorOperations.retrieveRelevantChunks( currentMessage, dealsId, dealsId);

    const currentReply = await aiOperationsHelper.processChatMessage(currentMessage, chunks, []);

    const [result] = await dbOperation.saveOrUpdateOne(chatDBObj); 
    
    const dBArray = [];

    const messageIdUser = generateUniqueId('Message');

    const userMsgDBObj = chatHelper.createMessageDBObject(messageIdUser, chatId, constants.USER, currentMessage, constants.INSERT);

    dBArray.push(userMsgDBObj);

    const messageIdAssistant = generateUniqueId('Message');

    const assistantMsgDBObj = chatHelper.createMessageDBObject(messageIdAssistant, chatId, constants.ASSISTANT, currentReply, constants.INSERT);

    dBArray.push(assistantMsgDBObj);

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

    // Updating Existing Chat Last Message
    existingChat.lastMessageAt = Date.now();
    existingChat.modifiedOn = Date.now();

    const dBArray = [];

    const dbObject = {
        data: existingChat.toJSON(),
        record: existingChat,
        type: constants.UPDATE,
    };

    dBArray.push(dbObject);

    // Saving UserMessage
    const messageIdUser = generateUniqueId('Message');

    const userMsgDBObj = chatHelper.createMessageDBObject(messageIdUser, chatId, constants.USER, currentMessage, constants.INSERT);

    dBArray.push(userMsgDBObj);

    // Getting Reply

    const messageHistory = await chatHelper.getMessageHistory(existingChat.id);

    const chunks = await vactorOperations.retrieveRelevantChunks( currentMessage, existingChat.dealsId, existingChat.dealsId);

    const currentReply = await aiOperationsHelper.processChatMessage(currentMessage, chunks, messageHistory);


    // Saving AssistantMessage
    const messageIdAssistant = generateUniqueId('Message');

    const assistantMsgDBObj = chatHelper.createMessageDBObject(messageIdAssistant, chatId, constants.ASSISTANT, currentReply, constants.INSERT);

    dBArray.push(assistantMsgDBObj);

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