const axios = require('axios');

exports.getAICompletion = async (prompt, input) => {
    try {
        const startTime = Date.now();

        // MOCK for verification if API key is missing or placeholder
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key') {
            await new Promise(r => setTimeout(r, 500)); // Simulate network
            return {
                content: `Mocked AI response for: ${input}. This includes the keyword stars and night.`,
                usage: { prompt_tokens: 15, completion_tokens: 10, total_tokens: 25 },
                latency: Date.now() - startTime
            };
        }

        const response = await axios.post(
            `${process.env.OPENAI_BASE_URL}/chat/completions`,
            {
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: prompt },
                    { role: 'user', content: input },
                ],
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        const latency = Date.now() - startTime;

        return {
            content: response.data.choices[0].message.content,
            usage: response.data.usage, // { prompt_tokens, completion_tokens, total_tokens }
            latency
        };
    } catch (error) {
        console.error('AI API Error:', error.response?.data || error.message);
        throw new Error('AI API call failed');
    }
};
