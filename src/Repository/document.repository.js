// repositories/Document.repository.js
import {DocumentModel} from '../Model/index.js';


const getDocumentById = async (id)  => {
    return await DocumentModel.findByPk(id);
};

const getDocumentsByUserId = async (userId) => {
    return await DocumentModel.findAll({ where: { userId }});
};

async function getDocumentByParams(params) {
    try {
        // params can be { email: 'abc@xyz.com' } or { id: 1 } or multiple fields { email: 'abc@xyz.com', userRole: 'admin' }
        const document = await DocumentModel.findOne({where: params});

        return document; // This returns null if no record found
    } catch (error) {
        console.error('Error fetching Document:', error);
        throw error;
    }
}

const listDocuments = async (filters = {}, options = {}) => {
    return await DocumentModel.findAll({
        where: filters,
        ...options,
    });
};

export default {
    getDocumentById,
    getDocumentsByUserId,
    getDocumentByParams,
    listDocuments,
};
