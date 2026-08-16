const express = require('express')
const router = express.Router()
const matchController = require('../controllers/match.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.get('/', authMiddleware, matchController.getMatches)
router.post('/connect', authMiddleware, matchController.connectMatch)
router.get('/:matchId/messages', authMiddleware, matchController.getMessages)
router.post('/message', authMiddleware, matchController.saveMessage)

module.exports = router