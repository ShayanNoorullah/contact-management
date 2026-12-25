# Contact Management System

A full-stack web application for managing personal and professional contacts, built with Spring Boot and React.js.

## Live demo

**[contacts.shayannoorullah.tech](https://contacts.shayannoorullah.tech)**

The live site runs the React app in demo mode: it ships with sample contacts and keeps every change in your own browser, so you can try it without the backend. Sign in with:

| Email | Password |
|-------|----------|
| demo@contacthub.app | demo1234 |

You can also register a new account on the demo site.

## Tech Stack

**Backend**
- Java 17
- Spring Boot 3.2
- Spring Data JPA + Hibernate
- Spring Security + JWT
- SQL Server
- Slf4J + Logback
- JUnit 5 + Mockito
- SonarQube

**Frontend**
- React.js 18
- React Router v6
- Axios
- React Toastify

---

## Prerequisites

- Java 17+
- Node.js 18+
- SQL Server (local or remote)
- Maven 3.8+

---

## Database Setup

1. Create a SQL Server database:
```sql
CREATE DATABASE ContactManagementDB;
```

2. Update connection settings in:
```
backend/src/main/resources/application.properties
```

---

## Running the Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

---

## Running the Frontend

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`.

Optional settings (see `frontend/.env.example`):

- `REACT_APP_API_URL`: backend address when it is not on the same origin.
- `REACT_APP_DEMO=true`: run on sample data in the browser, with no backend.

---

## Running Tests

```bash
cd backend
mvn test
```

---

## SonarQube Analysis

```bash
mvn sonar:sonar \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token=YOUR_TOKEN
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user profile |
| PUT | `/api/users/me/password` | Change password |

### Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contacts` | Get paginated contacts (supports `?page=0&size=10&search=`) |
| GET | `/api/contacts/{id}` | Get contact by ID |
| POST | `/api/contacts` | Create contact |
| PUT | `/api/contacts/{id}` | Update contact |
| DELETE | `/api/contacts/{id}` | Delete contact |

---

## Project Structure

```
contact-management/
├── backend/
│   └── src/
│       ├── main/java/com/contactmanager/
│       │   ├── config/          # Security, JWT filter
│       │   ├── controller/      # REST controllers
│       │   ├── dto/             # Request/Response objects
│       │   ├── entity/          # JPA entities
│       │   ├── exception/       # Custom exceptions + global handler
│       │   ├── repository/      # Spring Data repositories
│       │   ├── service/         # Business logic
│       │   └── util/            # JWT utility
│       └── test/                # Unit tests
├── frontend/
│   └── src/
│       ├── components/          # Reusable UI components
│       ├── context/             # React context (auth)
│       ├── pages/               # Page-level components
│       └── services/            # API service calls
└── sonar-project.properties
```

---

## Git Branching Strategy

```
main
├── feature/user-auth
├── feature/contact-crud
├── feature/frontend-auth
├── feature/frontend-contacts
└── feature/testing
```

---

## Features

- User registration (via email or phone number)
- JWT-based authentication
- Change password
- Create, Read, Update, Delete contacts
- Paginated contacts list
- Search/filter contacts by name
- Multiple emails and phone numbers per contact (with labels)
- Responsive UI
- Global exception handling
- Application logging with Slf4J/Logback
