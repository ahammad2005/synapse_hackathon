const express = require('express');
const router = express.Router();
const promptController = require('../controllers/promptController');
const { auth } = require('../middleware/auth');

router.post('/submit', auth, promptController.submitPrompt);
router.get('/user', auth, promptController.getUserPrompts);
router.get('/:id', auth, promptController.getPromptStatus);

module.exports = router;
