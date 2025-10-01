import openai from '../../config/openAI.js';
import { constants } from '../Common/constants.js';
import {propertyDetails, Disposition, acquisition, source, uses} from '../Common/dealsConstants.js';
import chatHelper from './chat.helper.js';


const getDealsReport = async (formattedString) => {
    const categories = [propertyDetails, Disposition, acquisition, source, uses];

    const instructions = categories.map(catStr => {
    // Extract category name and keys from string
        const parts = catStr.split('**').filter(Boolean); // removes empty splits
        const categoryName = parts[0].trim(); // "PropertyDetails"
        const keys = parts[1].trim().split(/\s+/); // array of keys
        const keysObject = keys.map(k => `"${k}": value`).join(',\n    ');

        return `{
        "${categoryName}": {
            ${keysObject}
            }
        }`;
    }).join(',\n\n');


    const allKeysList = categories.map(c => {
        const parts = c.split('**').filter(Boolean);
        const keys = parts[1].trim().split(/\s+/);
        return keys.join(', ');
    }).join(',\n');


    const prompt = `
You are a helpful AI assistant. Using the provided data, extract the following fields:

${allKeysList}

Instructions:
1. Return **only** a JSON object — no extra text, explanation, or statements.
2. Include all listed keys in the result object. If any data is not found, set its value to null (but still include the key).
3. The JSON must be structured exactly as follows for each category:

${instructions}

Here is the data to analyze:
${formattedString}
  `;
    
    const report = await getAIResponse(prompt);
    return report;

};

const processChatMessage = async (currentUserMessage, formattedString, chatHistory=[]) => {
    const chatHistoryString = chatHelper.formetChatHistory(chatHistory);
    const prompt =  `
You are a helpful, intelligent AI chatbot. Based on the following inputs, generate a relevant, concise, and human-like reply **for the current message only**.

Inputs:

1) Current Message:
"${currentUserMessage}"

2) Chat History:
${chatHistoryString}

3) Reference Data (structured information):
${formattedString}

Instructions:
1. Use the reference data to answer the current message whenever relevant.
2. Consider the context from the chat history.
3. Respond naturally, clearly, and concisely.
4. Do not include instructions, JSON, or extra commentary — reply as a normal human would in a chat.
5. If information is missing in the reference data, respond politely without making up facts.
`;
  
    const result = await getAIResponse(prompt);
    return result;
}; 

const getFileDetails = async (fileContent, fineName) => {
    const natureEnum = ['T12', 'FINANCIAL STATEMENT', 'LEGAL', 'MEMORANDUM', 'RENT ROLL','OTHER'];


    const prompt = `
        You are a developer analyzing a file to understand its contents. Your goal is to identify:  

        1. The **nature/type of data** (e.g., financial, legal, T12, financial statement, survey, inventory, etc.)  
        2. The **purpose of the data** (e.g., cash flow calculation, income tax filing, reference for a legal case, reporting, forecasting, etc.)  

        You are provided with:  
        - **File Name:** ${fineName}  
        - **File Content (as string):** ${fileContent} 
        
        ### Allowed values:
        - **Nature (type of data)** must be one of:
        ${natureEnum}

        Analyze the content carefully and provide a concise answer in this JSON format:  

        {
        "nature": "<type of data>",
        "purpose": "<purpose of the data>"
        }  

        Only provide the JSON as output without any extra explanation.
    `;

    const aiResponse = await getAIResponse(prompt);

    return aiResponse;
    
};

const getAIResponse = async (prompt) => {
    const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini', // or "gpt-4o" / "gpt-5" if available
        messages: [{ role: 'system', content: prompt }],
    });
    const result = completion.choices[0].message.content;
    return result;
};

const getFormattedString = (vactorObj) => {
    return new Promise((resolve, reject) => {
        let formattedString = constants.BLANK;

        for( const chunk of vactorObj ) {
            const text = chunk.properties.content;
            formattedString += text;
        }
        
        resolve(formattedString);
    });
};





export default {
    getDealsReport, 
    getFormattedString, 
    processChatMessage, 
    getFileDetails,
};