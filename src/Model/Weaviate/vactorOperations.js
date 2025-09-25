import client from '../../../config/weaviate.js';
import { constants } from '../../Common/constants.js';


const createContantObject = (
    chatId = '',
    title = '',
    docName = '',
    fileType = '',
    url = '',
    count = 0,
    formattedContent = '',
    userId,
    options = {},
) => {
    const { parentFolder = '', documentSummary = '', uniqueId = '' } = options;

    return {
        chatId: String(chatId),
        title: title?.trim() || 'Untitled',
        parentCollection: parentFolder,
        file_type: fileType || 'unknown',
        file_title: docName || 'untitled.doc',
        about: documentSummary,
        url: url,
        chunk_index: Number(count) || 0,
        content: String(formattedContent || '').trim(),
        unique_id: uniqueId || '',
        userId: userId || '',
    };
};


const saveDataIntoClass = async (fileData, userId, classId) => {
  
    const { filePath, fileName, fileType, text } = fileData;
    const className = classId;

    // Safety: ensure it's always a string
    const cleanText = typeof text === 'string' ? text : JSON.stringify(text || '');

    const chunkSize = 3000; // chars, not words

    for (let i = 0; i < cleanText.length; i += chunkSize) {
        const chunk = cleanText.slice(i, i + chunkSize);
        if (!chunk) {continue;}
        const count = Math.floor(i / chunkSize);

        const dataObj = createContantObject(
            constants.BLANK,
            fileName,
            fileName,
            fileType,
            filePath,
            count,
            chunk,
            userId,
        );

        try {
            await addObjectToDB(dataObj, className);
        } catch (err) {
            console.error(`Failed to save chunk #${count} of ${fileName}:`, err.message);
            // continue with next chunk
        }
    }
};

const addObjectToDB = async (dataObj, className) => {
    try {
        const res = await client.data
            .creator()
            .withClassName(className)
            .withProperties(dataObj)
            .do();
    } catch (error) {
        console.error(`Error processing chunk: ${error}`);
        throw error;
    }
};


const retrieveRelevantChunks = async (
    query,
    chatId,
    urls, // can be one or many
    className = 'Article_123456',
) => {
    try {
        let graphqlQuery = client.graphql
            .get()
            .withClassName(`Global_${className}`)
            .withHybrid({
                query,
                alpha: 0.7, // tuned semantic vs keyword balance
            })
            .withLimit(5)
            .withFields(`
        chatId
        title
        content
        url
        chunk_index
        file_type
        file_title
        _additional { score explainScore }
      `);

        // Build where filter dynamically
        const whereFilter = {
            operator: 'And',
            operands: [
                {
                    operator: 'Equal',
                    path: ['chatId'],
                    valueString: chatId,
                },
            ],
        };

        // Add single or multiple docName conditions
        if (urls) {
            if (Array.isArray(urls)) {
                whereFilter.operands.push({
                    operator: 'Or',
                    operands: urls.map((d) => ({
                        operator: 'Equal',
                        path: ['url'],
                        valueString: d,
                    })),
                });
            } else {
                whereFilter.operands.push({
                    operator: 'Equal',
                    path: ['url'],
                    valueString: urls,
                });
            }
        }

        graphqlQuery = graphqlQuery.withWhere(whereFilter);

        const response = await graphqlQuery.do();

        const docs =
            response?.data?.Get?.[`Global_${className}`] || [];

        // Sort by relevance
        docs.sort((a, b) => b._additional.score - a._additional.score);
        const context = docs.slice(0, 5).map(c => c.content).join('\n---\n');
        return context;
    } catch (err) {
        console.error('Weaviate retrieval error:', err);
        // throw err;
    }
};

/**
 * Fetch all objects of a given class from Weaviate and parse them
 * @param {string} className - The Weaviate class name
 * @param {object} clientConfig - Weaviate client config (url, apiKey etc.)
 * @returns {Promise<Array>} - Array of parsed objects
 */
const fetchAllChunks = async (className) => {
    let afterCursor = null;
    const batchSize = 100;
    const allObjects = [];

    while (true) {
    // Prepare the request
        let getter = client.data.getter()
            .withClassName(className)
            .withLimit(batchSize);

        if (afterCursor) {getter = getter.withAfter(afterCursor);}

        // Execute
        const res = await getter.do();

        if (!res.objects || res.objects.length === 0) {break;}

        allObjects.push(...res.objects.map(obj => ({
            id: obj.id,
            className: obj.class,
            properties: obj.properties,
            vector: obj.vector,
        })));

        // Update cursor for next page
        afterCursor = res['meta']?.after;
        if (!afterCursor) {break;} // no more objects
    }

    return allObjects;
};


export default { saveDataIntoClass, retrieveRelevantChunks, fetchAllChunks };