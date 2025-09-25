import { sequelize } from '../../config/db.js';
import {constants} from './constants.js';

/**
 * Save or update many items automatically in one transaction.
 *
 * Each item in dataArray can have:
 *   - model: Sequelize model (required for new records)
 *   - data: data object (required)
 *   - record: existing record instance (optional)
 *
 * If record is provided → update
 * If no record but model is provided → insert
 *
 * @param {Array<Object>} dataArray - array of {model?, data, record?}
 * @returns {Array<Object>} - created or updated record instances
 */
async function saveOrUpdateMany(dataArray) {
    const transaction = await sequelize.transaction();
    try {
    // Run all operations in parallel inside the same transaction
        const results = await Promise.all(
            dataArray.map(async (item) => {
                const { model, data, type, record } = item;

                console.log(`${type}: IN TABLE ${model ? model.tableName : record.tableName} AND DATA: ${JSON.stringify(data)}`);

                switch (type) {
                case constants.UPDATE:
                    return record.update(data, { transaction });

                case constants.INSERT:
                    return model.create(data, { transaction });

                default:
                    throw new Error(`Invalid Operation Type: ${type}`);
                }
            }),
        );

        await transaction.commit();
        return results;
    } catch (error) {
        await transaction.rollback();
        console.error('SQL Error: ', error);
        throw error;
    }
}


async function saveOrUpdateOne(dataObejct) {
    return await saveOrUpdateMany([dataObejct]);
}

export default {
    saveOrUpdateMany,
    saveOrUpdateOne,
};
