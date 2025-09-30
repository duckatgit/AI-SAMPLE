import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import utils from '../Common/utils.js';
import { MonthlyTransactionModel } from '../Model/index.js';
import nativeRepository from '../Repository/native.repository.js';

const saveFinancialStatement = async (textContant, dealsId) => {
    const parsedData = parseT12(textContant);
    const dbObjectArray = [];

    for(let i=0; i<parsedData.length; i++) {
        const t12Obj = parsedData[i];
        const id = generateUniqueId('Account');
        const transactionObj = {
            id,
            dealsId,
            type: t12Obj.type,
            accountName: t12Obj.name,
            parentAccountName: t12Obj.parentAccount,
            transactionMonth: t12Obj.month,
            amount: t12Obj.amount,
        };
        utils.updateTimeInObject(constants.FALSE,transactionObj);

        dbObjectArray.push({
            data: transactionObj,
            model:MonthlyTransactionModel,
            type: constants.INSERT,
        });
    }

    await dbOperation.saveOrUpdateMany(dbObjectArray);

    console.log('all Account Saved');
};

/**
 * Generate cash flow from SQL-like data
 * @param {Array} rows - array of transaction objects from SQL
 * @returns {Object} cashFlow - aggregated cash flow by month and type
 */
const generateCashFlow = async(dealsId, startMonth, endMonth) => {
    const parantAccountArray = await nativeRepository.getParentAccountList(dealsId);

    for(const parantObj of parantAccountArray) {
        const parantAccountName = parantObj.parentAccountName;
        const type = parantObj.type;

        const accountObject = await getAccountsData(dealsId, parantAccountName, startMonth, endMonth);

        console.log(accountObject);

    }

    
};

const getAccountsData = async (dealId, parantAccountName, startMonth, endMonth) => {
    return await nativeRepository.getTransactionListByParantAccNameAndDate(dealId, parantAccountName, startMonth, endMonth);
};


/**
 * Parse a T-12 style table string into an array of objects
 * @param {string} rawTable - raw text table
 * @param {string} defaultType - e.g. 'INCOME' or 'EXPENSE'
 */
function parseT12(rawTable) {
    const months = [];
    const finalArray = [];
    let parentAccount = constants.BLANK;

    for(let i=0; i<rawTable.length; i++) {
        const row = rawTable[i];

        if(i===4) {
            row.forEach(cell => {
                if(utils.isBlank(cell) === false && cell !=='Total' ) {
                    months.push(cell);
                }
            });

            continue;
        }

        if(row.length === 2) {
            const code = Number(row[0]);
            
            if (isNaN(code)) {
                continue; // skip rows where the code is not a valid number
            }

            parentAccount = row[1].trim();

        }

        if(row.length>2) {
            let code = constants.FALSE;
            let name = constants.BLANK;

            for(let j=0; j<row.length-1; j++) {
                const cell = row[j];

                if (/total|net/i.test(cell)) {
                    break;
                }

                if(j===0) {
                    code = cell;
                }

                if(j===1) {
                    name = cell.trim();
                }

                if(j>1){
                    finalArray.push(
                        {
                            type: code > 6000 ? constants.EXPENSES : constants.INCOME,
                            name,
                            month: months[j-2],
                            amount: cell,
                            parentAccount,
                        },
                    );
                }

            }
        }
    }

    return finalArray;
   
}




export default {saveFinancialStatement, generateCashFlow};