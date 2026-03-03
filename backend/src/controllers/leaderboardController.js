const prisma = require('../config/db');

exports.getLeaderboard = async (req, res) => {
    try {
        const { challengeId } = req.query;

        const scores = await prisma.score.findMany({
            where: challengeId ? { prompt: { challengeId } } : {},
            include: {
                prompt: {
                    include: {
                        user: { select: { username: true } },
                        challenge: { select: { title: true, winnerId: true } },
                    },
                },
            },
            orderBy: { finalWeighted: 'desc' },
            take: 50,
        });

        const leaderboard = scores.map((s, index) => ({
            rank: index + 1,
            username: s.prompt.user.username,
            challenge: s.prompt.challenge.title,
            score: s.finalWeighted,
            accuracy: s.accuracy,
            format: s.format,
            consistency: s.consistency,
            latency: s.latency,
            totalTokens: s.totalTokens,
            isWinner: s.prompt.challenge.winnerId === s.prompt.userId,
            submittedAt: s.prompt.createdAt,
        }));

        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
