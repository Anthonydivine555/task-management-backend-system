const taskDB = {
  tasks: require("../models/task.json"),
  setTasks: function (data) {
    this.tasks = data;
  },
};
const userDB = {
  users: require("../models/users.json"),
  setUsers: function (data) {
    this.users = data;
  },
};

const ROLES_LIST = require("../config/roles_list");
const fsPromises = require("node:fs/promises");
const path = require("node:path");
const generateTaskId = require("../utils/generateTaskId");
const filterTasks = require("../utils/filterTasks");
const getAuthorizedTasks = require("../utils/getAuthorizedTasks");
const allowedStatuses = require("../config/allowed_statuses");
const allowedPriorities = require("../config/allowed_priorities");
const validateTaskFilters = require("../utils/validateTaskFilters");

// CREATE TASK FUNCTION

const createTask = async (req, res) => {
  const { title, description, assignedTo, priority } = req.body;

  // Validate required fields
  if (!title || !description || !assignedTo || !priority) {
    return res.status(400).json({
      message: "Title, description, assignedTo, and priority are required.",
    });
  }

  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({
      message: "Invalid task priority.",
    });
  }

  // Validate assignedTo user exists
  const assignedUser = userDB.users.find((u) => u.userId === assignedTo);
  if (!assignedUser) {
    return res.status(400).json({ message: "Assigned user not found." });
  }

  try {
    const taskId = generateTaskId(taskDB.tasks);
    // Create new task object
    const newTask = {
      taskId,
      title,
      description,
      assignedTo,
      priority,
      createdBy: req.userId, // Assume req.userId is available
      status: "pending", // Default status
      createdAt: new Date().toISOString(),
      updatedAt: null,
    };

    await fsPromises.writeFile(
      path.join(__dirname, "..", "models", "task.json"),
      JSON.stringify([...taskDB.tasks, newTask], null, 2),
    );

    taskDB.tasks.push(newTask);

    res
      .status(201)
      .json({ message: "Task created successfully.", task: newTask });
  } catch (error) {
    res.status(500).json({ message: "Error creating task.", error });
  }
};

// GET ALL TASKS FUNCTION

const getAllTasks = async (req, res) => {
  const authorizedTasks = getAuthorizedTasks(
    taskDB.tasks,
    req.userId,
    req.roles,
  );

  if (authorizedTasks === null) {
    return res.status(403).json({
      message: "Access denied.",
    });
  }

  const validation = validateTaskFilters(req.query);

  if (!validation.valid) {
    return res.status(400).json({
      message: validation.message,
    });
  }

  const filteredTasks = filterTasks(authorizedTasks, req.query);

  return res.status(200).json({
    tasks: filteredTasks,
  });
};

const getTaskById = async (req, res) => {
  const { taskId } = req.params;
  const { userId, roles } = req;

  // Find the task
  const task = taskDB.tasks.find((t) => t.taskId === taskId);

  if (!task) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // Admins can access every task
  if (roles.includes(ROLES_LIST.admin)) {
    return res.status(200).json({ task });
  }

  // Check whether the manager or user has access
  const isManager = roles.includes(ROLES_LIST.manager);
  const isUser = roles.includes(ROLES_LIST.user);

  console.log(isUser);

  const hasAccess =
    (isManager && task.createdBy === userId) ||
    (isUser && task.assignedTo === userId);

  console.log(hasAccess);

  if (!hasAccess) {
    return res.status(403).json({
      message: "You are not authorized to access this task.",
    });
  }

  return res.status(200).json({ task });
};

// UPDATE TASK FUNCTION

const updateTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, description, assignedTo, priority } = req.body;

  // 1. Validate required fields
  if (!title || !description || !assignedTo || !priority) {
    return res.status(400).json({
      message: "Title, description, and assignedTo are required.",
    });
  }

  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({
      message: "Invalid task priority.",
    });
  }

  // 3. Find the task
  // const taskIndex = taskDB.tasks.findIndex((task) => task.taskId === taskId);
  const foundTask = taskDB.tasks.find((task) => task.taskId === taskId);

  if (!foundTask) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // 4. Validate assigned user
  const assignedUser = userDB.users.find((user) => user.userId === assignedTo);

  if (!assignedUser) {
    return res.status(400).json({
      message: "Assigned user not found.",
    });
  }

  const isAdmin = req.roles.includes(ROLES_LIST.admin);
  const isManager = req.roles.includes(ROLES_LIST.manager);

  if (!isAdmin) {
    const canUpdateAsManager = isManager && foundTask.createdBy === req.userId;

    if (!canUpdateAsManager) {
      return res.status(403).json({
        message: "Managers can only update tasks they created..",
      });
    }
  }

  try {
    // 5. Create updated task
    const updatedTask = {
      ...foundTask,
      title,
      description,
      assignedTo,
      priority,
      updatedAt: new Date().toISOString(),
    };

    // 6. Update task collection
    // const updatedTasks = [...taskDB.tasks];
    // updatedTasks[taskIndex] = updatedTask;

    const currentTasks = taskDB.tasks.filter((task) => task.taskId !== taskId);
    const updatedTasks = [...currentTasks, updatedTask];

    // 7. Persist changes
    await fsPromises.writeFile(
      path.join(__dirname, "..", "models", "task.json"),
      JSON.stringify(updatedTasks, null, 2),
    );

    // 8. Update in-memory data
    taskDB.setTasks(updatedTasks);

    return res.status(200).json({
      message: "Task updated successfully.",
      task: updatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating task.",
      error: error.message,
    });
  }
};

// UPDATE TASK STATUS FUNCTION

const updateTaskStatus = async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({
      message: "Status is required.",
    });
  }

  // Validate status

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid task status.",
    });
  }

  // Find task
  const taskIndex = taskDB.tasks.findIndex((task) => task.taskId === taskId);

  if (taskIndex === -1) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // Get current task
  const currentTask = taskDB.tasks[taskIndex];

  // Get authenticated user and roles
  const currentUser = req.userId;
  const userRoles = req.roles;

  // Check permissions
  const isAdmin = userRoles.includes(ROLES_LIST.admin);
  const isManager = userRoles.includes(ROLES_LIST.manager);
  const isUser = userRoles.includes(ROLES_LIST.user);

  if (!isAdmin) {
    const canUpdateAsManager =
      isManager && currentTask.createdBy === currentUser;

    const canUpdateAsUser = isUser && currentTask.assignedTo === currentUser;

    if (!canUpdateAsManager && !canUpdateAsUser) {
      return res.status(403).json({
        message: "You are not authorized to update this task.",
      });
    }
  }

  try {
    const updatedTask = {
      ...currentTask,
      status,
      updatedAt: new Date().toISOString(),
    };

    const updatedTasks = [...taskDB.tasks];
    updatedTasks[taskIndex] = updatedTask;

    await fsPromises.writeFile(
      path.join(__dirname, "..", "models", "task.json"),
      JSON.stringify(updatedTasks, null, 2),
    );

    taskDB.tasks = updatedTasks;

    return res.status(200).json({
      message: "Task status updated successfully.",
      task: updatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating task status.",
      error: error.message,
    });
  }
};

const deleteTask = async (req, res) => {
  const { taskId } = req.params;

  // Check if the task exists
  const foundTask = taskDB.tasks.find((task) => task.taskId === taskId);

  if (!foundTask) {
    return res.status(404).json({ message: "Task not found." });
  }
  const isAdmin = req.roles.includes(ROLES_LIST.admin);
  const isManager = req.roles.includes(ROLES_LIST.manager);

  if (!isAdmin) {
    const canUpdateAsManager = isManager && foundTask.createdBy === req.userId;

    if (!canUpdateAsManager) {
      return res.status(403).json({
        message: "You are not authorized to delete this task.",
      });
    }
  }

  try {
    const updatedTasks = taskDB.tasks.filter((task) => task.taskId !== taskId);

    await fsPromises.writeFile(
      path.join(__dirname, "..", "models", "task.json"),
      JSON.stringify(updatedTasks, null, 2),
    );

    // save in-memory
    taskDB.setTasks(updatedTasks);

    res.status(200).json({
      message: "task successfully deleted",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Error updating task status.",
      error: err.message,
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
