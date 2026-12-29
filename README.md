# MERN Student Management System (SMS)

A full-stack **Student Management System** built with **MongoDB, Express.js, React (Vite), and Node.js**, containerized with **Docker**, and ready for one-click deployment on **Render**.

## Student Details
- **Name:** Krish Katiyar
- **Section:** CSE-23
- **Course:** B. Tech (Semester III) — FSD Workshop-I (`25VA351`)

---

## Features
- Add, view, edit, and delete student records (full CRUD persisted in MongoDB)
- Search by name, email, or roll number, and filter by course
- Live summary stats (total students, active courses, average age)
- Clean REST API with Mongoose schema validation, ObjectId checks, and duplicate email/roll-number handling
- Multi-stage `Dockerfile` and `render.yaml` serving both React UI and Express API from one URL (no CORS issues)

## Project Structure
```text
mern-student-management-system/
├── backend/
│   ├── config/db.js
│   ├── controllers/studentController.js
│   ├── models/Student.js
│   ├── routes/studentRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
├── render.yaml
└── README.md
```

## API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server & MongoDB connection status |
| `GET` | `/api/students` | List students (supports `?search=...&course=...`) |
| `GET` | `/api/students/:id` | Get a single student by MongoDB ID |
| `POST` | `/api/students` | Create a new student record |
| `PUT` | `/api/students/:id` | Update a student record using `$set` |
| `DELETE` | `/api/students/:id` | Delete a student record |

---

## Run Locally
1. Install dependencies for both backend and frontend:
   ```bash
   npm run install:all
   ```
2. Create `backend/.env` from the example:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Set `MONGO_URI` to your local MongoDB or MongoDB Atlas connection string.
3. Run backend and frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
   - Frontend dev server: http://localhost:5173
   - Backend API: http://localhost:5000

### Production Build Check
```bash
npm run build
npm start
```
Open http://localhost:5000 — Express serves both the built React app and `/api/students`.

---

## Run with Docker
```bash
docker build -t mern-sms .
docker run -p 5000:5000 -e MONGO_URI="YOUR_MONGODB_URI" mern-sms
```

---

## Deploy on Render (Live URL)

### Step 1: Set up MongoDB Atlas (Free)
1. Sign in at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. Under **Database Access**, create a user and password.
3. Under **Network Access**, add `0.0.0.0/0` (allows Render to connect).
4. Click **Connect → Drivers** and copy your URI:
   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/studentDB?retryWrites=true&w=majority
   ```

### Step 2: Push This Folder to a New GitHub Repository
1. Create a new empty repository on GitHub (e.g., `mern-student-management-system`).
2. Push this project:
   ```bash
   git remote add origin https://github.com/krishkatiyar58-ctrl/-CSE-23---FSD-Project-link-using-mern.git
   git push -u origin main
   ```

### Step 3: Deploy on Render
1. Sign in at https://render.com and click **New → Blueprint** (or **New → Web Service**).
2. Connect your `mern-student-management-system` GitHub repository.
3. Render automatically detects `render.yaml` and `Dockerfile`.
4. Add environment variable:
   - **Key:** `MONGO_URI`
   - **Value:** your MongoDB Atlas connection string from Step 1
5. Click **Apply / Deploy**. Once live, Render gives you a public URL like:
   `https://mern-student-management-system.onrender.com`
