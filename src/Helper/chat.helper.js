import { constants } from '../Common/constants.js';
import utils from '../Common/utils.js';
import { MessageModel } from '../Model/index.js';
import chatRepository from '../Repository/chat.repository.js';

const getMessageHistory = async (chatId) => {

    const messageObject = await chatRepository.fetchAllChatMessage(chatId);

    return messageObject;
};

const formetChatHistory = (chatHistory = []) => {
    let chatHistoryString = '';


    if(chatHistory.length === constants.FALSE) {
        return 'No previous chat history.';
    }

    chatHistory.forEach((message) => {
        const str = ` Role: ${message.role}, Text: ${message.text} | `;
        
        chatHistoryString += str;
    });

    return chatHistoryString.trim();

};

const createMessageDBObject = (messageId, chatId, role, text, dbOperationType) => {
    const data = { id: messageId, chatId, role, text};

    utils.updateTimeInObject(constants.FALSE, data);

    return {
        data,
        model: MessageModel,
        type: dbOperationType,
    };
};


export default {getMessageHistory, formetChatHistory, createMessageDBObject};