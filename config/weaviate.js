import weaviate from 'weaviate-ts-client';
import environment from './environment.js';

const rawHost = environment.WEAVIATE_HOST || '';
const openAIKey = environment.OPENAI_API_KEY || '';
const isHttps = rawHost.startsWith('https://');

const weaviateClient = weaviate.client({
    scheme: isHttps ? 'https' : 'http',
    host: rawHost.replace(/^https?:\/\//, ''),
    headers: {
        'X-OpenAI-Api-Key': openAIKey,
    },
});

export default weaviateClient;
