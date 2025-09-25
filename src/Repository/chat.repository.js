import { sequelize } from '../../config/db.js';
import { constants } from '../Common/constants.js';
import { ChatModel } from '../Model/index.js';

// Get chat by ID
const getChatById = async (id) => {
    return await ChatModel.findOne({ where: { id, isDeleted: constants.FALSE } });
};

// Get all chats for a user
const getChatsByUserId = async(userId) => {
    return await ChatModel.findAll({ where: { userId, isDeleted: constants.FALSE } });
};

const fetchAllChatMessage = async(chatId) => {
    const query = 'SELECT id, chatId, role, text, createdOn, modifiedOn FROM message WHERE chatId = :chatId  ORDER BY createdOn DESC ';
    
    const params = {chatId};
    
    const result = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });
    
    return result || null;
};

export default {
    getChatById,
    getChatsByUserId,
    fetchAllChatMessage,
};