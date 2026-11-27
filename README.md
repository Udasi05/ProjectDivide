<div align="center">

# Project Divide

**Full-Stack Agile Sprint Planning, Kanban Workflow & Delivery Analytics Workspace**

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-4.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Gradle](https://img.shields.io/badge/Gradle-8.14-02303A?style=for-the-badge&logo=gradle&logoColor=white)](https://gradle.org/)

[Features](#-key-features) · [Architecture](#-architecture--data-model) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [API Reference](#-rest-api-reference) · [Project Structure](#-project-structure)

</div>

---

## Overview

**Project Divide** is a full-stack Agile project management workspace designed to streamline sprint planning, task execution, team coordination, and delivery reporting. It pairs a clean, strictly flat **React 19 + Vite** single-page application with a **Spring Boot 3.5 + MySQL** REST backend.

Teams can plan sprint cycles, manage carry-over backlog items, collaborate across personal and team Kanban boards, onboard team members with automated email credentials, and inspect delivery metrics with custom SVG charts. When the backend isn't running, the frontend also offers an **Offline Sample Data Mode** so anyone can explore the workspace immediately.

---

## ✨ Key Features

- **📊 Executive Dashboard**
  - Personalized welcome banner displaying the active sprint window and overall completion progress bar.
  - Personal task breakdown across `To Do`, `In Progress`, and `Done` with quick task creation.
- **🗓️ Sprints & Backlog Management**
  - Full sprint lifecycle management: create, edit, start, stop, and delete sprints.
  - Accordion sections for **Current Active Sprint**, **Planned & Draft Sprints**, **Backlog**, and read-only **Completed Sprint History**.
  - Incomplete tasks from ended sprints automatically surface in the **Backlog** with one-click **Move to Sprint** rescheduling.
- **📋 My Kanban**
  - Personal drag-and-drop board (`To Do`, `In Progress`, `Done`) scoped to the active sprint, a specific sprint, or all sprints, with instant keyword filtering.
- **👥 Team Kanban**
  - Switch between **Swimlane View** (collapsible per-employee lanes) and **Unified View**.
  - Drag and drop tasks across status columns or between team member lanes to update status and reassign ownership in one action.
- **✅ Tasks Workspace**
  - Searchable, filterable task directory (by status, sprint, and assignee) with inline status updates and automatic lifecycle timestamps (`createdAt`, `startedAt`, `completedAt`).
- **🪪 Team Directory & Role-Based Onboarding**
  - Role-based workspace with `Administrator` and `Team Member` badges and KPI cards for total members, admins, and active sprint participants.
  - Guided **Initial Admin Account** setup when starting from an empty database, plus automated onboarding credential emails via **Spring Mail**.
- **📈 Delivery Analytics**
  - Filterable by sprint and assignment scope (`All Workspace Tasks` or `Assigned by Me`).
  - 4 KPI summary cards alongside 4 custom SVG charts:
    1. **Task Status Distribution** (Donut Chart)
    2. **Tasks per Employee** (Vertical Bar Chart)
    3. **Task Completion Duration** (Horizontal Bar Chart)
    4. **Tasks Created Over Time** (Multi-Line Chart)
- **🧪 Offline Sample Data Mode**
  - Built-in demo store lets you explore every page and workflow without running MySQL or Spring Boot (`password123` or one-click quick workspace sign-in).

---

## 🏗 Architecture & Data Model

```mermaid
flowchart LR
    UI["React 19 + Vite SPA\n(http://localhost:4200)"] -->|"/employee, /sprint, /tasks\nVite Dev Proxy"| API["Spring Boot 3.5 REST API\n(http://localhost:8080)"]
    API --> Controllers["Controllers -> Services -> Repositories\n(Spring Web & Spring Data JPA)"]
    Controllers --> DB[("MySQL Database\n(projectdivide)")]
    Controllers --> Mail["SMTP Mail Server\n(Spring Mail Onboarding)"]
```

### Core Entities

- **`Sprint`** — Defines a time-boxed cycle (`sprintId`, `sprintTitle`, `sprintDesc`, `startDate`, `endDate`, `activeYN`) with associated `Employee` and `Task` lists.
- **`Employee`** — Represents a workspace user (`eid`, `ename`, `email`, `password`, `isAdmin`) linked to a `Sprint` (`sprint_id`) and assigned `Task` items.
- **`Task`** — Tracks work items (`taskId`, `taskTitle`, `taskDesc`, `taskStatus`, `assignedTo`, `assignedFrom`, `activeYN`, `createdAt`, `startedAt`, `completedAt`) linked to both `Sprint` (`sprint_id`) and `Employee` (`employee_id`).

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React DOM 19, Vite 4.5, CSS Design Tokens, Custom SVG Charts |
| **Backend** | Java 21, Spring Boot 3.5.3, Spring Web, Spring Data JPA, Spring Mail, Lombok |
| **Database** | MySQL (`mysql-connector-j`) |
| **Build & Tooling** | Gradle 8.14 (Wrapper included), npm, Vite Dev Proxy |

---

## 📁 Project Structure

```text
ProjectDivide/
├── projectdivide-frontend/          # React 19 + Vite single-page application
│   ├── public/
│   ├── src/
│   │   ├── components/              # Layout, Modals, SVG Charts, Status Badges, Icons
│   │   ├── context/                 # AuthContext, ToastContext, WorkspaceContext
│   │   ├── pages/                   # Login, Dashboard, Sprints, My/Team Kanban, Tasks, Employees, Analytics
│   │   ├── services/                # REST API client, entity services, offline demoStore
│   │   ├── styles/                  # Flat design system tokens & global styles
│   │   ├── utils/                   # Date/status formatters & hash/history router
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js               # Dev proxy (/employee, /sprint, /tasks -> :8080)
│
├── project-divide-backend/          # Spring Boot 3.5 + MySQL REST API
│   ├── src/
│   │   ├── main/java/com/example/projectdivide/
│   │   │   ├── Controller/          # EmployeeController, SprintController, TaskController
│   │   │   ├── DTO/                 # EmployeeDTO, SprintDTO, TaskDTO
│   │   │   ├── Entity/              # Employee, Sprint, Task JPA entities
│   │   │   ├── Repository/          # Spring Data JPA repositories
│   │   │   ├── Service/             # Business logic & Spring Mail onboarding
│   │   │   └── mapper/              # Entity <-> DTO mappers
│   │   └── main/resources/
│   │       └── application.properties
│   ├── build.gradle
│   └── gradlew / gradlew.bat
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Java Development Kit (JDK) 21**
- **MySQL 8+**
- **Node.js 18+** & **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/ProjectDivide.git
cd ProjectDivide
```

### 2. Database & Backend Setup

1. Create the MySQL database:
   ```sql
   CREATE DATABASE projectdivide;
   ```
2. Configure `project-divide-backend/src/main/resources/application.properties` with your MySQL credentials (and optional Gmail SMTP credentials for sending onboarding emails when new employees are created):
   ```properties
   spring.application.name=projectdivide
   spring.datasource.url=jdbc:mysql://localhost:3306/projectdivide
   spring.datasource.username=YOUR_MYSQL_USERNAME
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

   spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
   spring.jpa.hibernate.ddl-auto=update

   # Optional: SMTP settings for employee credential emails
   spring.mail.host=smtp.gmail.com
   spring.mail.port=587
   spring.mail.username=YOUR_EMAIL
   spring.mail.password=YOUR_APP_PASSWORD
   spring.mail.properties.mail.smtp.auth=true
   spring.mail.properties.mail.smtp.starttls.enable=true
   ```
3. Start the Spring Boot server (runs on `http://localhost:8080`):

   **Windows (PowerShell):**
   ```powershell
   cd project-divide-backend
   .\gradlew.bat bootRun
   ```

   **macOS / Linux:**
   ```bash
   cd project-divide-backend
   ./gradlew bootRun
   ```

### 3. Frontend Setup

1. Install dependencies and start the Vite development server:
   ```bash
   cd projectdivide-frontend
   npm install
   npm run dev
   ```
2. Open `http://localhost:4200` in your browser. In development mode, Vite automatically proxies `/employee`, `/sprint`, and `/tasks` requests to `http://localhost:8080`.

#### Production Build & Preview

```bash
cd projectdivide-frontend
npm run build
npm run preview
```

Preview serves on `http://localhost:4300`. To point the production build to a custom backend URL, set `VITE_API_BASE` before building (defaults to `http://localhost:8080`).

### Quick Demo Mode (No Backend Required)

If you want to preview the UI without setting up MySQL or running Spring Boot, start only the frontend (`npm run dev`), click **Explore with Sample Data** on the offline screen, and sign in with any profile or password `password123`.

---

## 📡 REST API Reference

Base URL: `http://localhost:8080`

### Employees (`/employee`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/employee/createEmployee` | Create a new employee, generate a password, and send onboarding credentials via email |
| `PUT` | `/employee/editEmployee` | Update an employee record (admin only) |
| `GET` | `/employee/getAllEmployees` | Retrieve all registered employees |
| `GET` | `/employee/{id}` | Retrieve an employee by ID |
| `PUT` | `/employee/setSprintIdForEmployees` | Assign a sprint ID to a list of employee IDs |

### Sprints (`/sprint`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/sprint/createSprint` | Create a new sprint |
| `GET` | `/sprint/getAllSprints` | Retrieve all sprints |
| `GET` | `/sprint/{id}` | Retrieve a sprint by ID |
| `GET` | `/sprint/getActiveSprint` | Retrieve the currently active sprint |
| `PUT` | `/sprint/updateSprint/{id}` | Update sprint title, description, and dates |
| `PUT` | `/sprint/startSprint/{id}` | Start a sprint and transition its tasks to `TODO` |
| `PUT` | `/sprint/stopSprint/{id}` | Stop an active sprint |
| `DELETE` | `/sprint/deleteSprint/{id}` | Delete a sprint by ID |

### Tasks (`/tasks`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/tasks/create` | Create a new task |
| `GET` | `/tasks/all` | Retrieve all tasks |
| `GET` | `/tasks/{id}` | Retrieve a task by ID |
| `GET` | `/tasks/employee/{employeeId}` | Retrieve all tasks assigned to an employee |
| `GET` | `/tasks/bySprintId/{sprintId}` | Retrieve all tasks belonging to a sprint |
| `GET` | `/tasks/active-sprint` | Retrieve all tasks in the currently active sprint |
| `GET` | `/tasks/active-sprint/employee/{employeeId}` | Retrieve active-sprint tasks assigned to an employee |
| `PUT` | `/tasks/update` | Update a task's details or assignee |
| `PUT` | `/tasks/updateStatus` | Update a task's status (`TODO`, `IN PROGRESS`, `DONE`) |
| `DELETE` | `/tasks/delete/{id}` | Delete a task by ID |

---

## 🔒 Security & Configuration Note

Never commit real database passwords or SMTP credentials in `project-divide-backend/src/main/resources/application.properties` when pushing to a public GitHub repository. Use environment variables or an untracked local override configuration before publishing.
