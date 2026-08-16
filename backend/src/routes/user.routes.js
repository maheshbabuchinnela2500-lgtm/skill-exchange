const express = require('express')
const router = express.Router()
const { profileSetup, getProfile, getTeachers } = require('../controllers/user.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.post('/profile-setup', authMiddleware, profileSetup)
router.get('/profile', authMiddleware, getProfile)
router.get('/teachers', authMiddleware, getTeachers)

module.exports = router