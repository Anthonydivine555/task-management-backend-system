const express = require('express')
const router = express.Router()
const authController = require('../controllers/authController')
const verifyJwt = require('../middleware/verifyJwt')

router.post('/', authController.handleLogin)
router.get('/me', verifyJwt, authController.getCurrentUser)

module.exports = router