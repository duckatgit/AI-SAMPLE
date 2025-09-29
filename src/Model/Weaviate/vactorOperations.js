import client from '../../../config/weaviate.js';
import { constants } from '../../Common/constants.js';


const createContantObject = (
    dealId = '',
    dealId = '',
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
        dealId: String(dealId),
        dealId: String(dealId),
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
  
    const { fileName, fileType, text, url } = fileData;
    const { fileName, fileType, text, url } = fileData;
    const className = classId;

    // Safety: ensure it's always a string
    const cleanText = typeof text === 'string' ? text : JSON.stringify(text || '');

    const chunkSize = 3000; // chars, not words
    const overlap = 300;
    let start = 0;
    let count = 0;

    while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        const chunk = cleanText.slice(start, end);
        start += chunkSize - overlap;

        const dataObj = createContantObject(
            classId,
            classId,
            fileName,
            fileName,
            fileType,
            url,
            count++,
            url,
            count++,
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
    dealId,
    className,
    dealId,
    className,
) => {
    try {
        let graphqlQuery = client.graphql
            .get()
            .withClassName(className)
            .withClassName(className)
            .withHybrid({
                query,
                alpha: 0.7, // balance semantic vs keyword
                alpha: 0.7, // balance semantic vs keyword
            })
            .withLimit(5)
            .withFields(`
        about
        about
        chunk_index
        content
        dealId
        content
        dealId
        file_title
        file_type
        parentCollection
        title
        unique_id
        url
        userId
        _additional { score }
        file_type
        parentCollection
        title
        unique_id
        url
        userId
        _additional { score }
      `);

        // Build where filter
        // Build where filter
        const whereFilter = {
            operator: 'And',
            operands: [
                {
                    operator: 'Equal',
                    path: ['dealId'],
                    valueString: dealId,
                    path: ['dealId'],
                    valueString: dealId,
                },
            ],
        };

        // // Add single or multiple URL conditions
        // if (urls) {
        //     if (Array.isArray(urls)) {
        //         whereFilter.operands.push({
        //             operator: 'Or',
        //             operands: urls.map((u) => ({
        //                 operator: 'Equal',
        //                 path: ['url'],
        //                 valueString: u,
        //             })),
        //         });
        //     } else {
        //         whereFilter.operands.push({
        //             operator: 'Equal',
        //             path: ['url'],
        //             valueString: urls,
        //         });
        //     }
        // }
        // // Add single or multiple URL conditions
        // if (urls) {
        //     if (Array.isArray(urls)) {
        //         whereFilter.operands.push({
        //             operator: 'Or',
        //             operands: urls.map((u) => ({
        //                 operator: 'Equal',
        //                 path: ['url'],
        //                 valueString: u,
        //             })),
        //         });
        //     } else {
        //         whereFilter.operands.push({
        //             operator: 'Equal',
        //             path: ['url'],
        //             valueString: urls,
        //         });
        //     }
        // }

        graphqlQuery = graphqlQuery.withWhere(whereFilter);

        const response = await graphqlQuery.do();
        const docs = response?.data?.Get?.[className] || [];
        const docs = response?.data?.Get?.[className] || [];

        // Sort by relevance
        docs.sort((a, b) => b._additional.score - a._additional.score);

        // Combine content of top 5

        // Combine content of top 5
        const context = docs.slice(0, 5).map(c => c.content).join('\n---\n');


        return context;
    } catch (err) {
        console.error('Weaviate retrieval error:', err);
        throw err;
        throw err;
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