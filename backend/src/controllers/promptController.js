const prisma = require('../config/db');
const { addPromptToQueue } = require('../services/queueService');

exports.submitPrompt = async (req, res) => {
    try {
        const { challengeId, content } = req.body;

        // Check if challenge exists
        const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
        if (!challenge) return res.status(404).json({ error: 'Challenge not found' });

        const prompt = await prisma.prompt.create({
            data: {
                userId: req.user.id,
                challengeId,
                content,
                status: 'PENDING',
            },
        });

        // Add to evaluation queue
        await addPromptToQueue(prompt.id);

        res.status(201).json(prompt);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getUserPrompts = async (req, res) => {
    try {
        const prompts = await prisma.prompt.findMany({
            where: { userId: req.user.id },
            include: { challenge: true, score: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(prompts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPromptStatus = async (req, res) => {
    try {
        const prompt = await prisma.prompt.findUnique({
            where: { id: req.params.id },
            include: { 
                results: {
                    include: {
                        testCase: {
                            select: {
                                id: true,
                                input: true,
                                expectedOutput: true,
                                weight: true
                            }
                        }
                    }
                }, 
                score: true 
            },
        });
        if (!prompt) return res.status(404).json({ error: 'Prompt not found' });
        res.json(prompt);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
