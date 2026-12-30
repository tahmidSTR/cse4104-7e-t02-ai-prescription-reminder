# Frontend <-> Backend API contract (CSE4104-7E-T02)

Status check done on the code in `backend/` and `frontend/` of the repository.
All frontend calls are in `frontend/src/services/api.js`.

## 1. What the backend implements today

| Method and path | Request body | Response | Frontend function | Tested together |
|---|---|---|---|---|
| GET `/api/health` | none | `{ status: "ok" }` | none | yes |
| POST `/api/auth/register` | `{ name, email, password }` | `201 { id, name, email }` | `register` | yes |
| POST `/api/auth/login` | `{ email, password }` | `{ token, user: { id, name, email, role } }` | `login` | yes |
| POST `/api/auth/logout` | none | `{ message }` | not used (the app only deletes the token) | no |
| GET `/api/users/me` | none | `{ id, name, email, role, morning_time, noon_time, night_time }` | `getProfile` | yes |
| PATCH `/api/users/me` | `{ name }` | `{ id, name, email, role }` | not used yet | no |
| PATCH `/api/users/me/dose-times` | `{ morningTime, noonTime, nightTime }` (HH:MM) | `{ morning_time, noon_time, night_time }` | `saveTimes` | yes |

Errors always use `{ "error": { "code", "message" } }` and the frontend shows `message` as it is.

## 2. Differences between the Week 4 design document and the backend
The backend is the source of truth now. Update the design document in the Week 12 documentation task.

| Design document | Backend today | Decision |
|---|---|---|
| `GET /profile`, `PUT /profile` | `GET /users/me`, `PATCH /users/me` | frontend follows the backend |
| `PUT /profile/dose-times` with `morning_time` ... | `PATCH /users/me/dose-times` with `morningTime` ... | frontend follows the backend |
| ids named `user_id`, `prescription_id`, `item_id` | every table uses `id` | frontend follows the backend |
| register returns a token | register returns `{ id, name, email }` only | frontend logs in right after register |
| duplicate email returns 409 | returns 400 `EMAIL_TAKEN` | no change needed |
| request is camelCase, response is snake_case | same | works, but consider one style |

## 3. Database differences that affect the frontend
Fix with `backend-suggestions/database/migration_001_frontend_support.sql`.

| Problem | Effect | Fix |
|---|---|---|
| No window start times (morning, noon, night start) | "Meal and day times" screens (17, 18) cannot save the start times | add `morning_start`, `noon_start`, `night_start` to `users` |
| `*_qty` columns are `INT` | half tablets (0.5) cannot be stored | change to `NUMERIC(3,1)` or limit the app to whole tablets |
| No `uncertain_fields` | the app cannot highlight the exact uncertain field | add `uncertain_fields JSONB` |
| No `caution_note` on `prescription_items` | caution notes cannot be saved | add `caution_note TEXT` |
| `dose_logs` has no slot | the app shows doses per Morning / Noon / Night | add `slot` column |
| `meal_timing` is `'before meal'` / `'after meal'` | the app uses `before` / `after` | `api.js` converts; keep the database values |
| `prescriptions.status` is `uploaded / extracted / confirmed` | the app shows Active / Needs review / Finished | map when sending: `confirmed` with doses left = Active, `confirmed` with no doses left = Finished, others = Needs review |

## 4. Endpoints the frontend still needs (not built yet)
Feature names are the ones used in `VITE_REAL_FEATURES`. Shapes below are what the screens expect.
Use `id` for ids, as the rest of the backend does.

### doses (Home, History)
- `GET /api/dashboard` ->
  `{ today: [Group], next: Group | null, adherence: 0..100, latest: { condition, date } | null }`
- `GET /api/doses?date=YYYY-MM-DD` -> `[Group]`
- `GET /api/doses/summary?days=7` -> `{ percentTaken: 0..100 }`
- `GET /api/doses/upcoming` -> `[Group]` (every open dose from now on; the phone app schedules its reminders from this list)
- `PATCH /api/doses/:groupId` body `{ status: "taken" | "skipped" }` -> `{ ok: true }`
- A **Group** is all medicines of one slot on one day:
  `{ id, date: "YYYY-MM-DD", slot: "morning|noon|night", time: "08:00", medicines: ["Napa 500", "Ace"], meal: "after", status: "taken|due|later|missed|skipped" }`
  `id` can be any string; `PATCH /doses/:groupId` updates every `dose_logs` row of that group.
- Unanswered doses become `missed` when the dashboard is requested (do not rely on node-cron alone, the free Render server sleeps).

### prescriptions
- `GET /api/prescriptions` -> `[{ id, date, condition, status: "Active|Needs review|Finished", items: [Item] }]`
- `GET /api/prescriptions/:id` -> one prescription in the same shape
- `DELETE /api/prescriptions/:id` -> `{ ok: true }` (image, items and doses are removed too)

### scan
- `POST /api/prescriptions` (multipart field `image`) -> `{ id }`
- `POST /api/prescriptions/:id/extract` -> `{ condition_text, items: [{ id, name_as_read, morning_qty, noon_qty, night_qty, meal_timing, duration_days, is_uncertain, uncertain_fields, caution_note }] }`
  - no medicines found: `422`; AI failure: `502`; daily limit: `429`
- `POST /api/prescriptions/:id/confirm` body `{ condition_text, items: [...] }` -> `{ doses: [{ id, scheduled_at }] }`
  (the app uses `doses` to schedule the local phone reminders)

### medicines
- `GET /api/medicines/search?q=napa` -> `[{ id, brand_name, generic_name }]`
- `GET /api/medicines/:id` -> `{ id, brand_name, generic_name, explanation, price_info }`

### Item (used in several responses)
`{ id, name, morning, noon, night, meal: "before|after", days, uncertain, uncertainFields: [], caution }` is the shape the screens use;
`api.js` converts from the snake_case fields above.

## 5. Connecting step by step (frontend side)
1. Start the backend (`npm run dev` in `backend/`), check `http://localhost:5000/api/health`.
2. In `frontend/.env`: `VITE_USE_MOCK=true`, `VITE_REAL_FEATURES=auth,profile`, `VITE_API_URL=http://localhost:5000/api`.
3. Restart `npm run dev` in `frontend/`. Register, log in, change dose times and refresh: the data now comes from the database.
4. When a backend feature is ready, add its name to `VITE_REAL_FEATURES` (`doses`, then `prescriptions`, then `scan`, then `medicines`).
5. When everything works, set `VITE_USE_MOCK=false` and remove `VITE_REAL_FEATURES`.

## 6. Before deploying
- Restrict CORS in `backend/server.js` to the real frontend addresses instead of allowing everyone.
- Add a rate limit on `/api/auth/login`.
- `backend/.env` must never be committed or shared (it holds the database password and the JWT secret).
