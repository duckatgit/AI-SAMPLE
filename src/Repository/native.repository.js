import { sequelize } from '../../config/db.js';
import { constants } from '../Common/constants.js';

const getlatestChatByDealsId = async (dealsId) => {
    let query = 'SELECT id, userId, dealsId, lastMessageAt, isDeleted, createdOn, modifiedOn FROM chat ';
    query+= 'WHERE dealsId = :dealsId AND isDeleted = :isDeleted ORDER BY lastMessageAt DESC';

    const params = {
        dealsId,
        isDeleted: constants.FALSE,
    };
    
    const [result] = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });
    
    return result || null;
};


export default {
    getlatestChatByDealsId,
};