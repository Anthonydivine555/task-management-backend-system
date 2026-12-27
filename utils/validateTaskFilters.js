const ALLOWED_STATUSES = require("../config/allowed_statuses");
const ALLOWED_PRIORITIES = require("../config/allowed_priorities");

const validateTaskFilters = (filters) => {
  const { status, priority, assignedTo } = filters;

  if (status && !ALLOWED_STATUSES.includes(status)) {
    return {
      valid: false,
      message: `Invalid status. Allowed statuses: ${ALLOWED_STATUSES.join(", ")}`,
    };
  }

  if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
    return {
      valid: false,
      message: `Invalid priority. Allowed priorities: ${ALLOWED_PRIORITIES.join(", ")}`,
    };
  }

  if (assignedTo && typeof assignedTo !== "string") {
    return {
      valid: false,
      message: "Invalid assignedTo parameter.",
    };
  }

  return {
    valid: true,
  };
};

module.exports = validateTaskFilters;