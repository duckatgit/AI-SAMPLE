import { constants } from '../Common/constants.js';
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


export default {getMessageHistory, formetChatHistory};