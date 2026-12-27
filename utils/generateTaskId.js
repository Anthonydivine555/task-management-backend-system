
const { v4: uuid } = require('uuid')

const generateTaskId = (tasks) => {
    let taskId;

    do {
        taskId = uuid();
    } while (tasks.some(task => task.id === taskId));

    return taskId;
};

module.exports = generateTaskId;