const prisma = require('../config/db');

/**
 * Selects the winner for a specific challenge based on the highest score.
 * Also rewards the winning user.
 */
const selectWinner = async (challengeId, rewardAmount = 100) => {
    console.log(`[Winner] Selecting winner for challenge: ${challengeId}`);

    const bestPrompt = await prisma.prompt.findFirst({
        where: {
            challengeId,
            status: 'COMPLETED',
        },
        include: {
            score: true,
            user: true,
        },
        orderBy: {
            score: {
                finalWeighted: 'desc',
            },
        },
    });

    if (!bestPrompt || !bestPrompt.score) {
        console.log(`[Winner] No eligible winner found for challenge ${challengeId}`);
        return null;
    }

    const winnerId = bestPrompt.userId;
    const finalScore = bestPrompt.score.finalWeighted;

    console.log(`[Winner] Found winner: ${bestPrompt.user.username} with score ${finalScore.toFixed(2)}`);

    // 1. Mark challenge winner
    await prisma.challenge.update({
        where: { id: challengeId },
        data: { winnerId },
    });

    // 2. Reward the user
    await prisma.user.update({
        where: { id: winnerId },
        data: {
            balance: {
                increment: rewardAmount,
            },
        },
    });

    return {
        winnerId,
        username: bestPrompt.user.username,
        score: finalScore,
        reward: rewardAmount,
    };
};

module.exports = { selectWinner };
