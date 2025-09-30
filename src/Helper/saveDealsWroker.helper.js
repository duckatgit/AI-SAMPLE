import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import utils from '../Common/utils.js';
import { DealsHeaderModel } from '../Model/index.js';
import aiOperationsHelper from './aiOperations.helper.js';
import dealsHelper from './deals.helper.js';
import { parentPort, workerData } from 'node:worker_threads';
import dealsRepository from '../Repository/deals.repository.js';

(async () => {
    try {
        const { dealsId, textContent } = workerData;
        
        await saveDealsAndDealsItems(dealsId, textContent);
        
        parentPort.postMessage({ status: 'success' });
    } catch (err) {
        parentPort.postMessage({ status: 'error', error: err.message });
    }
})();



async function saveDealsAndDealsItems(dealsId, textContent) {
    try {
        console.log('Start of Function...');

        // const formattedString = await aiOperationsHelper.getFormattedString(chunks);

        console.log('Send formattedChunks to OpenAI...');

        const aiResponse = await aiOperationsHelper.getDealsReport(textContent);

        console.log('Response Received From OpenAI...');
        
        const aiObjectStr = aiResponse.replace(/```json/i, '').replace(/```/g, '').trim();

        const parsedObject = JSON.parse(aiObjectStr);

        const dealsData = dealsRepository.getById(dealsId);

        if( dealsData && utils.isBlank(parsedObject.PropertyDetails.propertyName) === false) {
            dealsData.dealsName = parsedObject.PropertyDetails.propertyName;
            
            const dealsDBObject = {
                data: dealsData.toJSON(),
                model:dealsData,
                type: constants.UPDATE,
            };
            
            // SaveDeals
            console.log('Updating Deal...');
            await dbOperation.saveOrUpdateOne(dealsDBObject);
            console.log('Updating Deal completed.');
        }
        
        console.log('Setting Up Deals Items...');
        const dealsItemsList = dealsHelper.createDealsItemObject(parsedObject, dealsId);
        
        console.log('Saving Deals Items...');
        await dbOperation.saveOrUpdateMany(dealsItemsList);
        console.log('Saving Deals Items Completed');

        console.log('End of Function...');
    } catch (error) {
        console.error('error in Worker Thread: ', error);
        throw error;
    }
};

