const express = require('express')
const router = express.Router()
const usersController = require('../../controllers/usersController')
const verifyRoles = require('../../middleware/verifyRoles');
const ROLE_LIST = require('../../config/roles_list')


router.route('/').get(verifyRoles(ROLE_LIST.admin), usersController.getAllUsers)

router.route('/:id').get(verifyRoles(ROLE_LIST.admin), usersController.getUserById)

router.route('/:id/roles').patch(verifyRoles(ROLE_LIST.admin), usersController.updateUserRoles)

router.route('/:id').delete(verifyRoles(ROLE_LIST.admin), usersController.deleteUser)

module.exports = router