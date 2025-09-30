import { sequelize } from '../../config/db.js';
import { constants } from '../Common/constants.js';
import utils from '../Common/utils.js';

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

const getTransactionListByParantAccNameAndDate = async (dealsId, parentAccountName, startMonth, endMonth) => {
    let query = 'SELECT id, dealsId, type, accountName, parentAccountName, transactionMonth, amount, createdOn, modifiedOn ';
    query += 'FROM monthlyTransaction ';
    query += 'WHERE dealsId = :dealsId AND parentAccountName = :parentAccountName ';

    if(utils.isBlank(startMonth) === false) {
        query += 'AND transactionMonth >= :startMonth ';
    }

    if(utils.isBlank(endMonth) === false) {
        query += 'AND transactionMonth <= :endMonth ';
    }

    query += 'ORDER BY transactionMonth ';

    const params = {
        dealsId,
        parentAccountName,
        startMonth,
        endMonth,
    };
    
    const result = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });
    
    return result || null;
};

const getParentAccountList = async(dealsId) => {
    let query = 'SELECT DISTINCT parentAccountName, type FROM monthlyTransaction ';
    query += 'WHERE dealsId = :dealsId AND parentAccountName IS NOT NULL ';
    query += 'ORDER BY type DESC, parentAccountName; ';

    const params = {
        dealsId,
    };
    
    const result = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });
    
    return result || null;
};



export default {
    getlatestChatByDealsId,
    getTransactionListByParantAccNameAndDate,
    getParentAccountList,
};