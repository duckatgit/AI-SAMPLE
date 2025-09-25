import { sequelize } from '../../config/db.js';
import { DealsHeaderModel } from '../Model/index.js';

const getById = async (id) => {
    return await DealsHeaderModel.findByPk(id);
};

// Get by conditions
const getByCondition = async (conditions) => {
    return await DealsHeaderModel.findOne({
        where: conditions,
    });
};

// Get all by conditions
const getAllDeals = async (userId) => {
    // eslint-disable-next-line quotes
    const query = `SELECT id, userId, dealsName, createdOn, modifiedOn FROM dealsHeader WHERE userId = :userId  ORDER BY createdOn `;

    const params = {userId};

    const result = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });

    return result || null;
};

// Get Deals Items
const getDealsItems = async (dealsId) => {
    // eslint-disable-next-line quotes
    const query = `SELECT DI.id, DI.dealsId, DI.category, DI.key, DI.value FROM dealsItems DI WHERE dealsId= :dealsId `;

    const params = {dealsId};

    const result = await sequelize.query(query, {
        replacements: params, // safely binds values
        type: sequelize.QueryTypes.SELECT,
    });

    return result || null;
};


export default {
    getById,
    getByCondition,
    getAllDeals,
    getDealsItems,
};