const prisma = require('../config/db');
const { getAICompletion } = require('../services/aiService');

/**
 * Calculate Levenshtein distance between two strings
 * Used for fuzzy string matching to determine similarity
 */
function levenshteinDistance(str1, str2) {
    const m = str1.length;
    const n = str2.length;
    
    // Create DP table
    const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
    
    // Initialize base cases
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    
    // Fill the DP table
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (str1[i - 1] === str2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(
                    dp[i - 1][j],     // deletion
                    dp[i][j - 1],     // insertion
                    dp[i - 1][j - 1]  // substitution
                );
            }
        }
    }
    
    return dp[m][n];
}

/**
 * Calculate similarity score between two strings (0 to 1)
 */
function calculateSimilarity(str1, str2) {
    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();
    
    if (s1 === s2) return 1.0;
    if (s1.length === 0 || s2.length === 0) return 0.0;
    
    const distance = levenshteinDistance(s1, s2);
    const maxLen = Math.max(s1.length, s2.length);
    
    return 1 - (distance / maxLen);
}

/**
 * Calculate format score based on actual text structure
 */
function calculateFormatScore(aiOutput) {
    const trimmed = aiOutput.trim();
    const length = trimmed.length;
    
    if (length === 0) return 0.0;
    
    let score = 0;
    let factors = 0;
    
    // 1. Minimum length check (not too short)
    if (length >= 50) {
        score += 0.25;
    } else if (length >= 20) {
        score += 0.1;
    }
    factors++;
    
    // 2. Check for proper sentence structure (capitalization + punctuation)
    const hasCapitalizedStart = /^[A-Z]/.test(trimmed);
    const hasEndingPunctuation = /[.!?]$/.test(trimmed);
    if (hasCapitalizedStart) score += 0.2;
    if (hasEndingPunctuation) score += 0.15;
    factors += 2;
    
    // 3. Check for multiple sentences (proper structure)
    const sentenceCount = (trimmed.match(/[.!?]+/g) || []).length;
    if (sentenceCount >= 2) {
        score += 0.25;
    } else if (sentenceCount === 1 && length > 30) {
        score += 0.1;
    }
    factors++;
    
    // 4. Word count check (not just single word)
    const wordCount = trimmed.split(/\s+/).filter(w => w.length > 0).length;
    if (wordCount >= 5) {
        score += 0.15;
    } else if (wordCount >= 3) {
        score += 0.05;
    }
    factors++;
    
    // Normalize to 0-100 scale
    return Math.min(100, (score / 0.85) * 100);
}

/**
 * Evaluates a prompt against all its challenge's test cases.
 * This runs in-memory as a fire-and-forget task.
 */
const evaluatePrompt = async (promptId) => {
    console.log(`[Eval] Starting evaluation for prompt: ${promptId}`);

    try {
        const prompt = await prisma.prompt.findUnique({
            where: { id: promptId },
            include: { challenge: { include: { testCases: true } } },
        });

        if (!prompt) return;

        // Transition 1: QUEUED
        await prisma.prompt.update({
            where: { id: promptId },
            data: { status: 'QUEUED' },
        });
        await new Promise(r => setTimeout(r, 1500)); // Artificial delay for UX visibility

        // Transition 2: RUNNING
        await prisma.prompt.update({
            where: { id: promptId },
            data: { status: 'RUNNING' },
        });

        let totalScore = 0;
        let totalFormatScore = 0;
        let totalLatency = 0;
        let totalPromptTokens = 0;
        let totalCompletionTokens = 0;
        let totalTokens = 0;
        
        // Track individual test case scores for consistency calculation
        const testCaseScores = [];

        for (const testCase of prompt.challenge.testCases) {
            try {
                const { content: aiOutput, usage, latency } = await getAICompletion(prompt.content, testCase.input);

                totalLatency += latency;
                if (usage) {
                    totalPromptTokens += usage.prompt_tokens || 0;
                    totalCompletionTokens += usage.completion_tokens || 0;
                    totalTokens += usage.total_tokens || 0;
                }

                // 1. Accuracy Score using Levenshtein similarity
                const similarity = calculateSimilarity(aiOutput, testCase.expectedOutput);
                
                // Only give full points for >85% similarity (very close match)
                // Partial credit for 50-85% similarity
                let accuracyScore;
                const passed = similarity >= 0.85;
                
                if (similarity >= 0.85) {
                    accuracyScore = 1.0;
                } else if (similarity >= 0.5) {
                    accuracyScore = (similarity - 0.5) / 0.35 * 0.5; // 0.5 at 50%, scales to 1.0 at 85%
                } else {
                    accuracyScore = 0.0;
                }
                
                totalScore += accuracyScore * testCase.weight;
                
                // Track for consistency calculation
                testCaseScores.push(accuracyScore * testCase.weight);

                // 2. Format Score (Real scoring based on structure)
                const formatScore = calculateFormatScore(aiOutput);
                totalFormatScore += formatScore;

                await prisma.result.create({
                    data: {
                        promptId,
                        testCaseId: testCase.id,
                        rawOutput: aiOutput,
                        score: accuracyScore * testCase.weight,
                        similarity: similarity * 100, // Store as percentage
                        passed: passed,
                    },
                });
            } catch (error) {
                console.error(`[Eval] Test case failed:`, error.message);
                await prisma.result.create({
                    data: {
                        promptId,
                        testCaseId: testCase.id,
                        errorMessage: error.message,
                        score: 0,
                    },
                });
                testCaseScores.push(0);
            }
        }

        // Transition 3: SCORING
        await prisma.prompt.update({
            where: { id: promptId },
            data: { status: 'SCORING' },
        });
        await new Promise(r => setTimeout(r, 2000));

        const maxPossibleScore = prompt.challenge.testCases.reduce((acc, tc) => acc + tc.weight, 0);
        const finalAccuracy = maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;
        const finalFormat = (totalFormatScore / prompt.challenge.testCases.length) * 100;
        
        // Calculate consistency based on actual score variance across test cases
        let finalConsistency = 0;
        if (testCaseScores.length > 1) {
            const avgScore = totalScore / testCaseScores.length;
            const variance = testCaseScores.reduce((sum, score) => sum + Math.pow(score - avgScore, 2), 0) / testCaseScores.length;
            const stdDev = Math.sqrt(variance);
            
            // Convert variance to consistency score (lower variance = higher consistency)
            // If all scores are the same, consistency = 100%
            // If there's high variance, consistency drops
            finalConsistency = Math.max(0, 100 - (stdDev * 200)); // Scale factor to make it meaningful
        } else if (testCaseScores.length === 1) {
            // For single test case, use accuracy as proxy for consistency
            finalConsistency = finalAccuracy;
        }

        const finalWeighted = (finalAccuracy * 0.6) + (finalFormat * 0.2) + (finalConsistency * 0.2);

        await prisma.score.create({
            data: {
                promptId,
                accuracy: finalAccuracy,
                format: finalFormat,
                consistency: finalConsistency,
                latency: totalLatency,
                promptTokens: totalPromptTokens,
                completionTokens: totalCompletionTokens,
                totalTokens: totalTokens,
                finalWeighted: finalWeighted,
            },
        });

        // Transition 4: COMPLETED
        await prisma.prompt.update({
            where: { id: promptId },
            data: { status: 'COMPLETED' },
        });

        console.log(`[Eval] Complete: Acc: ${finalAccuracy.toFixed(1)}% | Format: ${finalFormat.toFixed(1)}% | Cons: ${finalConsistency.toFixed(1)}% | Weighted: ${finalWeighted.toFixed(1)}% | Latency: ${totalLatency}ms | Tokens: ${totalTokens}`);
    } catch (error) {
        console.error(`[Eval] Fatal Error:`, error);
        await prisma.prompt.update({
            where: { id: promptId },
            data: { status: 'FAILED' },
        });
    }
};

module.exports = { evaluatePrompt };
