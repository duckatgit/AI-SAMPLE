import { constants } from '../Common/constants.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import utils from '../Common/utils.js';
import { DealsItemsModel } from '../Model/index.js';
import chatRepository from '../Repository/chat.repository.js';
import nativeRepository from '../Repository/native.repository.js';
import chatHelper from './chat.helper.js';

const createDealsItemObject = (rawObject, dealsId) => {
    const dealsItemsList = [];

    const categoryArray = Object.keys(rawObject);

    categoryArray.map((category) => {
        const itemObjet = rawObject[category];
        
        Object.entries(itemObjet).forEach(([key,value]) => {
            const id = generateUniqueId('DealsItem');
            
            const dealsItemObject = {
                id,
                dealsId,
                category,
                key,
                value,
            };

            utils.updateTimeInObject(constants.FALSE, dealsItemObject);

            const dbObject = {
                data: dealsItemObject,
                model:DealsItemsModel,
                type: constants.INSERT,
            };

            dealsItemsList.push(dbObject);

        });     

    });

    return dealsItemsList;
};

const formatDealsItemsList = (dealsItemsDBList) => {
    return dealsItemsDBList.reduce((acc, item) => {
        const { category, key, value } = item;

        if (!acc[category]) {
            acc[category] = {};
        }

        acc[category][key] = utils.isBlank(value) === true ? 'N/A' : value;

        return acc;
    }, {});

};

const getChatHistory = async (dealsId) => {

    try {
        const existingChat = await nativeRepository.getlatestChatByDealsId(dealsId);

        if (!existingChat) {
            return [];
        }

        const messageHistory = await chatHelper.getMessageHistory(existingChat.id);

        return messageHistory;
    } catch (error) {
        console.error(error);
        throw new error;
        
    }
};



export default {
    createDealsItemObject,
    formatDealsItemsList,
    getChatHistory,
};