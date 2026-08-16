 const express = require('express')
const router = express.Router()
const { sendRequest, getMyRequests, respondRequest, getSentRequests } = require('../controllers/learnRequest.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.post('/', authMiddleware, sendRequest)
router.get('/my-requests', authMiddleware, getMyRequests)
router.get('/sent', authMiddleware, getSentRequests)
router.patch('/:id/respond', authMiddleware, respondRequest)

module.exports = router