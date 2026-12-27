const ROLES_LIST = require("../config/roles_list");

const getAuthorizedTasks = (tasks, userId, roles) => {
  if (roles.includes(ROLES_LIST.admin)) {
    return tasks;
  }

  if (roles.includes(ROLES_LIST.manager)) {
    return tasks.filter((task) => task.createdBy === userId);
  }

  if (roles.includes(ROLES_LIST.user)) {
    return tasks.filter((task) => task.assignedTo === userId);
  }

  return null;
};

module.exports = getAuthorizedTasks;
