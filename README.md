# Lab 5 - Simple Express Server

A simple REST API built with **Express**, **MongoDB**, and **Mongoose** for managing users and todos.

## Features
- User registration with hashed password
- User login with JWT token
- Protected routes using authentication middleware
- CRUD operations for todos
- User can edit/delete only their own profile
- User can edit/delete only their own todos
- Request validation using `express-validator`
- Password hashing using `bcryptjs`
- Authorization using `jsonwebtoken`
- Logger middleware
- Global error handler

## Technologies
- Node.js
- Express
- MongoDB
- Mongoose
- bcryptjs
- jsonwebtoken
- express-validator

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file and add:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/lab5
SECRET=your_jwt_secret
```

## Run the project

```bash
npm start
```

Or with nodemon:

```bash
npm run dev
```

## API Endpoints

### Users
- `POST /users/register` → register new user
- `POST /users/login` → login user and return token
- `GET /users` → get users first names (protected)
- `PATCH /users` → update logged-in user (protected)
- `DELETE /users` → delete logged-in user (protected)

### Todos
- `POST /todos` → create new todo (protected)
- `GET /todos` → get todos with pagination (protected)
- `GET /todos/:userId` → get todos for a specific user (protected)
- `PATCH /todos/:id` → update todo (protected)
- `DELETE /todos/:id` → delete todo (protected)

## Authorization
For protected routes, send token in headers:

```bash
Authorization: YOUR_TOKEN
```

## Notes
- `username` must be unique
- `firstName` length must be between 3 and 15
- `age` must be at least 13
- `title` length must be between 5 and 20
- each tag max length is 10
- default todo status is `to-do`

## Middleware
- `logger.js` logs request method, url, and time
- `auth.js` checks JWT token
- global error handler returns:

```json
{
  "error": "internal server error"
}
```