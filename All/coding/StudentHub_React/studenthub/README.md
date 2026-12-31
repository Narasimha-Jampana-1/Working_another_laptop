# StudentHub — Student Management Frontend

A small editable React + Vite project using JavaScript, CSS, React Router and Context API. No backend, database, external images or UI framework required. Dark teal, ivory and gold theme.

## Run on Windows (VS Code)
1. Extract StudentHub_React.zip into a new folder, separate from your existing project.
2. Open the extracted `studenthub` folder in VS Code (the folder containing package.json).
3. Open the terminal and run:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Node.js 20 or newer recommended (your Node 24 is suitable). If another Vite server is running, stop it with Ctrl+C or use the new port printed by Vite.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Student | student@example.com | demo1234 |
| Administrator | admin@example.com | demo1234 |

Use the Fill student login / Fill admin login buttons. Newly registered student accounts also use the public demo password `demo1234`. Registration saves name and email only; it does not collect real passwords. Use fictional details. Login and access checks are simulations, not security. Everything lives in the browser's LocalStorage and can be edited by the browser user. No data is sent to a server. To reset demo data, remove `studenthub-data-v1` and `studenthub-session-v1` from LocalStorage using browser DevTools, then reload.

## What each file does
- `src/App.jsx`: route configuration and role-based demo route guards.
- `src/pages/Login.jsx`: login form, role selection and navigation.
- `src/pages/Register.jsx`: new student account form.
- `src/pages/StudentDashboard.jsx`: profile, search courses, enroll/remove courses.
- `src/pages/AdminDashboard.jsx`: view/search students, see their courses, add/delete catalog courses.
- `src/components/`: reusable layout, navbar, course cards, statistics and route guard.
- `src/context/PortalContext.jsx`: shared student/course/session state and LocalStorage. This is the main place to replace demo logic with API requests later.
- `src/data/`: sample records and pure data update functions.
- `src/index.css`, `src/App.css`: global theme and component styles.

## Next: Python backend + MySQL
Keep the UI and replace demo state operations in PortalContext with requests to your Python server. Suggested API design (not implemented):

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create student account with real server-side password hashing |
| POST | /api/auth/login | Verify credentials and determine role on server |
| GET | /api/auth/me | Read authenticated user |
| POST | /api/auth/logout | End authenticated session |
| GET | /api/courses | List courses |
| GET | /api/me/enrollments | List current student's courses |
| POST | /api/me/enrollments | Enroll in a course |
| DELETE | /api/me/enrollments/:courseId | Remove enrollment |
| GET | /api/admin/students | Admin-only student list |
| GET | /api/admin/students/:id | Admin-only student details and courses |
| POST | /api/admin/courses | Admin-only course creation |
| DELETE | /api/admin/courses/:id | Admin-only course deletion |

Suggested MySQL tables: users (id, name, email, password_hash, role), courses (id, name, category, duration, description), enrollments (student_id, course_id, unique pair). Real authentication, role authorization, validation, database constraints and CORS configuration belong on the server. Never put database passwords in React or Vite environment variables. The frontend currently does not call Python or MySQL.

## Tests
`npm test` runs three dependency-free data-logic tests. `npm run build` verifies the frontend build after installing dependencies. The three data tests passed during preparation; the full Vite build/browser UI was not run because dependencies were unavailable in the preparation environment.
