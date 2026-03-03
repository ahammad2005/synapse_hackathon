const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const { adminAuth, auth } = require('../middleware/auth');

router.post('/', adminAuth, challengeController.createChallenge);
router.get('/', auth, challengeController.getChallenges);
router.get('/:id', auth, challengeController.getChallenge);
router.post('/:id/winner', adminAuth, challengeController.selectChallengeWinner);

module.exports = router;
