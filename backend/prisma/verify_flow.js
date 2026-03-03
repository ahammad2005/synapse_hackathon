const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function verify() {
    console.log('Starting end-to-end verification...');

    // 1. Login as User
    console.log('Logging in as jdoe...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
        username: 'jdoe',
        password: 'user123'
    });
    const userToken = loginRes.data.token;
    const userId = loginRes.data.user.id;
    console.log('Logged in. User ID:', userId);

    // 2. Submit Prompt
    console.log('Submitting prompt...');
    const submitRes = await axios.post(`${BASE_URL}/prompts/submit`, {
        challengeId: '46562f24-07e0-4b92-9626-7496a05076cc',
        content: 'Twinkling stars so bright, floating in the dark of space, silent cosmic dance.'
    }, {
        headers: { Authorization: `Bearer ${userToken}` }
    });
    const promptId = submitRes.data.id;
    console.log('Prompt submitted. ID:', promptId);

    // 3. Poll for Completion
    console.log('Waiting for evaluation...');
    let status = 'PENDING';
    for (let i = 0; i < 20; i++) {
        const statusRes = await axios.get(`${BASE_URL}/prompts/${promptId}`, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        status = statusRes.data.status;
        console.log(`Current status: ${status}`);
        if (status === 'COMPLETED' || status === 'FAILED') break;
        await new Promise(r => setTimeout(r, 2000));
    }

    if (status !== 'COMPLETED') {
        throw new Error(`Evaluation failed or timed out. Status: ${status}`);
    }

    // 4. Login as Admin
    console.log('Logging in as admin...');
    const adminLoginRes = await axios.post(`${BASE_URL}/auth/login`, {
        username: 'admin',
        password: 'admin123'
    });
    const adminToken = adminLoginRes.data.token;

    // 5. Select Winner
    console.log('Triggering winner selection...');
    const winnerRes = await axios.post(`${BASE_URL}/challenges/46562f24-07e0-4b92-9626-7496a05076cc/winner`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('Winner selected:', winnerRes.data);

    // 6. Verify Balance and Leaderboard
    console.log('Fetching leaderboard...');
    const lbRes = await axios.get(`${BASE_URL}/leaderboard`, {
        headers: { Authorization: `Bearer ${userToken}` }
    });
    console.log('Leaderboard Entry:', lbRes.data[0]);

    if (lbRes.data[0].isWinner && lbRes.data[0].latency > 0) {
        console.log('Verification SUCCESS: Metrics and winner status correctly reflected.');
    } else {
        console.error('Verification FAILED: Missing metrics or winner status.');
    }
}

verify().catch(err => {
    console.error('Verification failed:', err.response?.data || err.message);
});
