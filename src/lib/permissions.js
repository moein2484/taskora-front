// Same rules as the API: everyone sees everything, each person changes their own work.
export const canEditTask = (task, me) => task.assignee_id == null || task.assignee_id === me?.id;
export const canEditProject = (project, me) => project.user_id === me?.id;
