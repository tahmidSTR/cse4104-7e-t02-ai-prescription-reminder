# AI-Powered Prescription Recognition and Intelligent Medication Reminder System

> Photograph a handwritten prescription, confirm what the AI read, and get a reliable medication reminder schedule on your Android phone.

## Team Information

| Field | Details |
|---|---|
| **Team Name** | CSE4104-7E-T02 |
| **Section** | 7E |
| **Repository** | https://github.com/tahmidSTR/cse4104-7e-t02-ai-prescription-reminder |

| Role | Name | Student ID |
|---|---|---|
| Team Leader | Syed Tahmid Reza | 11230321330 |
| Member | Ashikur Rahman Sobuj | 11230321319 |
| Member | Md Siam | 11230321333 |

## Project Description

In Bangladesh, most prescriptions are handwritten and use shorthand dose patterns such as "1+0+1" (morning, noon, night). Many patients, especially elderly people, find them hard to read and follow, which leads to missed doses, medicines taken at the wrong time, and a poor understanding of the treatment.

Existing tools each solve only part of the problem. Global reminder apps require manual entry of every medicine, local apps cannot read a paper prescription, medicine index apps have no reminders, and research prototypes stop at text extraction. There is no accessible tool that turns a photo of a handwritten Bangladeshi prescription directly into a confirmed reminder schedule.

This project is an Android mobile application that fills that gap. A user photographs a prescription, the Google Gemini API reads the image and returns the medicine names, doses, durations and timing patterns, and the user reviews and confirms the result before anything is saved. The app then sets reminders on the phone, tracks whether each dose was taken or missed, and shows plain-language medicine information.

The system supports, and does not replace, the advice of a doctor or pharmacist. Low-confidence readings are highlighted, and no reminder is created until the user confirms the schedule.

**Target users:** Designed for everyone from elderly individuals and their caregivers to busy professionals managing their own health without full-time support.

### Objectives

- Extract medicine names, doses, durations and timing patterns from a photo of a handwritten prescription.
- Let users review, correct and confirm the extracted schedule before it is saved.
- Send timely medicine reminders and track taken and missed doses.
- Provide plain-language medicine information, including generic names and general price data.
- Gently flag a medicine that does not seem to match the stated condition and advise consulting a doctor or pharmacist.
- Provide a simple interface suitable for elderly users and caregivers.

## Proposed Features

- User registration and login with secure authentication
- Prescription photo upload and image storage
- AI-based extraction of medicine name, dose, duration and timing from the photo
- Confirm-and-edit screen for the extracted schedule, with low-confidence readings highlighted
- Automatic reminder schedule creation from the confirmed prescription
- Scheduled reminders for each dose
- Dose tracking (taken, missed, skipped) with history
- Medicine information page with a plain-language explanation, generic name and general price data
- Condition-based caution note advising the user to consult a doctor or pharmacist
- Dashboard showing today's doses, adherence summary and active prescriptions
- Caregiver view so a family member can monitor adherence *(if time permits)*
- Responsive design that works on mobile

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React (Vite), Tailwind CSS, Capacitor shell (Android) |
| **Native Plugins** | `@capacitor/local-notifications`, `@capacitor/camera`, `@capacitor/filesystem`, `@capacitor/push-notifications` *(optional)* |
| **Backend** | Node.js, Express, JSON Web Token (JWT) authentication, bcryptjs (bcrypt algorithm), zod (validation), helmet, cors, dotenv, node-cron *(planned)* |
| **Database** | PostgreSQL (Supabase free plan) accessed with `pg`, Supabase Storage for prescription images *(planned)* |
| **AI** | Google Gemini API, model `gemini-3.8-flash` |
| **Notifications** | Capacitor local notifications; Firebase Cloud Messaging for caregiver alerts *(optional)* |
| **Deployment** | Render (backend), Supabase (database and storage), GitHub Releases / Firebase App Distribution (Android app) |
| **Tools** | GitHub, Postman, Figma, Android Studio, Vitest / Jest, nodemon |

## Current Progress

| Area | Status |
|---|---|
| Project proposal, SRS, system design and UI/UX design | Completed |
| Database schema (8 tables) on Supabase | Completed |
| Backend setup (Node.js + Express) | Completed |
| Authentication (register, login, logout, JWT, bcrypt) | Completed |
| User profile and dose-time APIs | Completed |
| Error handling and input validation | Completed |
| API testing with Postman (9 test cases) | Completed |
| Medicine and prescription APIs | Planned |
| Prescription image upload and AI extraction (Gemini) | Planned |
| Dose tracking, dashboard data and missed-dose job | Planned |
| Android frontend (React + Capacitor) | In progress |
| Deployment (Render) | Planned |

## Project Structure

```
├── .postman
│   └── resources.yaml
├── backend
│   ├── src
│   │   ├── config
│   │   │   └── db.js
│   │   ├── middleware
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   └── routes
│   │       ├── auth.js
│   │       ├── medicines.js
│   │       ├── profile.js
│   │       └── users.js
│   ├── .env.example
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
├── database
│   ├── schema.sql
│   └── seed.sql
├── documentation
│   ├── CSE4104-7E-T02_Backend_Development_and_Database_Implementation.pdf
│   └── CSE4104-7E-T02_UI-UX_Design_and_Development_Planning.pdf
├── frontend
│   ├── public
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src
│   │   ├── components
│   │   │   ├── BottomNav.jsx
│   │   │   ├── Icons.jsx
│   │   │   └── ui.jsx
│   │   ├── context
│   │   │   ├── AuthContext.jsx
│   │   │   └── FlowContext.jsx
│   │   ├── hooks
│   │   │   └── useAsync.js
│   │   ├── screens
│   │   │   ├── CaregiverView.jsx
│   │   │   ├── CheckResult.jsx
│   │   │   ├── Confirmed.jsx
│   │   │   ├── DayTimes.jsx
│   │   │   ├── EditMedicine.jsx
│   │   │   ├── History.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MedicineInfo.jsx
│   │   │   ├── NothingFound.jsx
│   │   │   ├── PrescriptionDetail.jsx
│   │   │   ├── Prescriptions.jsx
│   │   │   ├── Preview.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Reading.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ReminderPreview.jsx
│   │   │   ├── Scan.jsx
│   │   │   └── SetStart.jsx
│   │   ├── services
│   │   │   ├── api.js
│   │   │   └── mockData.js
│   │   ├── utils
│   │   │   ├── image.js
│   │   │   └── time.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── postman
│   ├── collections
│   │   └── CSE4104-7E-T02 API Tests
│   │       ├── .resources
│   │       │   └── definition.yaml
│   │       ├── Test 1-Register (201).request.yaml
│   │       ├── Test 2-Duplicate Email (400).request.yaml
│   │       ├── Test 3-Validation Error (400).request.yaml
│   │       ├── Test 4-Login (200).request.yaml
│   │       ├── Test 5-Invalid Login (401).request.yaml
│   │       ├── Test 6-Profile No Token (401).request.yaml
│   │       ├── Test 7-Profile With Token (200).request.yaml
│   │       ├── Test 8-Valid Dose Times (200).request.yaml
│   │       └── Test 9-Invalid Dose Time (400).request.yaml
│   │       ├── Test 10-Frontend Profile With Token (200).request.yaml
│   │       ├── Test 11-Frontend Profile No Token (401).request.yaml
│   │       ├── Test 12-Frontend Dose Times (200).request.yaml
│   │       ├── Test 13-Profile After Save (200).request.yaml
│   │       ├── Test 14-Frontend Invalid Dose Time (400).request.yaml
│   │       ├── Test 15-Medicine Search (200).request.yaml
│   │       ├── Test 16-Medicine Detail (200).request.yaml
│   │       ├── Test 17-Medicine Not Found (404).request.yaml
│   ├── globals
│   │   └── workspace.globals.yaml
│   └── .gitkeep
├── screenshots
│   ├── 1. Testing the database.png
│   ├── 2. Localhost API health Status-OK.png
│   ├── 3. Test 1-Register (201).png
│   ├── 4. Test 2-Duplicate Email (400).png
│   ├── 5. Test 3-Validation Error (400).png
│   ├── 6. Test 4-Login (200).png
│   ├── 7. Test 5-Invalid Login (401).png
│   ├── 8. Test 6-Profile No Token (401).png
│   └── 9. Test 7-Profile With Token (200).png
│   ├── 10. Test 8-Valid Dose Times (200).png
│   ├── 11. Test 9-Invalid Dose Time (400).png
│   ├── 12. Test 10-Frontend Profile With Token (200).png
│   ├── 13. Test 11-Frontend Profile No Token (401).png
│   ├── 14. Test 12-Frontend Dose Times (200).png
│   ├── 15. Test 13-Profile After Save (200).png
│   ├── 16. Test 14-Frontend Invalid Dose Time (400).png
│   ├── 17. Test 15-Medicine Search (200).png
│   ├── 18. Test 16-Medicine Detail (200).png
│   ├── 19. Test 17-Medicine Not Found (404).png
├── .gitignore
└── README.md
```

## Installation Instructions

### Backend

**Prerequisites**

- [Node.js](https://nodejs.org) 18 or newer, which includes npm
- [Git](https://git-scm.com)
- A free [Supabase](https://supabase.com) account and project
- [Postman](https://www.postman.com/downloads/) (to test the API)

**1. Clone the repository**

```bash
git clone https://github.com/tahmidSTR/cse4104-7e-t02-ai-prescription-reminder.git
cd cse4104-7e-t02-ai-prescription-reminder
```

**2. Set up the database**

1. Create a new project on Supabase and note the database password.
2. In the Supabase dashboard open **SQL Editor → New query**, paste the contents of `database/schema.sql` and click **Run**.
3. Run `database/seed.sql` the same way to add sample medicines.
4. Click **Connect** at the top of the project page, copy the **Session pooler** connection string, and replace `[YOUR-PASSWORD]` with your database password.

**3. Install dependencies**

```bash
cd backend
npm install
```

**4. Configure environment variables**

Copy `.env.example` to `.env` and fill in the values.

```bash
# Windows (Command Prompt)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on (default `5000`) |
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `JWT_SECRET` | Long random text used to sign login tokens |

Generate a secure `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The `.env` file holds secrets and is excluded from Git. Never commit it.

**5. Start the server**

```bash
npm run dev     # development, restarts on file changes (nodemon)
npm start       # production
```

Open `http://localhost:5000/api/health`. You should see `{"status":"ok"}`.

### Frontend

*Coming soon.*

## API Documentation

All endpoints are under the `/api` prefix and use JSON. Protected endpoints need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Check that the server is running |
| POST | `/api/auth/register` | No | Create an account (`name`, `email`, `password`) |
| POST | `/api/auth/login` | No | Log in (`email`, `password`) and receive a JWT |
| POST | `/api/auth/logout` | No | Confirm logout (the app deletes the token from the device) |
| GET | `/api/users/me` | Yes | Get the logged-in user's profile |
| PATCH | `/api/users/me` | Yes | Update the user's name |
| PATCH | `/api/users/me/dose-times` | Yes | Set morning, noon and night dose times (`morningTime`, `noonTime`, `nightTime` as `HH:MM`) |

**Validation rules**

- `name`: 2 to 100 characters
- `email`: valid format, unique
- `password`: at least 8 characters with at least one letter and one number
- Dose times: 24-hour `HH:MM`, for example `08:30`

**Error format**

Every error uses the same structure:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "password: at least 8 characters" } }
```

| Status | Code | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing or invalid input |
| 400 | `EMAIL_TAKEN` | Email is already registered |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password |
| 401 | `NO_TOKEN` / `BAD_TOKEN` | Missing, invalid or expired token |
| 404 | `NOT_FOUND` | Unknown endpoint or user |
| 500 | `SERVER_ERROR` | Unexpected server error |

## API Testing

The API is tested with Postman. The collection is in the `postman/` folder: import `CSE4104-7E-T02_APICollection.json` into Postman and send the requests in order (register, login, then the profile requests, pasting the token from the login response into the **Authorization → Bearer Token** field).

## Deployment Link

*Coming soon.*

## Screenshots

*Coming soon.*

## Disclaimer

This application is an academic project. It is a reminder and information aid and does not provide medical advice. Always follow your doctor's or pharmacist's instructions.
