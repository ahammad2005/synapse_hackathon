const { evaluatePrompt } = require('./evaluationService');

/**
 * Mocks a queue by processing the prompt evaluation in-memory.
 */
exports.addPromptToQueue = async (promptId) => {
    console.log(`[Queue] Prompt ${promptId} added to in-memory processing`);

    // Process asynchronously without blocking the API response
    evaluatePrompt(promptId).catch(err => {
        console.error(`[Queue] Background processing error for prompt ${promptId}:`, err);
    });
};

module.exports = { addPromptToQueue: exports.addPromptToQueue };
