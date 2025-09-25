const createWeaviateClasses = async ( client, id ) => {
    try {
        const classObj = {
            class: id,
            vectorizer: 'text2vec-openai',
            moduleConfig: {
                'text2vec-openai': {
                    model: 'ada',
                },
                'generative-openai': {
                    model: 'gpt-4',
                },
            },
        };

        const schemas_Article = await client.schema.exists(id);

        if (!schemas_Article) {
            await client.schema
                .classCreator()
                .withClass(classObj)
                .do();
            console.log(`Class ${id} created`);
        }else {
            console.log(`Class ${id} already exist`);
        }

        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
};

export default createWeaviateClasses;

