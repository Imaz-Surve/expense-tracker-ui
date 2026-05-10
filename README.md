# Expense Tracker UI

A modern Angular 17 frontend for the Expense Tracker Spring Boot backend.

## Features

- **🔐 Auth** — Register & Login with JWT (auto-attached to all requests)
- **📊 Dashboard** — KPI cards, doughnut chart (category breakdown), line chart (monthly trend), recent transactions
- **⬆️ Upload** — Drag-and-drop PDF statement upload with instant feedback
- **📋 Transactions** — Filterable/searchable table with date range & category filters, bar chart, pagination
- **🗂️ Statements** — All uploaded statements with delete confirmation modal

## Tech Stack

- **Angular 17** (standalone components, signals, lazy-loaded routes)
- **Chart.js 4** (doughnut, line, bar charts)
- **Pure SCSS** (no UI framework — custom design system with CSS variables)

## Prerequisites

- Node.js 18+
- Angular CLI 17: `npm install -g @angular/cli@17`
- Spring Boot backend running on `http://localhost:8080`

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
ng serve

# 3. Open in browser
# http://localhost:4200
```

## Project Structure

```
src/app/
├── models/         # TypeScript interfaces & constants
├── services/       # AuthService, TransactionService
├── guards/         # authGuard (route protection)
├── interceptors/   # authInterceptor (JWT header)
└── pages/
    ├── login/      # Login page
    ├── register/   # Register page
    ├── dashboard/  # Dashboard with charts
    ├── upload/     # Statement upload
    ├── transactions/ # Transactions table + chart
    └── statements/ # Statement management
```

## API Integration

The UI connects to `http://localhost:8080/api`. Your Spring Boot app already has CORS configured for `http://localhost:4200`.

| Page         | Endpoint                         |
|--------------|----------------------------------|
| Login        | `POST /api/auth/login`           |
| Register     | `POST /api/auth/register`        |
| Dashboard    | `GET /api/dashboard`             |
| Upload       | `POST /api/statements/upload`    |
| Statements   | `GET /api/statements`            |
| Transactions | `GET /api/transactions`          |
| Delete Stmt  | `DELETE /api/statements/{id}`    |
