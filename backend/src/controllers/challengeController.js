const prisma = require('../config/db');

exports.createChallenge = async (req, res) => {
    try {
        const { title, description, testCases } = req.body;
        const challenge = await prisma.challenge.create({
            data: {
                title,
                description,
                adminId: req.user.id,
                testCases: {
                    create: testCases,
                },
            },
            include: { testCases: true },
        });
        res.status(201).json(challenge);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getChallenges = async (req, res) => {
    try {
        const challenges = await prisma.challenge.findMany({
            include: { _count: { select: { testCases: true } } },
        });
        res.json(challenges);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getChallenge = async (req, res) => {
    try {
        const challenge = await prisma.challenge.findUnique({
            where: { id: req.params.id },
            include: { testCases: true },
        });
        if (!challenge) return res.status(404).json({ error: 'Challenge not found' });
        res.json(challenge);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.selectChallengeWinner = async (req, res) => {
    try {
        const { selectWinner } = require('../services/winnerService');
        const result = await selectWinner(req.params.id);
        if (!result) return res.status(404).json({ error: 'No eligible winner found' });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
