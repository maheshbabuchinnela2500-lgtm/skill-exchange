const express = require('express')
const router = express.Router()
const { getNotifications, markAsRead } = require('../controllers/notification.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.get('/', authMiddleware, getNotifications)
router.patch('/read', authMiddleware, markAsRead)

module.exports = router