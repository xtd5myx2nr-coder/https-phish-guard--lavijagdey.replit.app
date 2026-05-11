# 🌱 Database Seeder — College ERP

## Quick Start

```bash
cd server

# Seed everything (skips duplicates)
npm run seed

# Drop all data, then seed fresh
npm run seed:drop

# Seed individual collections
npm run seed:departments
npm run seed:subjects
npm run seed:admin
npm run seed:faculty
npm run seed:students
```

## What Gets Seeded

| Collection   | Count | Details                                  |
|-------------|-------|------------------------------------------|
| Departments  | 6     | CS, EC, ME, CE, IT, MBA                  |
| Subjects     | 15    | Spread across all depts & years 1–4      |
| Admins       | 3     | One per dept (CS, EC, ME)                |
| Faculty      | 6     | Mix of designations across depts         |
| Students     | 12    | Years 1–3, sections A & B                |

## Default Passwords

| Role    | Password      |
|---------|---------------|
| Admin   | `Admin@123`   |
| Faculty | `Faculty@123` |
| Student | `Student@123` |

## Environment

Make sure your `server/.env` has:

```
CONNECTION_URL=mongodb://localhost:27017/college_erp
```

## Viewer

Open `client/public/seed-viewer.html` in a browser for an interactive
reference of all seeded data with dark/light mode toggle.
