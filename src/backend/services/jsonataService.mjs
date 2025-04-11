const serverPort = process.env.VUE_APP_DOCHUB_BACKEND_PORT || 3030;

export class JsonataService {
    async executeQuery(query, params = {}, subject = {}) {
        console.log('Executing JSONata query:', { query, params, subject });
        try {
            const response = await fetch(
                `http://localhost:${serverPort}/core/storage/jsonata/${encodeURIComponent(query)}?` + 
                new URLSearchParams({
                    params: JSON.stringify(params),
                    subject: JSON.stringify(subject)
                })
            );

            if (!response.ok) {
                throw new Error(`Ошибка HTTP: ${response.status}`);
            }

            const result = await response.json();
            console.log('JSONata query result:', result);
            return result;
        } catch (error) {
            console.error('Ошибка при выполнении JSONata запроса:', error);
            throw error;
        }
    }

    formatContextPrompt(systemPrompt, queryResult) {
        console.log('Formatting context prompt:', { systemPrompt, queryResult });
        const formattedPrompt = `${systemPrompt}\n\nТекущий контекст из базы знаний:\n${JSON.stringify(queryResult, null, 2)}`;
        console.log('Formatted prompt:', formattedPrompt);
        return formattedPrompt;
    }
} 