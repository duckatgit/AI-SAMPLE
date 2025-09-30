import { MonthlyTransactionModel } from "../Model/index.js";

// Get chat by ID
const getTransactionById = async (id) => {
    return await MonthlyTransactionModel.findOne({ where: { id} });
};

// Get chat by ID
const getTransactionByMonth = async (date) => {
    const data = new Date(date);
    return await MonthlyTransactionModel.findOne({ where: { transactionMonth: data} });
};

// Get chat by ID
const getAllTransactionsByMonth = async (date) => {
    const data = new Date(date);
    return await MonthlyTransactionModel.findOne({ where: { transactionMonth: data} });
};

export default {
    getTransactionById,
    getTransactionByMonth,  
    getAllTransactionsByMonth,
};
