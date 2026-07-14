# Docker Instructions for WRLDC Ticket Management System

This document provides instructions on how to run the WRLDC Ticket Management System using Docker.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop).

## Getting Started

### 1. Build and Start the Containers

From the root directory of the project, run the following command to build and start all services:

```bash
docker compose up --build
```

This will:
- Launch a PostgreSQL database.
- Build and start the backend API (running migrations automatically).
- Build and start the frontend React application.

### 2. Accessing the Application

- **Frontend**: [http://localhost](http://localhost)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
- **Admin Studio (Prisma)**: If you need to view the database, you can run `npx prisma studio` from the `backend` folder locally (ensure your local `.env` points to the Docker database if needed).

### 3. Default Credentials

You can log in with the following default Super Admin credentials (unless modified in your environment):

- **Email**: `sujalchalke99@gmail.com`
- **Password**: `Admin@123`

## Development Notes

### Environment Variables

The `docker-compose.yml` uses default values for development. If you need to customize them, you can create a `.env` file in the root directory:

```env
POSTGRES_USER=myuser
POSTGRES_PASSWORD=mypassword
POSTGRES_DB=mydbname
SESSION_SECRET=mysecret
```

### Volumes and Persistence

- **Database Data**: Stored in a Docker volume named `postgres_data`. This ensures your data persists even if the containers are stopped or removed.
- **Uploads**: The `backend/uploads` directory is mapped to the container, so any files uploaded through the system will be stored on your local machine in that folder.

### Stopping the System

To stop the containers, press `Ctrl+C` in the terminal where they are running, or run:

```bash
docker compose down
```

To remove the volumes as well (this will delete all database data!):

```bash
docker compose down -v
```
