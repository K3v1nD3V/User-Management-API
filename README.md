# User Management API

Backend API for user authentication and user management built with NestJS, Prisma and PostgreSQL.

This project implements a production-ready authentication system with JWT, refresh token rotation, role-based access control (RBAC), and multi-session management.

## Features

- User registration and login
- JWT authentication with access and refresh tokens
- Refresh token rotation
- Single-device logout
- Logout from all devices
- Role-based access control (ADMIN / USER)
- Admin user management (CRUD)
- Soft delete and user blocking
- Secure password hashing with Argon2
- Prisma ORM with PostgreSQL

## Architecture

- Modular architecture using NestJS
- Clear separation of concerns
  - Auth module: authentication and token management
  - Users module: user business logic
- Guards for authentication and authorization
- DTO validation with `class-validator`
- Prisma as data access layer

## Project structure

```text
src/
├── common/
│   ├── decorators/
│   ├── enums/
│   ├── guards/
│   └── interfaces/
├── modules/
│   ├── auth/
│   └── users/
├── prisma/
└── main.ts
```

## Installation

```bash
git clone https://github.com/tu-usuario/user-management-api.git
cd user-management-api
npm install
```

## Environment variables

Create a `.env` file with the following variables:

```env
DATABASE_URL=postgresql://user:password@host:5432/db
JWT_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

## Run the project

```bash
npm run start:dev
```

## API Endpoints

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/logout-all`

### Users

- `GET /users/me`
- `GET /users` (ADMIN)
- `GET /users/:id` (ADMIN)
- `PATCH /users/:id` (ADMIN)
- `DELETE /users/:id` (ADMIN)

## Security

- Passwords hashed using Argon2
- Refresh tokens stored hashed in the database
- Token rotation implemented
- Role-based authorization using Guards
- Protected routes using NestJS guards

## Testing

Manual testing using Postman or Thunder Client.

## Author

Kevin Correa

## Notes

This project was built as part of a backend learning journey, focusing on practical authentication patterns and scalable architecture.
