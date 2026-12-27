const express = require("express");
const router = express.Router();
const tasksController = require("../../controllers/tasksController");
const verifyRoles = require("../../middleware/verifyRoles");
const ROLE_LIST = require("../../config/roles_list");

router
  .route("/")
  .post(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager),
    tasksController.createTask,
  )
  .get(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager, ROLE_LIST.user),
    tasksController.getAllTasks,
  );

router
  .route("/:taskId/status")
  .patch(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager, ROLE_LIST.user),
    tasksController.updateTaskStatus,
  );
router
  .route("/:taskId")
  .put(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager),
    tasksController.updateTask,
  )
  .delete(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager),
    tasksController.deleteTask,
  )
  .get(
    verifyRoles(ROLE_LIST.admin, ROLE_LIST.manager, ROLE_LIST.user),
    tasksController.getTaskById,
  );

module.exports = router;
