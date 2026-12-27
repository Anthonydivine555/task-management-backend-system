const express = require('express')
const router = express.Router()
const ROLE_LIST = require('../../config/roles_list')
const verifyRoles = require('../../middleware/verifyRoles')

router.get('/admin', verifyRoles(ROLE_LIST.admin), (req, res) => {
  res.send('Admin test route')
})
router.get('/manager', verifyRoles(ROLE_LIST.manager), (req, res) => {
  res.send('Manager test route')
})
router.get('/user', verifyRoles(ROLE_LIST.user), (req, res) => {
  res.send('User test route')
})

module.exports = router