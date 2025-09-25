// repositories/user.repository.js
import { sequelize } from '../../config/db.js';
import { constants } from '../Common/constants.js';
import {UserModel} from '../Model/index.js';


const getUserById = async (id)  => {
    return await UserModel.findOne({
        where: {
            id: id,
            isActive: constants.TRUE,
        },
    });
};

const getUserByEmail = async (email) => {
    return await UserModel.findOne({ where: { email }});
};

async function getUserByParams(params) {
    try {
        // params can be { email: 'abc@xyz.com' } or { id: 1 } or multiple fields { email: 'abc@xyz.com', userRole: 'admin' }
        const user = await UserModel.findOne({where: params});

        return user; // This returns null if no record found
    } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
    }
}

async function getUserByToken(token, date) {
    try {
        // eslint-disable-next-line quotes
        const query = `SELECT * FROM users WHERE verificationToken = :token AND verificationExpires > :date LIMIT 1`;

        const params = {token, date};

        const [result] = await sequelize.query(query, {
            replacements: params, // safely binds values
            type: sequelize.QueryTypes.SELECT,
        });

        // results is an array of rows; with LIMIT 1 we only expect one
        return result || null;
    } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
    }
}


const listUsers = async (filters = {}, options = {}) => {
    return await UserModel.findAll({
        where: filters,
        ...options,
    });
};

export default {
    getUserById,
    getUserByEmail,
    getUserByParams,
    getUserByToken,
    listUsers,
};
