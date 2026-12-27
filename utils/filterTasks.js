const filterTasks = (tasks, filters) => {
  const { status, priority, assignedTo } = filters;

  return tasks.filter((task) => {
    const matchesStatus = !status || task.status === status;

    const matchesPriority = !priority || task.priority === priority;

    const matchesAssignedTo = !assignedTo || task.assignedTo === assignedTo;

    return matchesStatus && matchesPriority && matchesAssignedTo;
  });
};

module.exports = filterTasks;
