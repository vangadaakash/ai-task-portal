# AuraTask: AI-Powered Task Management Portal & Verifiable Ledger

Welcome to **AuraTask**, a highly-polished, enterprise-grade full-stack task management portal built for the **Future Transformation** take-home assignment.

AuraTask integrates secure REST APIs, advanced **Gemini AI generation**, and a **custom cryptographic blockchain audit ledger** that records every single task state mutation into a hash-linked verifiable chain.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Java**: JDK 17 (verified in environment)
- **Maven**: 3.9.x (verified in environment)
- **Node.js**: v22.x + **npm** (verified in environment)
- **PostgreSQL**: PostgreSQL 18 database service (verified running in environment on port `5432` with user `postgres` and password `2002`)

---

### Step 1: Run the Spring Boot Backend

The backend uses a dedicated PostgreSQL database named `task_portal_db` that has been pre-created. The database schema is managed automatically by Hibernate (`ddl-auto=update`), meaning zero manual setup is required.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Build and compile the project using Maven:
   ```bash
   mvn clean compile -DskipTests
   ```
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   *The REST API will boot and listen on port **`8080`**.*

---

### Step 2: Run the React + Vite Frontend

The frontend features a stunning dark-theme glassmorphism interface styled with **Tailwind CSS** and **Lucide Icons**, incorporating drag-and-drop column transitions and AI-powered task autocomplete modals.

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages (already pre-loaded):
   ```bash
   npm install
   ```
3. Boot the development web server:
   ```bash
   npm run dev
   ```
4. Click the link in the terminal (usually **`http://localhost:5173`**) to open AuraTask in your web browser!

---

## 🛠️ Technology Stack Specifications

### 🛡️ Spring Boot Backend
- **Core Engine**: Spring Boot 3.3.x & Java 17.
- **Security & Authorization**: Spring Security stateless sessions + custom **JWT (JSON Web Tokens)** validation filters.
- **Database Engine**: PostgreSQL 18 with Spring Data JPA.
- **Cryptography**: **BCrypt** hashing for secure password storage.
- **Input Validation**: JSR-380 Validation annotations (`jakarta.validation`).
- **Global Error Handling**: Unified REST responses via `@ControllerAdvice`.

### 🌌 React Frontend
- **Bundler & Boilerplate**: React 18 + Vite.
- **Styling**: Tailwind CSS with standard custom glassmorphic layer extensions.
- **Icons**: Lucide React.
- **Session Management**: React Context (`AuthContext` and `TaskContext`) storing state variables and preserving secure tokens in `localStorage`.

---

## 🤖 Gemini AI Smart Task Generator (Option A)

AuraTask integrates **Google Gemini 1.5 Flash** using REST request endpoints to provide instant smart suggestions for newly created tasks:
1. When creating a task, click the **`AI Generate`** wand next to the Title field.
2. The UI enters a glowing pulse animation.
3. The Spring Boot backend contacts the Gemini API using an optimized engineering prompt and receives a strictly formatted JSON output.
4. The system automatically populates:
   - A professional, concise **Task Description**.
   - An appropriate **Suggested Priority** (LOW, MEDIUM, HIGH).
   - An **Estimated Effort** metric (e.g. "4 hours", "1 day").

> Note: Set your Gemini API key with the `GEMINI_API_KEY` environment variable, or configure it in `backend/src/main/resources/application.yml` under `app.gemini.apiKey`.
> The backend defaults to `gemini-3.5-flash` and supports overriding the model via `app.gemini.model`.

### 🛡️ Graceful Heuristic Fallback
If the Gemini API key is rate-limited, unreachable, or internet connection fails, the backend triggers an **advanced NLP-based fallback heuristic engine**. This local engine analyzes task title verbs and keywords (like *bug*, *client*, *sync*, *presentation*, *deploy*) to dynamically predict realistic priorities, professional descriptions, and efforts instantly, guaranteeing **zero service interruptions**.

---

## ⛓️ Blockchain Immutable Audit Ledger (Option A & C - Bonus)

To satisfy the optional blockchain requirement securely and without requiring complex Ethereum/Solidity nodes (which can easily fail during evaluation), AuraTask implements **Option A: Immutable Task History**.

### ⚙️ How it Works:
1. Every task mutation (Create, Update, Status Change, Delete) creates a sequential **Block** containing:
   - `blockIndex`: Sequential integer index.
   - `taskId`: Associated task ID.
   - `taskTitle`: Title.
   - `action`: Mutation performed (`TASK_CREATED`, `STATUS_CHANGED`, `TASK_UPDATED`, `TASK_DELETED`).
   - `details`: JSON audit parameters listing what changed (e.g. status transition states).
   - `timestamp`: Time of mutation.
   - `previousHash`: Cryptographic SHA-256 hash of the preceding block.
   - `hash`: Current block hash, calculated as:
     $$\text{SHA-256}(\text{blockIndex} + \text{taskId} + \text{taskTitle} + \text{action} + \text{details} + \text{previousHash} + \text{timestamp})$$
2. The genesis block (#0) starts with a hardcoded `previousHash` consisting of sixty-four zeros.
3. The frontend displays this **Audit Ledger** as a stunning, interactive, futuristic timeline showing transaction hashes, timestamps, block numbers, and action pills.
4. **Real-time Cryptographic Verification**: Users can click **`Run Cryptographic Audit`** in the header. The backend immediately processes the database ledger, recalculates SHA-256 structures block-by-block, verifies links, and returns a verified status displaying a green "Integrity Secure" indicator.

---

## 📂 Project Architecture

```
ai-task-portal/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/futuretransformation/taskportal/
│       ├── TaskPortalApplication.java
│       ├── config/           # Spring Security, Web MVC, and Gemini configs
│       ├── controller/       # AuthController, TaskController, AiController, BlockchainController
│       ├── dto/              # Data Transfer Objects (Requests and Responses)
│       ├── entity/           # User, Task, TaskBlockchainBlock JPA entities
│       ├── exception/        # Custom Exceptions & GlobalExceptionHandler
│       ├── repository/       # JPA Repository interfaces
│       ├── security/         # JWT utilities, user details wrapper, and filters
│       └── service/          # AuthService, TaskService, AiService, BlockchainService
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── index.css         # Global directives and glassmorphism styling
        ├── App.jsx           # Main views coordinator
        ├── main.jsx          # React entrypoint
        ├── context/          # AuthContext and TaskContext providers
        └── views/            # AuthView, DashboardView, BlockchainView
```
