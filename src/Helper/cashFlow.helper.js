import { constants } from '../Common/constants.js';
import dbOperation from '../Common/dbOperation.js';
import generateUniqueId from '../Common/uniqueIdGenerator.js';
import utils from '../Common/utils.js';
import { MonthlyTransactionModel } from '../Model/index.js';
import monthlyTransactionRepositoty from '../Repository/monthlyTransaction.repositoty.js';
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

const generateCashFlow = async (dealsId, period) => {
    const accountsTotal = await generateMonthWiseTotal(dealsId, period);

    return accountsTotal;
};

const getMonthsList = async (dealsId, period) => {
    const allMonthsArray = await nativeRepository.getAccountMonthsList(dealsId);

    if(allMonthsArray.length < period) {
        throw new Error("The specified period length exceeds the available data range.");
    }

    const monthsList = [];
    for(let i=0; i<period; i++) {
        monthsList.push(allMonthsArray[i]['transactionMonth']);
    }

    return monthsList;
};

/**
 * Generate cash flow from SQL-like data
 * @param {Array} rows - array of transaction objects from SQL
 * @returns {Object} cashFlow - aggregated cash flow by month and type
 */
const generateMonthWiseTotal = async(dealsId, period) => {
    const results = {
        months: {}, // monthly breakdown
        totals: {},  // overall totals per parentAccount
    };

    const totalObject = {
        income: {},
        expense: {},
    };

    let incomeGrandTotal = 0;
    let expenseGrandTotal = 0;

    try {

        const months = await getMonthsList(dealsId, period);

        for(const month of months) {
            const incomeTotal = {};
            const expenseTotal = {};
            let incomeTotalMonth = 0;
            let expenseTotalMonth = 0;
            let monthlySum = 0;

            const filter = {
                transactionMonth: month,
                dealsId,
            };

            const monthlyTxn = await monthlyTransactionRepositoty.getAllTransactionsByMonth(filter);

            monthlyTxn.forEach(t => {
                const tranactionObj = t.toJSON();
                const parent = utils.toCamelCase(tranactionObj.parentAccountName) || 'uncategorized';
                const amount = Number(tranactionObj.amount);
                const type = tranactionObj.type;

                if(type === constants.EXPENSES) {
                    if (!expenseTotal[parent]) {expenseTotal[parent] = 0;}
                    expenseTotal[parent] += amount;
                    monthlySum += amount;
                    expenseTotalMonth += amount; 
                    
                }else {
                    if (!incomeTotal[parent]) {incomeTotal[parent] = 0;}
                    incomeTotal[parent] += amount;
                    monthlySum += amount;
                    incomeTotalMonth += amount; 
                }


                // Add to overall totals

                if(type === constants.EXPENSES) {
                    if (!totalObject.expense[parent]) {totalObject.expense[parent] = 0;}
                    totalObject.expense[parent] += amount;
                }else {
                    if (!totalObject.income[parent]) {totalObject.income[parent] = 0;}
                    totalObject.income[parent] += amount;
                }
            });

            incomeTotal['total'] = incomeTotalMonth;
            expenseTotal['total'] = expenseTotalMonth;

            incomeGrandTotal += incomeTotalMonth;
            expenseGrandTotal += expenseTotalMonth;

            results.months[month] = {
                income: incomeTotal,
                expense: expenseTotal,
                netOperatingIncome: monthlySum,
            };
        }

        totalObject.income['total'] = incomeGrandTotal;
        totalObject.expense['total'] = expenseGrandTotal;

        results.totals = totalObject;

        // Add grand total of all accounts across months
        results.grandTotal = incomeGrandTotal+expenseGrandTotal;

        return results;
    } catch (error) {
        console.log(error);
        throw error;   
    }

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

                if (/\b(net|total)\b|\b\w*total\b|\bnet\w*\b/i.test(cell)) {
                    break;
                }

                if(j===0) {
                    code = cell;
                }

                if(j===1) {
                    name = cell.trim();
                }

                if(j>1){
                    const amount = Number(cell);


                    finalArray.push(
                        {
                            type: code > 6000 ? constants.EXPENSES : constants.INCOME,
                            name,
                            month: months[j-2],
                            amount: code > 6000 ? -amount : amount,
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