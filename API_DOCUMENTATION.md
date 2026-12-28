# Task Management API – Documentation

## 1. Overview

The Task Management API is a RESTful backend application built with Node.js and Express. It provides endpoints for user authentication, user management, and task management.

The API uses JWT-based authentication and role-based authorization to control access to protected resources.

### User roles

| Role | Permissions |
|---|---|
| Admin | Manage users and access all tasks |
| Manager | Create and manage tasks they created |
| User | View assigned tasks and update their status |

## 2. Base URL

`https://your-render-service-url.onrender.com`

Replace this with the actual deployed Render URL.

All endpoints below are relative to the base URL.

## 3. Authentication Endpoints

These routes are mounted before the global JWT middleware in `server.js`.

### Register a new user

**POST** `/register`

Creates a new user account.

**Request body**

```json
{
  "user": "john",
  "pwd": "Password123!",
  "email": "john@example.com"
}
```

**Required fields**
- `user` – Username.
- `pwd` – Password.
- `email` – Email address.

**Success response – 201 Created**

```json
{
  "success": "New user john created"
}
```

**Possible errors**
- `400` – Required fields are missing.
- `409` – Username already exists.
- `500` – Internal server error.

### Login

**POST** `/auth`

Authenticates a user and returns an access token. A refresh token is also issued through an HTTP-only cookie named `jwt`.

**Request body**

```json
{
  "email": "john@example.com",
  "pwd": "Password123!"
}
```

**Success response – 200 OK**

```json
{
  "accessToken": "your_access_token"
}
```

**Possible errors**
- `400` – Required fields are missing.
- `401` – Email not found or invalid password.

### Get current user

**GET** `/auth/me`

Returns the authenticated user's information.

**Headers**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Success response – 200 OK**

Returns the current user's details, excluding password and refresh-token fields.

**Possible errors**
- `401` – Missing or invalid access token.
- `404` – User not found.

### Refresh access token

**GET** `/refresh`

Uses the refresh token stored in the `jwt` HTTP-only cookie to generate a new access token.

**Requirements**

The request must include the refresh-token cookie.

**Success response – 200 OK**

```json
{
  "accessToken": "your_new_access_token"
}
```

**Possible errors**
- `401` – Refresh token missing or invalid.
- `403` – Refresh token is not associated with a valid user.

### Logout

**POST** `/logout`

Logs out the user by invalidating the stored refresh token and clearing the `jwt` cookie.

**Success response – 204 No Content**

No response body.

## 4. User Management Endpoints

All user management routes are protected by JWT authentication and require the `admin` role.

### Get all users

**GET** `/users`

Returns all registered users.

**Success response – 200 OK**

Returns an array of users. Password and refresh-token fields are excluded.

**Possible response**
- `204` – No users found.

### Get a user by ID

**GET** `/users/:id`

Returns a specific user using their user ID.

**Example**

`GET /users/USER_ID`

**Success response – 200 OK**

Returns the requested user's details, excluding password and refresh-token fields.

**Possible errors**
- `404` – User not found.

### Update user roles

**PATCH** `/users/:id/roles`

Updates the roles assigned to a user.

**Request body**

```json
{
  "roles": ["manager", "user"]
}
```

**Validation rules**
- `roles` must be a non-empty array.
- Every role must be a valid role defined by the application.
- Duplicate roles are not allowed.

**Success response – 200 OK**

```json
{
  "message": "User roles updated successfully.",
  "user": {
    "userId": "USER_ID",
    "username": "john",
    "email": "john@example.com",
    "roles": ["manager", "user"]
  }
}
```

**Possible errors**
- `400` – Invalid, empty, or duplicate roles.
- `404` – User not found.
- `403` – Insufficient permissions.

### Delete a user

**DELETE** `/users/:id`

Deletes a user account.

An administrator cannot delete their own account through this endpoint.

**Success response – 200 OK**

```json
{
  "message": "User deleted successfully."
}
```

**Possible errors**
- `403` – Attempt to delete the currently authenticated administrator.
- `404` – User not found.

## 5. Task Management Endpoints

All task routes require JWT authentication. Access to individual operations depends on the user's role and relationship to the task.

### Create a task

**POST** `/tasks`

Creates a new task. Only administrators and managers can create tasks.

**Request body**

```json
{
  "title": "Complete project documentation",
  "description": "Prepare the API documentation for the project.",
  "assignedTo": "USER_ID",
  "priority": "high"
}
```

**Required fields**
- `title` – Task title.
- `description` – Task description.
- `assignedTo` – ID of the user assigned to the task.
- `priority` – Task priority.

**Accepted priority values**
- `high`
- `meduim`
- `low`

**Success response – 201 Created**

```json
{
  "message": "Task created successfully.",
  "task": {
    "taskId": "TASK_ID",
    "title": "Complete project documentation",
    "description": "Prepare the API documentation for the project.",
    "assignedTo": "USER_ID",
    "createdBy": "CREATOR_USER_ID",
    "priority": "high",
    "status": "pending",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": null
  }
}
```

**Possible errors**
- `400` – Missing required fields, invalid priority, or assigned user does not exist.
- `403` – Insufficient permissions.
- `500` – Internal server error.

### Get all tasks

**GET** `/tasks`

Returns tasks accessible to the authenticated user.

**Optional query parameters**

| Parameter | Description | Accepted values |
|---|---|---|
| `status` | Filter tasks by status | `pending`, `in-progress`, `completed`, `cancelled` |
| `priority` | Filter tasks by priority | `high`, `meduim`, `low` |
| `assignedTo` | Filter by assigned user's ID | A valid user ID |

**Example requests**

Get all accessible tasks:

`GET /tasks`

Filter by status:

`GET /tasks?status=pending`

Filter by priority:

`GET /tasks?priority=high`

Filter by assigned user:

`GET /tasks?assignedTo=USER_ID`

Combine filters:

`GET /tasks?status=pending&priority=high&assignedTo=USER_ID`

When multiple filters are supplied, a task must match all supplied filters to be returned.

**Success response – 200 OK**

```json
{
  "tasks": [
    {
      "taskId": "TASK_ID",
      "title": "Complete project documentation",
      "description": "Prepare the API documentation.",
      "assignedTo": "USER_ID",
      "createdBy": "CREATOR_USER_ID",
      "priority": "high",
      "status": "pending",
      "createdAt": "2026-12-28T10:00:00.000Z",
      "updatedAt": null
    }
  ]
}
```

**Possible errors**
- `400` – Invalid filter values.
- `403` – Insufficient permissions.

### Get a task by ID

**GET** `/tasks/:taskId`

Returns a specific task if the authenticated user has permission to access it.

**Example**

`GET /tasks/TASK_ID`

**Access rules**
- Admins can view any task.
- Managers can view tasks they created.
- Regular users can view tasks assigned to them.

**Success response – 200 OK**

```json
{
  "task": {
    "taskId": "TASK_ID",
    "title": "Complete project documentation",
    "description": "Prepare the API documentation.",
    "assignedTo": "USER_ID",
    "createdBy": "CREATOR_USER_ID",
    "priority": "high",
    "status": "pending",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": null
  }
}
```

**Possible errors**
- `403` – User is not authorized to access the task.
- `404` – Task not found.

### Update a task

**PUT** `/tasks/:taskId`

Updates a task's details. Only administrators and managers can perform this operation.

**Request body**

```json
{
  "title": "Updated project documentation",
  "description": "Update the API documentation.",
  "assignedTo": "USER_ID",
  "priority": "meduim"
}
```

All required task fields must be supplied.

**Access rules**
- Admins can update any task.
- Managers can update tasks they created.
- Regular users cannot update task details.

**Success response – 200 OK**

```json
{
  "message": "Task updated successfully.",
  "task": {
    "taskId": "TASK_ID",
    "title": "Updated project documentation",
    "description": "Update the API documentation.",
    "assignedTo": "USER_ID",
    "createdBy": "CREATOR_USER_ID",
    "priority": "meduim",
    "status": "pending",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": "2026-12-28T11:00:00.000Z"
  }
}
```

**Possible errors**
- `400` – Missing required fields, invalid priority, or invalid assigned user.
- `403` – Insufficient permissions.
- `404` – Task not found.

### Update task status

**PATCH** `/tasks/:taskId/status`

Updates the status of a task.

**Request body**

```json
{
  "status": "in-progress"
}
```

**Accepted status values**
- `pending`
- `in-progress`
- `completed`
- `cancelled`

**Access rules**
- Admins can update any task.
- Managers can update tasks they created.
- Regular users can update tasks assigned to them.

**Success response – 200 OK**

```json
{
  "message": "Task status updated successfully.",
  "task": {
    "taskId": "TASK_ID",
    "title": "Complete project documentation",
    "description": "Prepare the API documentation.",
    "assignedTo": "USER_ID",
    "createdBy": "CREATOR_USER_ID",
    "priority": "high",
    "status": "in-progress",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": "2026-12-28T11:00:00.000Z"
  }
}
```

**Possible errors**
- `400` – Missing or invalid status.
- `403` – User is not authorized to update the task.
- `404` – Task not found.

### Delete a task

**DELETE** `/tasks/:taskId`

Deletes a task.

**Access rules**
- Admins can delete any task.
- Managers can delete tasks they created.
- Regular users cannot delete tasks.

**Success response – 200 OK**

```json
{
  "message": "task successfully deleted"
}
```

**Possible errors**
- `403` – Insufficient permissions.
- `404` – Task not found.
- `500` – Internal server error.

## 6. Authentication and Authorization

Protected endpoints require a valid access token in the request header.

**Header format**

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The API uses:
- JWT access tokens for authentication.
- HTTP-only cookies to store refresh tokens.
- Role-based middleware to restrict access to authorized users.
- Password hashing with bcrypt.

## 7. General Notes

- All request and response bodies use JSON unless otherwise stated.
- User passwords and refresh tokens are excluded from user details returned by the API.
- Task access is restricted according to the authenticated user's role and relationship to the task.
- Query filters can be combined when retrieving tasks.
- The API uses HTTP status codes to communicate success and failure.

