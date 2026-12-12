# EduManage – School ERP Student Directory

A responsive student directory built with React, Flask and SQLite for the Junior Web Developer assignment.

## Features
- Two seeded classes and six fictional students.
- Student directory with name/admission-number search.
- Class filter; search and filter can be combined.
- Add student with required-field validation.
- Duplicate admission numbers are rejected (case-insensitive).
- SQLite persistence across reloads.
- Responsive desktop and mobile layout.
- Empty state for no matching students.
- Automated tests for seeding, combined filtering, validation, duplicate rejection and saving.

## Requirements
- Python 3.10 or newer
- Node.js 18 or newer
- npm

## Run on Windows

### 1. Start the backend
Open PowerShell in the `EduManage` folder:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py app.py
```

If PowerShell blocks activation, run this once in that terminal:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

The API runs at `http://127.0.0.1:5000`.

### 2. Start the frontend
Open a second PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

Keep both terminal windows running while using the application.

## Run automated tests
In a third PowerShell window:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
py -m pytest -v
```

## Sample data
The backend automatically creates `backend/school.db` and seeds:
- Class 9: Sara Shaikh, Arjun Mehta, Zoya Ansari
- Class 10: Aarav Sharma, Aisha Khan, Rahul Patil

All records are fictional.

## API endpoints
- `GET /api/health` – backend health check
- `GET /api/classes` – list classes
- `GET /api/students` – list students
- `GET /api/students?search=Aarav` – search
- `GET /api/students?class_id=2` – filter by class
- `GET /api/students?search=ADM00&class_id=2` – combined search and filter
- `POST /api/students` – create a student

Example POST JSON:
```json
{
  "name": "Nina Thomas",
  "admission_number": "ADM100",
  "class_id": 1
}
```

## Assumptions
- The assignment does not require sign-in, so authentication is intentionally omitted.
- Class 9 and Class 10 are the two sample classes.
- Admission numbers are unique without regard to letter case.
- Students are added to an existing class; class creation is outside the requested scope.
- The app uses local SQLite storage for this single-machine demonstration.

## Known limitations
- No edit/delete student feature because it is outside the assignment requirements.
- No production deployment or authentication is included.
- The Google Fonts import requires internet; system sans-serif fallbacks are provided.

## Submission
Submit this source folder or its ZIP, plus the GitHub repository URL if requested.
