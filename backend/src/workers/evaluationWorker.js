const { Worker } = require('bullmq');
const { connection } = require('../config/redis');
const { evaluatePrompt } = require('../services/evaluationService');
const prisma = require('../config/db');

const worker = new Worker(
    'evaluation-queue',
    async (job) => {
        const { promptId } = job.data;
        console.log(`[Worker] Processing prompt: ${promptId}`);

        try {
            await evaluatePrompt(promptId);
            console.log(`[Worker] Prompt ${promptId} evaluation completed.`);
        } catch (error) {
            console.error(`[Worker] Prompt ${promptId} failed:`, error);
            throw error;
        }
    },
    { connection }
);

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
    console.log(`Job ${job.id} failed: ${err.message}`);
});

module.exports = worker;
