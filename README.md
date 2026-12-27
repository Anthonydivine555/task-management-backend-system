 
# Task Management API

A role-based task management REST API built with **Node.js and Express.js**. The application provides secure user authentication, role-based authorization, task assignment, task management, and query-based filtering.

The API is designed to support different levels of access for administrators, managers, and regular users, ensuring that users can only access resources permitted by their roles.

## Features

### Authentication and Security
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Access token and refresh token implementation.
- HTTP-only cookie-based refresh token storage.
- Token verification middleware.
- Logout functionality.

### Role-Based Authorization
The application implements three user roles:

| Role | Permissions |
|---|---|
| Admin | Full access to task and user management. |
| Manager | Can manage tasks they create and perform permitted management operations. |
| User | Can access and manage tasks assigned to them, subject to authorization rules. |

- Role-based route protection.
- Reusable authorization middleware.
- Resource ownership checks.
- Protected endpoints based on user permissions.

### User Management
- Retrieve all users.
- Retrieve individual users.
- Update user information.
- Update user roles with authorization checks.
- Delete users.
- Prevent unauthorized user-management operations.

### Task Management
- Create new tasks.
- Retrieve all authorized tasks.
- Retrieve individual tasks.
- Update existing tasks.
- Delete tasks.
- Assign tasks to users.
- Enforce task ownership and role-based access restrictions.

### Query-Based Filtering

The API supports filtering tasks through URL query parameters.

| Query parameter | Description |
|---|---|
| `status` | Filter tasks by status. |
| `priority` | Filter tasks by priority. |
| `assignedTo` | Filter tasks by assigned user ID. |

**Examples:**

```http
GET /api/tasks?status=pending
GET /api/tasks?priority=high
GET /api/tasks?assignedTo=user-002
GET /api/tasks?status=completed&priority=high
```

Multiple filters can be combined. When combined, all supplied conditions must match.

The API also validates supplied status and priority values before processing the request.

## Tech Stack

- **Runtime:** Node.js
- **Backend Framework:** Express.js
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcrypt
- **Data Storage:** JSON files
- **API Testing:** Thunder Client
- **Version Control:** Git and GitHub

## Project Structure

```text
task-management-api/
│
├── config/
│   └── roles_list.js
│   └── corsOptions.js
│   └── allowed_statuses.js
│   └── allowed_priorities.js
│   └── allowedOrigins.js
│
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   └── taskController.js
│   └── registerController.js
│   └── refreshController.js
│   └── logoutController.js
│
├── models/
│   ├── users.json
│   └── tasks.json
│
├── middleware/
│   ├── verifyJWT.js
│   ├── verifyRoles.js
│   └── errorHandler.js
│   └── credentials.js
│
│
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── taskRoutes.js
│
├── utils/
│   ├── filterTasks.js
│   └── getAuthorizedTasks.js
│
├── server.js
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Ensure you have the following installed:

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
```

2. Navigate into the project directory:

```bash
cd task-management-api
```

3. Install dependencies:

```bash
npm install
```

4. Configure your environment variables.

Create a `.env` file in the root directory and provide the required configuration:

```env
PORT=3500
ACCESS_TOKEN_SECRET=<your-access-token-secret>
REFRESH_TOKEN_SECRET=<your-refresh-token-secret>
```

Use the exact environment variable names expected by your application. Generate strong, unique secrets and never commit your `.env` file.

5. Start the development server:

```bash
npm run dev
```

If your project uses a different development script, use the command defined in `package.json`.

## API Endpoints

The following table summarizes the main API resources. Exact paths and HTTP methods should match the route definitions in the repository.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user. |
| POST | `/auth/login` | Authenticate a user. |
| GET | `/auth/refresh` | Generate a new access token. |
| GET | `/auth/logout` | Log out the authenticated session. |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Retrieve users. |
| GET | `/api/users/:id` | Retrieve a specific user. |
| PATCH | `/api/users/:id` | Update user information. |
| PATCH/PUT | `/api/users/:id/role` | Update user roles. |
| DELETE | `/api/users/:id` | Delete a user. |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve authorized tasks. |
| GET | `/api/tasks/:id` | Retrieve a specific task. |
| POST | `/api/tasks` | Create a task. |
| PATCH | `/api/tasks/:id` | Update a task. |
| DELETE | `/api/tasks/:id` | Delete a task. |

### Task Filtering Examples

```http
GET /api/tasks
GET /api/tasks?status=pending
GET /api/tasks?priority=high
GET /api/tasks?assignedTo=user-002
GET /api/tasks?status=completed&priority=high
```

## Authorization and Access Control

Authentication and authorization are handled separately.

- Authentication verifies the identity of the requesting user.
- Authorization determines whether the authenticated user has permission to perform the requested operation.
- Resource-level checks ensure that users cannot access or modify tasks outside their permitted scope.

The API uses middleware to protect routes and reusable utility functions to enforce access rules.

## Testing

API endpoints were tested using Thunder Client.

Testing covered:

- User registration and login.
- Access and refresh token functionality.
- Protected routes.
- Role-based authorization.
- User management operations.
- Task creation, retrieval, updating, and deletion.
- Query-based filtering.
- Invalid query parameter handling.
- Unauthorized access attempts.

## Current Project Status

The backend currently uses JSON files for data persistence.

**Implemented:**
- Authentication and authorization.
- User management.
- Task management.
- Role-based task access.
- Query-based task filtering and validation.

**Planned improvements:**
- MongoDB database integration using Mongoose.
- Pagination and sorting.
- Expanded automated testing.
- Backend deployment.
- React frontend integration.

## Project Goals

This project was developed as a practical exercise in backend development, with a focus on building RESTful APIs, implementing secure authentication, managing user permissions, and organizing backend application logic using a modular architecture.

The long-term goal is to evolve the application into a complete task management product with persistent database storage and a dedicated frontend.

---

**Author:** Tony Divine

**Project:** Task Management API
