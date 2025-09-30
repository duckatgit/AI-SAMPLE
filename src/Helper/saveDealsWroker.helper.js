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
        const { dealsId, parsedObject } = workerData;
        
        await saveDealsAndDealsItems(dealsId, parsedObject);
        
        parentPort.postMessage({ status: 'success' });
    } catch (err) {
        parentPort.postMessage({ status: 'error', error: err.message });
    }
})();



async function saveDealsAndDealsItems(dealsId, parsedObject) {
    try {
        console.log('Start of Function...');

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

